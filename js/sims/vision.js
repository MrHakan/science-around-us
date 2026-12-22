// How seeing works, in three scenes: rods and cones in the retina from daylight to starlight, a screen that
// copies pure light with three colours (CIE matching curves), and the blind spot where the nerve leaves the eye.
import { fmt, clamp, plot, label } from '../kit.js';
import { organ } from '../sim/props.js';
import { rimmed } from '../sim/surfaces.js';

const lux = (v) => (v < -2.6 ? 'starlight' : v < -1.4 ? 'a thin moon' : v < -0.2 ? 'full moon' : v < 0.9 ? 'dim street' : v < 2.6 ? 'living room' : v < 3.5 ? 'cloudy day' : 'sunny day');
export default {
  id: 'vision',
  label: 'A magnified patch of the retina with slim rods and coloured cones, and above it a bowl of fruit as you see it',
  shadow: 6,
  views: {
    home: { from: [1, 5.6, 12.6], at: [0, 2.4, -0.6] },
    patch: { from: [1.4, 3.6, 5.6], at: [0.1, 0.9, 0.6] },
    fruit: { from: [0.3, 4.4, 5.4], at: [0, 3.75, -2.4] },
    screen: { from: [0.5, 4, 12.6], at: [0, 2.3, 0] },
    pixels: { from: [2.7, 3.3, 5.2], at: [2.65, 3, -0.6] },
    cones: { from: [0.2, 3.4, 9.6], at: [0, 1.5, 1.2] },
    blind: { from: [3.9, 7.2, 11.6], at: [0.35, 2.75, -0.6] },
    disc: { from: [2.4, 4.6, 5], at: [3.3, 1.6, 0.1] },
  },
  params: {
    mode: { label: 'Show', value: 'night', options: [{ value: 'night', label: 'Day and night', view: 'home' }, { value: 'screen', label: 'Screen colours', view: 'screen' }, { value: 'blind', label: 'Blind spot', view: 'blind' }] },
    light: { label: 'Light', min: -3.5, max: 4.5, step: 0.1, value: 3.8, when: (p) => p.mode === 'night', format: lux },
    wave: { label: 'Colour of the lamp', min: 430, max: 660, step: 1, value: 580, unit: 'nm', when: (p) => p.mode === 'screen' },
    red: { label: 'Red pixels', min: 0, max: 100, step: 1, value: 20, unit: '%', when: (p) => p.mode === 'screen' },
    green: { label: 'Green pixels', min: 0, max: 100, step: 1, value: 20, unit: '%', when: (p) => p.mode === 'screen' },
    blue: { label: 'Blue pixels', min: 0, max: 100, step: 1, value: 60, unit: '%', when: (p) => p.mode === 'screen' },
    dist: { label: 'Distance to the card', min: 15, max: 60, step: 1, value: 50, unit: 'cm', when: (p) => p.mode === 'blind' },
    lines: { label: 'Stripes on the card', value: false, when: (p) => p.mode === 'blind' },
    octo: { label: 'Octopus eye', value: false, when: (p) => p.mode === 'blind' },
  },
  actions: { off: 'Switch off the light', match: { label: 'Match the lamp', primary: true }, find: 'Find the blind spot', reset: 'Reset' },
  readouts: { a: 'Now', b: 'In the eye', c: 'Cones', d: 'You see' },
  chart: { height: 140, label: 'How the eye responds' },
  notes: {
    rod: { title: 'Rods', text: 'Slim and very many, about a hundred million in each eye. They work in faint light and tell only light from dark.' },
    cone: { title: 'Cones', text: 'About five million in each eye, in three kinds. They need more light, and together they give you colour.' },
    trio: { title: 'Three kinds of cones', text: 'Each kind reports one number: how strongly it is stirred. Your brain knows a colour only as these three numbers.' },
    hole: { title: 'The way out', text: 'Here all nerve fibres of the retina leave the eye together. There is no room for rods and cones.' },
  },
  anchors: ['tomato', 'cornflower', 'photon', 'lamp', 'pixel', 'first', 'dot', 'cross', 'image', 'brainview', 'centre'],

  build(s) {
    s.ground(0);
    const scenes = { night: night(s), screen: screen(s), blind: blind(s) }, { p } = s, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { off() { go('night'); scenes.night.off(); }, match() { go('screen'); scenes.screen.match(); }, find() { go('blind'); s.set('dist', 29); }, reset() { scenes[p.mode].reset(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Turns a skin into tinted glass: clear where you look straight through it, denser towards its edges. */
const clear = (m, rim, opacity) => { m.material = m.material.clone(); Object.assign(m.material, { side: 0, transparent: true, depthWrite: false, opacity }); rimmed(m.material, rim); m.castShadow = m.receiveShadow = false; return m; };
/** Joins meshes (with their positions and turns) into one shape. */
function joined(s, list) {
  const P = [], N = [], I = [];
  for (const m of list) { m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix), base = P.length / 3, n = g.attributes.position.count; for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (let i = 0, c = g.index ? g.index.count : n; i < c; i++) I.push(base + (g.index ? g.index.getX(i) : i)); }
  const q = new s.THREE.BufferGeometry(); q.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new s.THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
  return q;
}
/** Smooth line through a few points of a profile. */
const line = (s, pts, n = 40) => new s.THREE.CatmullRomCurve3(pts.map(([x, y]) => new s.THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((v) => [Math.max(0, v.x), v.y]);
const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

// ---------- 1. rods and cones, day and night ----------

function night(s) {
  const { p, THREE: T } = s, { root, take } = own(s), rand = s.rng(12);
  // The retina in layers: the bed of the cells, a double row of their nuclei, the nerve cells below and a fine vessel.
  take(s.box(9.4, 0.2, 3.6, '#e9b7a0', { r: 0.04, at: [0, 0.22, 0.6] })); take(s.box(9.36, 0.13, 3.56, '#f0d9b0', { r: 0.03, at: [0, 0.055, 0.6] })); const nuclei = take(s.many('ball', 330, 'violet', { r: 0.056, cast: false, rough: 0.6 }));
  for (let i = 0; i < 330; i++) { const row = i % 3, k = Math.floor(i / 3); if (k < 80) nuclei.at(i, -4.6 + k * 0.1165 + row * 0.04, 0.165 + row * 0.066 - (row === 0 ? 0.12 : 0), 2.385, row === 0 ? 0.85 : 1); else nuclei.at(i, 4.685, 0.165 + row * 0.066 - (row === 0 ? 0.12 : 0), -1.05 + (k - 80) * 0.116 + row * 0.04, row === 0 ? 0.85 : 1); } nuclei.done();
  take(s.cyl(0.035, 9.42, 'blood', { rot: [0, 0, Math.PI / 2], at: [0, 0.1, 2.385], cast: false }));
  const cells = []; for (let i = 0; i < 27; i++) for (let j = 0; j < 10; j++) { const cone = (i * 7 + j * 11) % 13 === 0 || (i % 9 === 4 && j % 4 === 1); cells.push({ x: -4.35 + i * 0.334 + (j % 2) * 0.16, z: -0.95 + j * 0.34, cone, kind: Math.floor(rand() * 10) < 6 ? 0 : rand() < 0.75 ? 1 : 2, a: 0 }); }
  const N = cells.length, // Both kinds are built alike: a body, a thin neck, and above it a stack of discs that catch the light. In rods it is a slim column, in cones a point.
    pile = (y0, y1, r0, r1, n) => Array.from({ length: n * 2 }, (_, i) => { const u = i / (n * 2 - 1); return [(r0 + (r1 - r0) * u) * (i % 2 ? 1 : 0.86), y0 + (y1 - y0) * u]; }), disks = s.low ? 7 : 15,
    rodShape = s.lathe([[0.03, 0.12], [0.036, 0.3], [0.066, 0.4], [0.074, 0.55], [0.068, 0.7], [0.036, 0.78], [0.036, 0.81], ...pile(0.84, 1.52, 0.075, 0.075, disks), [0.066, 1.57], [0.04, 1.62], [0, 1.635]], 'white', { side: undefined, seg: s.low ? 8 : 14 }).geometry,
    coneShape = s.lathe([[0.05, 0.12], [0.07, 0.2], [0.13, 0.3], [0.152, 0.42], [0.135, 0.56], [0.08, 0.66], [0.08, 0.69], ...pile(0.72, 1.24, 0.125, 0.052, disks), [0.035, 1.29], [0, 1.31]], 'white', { side: undefined, seg: s.low ? 10 : 20 }).geometry,
    rods = take(s.many(rodShape, N, 'bone', { cast: false, rough: 0.5 })), cones = take(s.many(coneShape, N, 'white', { cast: false, rough: 0.45 }));
  const RGB = ['red', 'good', 'physics'].map((c) => s.tone(c)), base = s.tone('grey').clone().lerp(s.tone('white'), 0.45), bleach = s.tone('white'), glow = s.tone('yellow'), col = new T.Color(), PH = 120, rain = take(s.many('ball', PH, 'white', { r: 0.06, glow: 0.2, cast: false })), ph = Array.from({ length: PH }, () => ({ u: rand(), x: 0, z: 0, c: 0 })), aim = (q) => { q.u = 0; q.i = Math.floor(rand() * N); q.x = cells[q.i].x; q.z = cells[q.i].z; q.c = Math.floor(rand() * 3); }; ph.forEach((q) => { aim(q); q.u = rand(); });
  // The picture: fruit in an open box, painted with what the eye reports.
  const box = take(s.group()); box.position.set(0, 2.95, -2.6); const things = [], add = (mesh, rgb) => { mesh.material = mesh.material.clone(); things.push([mesh, new T.Color(rgb)]); box.add(mesh); return mesh; };
  add(s.box(6.2, 0.14, 2.2, 'wood', { at: [0, -0.07, 0] }), '#b98a55'); add(s.box(6.2, 2.4, 0.12, 'white', { at: [0, 1.13, -1.06] }), '#d9d3c4'); for (const x of [-3.05, 3.05]) add(s.box(0.12, 2.4, 2.2, 'white', { at: [x, 1.13, 0] }), '#cfc8b8');
  // Tomato with its ribs and green star, lemon, vase, pear, and three cornflowers with their trumpet-shaped petals.
  const star = s.extrude(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.2832, q = [0.27, 0.13, 0.06, 0.13][i % 4]; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.02, 'leaf', { bevel: 0.008, rot: [-Math.PI / 2, 0, 0] }), dip = star.geometry.attributes.position; for (let i = 0; i < dip.count; i++) dip.setZ(i, dip.getZ(i) - 1.3 * (dip.getX(i) ** 2 + dip.getY(i) ** 2) * (Math.hypot(dip.getX(i), dip.getY(i)) > 0.18 ? 1 : 0.4)); star.geometry.computeVertexNormals();
  const tomato = add(s.sculpt([{ ball: [0, 0, 0], r: [0.46, 0.44, 0.46] }, ...Array.from({ length: 6 }, (_, i) => ({ ball: [Math.cos(i * 1.047) * 0.27, 0.0, Math.sin(i * 1.047) * 0.27], r: [0.3, 0.43, 0.3] })), { ball: [0, 0.52, 0], r: [0.16, 0.13, 0.16], cut: true, melt: 0.12 }], 'red', { cell: 0.04, melt: 0.07, rough: 0.28 }), '#d32a1c'); tomato.position.set(-1.75, 0.44, 0.2); star.position.set(-1.75, 0.87, 0.2); add(star, '#3f8f3a'); add(s.tube([[-1.75, 0.85, 0.2], [-1.74, 0.95, 0.2], [-1.69, 1.04, 0.22]], 0.028, 'leaf'), '#4c7a35');
  const lemon = add(s.lathe(line(s, [[0, -0.6], [0.05, -0.58], [0.1, -0.5], [0.27, -0.36], [0.37, -0.12], [0.37, 0.12], [0.27, 0.36], [0.11, 0.48], [0.07, 0.55], [0, 0.57]]), 'yellow', { tex: 'skin', texSize: 0.34, rough: 0.42, side: undefined, seg: 56 }), '#efc51d'); lemon.position.set(-0.35, 0.37, 0.45); lemon.rotation.set(0, -0.25, Math.PI / 2 - 0.06);
  add(s.lathe(line(s, [[0, 0], [0.24, 0], [0.29, 0.04], [0.4, 0.28], [0.41, 0.42], [0.33, 0.72], [0.2, 0.92], [0.18, 0.98], [0.24, 1.08], [0.225, 1.085], [0.165, 0.98], [0.18, 0.9]], 70), 'white', { at: [1.6, 0, 0], rough: 0.2, seg: 64 }), '#d8d8d2');
  add(s.sculpt([{ ball: [0, -0.1, 0], r: [0.36, 0.34, 0.36] }, { limb: [[0, 0.05, 0], [0.05, 0.42, 0.01]], r: [0.24, 0.13], melt: 0.25 }, { ball: [0, -0.46, 0], r: 0.07, cut: true, melt: 0.06 }], 'leaf', { cell: 0.035, melt: 0.15, rough: 0.4, at: [0.7, 0.44, 0.55] }), '#8fae3a'); add(s.tube([[0.75, 0.96, 0.56], [0.78, 1.08, 0.56], [0.85, 1.17, 0.57]], 0.022, 'darkwood'), '#6b4a2c');
  let flower = null; const trumpet = (a, up, k) => { const d = new T.Vector3(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)), m = s.lathe([[0.012, 0], [0.018, 0.08 * k], [0.045, 0.17 * k], [0.095, 0.27 * k], [0.08, 0.26 * k], [0.03, 0.16 * k], [0.005, 0.08 * k]], 'blue', { seg: 5 }); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); return m; }, bloom = joined(s, [...Array.from({ length: 9 }, (_, i) => trumpet(i * 0.698, 0.28 + 0.1 * (i % 2), 1)), ...Array.from({ length: 7 }, (_, i) => trumpet(i * 0.9 + 0.3, 0.95, 0.72)), ...Array.from({ length: 3 }, (_, i) => trumpet(i * 2.1, 1.35, 0.7))]);
  for (const [x, y, z, a] of [[1.3, 1.6, 0.05, 0.5], [1.68, 1.85, 0, -0.1], [2.02, 1.55, 0.1, -0.6]]) { add(s.tube([[1.6, 0.6, 0], [1.6 + (x - 1.6) * 0.3, 1.05, z / 3], [x, y - 0.04, z]], 0.025, 'leaf'), '#4c8a3c'); add(s.ball(0.075, 'leaf', { at: [x, y - 0.02, z] }), '#4c7a3c'); const f = add(s.mesh(bloom, 'blue', { side: 'double', at: [x, y + 0.02, z], rot: [0.75, 0, a * 0.7] }), '#2f5fe0'); f.scale.setScalar(1.12); flower ??= f; }
  s.label('what you see', () => root.visible && [0, 5.45, -2.6], { side: 'top' }); s.label('patch of your retina', () => root.visible && [-3.5, 0.2, 2.45], { side: 'bottom', plain: true });
  const v = new T.Vector3(), spot = (m, dy = 0) => { m.getWorldPosition(v); return [v.x, v.y + dy, v.z + 0.35]; }, rodAt = cells.find((c) => !c.cone && c.z > 1.6 && c.x > 1), coneAt = cells.filter((c) => c.cone).sort((a, b) => Math.hypot(a.x + 0.5, a.z - 1.7) - Math.hypot(b.x + 0.5, b.z - 1.7))[0];
  s.anchor('rod', () => root.visible && [rodAt.x, 1.7, rodAt.z]); s.anchor('cone', () => root.visible && [coneAt.x, 1.15, coneAt.z + 0.1]); s.anchor('tomato', () => root.visible && spot(tomato, 0.15)); s.anchor('cornflower', () => root.visible && spot(flower)); s.anchor('photon', () => { const q = ph[0]; return root.visible && [q.x, 5.4 - q.u * 3.6, q.z]; });
  // Faintest light each kind can use, as log10 of lux; after bright light the cones recover first, the rods last.
  const REST = [-1.5, -4], START = [1.2, 1.6], TAU = [1.6, 7.5]; let since = 60, dark = false, thr = [...REST], clock = 0;
  return {
    root, off() { s.set('light', -2.5); since = 0; dark = true; thr = [...START]; }, reset() { s.set('light', 3.8); dark = false; since = 60; thr = [...REST]; },
    update(dt, t) {
      const L = p.light; if (L > 1.5) { dark = false; since = 0; }
      if (dark) { since += dt * 1.2; if (since > 40) dark = false; thr = REST.map((r, i) => r + (START[i] - r) * Math.exp(-since / TAU[i])); } else thr = REST.map((r, i) => thr[i] + (r - thr[i]) * Math.min(1, dt * 1.5));
      const wc = smooth(thr[0] + 0.25, thr[0] + 2.6, L), wr = smooth(thr[1], thr[1] + 1.6, L) * (1 - smooth(1.4, 2.8, L)), bright = 0.42 + 0.58 * smooth(-0.5, 2.6, L), dim = 0.1 + 0.35 * smooth(thr[1], thr[1] + 3.2, L);
      for (const [m, c] of things) { const g = 0.03 * c.r + 0.47 * c.g + 0.62 * c.b, k = wc * bright, r = (1 - wc) * wr * dim * 1.25; m.material.color.setRGB(c.r * k + g * r, c.g * k + g * r, c.b * k + g * r * 1.06); }
      const many = Math.round(3 + (PH - 3) * smooth(-3, 2.2, L)); ph.forEach((q, i) => { q.u += dt * 0.75; if (q.u >= 1) { const c = cells[q.i]; if (i < many) { if (c.cone) { if (q.c === c.kind) c.a = Math.max(c.a, wc); } else if (q.c > 0 || rand() < 0.05) c.a = Math.max(c.a, wr); } aim(q); } if (i < many) { rain.at(i, q.x, 5.4 - q.u * 3.75, q.z); rain.tint(i, RGB[q.c]); } else rain.hide(i); }); rain.done();
      const over = smooth(1.4, 2.8, L); cells.forEach((c, i) => { c.a = Math.max(0, c.a - dt * 1.3); if (c.cone) { rods.hide(i); cones.at(i, c.x, 0.1, c.z); cones.tint(i, col.copy(RGB[c.kind]).lerp(base, 0.62 * (1 - wc)).lerp(glow, c.a * 0.55)); } else { cones.hide(i); rods.at(i, c.x, 0.05, c.z); rods.tint(i, col.copy(base).lerp(bleach, over * 0.8).lerp(glow, c.a)); } }); rods.done(); cones.done();
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', dark ? `${fmt(since)} minutes in the dark` : `Light like on a ${lux(L)}`.replace('on a starlight', 'under the stars').replace('on a a thin moon', 'under a thin moon').replace('on a full', 'under a full').replace('on a dim', 'in a dim').replace('on a living', 'in a living')); s.read('b', over > 0.6 ? 'Rods overloaded' : wr > 0.15 ? 'Rods at work' : 'Rods not ready yet'); s.read('c', wc > 0.75 ? 'Cones at work' : wc > 0.08 ? 'Cones only just stirred' : 'Cones silent: too little light'); s.read('d', wc > 0.75 ? 'Full colour' : wc > 0.08 ? 'Pale colours' : wr > 0.15 ? 'Shades of grey' : 'Almost nothing');
    },
    chart(ctx, w, h, c) {
      const x = 96, W = w - x - 16, pts = (i) => Array.from({ length: 81 }, (_, k) => [k / 2, REST[i] + (START[i] - REST[i]) * Math.exp(-k / 2 / TAU[i])]), Y = (v2) => 10 + (h - 34) * ((2 - v2) / 6.5);
      plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: 40, ymin: -4.5, ymax: 2, c, grid: 2, series: [{ data: pts(0), color: c.hot, width: 2 }, { data: pts(1), color: c.physics, width: 2.2 }] });
      label(ctx, 'faintest light the cones can use', x + W * 0.42, Y(-1.5) - 6, { color: c.hot, size: 12 }); label(ctx, 'faintest light the rods can use', x + W * 0.42, Y(-3.4) - 4, { color: c.physics, size: 12 }); label(ctx, 'street lamp', x - 6, Y(1) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'full moon', x - 6, Y(-0.7) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'starlight', x - 6, Y(-3) + 4, { color: c.muted, size: 11, align: 'right' });
      if (dark) { ctx.fillStyle = c.ink; ctx.fillRect(x + (Math.min(40, since) / 40) * W, 10, 1.5, h - 34); } label(ctx, 'minutes after the light goes out: 0 to 40', x + W, h - 5, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. every colour from three ----------

const G = (l, m, a, b) => Math.exp(-0.5 * (((l - m) / (l < m ? a : b)) ** 2)); // CIE 1931 curves after Wyman, Sloan & Shirley (2013)
const xyz = (l) => [1.056 * G(l, 599.8, 37.9, 31) + 0.362 * G(l, 442, 16, 26.7) - 0.065 * G(l, 501.1, 20.4, 26.2), 0.821 * G(l, 568.8, 46.9, 40.5) + 0.286 * G(l, 530.9, 16.3, 31.1), 1.217 * G(l, 437, 11.8, 36) + 0.681 * G(l, 459, 26, 13.8)];
const toRGB = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
const fromRGB = ([r, g, b]) => [0.4124 * r + 0.3576 * g + 0.1805 * b, 0.2126 * r + 0.7152 * g + 0.0722 * b, 0.0193 * r + 0.1192 * g + 0.9505 * b];
const cone3 = ([X, Y, Z]) => [0.38971 * X + 0.68898 * Y - 0.07868 * Z, -0.22981 * X + 1.1834 * Y + 0.04641 * Z, Z].map((v) => Math.max(0, v)); // long, middle, short

function screen(s) {
  const { p, THREE: T } = s, { root, take } = own(s), C = new T.Color();
  // Left: a lamp of one pure wavelength on a white card. Right: a screen, and its pixels under a magnifier.
  // A shelf carries the card and the screen; the magnified piece stands on feet of its own.
  take(s.box(9.6, 0.06, 4.6, 'planks', { at: [0, -0.03, 0.9] })); take(s.box(5.3, 0.12, 1.15, 'wood', { at: [-2.05, 1.92, -0.6] })); for (const x of [-4.5, 0.4]) for (const z of [-1.05, -0.15]) take(s.box(0.12, 1.86, 0.12, 'wood', { at: [x, 0.93, z] })); take(s.box(4.9, 0.1, 0.06, 'wood', { at: [-2.05, 0.5, -1.05] }));
  take(s.box(2.4, 0.13, 0.34, 'darkwood', { at: [-3.1, 2.05, -0.6] })); const card = take(s.box(2.2, 1.7, 0.06, 'white', { r: 0.01, at: [-3.1, 2.98, -0.6] })); card.material = card.material.clone();
  const lamp = take(s.group(s.group(s.lathe([[0, -0.42], [0.2, -0.42], [0.25, -0.36], [0.26, -0.1], [0.28, 0.3], [0.33, 0.36], [0.33, 0.44], [0.27, 0.44], [0.24, 0.3], [0, 0.28]], 'black', { rough: 0.35 }), ...[-0.3, -0.22, -0.14].map((y) => s.ring(0.265, 0.014, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, y, 0] })), s.ring(0.3, 0.022, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.44, 0] }), s.ball(0.25, 'glass', { opacity: 0.6, at: [0, 0.3, 0] })), s.cyl(0.045, 1.5, 'steel', { at: [0, -0.95, 0] }), s.lathe([[0, -1.8], [0.44, -1.8], [0.45, -1.75], [0.12, -1.69], [0.07, -1.6], [0, -1.6]], 'iron'), s.box(0.62, 0.05, 0.05, 'steel', { r: 0.02, at: [0, -0.2, 0] }))); lamp.position.set(-4.5, 1.8, 1.5); lamp.children[0].children.at(-1).scale.y = 0.4; { const d = new T.Vector3(-3.15, 3, -0.5).sub(lamp.position).normalize(); lamp.children[0].quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); } const beam = take(s.mesh(new T.CylinderGeometry(0.72, 0.2, 2.35, 24, 1, true), 'white', { plain: true, opacity: 0.3, side: 'double', cast: false })); beam.material = beam.material.clone(); { const a = new T.Vector3(-4.4, 1.95, 1.3), b = new T.Vector3(-3.15, 3, -0.5), d = b.clone().sub(a); beam.position.copy(a).addScaledVector(d, 0.5); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
  take(s.box(4.1, 3.1, 0.18, 'black', { r: 0.08, rough: 0.3, at: [2.65, 3, -0.75] })); for (const x of [1.3, 4]) { take(s.box(0.14, 1.5, 0.1, 'steel', { at: [x, 0.78, -0.78] })); take(s.box(0.2, 0.07, 1.1, 'steel', { at: [x, 0.04, -0.7] })); } take(s.box(4.2, 0.05, 0.24, 'steel', { at: [2.65, 1.44, -0.75] })); const NX = 5, NY = 4, bars = take(s.many(s.box(0.2, 0.6, 0.1, 'white', { r: 0.045 }).geometry, NX * NY * 3, 'white', { plain: true, cast: false })); let n = 0; const spots = []; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < 3; k++) { const x = 2.65 + (i - 2) * 0.76 + (k - 1) * 0.235, y = 3 + (j - 1.5) * 0.72; bars.at(n++, x, y, -0.6); spots.push(k); } bars.done();
  const far = take(s.group(s.box(1.56, 1.08, 0.08, 'black', { r: 0.035, rough: 0.3 }), s.box(1.44, 0.93, 0.02, 'white', { r: 0, plain: true, at: [0, 0.02, 0.04] }), s.box(0.16, 0.36, 0.06, 'steel', { at: [0, -0.68, -0.05] }), s.box(0.72, 0.035, 0.42, 'steel', { r: 0.015, at: [0, -0.86, 0] }))); far.position.set(-0.55, 2.86, -0.6); const face = far.children[1]; face.material = face.material.clone();
  s.label('one pure light', () => root.visible && [-3.1, 3.95, -0.6], { side: 'top' }); s.label('screen from afar', () => root.visible && [-0.55, 3.5, -0.6], { side: 'top' }); s.label('its pixels, magnified', () => root.visible && [2.65, 4.62, -0.6], { side: 'top' });
  // Three cone cells, each with two gauges: left the lamp, right the screen.
  const names = [['long waves', 'red'], ['middle waves', 'good'], ['short waves', 'physics']], g = names.map(([name, tone], k) => { const x = (k - 1) * 2.5; clear(take(s.lathe(line(s, [[0, 0], [0.4, 0.01], [0.58, 0.12], [0.62, 0.32], [0.55, 0.62], [0.44, 0.84], [0.42, 0.92], [0.47, 1.0], [0.42, 1.3], [0.34, 1.7], [0.24, 1.98], [0.1, 2.08], [0, 2.09]], 70), tone, { cast: false, seg: 64, at: [x, 0.15, 2] })), 0.75, 0.2); take(s.mesh(joined(s, Array.from({ length: 9 }, (_, i) => s.ring(0.455 - i * 0.022, 0.011, tone, { seg: 44, rot: [Math.PI / 2, 0, 0], at: [x, 1.2 + i * 0.095, 2] }))), tone, { opacity: 0.5, cast: false })); s.label(name, () => root.visible && [x, 0.12, 2.6], { side: 'bottom', plain: true }); const m = [-0.17, 0.17].map((d, i) => { const b = take(s.cyl(0.13, 1, 'steel', { r: 0, at: [x + d, 0.3, 2] })); take(s.cyl(0.15, 0.05, 'black', { at: [x + d, 0.325, 2] })); b.material = b.material.clone(); return b; }); return { x, m, a: [0, 0] }; });
  s.anchor('trio', () => root.visible && [0.35, 1.5, 2.3]); s.anchor('first', () => root.visible && [g[0].x + 0.2, 0.8, 2.15]); s.anchor('lamp', () => root.visible && [-3.1, 3.1, -0.5]); s.anchor('pixel', () => root.visible && [2.65 - 0.235 + 0.76, 3.36, -0.5]);
  let R = [0, 0], out = [[0, 0, 0], [0, 0, 0]], clock = 0, same = 0; const lin = (v) => (v / 100) ** 2.2, pure = () => { // the closest colour a screen can show; what lies outside its reach is cut off
    const c = xyz(p.wave), cut = toRGB(c).map((v) => Math.max(0, v)), la = cone3(c), lb = cone3(fromRGB(cut)), same = la.reduce((q, v, i) => q + v * lb[i], 0) / lb.reduce((q, v) => q + v * v, 0), rgb = cut.map((v) => v * same), k = 1 / Math.max(...rgb); return { c: c.map((v) => v * k), rgb: rgb.map((v) => v * k) };
  };
  return {
    root, match() { const { rgb } = pure(); ['red', 'green', 'blue'].forEach((k, i) => s.set(k, Math.round(100 * rgb[i] ** (1 / 2.2)))); }, reset() { s.set('wave', 580); s.set('red', 20); s.set('green', 20); s.set('blue', 60); },
    update(dt) {
      const L = pure(), scr = [lin(p.red), lin(p.green), lin(p.blue)]; R = [cone3(L.c), cone3(fromRGB(scr))]; out = R;
      C.setRGB(...L.rgb); card.material.color.copy(C); card.material.emissive?.copy(C).multiplyScalar(0.45); beam.material.color.copy(C); face.material.color.setRGB(...scr.map((v) => Math.max(v, 0.004)));
      for (let i = 0; i < spots.length; i++) { const k = spots[i]; C.setRGB(k === 0 ? scr[0] : 0.012, k === 1 ? scr[1] : 0.012, k === 2 ? scr[2] : 0.012); bars.tint(i, C); }
      g.forEach((q, k) => q.m.forEach((b, i) => { q.a[i] += (R[i][k] - q.a[i]) * Math.min(1, dt * 6); const hgt = Math.max(0.02, q.a[i] * 1.35); b.scale.y = hgt; b.position.y = 0.35 + hgt / 2; b.material.color.copy(i ? face.material.color : card.material.color); }));
      const d = Math.hypot(...R[0].map((v, i) => v - R[1][i])), m = Math.hypot(...R[0]); same = clamp(1 - d / Math.max(m, 0.05), 0, 1);
      if ((clock += dt) < 0.12) return; clock = 0; const f = (q) => q.map((v) => fmt(v * 100)).join(', ');
      s.read('a', `Lamp ${fmt(p.wave)} nm`); s.read('b', `Lamp stirs the cones ${f(R[0])}`); s.read('c', `Screen stirs them ${f(R[1])}`); s.read('d', same > 0.9 ? 'The same colour twice' : same > 0.75 ? 'Nearly the same colour' : 'Two different colours');
    },
    chart(ctx, w, h, c) {
      const x = 16, W = w - 32, ls = Array.from({ length: 81 }, (_, i) => 400 + i * 3.75), H = h - 34, cn = (i) => ls.map((l) => [l, cone3(xyz(l))[i] / [1.02, 1.05, 1.8][i]]), hump = (m, sd, a) => ls.map((l) => [l, 0.9 * a * Math.exp(-0.5 * ((l - m) / sd) ** 2)]);
      plot(ctx, { x, y: 10, w: W, h: H, xmin: 400, xmax: 700, ymin: 0, ymax: 1.2, c, grid: 1, series: [{ data: cn(0), color: c.hot, width: 1.5, dash: [5, 4] }, { data: cn(1), color: c.good, width: 1.5, dash: [5, 4] }, { data: cn(2), color: c.physics, width: 1.5, dash: [5, 4] }, { data: hump(612, 14, lin(p.red)), color: c.ink, width: 2.2 }, { data: hump(540, 17, lin(p.green)), color: c.ink, width: 2.2 }, { data: hump(455, 11, lin(p.blue)), color: c.ink, width: 2.2 }] });
      const X = x + ((p.wave - 400) / 300) * W; ctx.fillStyle = `rgb(${pure().rgb.map((v) => Math.round(255 * v ** (1 / 2.2))).join(',')})`; ctx.fillRect(X - 3, 10, 6, H); label(ctx, 'dashed: what each kind of cone reacts to', x + 4, 20, { color: c.muted, size: 11 }); label(ctx, 'bar: lamp, black: screen', x + W, 20, { color: c.muted, size: 11, align: 'right' }); for (const l of [400, 500, 600, 700]) label(ctx, `${l} nm`, x + ((l - 400) / 300) * W, h - 5, { color: c.muted, size: 11, align: l === 400 ? 'left' : l === 700 ? 'right' : 'center' });
    },
  };
}

// ---------- 3. the blind spot ----------

function blind(s) {
  const { p, THREE: T } = s, { root, take } = own(s), R = 1.35, EX = 3.2, EY = 1.7, NOD = EX - 0.5, DISC = (15.5 * Math.PI) / 180, SEP = 0.8;
  // A right eye looking to the left, upper half lifted off. Angles are true, the eye is drawn far too big.
  // The eye is a scan, 1 unit = 9 mm; it stands on a turned foot, the card and the picture on theirs.
  take(s.box(10.6, 0.1, 6.4, 'wood', { at: [0.7, -0.05, -0.9] })); const MM = R / 12.2, eye = take(organ(s, 'eye', { size: 43.5 * MM, cut: 'y', whole: ['opticNerve'] })); eye.rotation.y = -Math.PI / 2; eye.scale.x = -1; eye.position.set(EX - (10.05 - 18.05) * MM, EY + 0.02, 0);
  const lid = clear(take(s.mesh(new T.SphereGeometry(R, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2), 'white', { cast: false, at: [EX, EY + 0.02, 0] })), 0.5, 0.07); lid.renderOrder = 3; take(s.lathe(line(s, [[0, 0], [0.62, 0], [0.66, 0.05], [0.6, 0.11], [0.3, 0.17], [0.24, 0.26], [0.42, 0.42], [0.72, 0.56], [0.76, 0.6], [0.7, 0.6], [0.4, 0.44], [0, 0.4]], 60), 'darkwood', { at: [EX, 0, 0], seg: 64 }));
  // Where a ray through the lens at a given angle to the line of sight meets the retina.
  const hit = (a, r = R - 0.17) => { const dx = Math.cos(a), dz = Math.sin(a), cx = NOD - EX, b = cx * dx, q = Math.sqrt(b * b - cx * cx + r * r) - b; return [NOD + dx * q, EY, dz * q]; }, od = hit(DISC), out = [od[0] - EX, 0, od[2]], nl = Math.hypot(out[0], out[2]), un = [out[0] / nl, out[2] / nl];
  const human = take(s.group()), octo = take(s.group()); 
  const arc = (th, el, r) => [EX + r * Math.cos(el) * Math.cos(th), EY - r * Math.sin(el), r * Math.cos(el) * Math.sin(th)], thD = Math.atan2(od[2], od[0] - EX); for (let i = 0; i < 26; i++) { const th = -1.75 + (i / 25) * 3.5 + thD * 0.2, el = [0.12, 0.45, 0.8][i % 3], pts = [0, 0.33, 0.66, 1].map((u) => arc(th + (thD - th) * u, el + (0.08 - el) * u, R - 0.2)); human.add(s.tube(pts, 0.018, 'nerve', { cast: false, seg: 14 })); octo.add(s.tube([arc(th, el, R + 0.02), arc(th * 0.8, el * 0.8, R + 0.22), [EX + R + 0.75, EY - 0.1, 0]], 0.018, 'nerve', { cast: false, seg: 14 })); } octo.add(s.ball(0.28, 'nerve', { at: [EX + R + 0.75, EY - 0.1, 0] }), s.tube([[EX + R + 0.75, EY - 0.1, 0], [EX + R + 1.9, EY - 0.1, 0.1]], 0.17, 'nerve'));
  const fovea = take(s.ball(0.055, 'red', { at: hit(0, R - 0.18), cast: false }));
  const card = take(s.group(s.box(0.06, 1.5, 2.6, 'white', { r: 0.02 }))), stripes = s.group(...[-0.36, 0, 0.36].map((y) => s.box(0.02, 0.07, 2.56, 'good', { at: [0.035, y, 0], cast: false }))); card.add(stripes, s.box(0.03, 0.26, 0.06, 'black', { at: [0.05, 0, 0.45] }), s.box(0.03, 0.06, 0.26, 'black', { at: [0.05, 0, 0.45] }), s.box(0.3, 0.08, 1.7, 'darkwood', { at: [0, -1.65, 0] }), s.box(0.09, 0.12, 2.3, 'darkwood', { at: [0, -0.77, 0] }), ...[-0.6, 0.6].map((z) => s.box(0.06, 0.86, 0.08, 'darkwood', { at: [0, -1.2, z] })), s.cyl(0.11, 0.03, 'red', { rot: [0, 0, Math.PI / 2], at: [0.055, 0, 0.45 - SEP] })); card.position.set(-2, EY, -0.45);
  const rays = [0, 1].map((i) => { const r = s.rope(3, i ? 'red' : 'ink', { r: 0.022, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), spot = take(s.ball(0.07, 'red', { glow: 0.6, cast: false }));
  // What the brain reports, on a board behind.
  const board = take(s.group(s.box(4.44, 2.34, 0.1, 'black', { r: 0.04 }), ...[-1.4, 1.4].map((x) => s.box(0.1, 3.1, 0.1, 'darkwood', { at: [x, -2.65, -0.1] })), ...[-1.4, 1.4].map((x) => s.box(0.16, 0.08, 1, 'darkwood', { at: [x, -4.16, 0] })), s.box(4.2, 2.1, 0.06, 'white', { at: [0, 0, 0.05], receive: false }))), bs = s.group(...[-0.55, 0, 0.55].map((y) => s.box(4.18, 0.11, 0.02, 'good', { at: [0, y, 0.09], cast: false }))); const bdot = s.cyl(0.19, 0.03, 'red', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.11] }); board.add(bs, s.box(0.4, 0.1, 0.04, 'black', { at: [-0.75, 0, 0.11] }), s.box(0.1, 0.4, 0.04, 'black', { at: [-0.75, 0, 0.11] }), bdot); board.position.set(-0.9, 4.2, -3.2); board.rotation.y = 0.2;
  s.label('what you see', () => root.visible && [-0.9, 5.45, -3.2], { side: 'top' }); s.label('right eye, from above', () => root.visible && [EX, EY - R - 0.05, 1], { side: 'bottom', plain: true }); s.label('card', () => root.visible && [card.position.x, EY + 0.8, 0], { side: 'top', plain: true });
  let D = 5, gone = 0, ang = 0, clock = 0; const im = [0, 0, 0];
  s.anchor('hole', () => root.visible && !p.octo && [od[0] - un[0] * 0.05, EY, od[2]]); s.anchor('dot', () => root.visible && [card.position.x + 0.1, EY, -SEP]); s.anchor('cross', () => root.visible && [card.position.x + 0.1, EY, 0]); s.anchor('image', () => root.visible && im); s.anchor('centre', () => root.visible && fovea.position); s.anchor('brainview', () => root.visible && [-0.05, 4.2, -3.1]);
  return {
    root, reset() { s.set('dist', 50); s.set('lines', false); s.set('octo', false); },
    update(dt) {
      D += (p.dist / 10 - D) * Math.min(1, dt * 4); card.position.set(NOD - D, EY, -0.45); human.visible = !p.octo; octo.visible = p.octo; eye.parts.opticNerve.visible = eye.parts.opticDisc.visible = !p.octo; stripes.visible = bs.visible = p.lines;
      ang = Math.atan(SEP / D); const H0 = hit(0), H1 = hit(ang); im.splice(0, 3, H1[0] - 0.02, H1[1], H1[2]); rays[0].set([[NOD - D + 0.06, EY, 0], [NOD, EY, 0], H0]); rays[1].set([[NOD - D + 0.06, EY, -SEP], [NOD, EY, 0], H1]); spot.position.set(...im);
      const off = Math.abs(ang - DISC) * (180 / Math.PI), hid = !p.octo && off < 2.75 ? 1 : 0; gone += (hid - gone) * Math.min(1, dt * 7); const k = Math.max(0.001, 1 - gone); bdot.scale.set(k, 1, k); bdot.position.x = -0.75 + 1.5 * clamp(3 / D, 0.6, 1.15);
      if ((clock += dt) < 0.12) return; clock = 0; const deg = (ang * 180) / Math.PI;
      s.read('a', `Card at ${fmt(p.dist)} cm`); s.read('b', `Dot lands ${fmt(deg, 1)}° from the centre`); s.read('c', p.octo ? 'Nerves run behind them: no gap' : hid ? 'None where the dot lands' : 'The dot lands on rods and cones'); s.read('d', hid ? (p.lines ? 'Stripes without a gap, no dot' : 'A cross and plain paper') : 'A cross and a dot');
    },
    chart(ctx, w, h, c) {
      const x = 20, W = w - 36, X = (d) => x + ((d + 30) / 60) * W, y0 = h - 26, dens = (d, cone) => (Math.abs(d - 15.5) < 2.75 && !p.octo ? 0 : cone ? 0.95 * Math.exp(-Math.abs(d) / 1.3) + 0.05 : 0.9 * (1 - Math.exp(-((d / 7) ** 2))) * Math.exp(-(((Math.abs(d) - 18) / 32) ** 2)));
      const pts = (cone) => Array.from({ length: 241 }, (_, i) => [-30 + i / 4, dens(-30 + i / 4, cone)]); plot(ctx, { x, y: 10, w: W, h: h - 36, xmin: -30, xmax: 30, ymin: 0, ymax: 1.2, c, grid: 1, series: [{ data: pts(false), color: c.physics, width: 2 }, { data: pts(true), color: c.hot, width: 2 }] }); const d = (ang * 180) / Math.PI; ctx.fillStyle = c.ink; ctx.fillRect(X(d) - 1, 10, 2, y0 - 10); label(ctx, 'the dot lands here', X(d) + 6, 20, { color: c.ink, size: 11 }); label(ctx, 'rods', X(-20), 34, { color: c.physics, size: 12 }); label(ctx, 'cones', X(1.6), 34, { color: c.hot, size: 12 }); for (const q of [-30, -15, 0, 15, 30]) label(ctx, `${q}°`, X(q), h - 5, { color: c.muted, size: 11, align: q === -30 ? 'left' : q === 30 ? 'right' : 'center' });
    },
  };
}
