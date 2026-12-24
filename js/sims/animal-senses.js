// Senses that we lack: a bat measures a moth with echoes, a rattlesnake feels the heat of a mouse, and a robin reads the
// tilt of the Earth's magnetic field. Three scenes at night.
import { fmt, clamp, lerp, label } from '../kit.js';
import { butterfly, bird, globe, tree, compass } from '../sim/props.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180, smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

// Bat: 80 times slower than life. 1.5 scene units are one metre; bat and moth are drawn about five times too large.
const SOUND = 343, SLOW = 80, M = 1.5, CLOSING = 6, SOAK = 1.7; // m/s, m/s, dB lost in the air per metre at 50 kHz (Jakobsen et al. 2013)
const gap = (d) => clamp(18 * d, 5, 70); // milliseconds from call to call: about 14 a second far away, 200 a second at the end (chosen; up to 220 measured, Ratcliffe et al. 2013)
// Snake: 5 units are one metre. A pit notices 0.1075 watts per square metre, which warms its membrane by 0.003 °C (Moon 2011).
const S5 = 5, NOTICE = 0.1075, LOSS = NOTICE / 0.003, MOUSE = 0.03, SIGMA = 5.67e-8, REACH = 0.5, DEEP = 1.7; // W/m², W/m²K, m, …, m, mm (depth of the pit: chosen)
const fur = (air) => air + 0.45 * (37 - air); // surface of the mouse, chosen
const heatOf = (p) => { const L = (SIGMA * ((fur(p.air) + 273) ** 4 - (p.air + 273) ** 4)) / Math.PI, t = MOUSE / p.away, a = Math.atan(p.hole / 2 / DEEP), T = Math.PI * t * t, A = Math.PI * a * a; return { E: (L * T * A) / (T + A), wide: Math.hypot(t, a) }; };

export default {
  id: 'animal-senses',
  label: 'Night scene: a bat with spread wings sends out calls, and a moth in front of it sends faint echoes back',
  mood: 'night',
  shadow: 7,
  views: {
    home: { from: [0.5, 3.7, 12.6], at: [0.3, 2.55, 0] },
    bat: { from: [-1.6, 3.5, 6.6], at: [-2.6, 2.75, 0] },
    ears: { from: [0.6, 3.75, 3.7], at: [-2.9, 2.85, 0] },
    end: { from: [-0.2, 3.4, 7.6], at: [-1.9, 2.7, 0] },
    snake: { from: [0.8, 3.3, 11], at: [0.4, 1.75, 0] },
    pit: { from: [0.35, 1.75, 3.1], at: [-1.75, 1.3, 0.1] },
    picture: { from: [1.6, 3.0, 6.6], at: [1.9, 2.35, -1] },
    robin: { from: [0.3, 4.4, 11.6], at: [0.35, 1.9, 0] },
    cage: { from: [-1.6, 4.3, 7], at: [-1.75, 1.45, 0] },
    earth: { from: [3.2, 3.1, 8.4], at: [3.3, 2.35, -0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'bat', options: [{ value: 'bat', label: 'Bat: echoes', view: 'home' }, { value: 'snake', label: 'Snake: heat', view: 'snake' }, { value: 'robin', label: 'Robin: magnetism', view: 'robin' }] },
    dist: { label: 'Distance of the moth', min: 0.1, max: 4.5, step: 0.1, value: 3, unit: 'm', digits: 1, when: (p) => p.mode === 'bat' },
    away: { label: 'Distance of the mouse', min: 0.2, max: 1.2, step: 0.05, value: 0.45, unit: 'm', digits: 2, when: (p) => p.mode === 'snake' },
    air: { label: 'Air and ground', min: 5, max: 37, step: 1, value: 18, unit: '°C', digits: 0, when: (p) => p.mode === 'snake' },
    hole: { label: 'Opening of the pit', min: 0.2, max: 3, step: 0.1, value: 1.2, unit: 'mm', digits: 1, when: (p) => p.mode === 'snake' },
    lat: { label: 'Where on Earth', min: -75, max: 75, step: 5, value: 50, format: (v) => (Math.abs(v) < 1 ? 'on the equator' : `${fmt(Math.abs(v))}° ${v > 0 ? 'north' : 'south'}`), when: (p) => p.mode === 'robin' },
    field: { label: 'Magnetic field in the cage', value: 'real', options: [{ value: 'real', label: 'As outside' }, { value: 'swap', label: 'North and south swapped' }, { value: 'tilt', label: 'Tilt turned over' }], when: (p) => p.mode === 'robin' },
    season: { label: 'Season', value: 'autumn', options: [{ value: 'autumn', label: 'Autumn' }, { value: 'spring', label: 'Spring' }], when: (p) => p.mode === 'robin' },
    red: { label: 'Red light only', value: false, when: (p) => p.mode === 'robin' },
  },
  actions: { hunt: { label: 'Catch the moth', primary: true }, strike: 'Let the snake strike', hops: 'Count the hops again', reset: 'Reset' },
  readouts: {
    a: { bat: 'The echo is back after', snake: 'Mouse against the ground', robin: 'Tilt of the field' },
    b: { bat: 'Calls', snake: 'Membrane in the pit', robin: 'A compass needle points' },
    c: { bat: 'Echo, against one metre', snake: 'Picture in the pit', robin: 'The robin hops' },
    d: { bat: 'What happens', snake: 'What happens', robin: 'Hops counted' },
  },
  notes: {
    mouth: { title: 'Loud calls', text: 'The bat shouts, but far too high for our ears.' },
    ear: { title: 'Two ears', text: 'If one ear hears the echo a tiny bit earlier, the moth is on that side.' },
    hollow: { title: 'Heat pit', text: 'A hole between eye and nostril. A very thin skin is stretched across it.' },
    board: { title: 'What the pit gets', text: 'Calculated from the size of the opening. Bright means warmer.' },
    line: { title: 'Field line', text: 'The direction of the Earth’s magnetic field at this place, with its tilt.' },
    marks: { title: 'Hop marks', text: 'Each dot is one hop against the wall of the cage.' },
    needle: { title: 'Compass', text: 'Its red end points to magnetic north. It does not care about the tilt.' },
  },
  anchors: ['moth', 'call', 'echo', 'mouse', 'membrane', 'robin', 'pin', 'poles'],
  chart: { height: 140, label: 'Calls and echoes in time, warmth of the pit against distance, or the hops of the robin by direction' },

  build(s) {
    const { p } = s; s.key.intensity = 2.1; s.hemi.intensity *= 2.3; s.scene.environmentIntensity *= 1.6;
    const scenes = { bat: night(s), snake: warm(s), robin: magnet(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, dist() { scenes.bat.moved(); }, away() { scenes.snake.rest(); }, air() { scenes.snake.rest(); }, hole() { scenes.snake.rest(); }, lat() { scenes.robin.start(); }, field() { scenes.robin.start(); }, season() { scenes.robin.start(); }, red() { scenes.robin.start(); } },
      act: {
        hunt() { s.set('mode', 'bat'); scenes.bat.hunt(); }, strike() { s.set('mode', 'snake'); scenes.snake.strike(); }, hops() { s.set('mode', 'robin'); scenes.robin.start(); },
        reset() { for (const [k, v] of Object.entries({ dist: 3, away: 0.45, air: 18, hole: 1.2, lat: 50, field: 'real', season: 'autumn', red: false })) s.set(k, v); scenes.bat.moved(); scenes.snake.rest(); scenes.robin.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the bat ----------

/** Bat facing +x, about 3.9 from tip to tip: .flap(angle). The skin of the wing is spread between the fingers. */
function batModel(s) {
  const { THREE } = s, g = s.group(), coat = '#8a5f3e', skin = '#5b4038';
  g.add(s.sculpt([{ ball: [-0.12, 0, 0], r: [0.44, 0.22, 0.21] }, { ball: [0.16, 0.03, 0], r: [0.24, 0.2, 0.2] }, { limb: [[0.25, 0.08, 0], [0.5, 0.14, 0]], r: [0.15, 0.15] }, { ball: [0.56, 0.15, 0], r: [0.17, 0.155, 0.155] }, { ball: [0.72, 0.12, 0], r: [0.085, 0.07, 0.08], melt: 0.05 }, { ball: [0.79, 0.07, 0], r: [0.075, 0.035, 0.042], cut: true, melt: 0.01 }], coat, { cell: 0.028, melt: 0.09, rough: 0.95 }));
  g.add(s.ball(0.03, 'black', { at: [0.79, 0.14, 0], seg: 14 }));
  for (const k of [1, -1]) {
    const ear = s.sculpt([{ limb: [[0, 0, 0], [0.0, 0.2, 0], [-0.03, 0.38, 0]], r: [0.085, 0.12, 0.02], flat: [0.6, 1, 1] }, { limb: [[0.07, 0.05, 0], [0.06, 0.2, 0], [0.02, 0.31, 0]], r: [0.05, 0.085, 0.01], cut: true, melt: 0.015 }], '#a5745a', { cell: 0.02, melt: 0.02, rough: 0.7 }); ear.position.set(0.52, 0.22, k * 0.1); ear.rotation.set(k * 0.32, -k * 0.35, 0); g.add(ear);
    g.add(s.ball(0.026, 'black', { at: [0.68, 0.21, k * 0.095], rough: 0.1, seg: 14 }));
  }
  // Wing in the plane y = 0, outwards along +z: [x, z].
  const P = { S: [0.18, 0.1], E: [-0.06, 0.5], W: [0.34, 1.02], three: [-0.02, 2.0], four: [-0.5, 1.62], five: [-0.66, 1.05], A: [-0.62, 0.16], T: [-0.86, 0.02] }, bone = (pts, r) => s.loft(pts.map(([x, z], i) => ({ at: [x, 0.012, z], r: r * (1 - (0.6 * i) / pts.length) })), '#8b6656', { rough: 0.6 });
  const sail = (path) => { const sh = new THREE.Shape(); path.forEach(([x, z, cx, cz], i) => (i ? cx === undefined ? sh.lineTo(x, z) : sh.quadraticCurveTo(cx, cz, x, z) : sh.moveTo(x, z))); const m = s.mesh(new THREE.ShapeGeometry(sh, 14).rotateX(Math.PI / 2), skin, { side: 'double', rough: 0.55 }); return m; };
  const wings = [1, -1].map((k) => {
    const w = s.group(), side = s.group(), hand = s.group(); side.scale.z = k; w.add(side); g.add(w);
    side.add(sail([P.S, P.E, P.W, P.five, [...P.A, -0.42, 0.6], [...P.T, -0.7, 0.1], [0.0, 0.02]]), sail([P.S, P.W, P.E]), bone([P.S, P.E], 0.05), bone([P.E, P.W], 0.042), bone([P.W, [-0.1, 1.06], P.five], 0.024));
    hand.position.set(P.W[0], 0, P.W[1]); const rel = ([x, z, a, b]) => (a === undefined ? [x - P.W[0], z - P.W[1]] : [x - P.W[0], z - P.W[1], a - P.W[0], b - P.W[1]]);
    hand.add(sail([P.W, [...P.three, 0.42, 1.6], [...P.four, -0.12, 1.66], [...P.five, -0.42, 1.24]].map(rel)), bone([P.W, [0.42, 1.5], [0.24, 1.85], P.three].map(rel), 0.026), bone([P.W, [0.08, 1.42], P.four].map(rel), 0.022), bone([P.W, [0.46, 1.08], [0.5, 1.1]].map(rel), 0.022)); side.add(hand);
    return { w, hand, k };
  });
  g.flap = (a) => { for (const { w, hand, k } of wings) { w.rotation.x = -k * a; hand.rotation.x = -(a > 0 ? a * 0.25 : a * 0.5); } return g; }; g.flap(0.2);
  return g;
}

function night(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(4);
  // A garden far below, trees and a low moon.
  take(s.disc(26, '#33452f', { rough: 1 }), 0, -0.6, -8); for (const [x, z, h, kind] of [[-7.6, -7, 4.2, 'round'], [-4.4, -9, 3.6, 'pine'], [0.6, -10, 4.4, 'round'], [4.6, -9, 3.8, 'pine'], [8.0, -7.4, 4.6, 'round']]) take(tree(s, { h, kind, seed: x > 0 ? 2 : 1, leaf: '#3d5a3c' }), x, -0.6, z);
  take(s.ball(0.75, '#f3ecd2', { plain: true, cast: false }), 5.6, 6.0, -14); take(s.glow('#f3ecd2', 4, { opacity: 0.35 }), 5.6, 6.0, -14);
  const bat = batModel(s), B0 = [-3.7, 2.7, 0]; take(bat, ...B0); const moth = butterfly(s, { w: 1.35, name: '#efe2c4' }); take(moth); const BX = () => B0[0] + 0.85, mothX = () => BX() + 0.25 + p.dist * M;
  // Every call is an arc that grows with the speed of sound; the moth sends a weaker one back.
  const POOL = 14, arcs = Array.from({ length: POOL }, () => { const r = s.rope(22, 'white', { r: 0.02, plain: true, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); const cap = s.mesh(new THREE.SphereGeometry(1, 28, 14, 0, TAU, 0, 0.62).rotateZ(-Math.PI / 2), 'white', { plain: true, opacity: 0.12, side: 'double', cast: false }); cap.material = cap.material.clone(); take(cap); return { r, cap, live: false }; });
  const blue = s.tone('#9cc9ff'), amber = s.tone('#ffb457'), log = []; let clock = 0, now = 0, wait = 0, hunting = false, caught = false, mine = false, flapT = 0, seen = null;
  const send = (kind, x, amp, d) => { const a = arcs.find((q) => !q.live); if (a) Object.assign(a, { live: true, kind, x, amp, d, t: 0, done: false }); };
  s.label('call', on(() => { const a = arcs.find((q) => q.live && q.kind === 1); return a && !caught && [a.x + a.t * SOUND * M, B0[1] + 0.85, 0]; }), { side: 'top', plain: true }); s.label('echo', on(() => { const a = arcs.find((q) => q.live && q.kind === -1); return a && !caught && [a.x - a.t * SOUND * M, B0[1] - 0.75, 0]; }), { side: 'bottom', plain: true });
  s.anchor('moth', on(() => [mothX(), B0[1] + 0.05, 0.1])); s.anchor('mouth', on(() => [B0[0] + 0.82, B0[1] + 0.1, 0.05])); s.anchor('ear', on(() => [B0[0] + 0.52, B0[1] + 0.5, 0.14]));
  s.anchor('call', on(() => [(BX() + mothX()) / 2, B0[1] + 0.35, 0.1])); s.anchor('echo', on(() => [(BX() + mothX()) / 2, B0[1] - 0.3, 0.1]));
  const ms = (d) => (2 * d / SOUND) * 1000;
  return {
    root,
    moved() { if (mine) return; hunting = caught = false; },
    hunt() { mine = true; s.set('dist', 1.2); mine = false; hunting = true; caught = false; wait = 0; seen = 1.2; },
    update(dt, t) {
      const real = dt / SLOW; now += real; wait -= real;
      if (hunting) { seen = Math.max(0, seen - CLOSING * real); if (seen <= 0.02) { hunting = false; caught = true; seen = 0.1; } mine = true; s.set('dist', Math.max(0.1, seen)); mine = false; }
      const d = hunting ? Math.max(0.03, seen) : p.dist; if (wait <= 0 && !caught) { wait = gap(d) / 1000; send(1, BX() - 0.05, 1, d); log.push([now, 1]); }
      for (const a of arcs) {
        if (a.live) { a.t += real; const r = a.t * SOUND * M, far = mothX() - BX(); if (a.kind === 1) { if (!a.done && r >= far) { a.done = true; send(-1, mothX(), clamp(0.95 - 0.13 * a.d, 0.25, 0.9), a.d); } if (r > far + 1.6) a.live = false; } else if (a.x - r <= BX()) { a.live = false; log.push([now, -1]); } }
        a.r.show(a.live); a.cap.visible = a.live; if (!a.live) continue;
        const r = Math.max(0.02, a.t * SOUND * M), n = 18, span = 0.62, col = a.kind === 1 ? blue : amber, pts = []; for (let i = 0; i <= n; i++) { const q = -span + (2 * span * i) / n; pts.push([a.x + a.kind * r * Math.cos(q), B0[1] + 0.08 + r * Math.sin(q), 0]); }
        a.r.set(pts, a.kind === 1 ? 0.028 : 0.018 + 0.012 * a.amp); a.r.tint(col); a.cap.position.set(a.x, B0[1] + 0.08, 0); a.cap.scale.set(a.kind * r, r, r); a.cap.material.color.copy(col); a.cap.material.opacity = (a.kind === 1 ? 0.13 : 0.1 * a.amp) * (1 - 0.4 * smooth(r, 2, 7));
      }
      while (log.length && log[0][0] < now - 0.25) log.shift();
      flapT += dt * (caught ? 3 : 1.15); const f = 0.15 + 0.6 * Math.sin(flapT); bat.flap(f); bat.position.y = B0[1] - 0.07 * Math.sin(flapT); bat.rotation.z = 0.05 + 0.04 * Math.cos(flapT);
      moth.visible = !caught; moth.position.set(mothX(), B0[1] + 0.1 * Math.sin(t * 1.3), 0.12 * Math.sin(t * 0.9)); moth.rotation.y = 0.5 + 0.2 * Math.sin(t * 0.7); moth.flap(0.5 + 0.75 * Math.sin(t * 3.2));
      if ((clock -= dt) < 0) { clock = 0.12; const e = ms(d), dB = -40 * Math.log10(d) - 2 * SOAK * (d - 1), k = 10 ** (Math.abs(dB) / 10); s.read('a', caught ? '—' : e < 10 ? `${fmt(e, 1)} thousandths of a second` : `${fmt(e)} thousandths of a second`); s.read('b', caught ? 'none' : `${fmt(1000 / gap(d))} a second`); s.read('c', caught ? '—' : Math.abs(dB) < 0.5 ? 'the same' : `${k > 999 ? fmt(Math.round(k / 100) * 100) : k >= 10 ? fmt(Math.round(k)) : fmt(k, 1)} times ${dB > 0 ? 'stronger' : 'weaker'}`); s.read('d', caught ? 'The bat has the moth' : hunting ? (d > 0.45 ? 'The bat closes in' : 'The final buzz') : d > 3.5 ? 'It searches' : 'It listens to the moth'); }
    },
    chart(ctx, w, h, c) {
      const x0 = 66, W = w - x0 - 16, span = 0.25; for (const [y, name, kind, col] of [[36, 'calls', 1, c.cold], [82, 'echoes', -1, c.warn]]) { ctx.fillStyle = c.rule; ctx.fillRect(x0, y + 17, W, 1); label(ctx, name, x0 - 8, y + 6, { color: c.ink, size: 12, align: 'right' }); ctx.fillStyle = col; for (const [t, k] of log) if (k === kind) ctx.fillRect(x0 + W * (1 - (now - t) / span) - 1.5, y - 15, 3, 32); }
      label(ctx, 'the last quarter of a second', x0 + W, h - 8, { color: c.muted, size: 11, align: 'right' }); void rand;
    },
  };
}

// ---------- the snake ----------

/** Tube along points whose radius changes; uv.x runs along the body, for the painted pattern. */
function tapered(T, pts, radius, seg, sides = 18) {
  const curve = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)), false, 'centripetal'), g = new T.TubeGeometry(curve, seg, 1, sides), a = g.attributes.position, c = new T.Vector3(), v = new T.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const r = radius(i / seg); for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; v.fromBufferAttribute(a, k).sub(c).multiplyScalar(r).add(c); a.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); const nn = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + 0.5 * nn.getY(i)); return { g, curve }; // v: 1 on the back, 0 on the belly
}

function warm(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(6);
  take(s.disc(16, '#6a5742', { rough: 1, tex: 'soil', texSize: 2.4 }), 0, 0, -3); for (let i = 0; i < 26; i++) { const a = rand.range(0, TAU), r = rand.range(3.6, 9); const m = s.blob(rand.range(0.1, 0.42), i % 3 ? 'rock' : '#7c6b58', { bump: 0.3, seed: i + 1, seg: 3, squash: [1.3, 0.65, 1] }); take(m, Math.cos(a) * r, 0.04, -Math.abs(Math.sin(a) * r) - 1.4); }
  for (const [x, z, k] of [[-5.6, -4, 1.7], [6.2, -5, 1.4], [2.6, -7, 1.9]]) { const g = s.group(); for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, m = s.mesh(new THREE.ConeGeometry(0.05, 1.1, 5).translate(0, 0.5, 0), '#7f8d55', { cast: false }); m.rotation.set(Math.sin(a) * rand.range(0.2, 0.7), 0, Math.cos(a) * rand.range(0.2, 0.7)); g.add(m); } g.scale.setScalar(k); take(g, x, 0, z); }
  // Rattlesnake: a flat coil and a raised neck. Dark diamonds with a pale edge along the back.
  const pattern = (n, w = 1024) => s.paint(w, 128, (ctx, W, H) => { ctx.fillStyle = '#b79a6d'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { ctx.fillStyle = i % 2 ? 'rgba(90,65,40,.16)' : 'rgba(255,235,195,.14)'; ctx.fillRect(rand() * W, rand() * H, 5, 4); } const cell = W / n; for (let i = 0; i < n; i++) for (const [y, f] of [[0, 2.6], [H * 0.56, 0.8]]) { const x = (i + (y ? 1 : 0.5)) * cell; for (const [k, col] of [[1.12, '#ead7a8'], [0.98, '#4f3826'], [0.6, '#8a6a45']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - cell * (y ? 0.25 : 0.5) * k, y); ctx.lineTo(x, y - H * 0.14 * f * k); ctx.lineTo(x + cell * (y ? 0.25 : 0.5) * k, y); ctx.lineTo(x, y + H * 0.14 * f * k); ctx.fill(); } } });
  const X0 = -3.2, coil = []; for (let i = 0; i <= 62; i++) { const u = i / 62, a = u * TAU * 2.45 + 2.2, r = lerp(1.42, 0.5, u); coil.push([X0 + Math.cos(a) * r, 0.2 + 0.42 * smooth(u, 0.35, 1), Math.sin(a) * r * 0.86]); } const last = coil.at(-1);
  const body = tapered(THREE, coil, (u) => 0.06 + 0.16 * smooth(u, 0, 0.3), s.low ? 160 : 300); take(s.textured(body.g, pattern(26, 2048), { rough: 0.6 }));
  const rattle = s.group(); for (let i = 0; i < 6; i++) rattle.add(s.ball(0.085 - i * 0.008, '#c9ae7a', { at: [0, i * 0.085, 0], seg: 18 })); take(rattle, coil[0][0], coil[0][1] + 0.05, coil[0][2]); rattle.rotation.set(0.5, 0, 0.4);
  const neckMat = pattern(7, 512), neck = s.textured(new THREE.SphereGeometry(0.1, 8, 6), neckMat, { rough: 0.6 }); take(neck);
  const head = s.group(); take(head); head.add(s.sculpt([{ limb: [[-0.3, 0.02, 0], [-0.05, 0.03, 0]], r: [0.15, 0.2] }, { ball: [0.0, 0.02, 0.15], r: [0.23, 0.14, 0.14] }, { ball: [0.0, 0.02, -0.15], r: [0.23, 0.14, 0.14] }, { limb: [[0.1, 0.03, 0], [0.52, 0.0, 0]], r: [0.21, 0.13], flat: [1, 0.86, 1] }, { limb: [[0.05, -0.1, 0], [0.5, -0.09, 0]], r: [0.17, 0.1], flat: [1, 0.55, 1] }, ...[1, -1].flatMap((k) => [{ ball: [0.395, 0.0, k * 0.185], r: [0.052, 0.046, 0.075], cut: true, melt: 0.012 }, { ball: [0.585, 0.045, k * 0.085], r: 0.02, cut: true, melt: 0.008 }, { limb: [[0.12, 0.15, k * 0.13], [0.33, 0.13, k * 0.13]], r: [0.045, 0.035], melt: 0.03 }]), { limb: [[-0.05, -0.085, 0.3], [0.45, -0.065, 0.19]], r: [0.012, 0.012], cut: true, melt: 0.008 }], '#a98a5e', { cell: 0.019, melt: 0.05, rough: 0.6 }));
  for (const k of [1, -1]) { const eye = s.ball(0.056, '#e0b23c', { at: [0.215, 0.07, k * 0.166], rough: 0.1, seg: 22 }), slit = s.ball(0.03, 'black', { at: [0.224, 0.07, k * 0.2], seg: 14, plain: true }); slit.scale.set(0.35, 1.35, 0.8); head.add(eye, slit, s.disc(0.05, '#6b3f38', { rot: [0, k > 0 ? 0 : Math.PI, 0], at: [0.395, 0.0, k * 0.106], side: 'double' }), s.disc(0.04, '#c98474', { rot: [0, k > 0 ? 0 : Math.PI, 0], at: [0.395, 0.0, k * 0.122], side: 'double', opacity: 0.6 })); }
  const tongue = s.group(s.tube([[0.56, -0.06, 0], [0.75, -0.06, 0], [0.9, -0.03, 0]], 0.012, '#2a1d1d'), s.tube([[0.9, -0.03, 0], [0.98, 0.0, 0.03], [1.05, 0.03, 0.06]], 0.008, '#2a1d1d'), s.tube([[0.9, -0.03, 0], [0.98, 0.0, -0.03], [1.05, 0.03, -0.06]], 0.008, '#2a1d1d')); head.add(tongue);
  // Mouse, about twice as large as the scale would ask for.
  const mouse = s.group(); mouse.add(s.sculpt([{ ball: [0.02, 0.17, 0], r: [0.22, 0.165, 0.15] }, { ball: [-0.14, 0.15, 0], r: [0.13, 0.12, 0.11] }, { limb: [[-0.2, 0.15, 0], [-0.36, 0.1, 0]], r: [0.09, 0.03] }, ...[1, -1].flatMap((k) => [{ ball: [-0.17, 0.27, k * 0.085], r: [0.02, 0.065, 0.06], melt: 0.015 }, { limb: [[-0.1, 0.07, k * 0.07], [-0.14, 0.015, k * 0.08]], r: [0.03, 0.02] }, { limb: [[0.14, 0.07, k * 0.09], [0.06, 0.015, k * 0.1]], r: [0.05, 0.022] }])], '#9b8470', { cell: 0.018, melt: 0.04, rough: 0.95 }), s.tube([[0.22, 0.1, 0], [0.42, 0.05, 0.06], [0.62, 0.04, -0.04], [0.8, 0.05, 0.03]], 0.014, '#c79a86'), s.ball(0.016, 'pink', { at: [-0.385, 0.1, 0] }), ...[1, -1].map((k) => s.ball(0.019, 'black', { at: [-0.265, 0.165, k * 0.055], rough: 0.1 }))); take(mouse); const halo = s.glow('#ff7a3c', 1.7, { opacity: 0.3 }); take(halo);
  // Board: the calculated picture on the membrane, 50 degrees to every side.
  const BW = 2.9, BH = 2.0, BP = [2.0, 3.0, -1.9], N = 58, K = 40, tex = s.paint(N, K, () => {}), screen = s.textured(new THREE.PlaneGeometry(BW, BH), tex, { plain: true }); take(screen, BP[0], BP[1], BP[2] + 0.06); take(s.box(BW + 0.22, BH + 0.22, 0.1, 'darkwood', { r: 0.03 }), ...BP); for (const x of [-1.1, 1.1]) take(s.cyl(0.05, BP[1], 'darkwood'), BP[0] + x, BP[1] / 2 - 0.6, BP[2] - 0.08);
  s.label('what the heat pit gets', on(() => [BP[0], BP[1] + 1.12, BP[2]]), { side: 'top', plain: true }); const ruler = s.rope(2, '#e8dcc0', { r: 0.014, plain: true, cast: false }); root.add(ruler.bodies.mesh, ruler.joints.mesh); const far = s.label('', on(() => [(tip.x + mx()) / 2, 0.14, 0.9]), { side: 'bottom' });
  const tip = new THREE.Vector3(-1.95, 1.3, 0.1), mx = () => tip.x + 0.55 + p.away * S5; let lunge = 0, dir = 0, hold = 0, hitIt = false, clock = 0, drawn = '', shape = '';
  const paint = (q) => { const key = `${p.away}|${p.air}|${p.hole}`; if (key === drawn) return; drawn = key; const ctx = tex.image.getContext('2d'), im = ctx.createImageData(N, K), stops = [[0, 18, 16, 40], [0.22, 74, 22, 92], [0.48, 178, 44, 76], [0.75, 240, 130, 40], [1, 255, 236, 170]]; for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) { const ax = ((i + 0.5) / N - 0.5) * 100 * DEG, ay = ((j + 0.5) / K - 0.55) * 69 * DEG, I = q.E * Math.exp(-(ax * ax + ay * ay) / (1.1 * q.wide * q.wide)), u = clamp((I / NOTICE) ** 0.6 / 2.4 + 0.03, 0, 1), n = Math.max(1, stops.findIndex((v) => v[0] >= u)), A = stops[n - 1], B = stops[n], f = (u - A[0]) / (B[0] - A[0]); im.data.set([1, 2, 3].map((k) => A[k] + (B[k] - A[k]) * f).concat(255), (j * N + i) * 4); } ctx.putImageData(im, 0, 0); tex.needsUpdate = true; };
  s.anchor('hollow', on(() => head.localToWorld(new THREE.Vector3(0.395, 0.0, 0.17)))); s.anchor('membrane', on(() => head.localToWorld(new THREE.Vector3(0.395, 0.0, 0.13)))); s.anchor('mouse', on(() => [mouse.position.x, 0.25, 0.15])); s.anchor('board', on(() => [BP[0], BP[1] - 0.05, BP[2] + 0.1]));
  return {
    root, rest() { lunge = dir = hold = 0; hitIt = false; }, strike() { lunge = 0; dir = 1; hold = 0; hitIt = false; },
    update(dt, t) {
      const q = heatOf(p), sees = q.E >= NOTICE; paint(q);
      if (dir > 0 && !sees) dir = 0; if (dir) { lunge = clamp(lunge + dir * dt * (dir > 0 ? 5 : 0.8), 0, 1); if (lunge >= 1) { dir = 0; hold = 0; hitIt = p.away <= REACH; } } else if (lunge > 0 && (hold += dt) > (hitIt ? 60 : 1)) dir = -1;
      const span = Math.min(p.away, REACH) * S5, sway = 0.03 * Math.sin(t * 0.8), H = [-1.95 + span * lunge, lerp(1.3 + sway, 0.42, lunge), 0.1];
      const key = `${H[0].toFixed(2)}|${H[1].toFixed(3)}`; if (key !== shape) { shape = key; const pts = [last, [last[0] + 0.15, last[1] + 0.12, last[2] + 0.25], [X0 + 0.55 + 0.25 * lunge, lerp(0.85, 0.72, lunge), 0.38], [lerp(X0 + 0.2, lerp(X0 + 0.9, H[0] - 0.9, 0.5), lunge), lerp(1.24, 0.75, lunge), 0.2 - 0.1 * lunge], [H[0] - 0.62, H[1] + 0.04, 0.1], [H[0] - 0.2, H[1] + 0.01, 0.1]], g = tapered(THREE, pts, (u) => 0.22 - 0.07 * smooth(u, 0.55, 1), 60); neck.geometry.dispose(); neck.geometry = g.g; }
      head.position.set(...H); head.rotation.z = -0.1 - 0.12 * lunge; tongue.visible = !lunge && (t % 3.2) < 0.55; tongue.scale.y = 1 + 2 * Math.sin(t * 24); rattle.rotation.z = 0.4 + (sees ? 0.1 * Math.sin(t * 40) * (s.calm ? 0 : 1) : 0);
      mouse.position.set(mx() + 0.32, 0, 0.1); mouse.rotation.y = 0.25 * Math.sin(t * 0.6) + (hitIt ? 0.6 : 0); mouse.position.y = hitIt ? 0.06 : 0; halo.position.set(mx() + 0.32, 0.2, 0.1); halo.material.opacity = clamp((fur(p.air) - p.air) / 30, 0, 0.4);
      const a = [tip.x + 0.55, 0.05, 0.9], b = [mx(), 0.05, 0.9]; ruler.set([a, b]); far.set(`${fmt(p.away * 100)} cm`);
      if ((clock -= dt) < 0) { clock = 0.12; const d = fur(p.air) - p.air; s.read('a', d < 0.5 ? 'hardly any warmer' : `${fmt(d, d < 3 ? 1 : 0)} °C warmer`); s.read('b', `warmed by ${fmt((q.E / LOSS) * 1000, 1)} thousandths of a °C`); s.read('c', q.wide < 0.12 ? 'fairly sharp' : q.wide < 0.25 ? 'blurred' : 'very blurred'); s.read('d', hitIt ? 'The snake has the mouse' : !sees ? 'Too faint: the snake does not notice it' : p.away > REACH ? 'Noticed, but out of reach' : 'Noticed, and within reach'); }
    },
    chart(ctx, w, h, c) {
      const x0 = 62, W = w - x0 - 16, H = h - 36, X = (d) => x0 + ((d - 0.2) / 1) * W, top = 40, Y = (mk) => 10 + H * (1 - Math.sqrt(Math.min(1, mk / top))); ctx.strokeStyle = c.rule; ctx.strokeRect(x0 + 0.5, 10.5, W, H); ctx.strokeStyle = c.hot; ctx.lineWidth = 2.6; ctx.beginPath(); for (let i = 0; i <= 80; i++) { const d = 0.2 + i / 80, mk = (heatOf({ ...p, away: d }).E / LOSS) * 1000; ctx[i ? 'lineTo' : 'moveTo'](X(d), Y(mk)); } ctx.stroke();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, Y(3)); ctx.lineTo(x0 + W, Y(3)); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'needed to notice', x0 + W - 6, Y(3) - 5, { color: c.muted, size: 11, align: 'right' }); const mk = (heatOf(p).E / LOSS) * 1000; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(p.away), Y(mk), 5, 0, TAU); ctx.fill();
      label(ctx, 'warming', x0 - 6, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'none', x0 - 6, 10 + H, { color: c.muted, size: 11, align: 'right' }); label(ctx, '20 cm', x0, h - 9, { color: c.muted, size: 11 }); label(ctx, 'distance of the mouse, up to 120 cm', x0 + W, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- the robin ----------

function magnet(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(21);
  const C = [-1.75, 0, 0], TOP = 1.0, R = 1.75; // north is to the left (−x), so that the tilt of the field is seen from the side
  take(s.cyl(R + 0.55, 0.16, 'wood', { at: [C[0], TOP - 0.08, 0] })); take(s.cyl(0.5, TOP - 0.16, 'darkwood', { top: 0.3, at: [C[0], (TOP - 0.16) / 2, 0] })); take(s.cyl(1.0, 0.1, 'darkwood', { at: [C[0], 0.05, 0] })); take(s.disc(R, '#e9e2d0', { at: [C[0], TOP + 0.006, 0] }));
  take(s.cyl(R, 0.5, 'glass', { open: true, side: 'double', opacity: 0.16, rough: 0.1, at: [C[0], TOP + 0.25, 0] })); for (const y of [0.0, 0.5]) take(s.ring(R, 0.02, 'steel', { rot: [Math.PI / 2, 0, 0], at: [C[0], TOP + y, 0] }));
  const sky = s.ground(0); root.add(sky);
  // Robin: brown back, orange breast and face.
  const robin = bird(s, { size: 2.3, name: '#93795a' }).fold(true); robin.add(s.sculpt([{ ball: [0.155, -0.012, 0], r: [0.058, 0.084, 0.08] }, { ball: [0.235, 0.056, 0], r: [0.056, 0.046, 0.056], melt: 0.05 }, { ball: [0.2, 0.108, 0], r: [0.07, 0.034, 0.08], cut: true, melt: 0.01 }], '#e0712a', { cell: 0.0095, melt: 0.03, rough: 0.85 })); take(robin, C[0], TOP + 0.33, 0);
  const lamp = s.glow('#ffe9b8', 3.4, { opacity: 0.2 }); take(lamp, C[0], TOP + 1.4, -0.6);
  // Field line through the cage, a compass beside it, and the letters of the directions.
  const lines = [-0.62, 0, 0.62].map((z) => { const a = s.arrow('#7fb6ff', { r: z ? 0.02 : 0.034, plain: true }); root.add(a); return { a, z }; }), dial = compass(s, { r: 0.42 }); take(dial, C[0] - 0.2, TOP + 0.04, R + 0.02); dial.rotation.x = 0.3; take(s.box(1.0, 0.08, 0.7, 'wood', { at: [C[0] - 0.2, TOP - 0.09, R + 0.1] }));
  for (const [t, x, z] of [['north', -R - 0.3, 0], ['south', R + 0.3, 0]]) s.label(t, on(() => [C[0] + x, TOP + 0.02, z]), { side: 'bottom', plain: true });
  const MARKS = 120, dots = take(s.many('ball', MARKS, '#ffb457', { r: 0.045, cast: false })), mean = s.arrow('#ffb457', { r: 0.04 }); root.add(mean);
  // The Earth with its field lines and the place of the experiment.
  const G = [3.45, 2.35, -0.8], GR = 1.35, ball = globe(s, { r: GR }); take(ball, ...G); ball.rotation.y = 1.45; for (const L of [1.35, 1.75, 2.5]) for (const k of [1, -1]) { const edge = Math.acos(Math.sqrt(1 / L)), pts = []; for (let i = 0; i <= 26; i++) { const q = -edge + (2 * edge * i) / 26, r = GR * L * Math.cos(q) ** 2; pts.push([G[0] + k * r * Math.cos(q), G[1] + r * Math.sin(q), G[2]]); } take(s.tube(pts, 0.012, '#7fb6ff', { plain: true, cast: false })); }
  const pin = s.ball(0.075, '#ffb457', { plain: true }); take(pin); const arrow = s.arrow('#ffffff', { r: 0.026, plain: true }); root.add(arrow); take(s.cyl(0.5, 0.1, 'darkwood', { at: [G[0], 0.05, G[2]] })); take(s.cyl(0.05, 1.0, 'darkwood', { at: [G[0], 0.5, G[2]] }));
  s.anchor('line', on(() => lines[1].a.visible && [lerp(C[0], lines[1].a.tip.x, 0.55), lerp(TOP + 0.45, lines[1].a.tip.y, 0.55), 0])); s.anchor('marks', on(() => spot)); s.anchor('needle', on(() => [C[0] - 0.2, TOP + 0.1, R + 0.05])); s.anchor('robin', on(() => [robin.position.x, robin.position.y + 0.15, 0.1])); s.anchor('pin', on(() => pin.position)); s.anchor('poles', on(() => [G[0], G[1] + GR * 1.0, G[2] + 0.1]));
  let hops = [], due = 0.4, face = 0, jump = 1, clock = 0, spot = [C[0] + R, TOP + 0.2, 0], sumX = 0, sumZ = 0; const shown = { n: 0, d: 0 };
  /** North and down part of the field in the cage, and the angle that the robin prefers (0 = towards the south, +x). */
  const model = () => { const f = p.lat * DEG; let n = Math.cos(f), d = 2 * Math.sin(f); if (p.field === 'swap') { n = -n; d = -d; } if (p.field === 'tilt') d = -d; const l = Math.hypot(n, d), dip = Math.atan2(d, Math.abs(n)), pole = Math.sign(n * d), sure = p.red ? 0 : 2.6 * Math.abs(Math.sin(2 * dip)) ; const northward = (p.season === 'spring' ? 1 : -1) * pole; return { n: n / l, d: d / l, dip, sure, aim: northward > 0 ? Math.PI : 0 }; };
  // A direction from the von Mises distribution, the round sister of the bell curve.
  const draw = (mu, k) => { if (k < 0.05) return rand.range(0, TAU); for (let i = 0; i < 60; i++) { const a = rand.range(-Math.PI, Math.PI); if (rand() < Math.exp(k * (Math.cos(a) - 1))) return mu + a; } return mu; };
  const start = () => { hops = []; sumX = sumZ = 0; due = 0.4; };
  return {
    root, start,
    update(dt, t) {
      const q = model(); due -= dt; jump = Math.min(1, jump + dt * 3.4);
      if (due <= 0 && hops.length < MARKS) { const a = draw(q.aim, q.sure); due = 0.17; hops.push(a); sumX += Math.cos(a); sumZ += Math.sin(a); if (hops.length % 4 === 1) { face = a; jump = 0; } if (Math.cos(a - q.aim) > 0.5) spot = [C[0] + Math.cos(a) * (R + 0.12), TOP + 0.12, Math.sin(a) * (R + 0.12)]; }
      const out = Math.sin(Math.PI * jump), turn = Math.atan2(Math.sin(-face - robin.rotation.y), Math.cos(-face - robin.rotation.y)); robin.rotation.y += turn * Math.min(1, dt * 14); robin.position.set(C[0] + Math.cos(face) * 0.75 * out, TOP + 0.33 + 0.24 * out, Math.sin(face) * 0.75 * out);
      const bins = new Map(); hops.forEach((a, i) => { const b = Math.round((((a % TAU) + TAU) % TAU) / (TAU / 48)) % 48, k = bins.get(b) || 0; bins.set(b, k + 1); const r = R + 0.1 + k * 0.085, w = (b / 48) * TAU; dots.at(i, C[0] + Math.cos(w) * Math.min(r, R + 1.1), TOP + 0.05, Math.sin(w) * Math.min(r, R + 1.1), 1); }); dots.show(hops.length).done();
      const n = hops.length || 1, len = Math.hypot(sumX, sumZ) / n; mean.set([C[0], TOP + 0.03, 0], [C[0] + (sumX / n) * R * 0.95, TOP + 0.03, (sumZ / n) * R * 0.95]); mean.visible = hops.length > 8 && len > 0.12;
      const k = 1.7, low = Math.min(k, 0.72 / Math.max(0.01, Math.abs(shown.d))); shown.n += (q.n - shown.n) * Math.min(1, dt * 5); shown.d += (q.d - shown.d) * Math.min(1, dt * 5); for (const { a, z } of lines) { const f = z ? 0.8 : 1; const up = shown.d > 0 ? k * f : low, dn = shown.d > 0 ? low : k * f; a.set([C[0] + shown.n * up, TOP + 0.78 + shown.d * up, z * 1.6 - 0.3], [C[0] - shown.n * dn, TOP + 0.78 - shown.d * dn, z * 1.6 - 0.3]); }
      dial.point((shown.n >= 0 ? -1 : 1) * (Math.PI / 2) + 0.03 * Math.sin(t * 3)); lamp.material.color.set(p.red ? '#ff4a3a' : '#ffe9b8'); lamp.material.opacity = p.red ? 0.5 : 0.2;
      const f = p.lat * DEG, P0 = [G[0] - GR * 1.01 * Math.cos(f), G[1] + GR * 1.01 * Math.sin(f), G[2]]; pin.position.set(...P0); const down = [Math.cos(f), -Math.sin(f)], north = [Math.sin(f), Math.cos(f)], bn = Math.cos(f), bd = 2 * Math.sin(f), l = Math.hypot(bn, bd); arrow.set([P0[0] - ((bn * north[0] + bd * down[0]) / l) * 0.45, P0[1] - ((bn * north[1] + bd * down[1]) / l) * 0.45, G[2] + 0.05], [P0[0] + ((bn * north[0] + bd * down[0]) / l) * 0.45, P0[1] + ((bn * north[1] + bd * down[1]) / l) * 0.45, G[2] + 0.05]);
      if ((clock -= dt) < 0) { clock = 0.15; const deg = Math.abs(q.dip) / DEG; s.read('a', deg < 1 ? 'level' : `${fmt(deg)}° ${(q.d > 0) === (q.n > 0) ? 'down towards north' : 'down towards south'}`); s.read('b', `to the ${q.n > 0 ? 'north' : 'south'}`); s.read('c', hops.length < 12 ? 'too few hops yet' : len < Math.max(0.3, 1.8 / Math.sqrt(hops.length)) ? 'in all directions' : `mostly to the ${sumX > 0 ? 'south' : 'north'}`); s.read('d', `${hops.length}`); }
    },
    chart(ctx, w, h, c) {
      const names = ['north', 'east', 'south', 'west'], at = [Math.PI, Math.PI * 1.5, 0, Math.PI / 2], n = 16, x0 = 20, W = w - 40, H = h - 34, count = new Array(n).fill(0); for (const a of hops) count[Math.floor((((a - Math.PI + TAU / n / 2) % TAU) + TAU * 2) % TAU / (TAU / n))]++; const top = Math.max(8, ...count); count.forEach((v, i) => { ctx.fillStyle = c.warn; const hh = (v / top) * (H - 8); ctx.fillRect(x0 + (W * (i + 0.12)) / n, 10 + H - hh, (W * 0.76) / n, hh); }); ctx.fillStyle = c.rule; ctx.fillRect(x0, 10 + H, W, 1); void at; names.forEach((k, i) => label(ctx, k, x0 + (W * (i * 4 + 0.5)) / n, h - 8, { color: c.muted, size: 11, align: 'center' })); label(ctx, 'hops in each direction', w - 20, 20, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
