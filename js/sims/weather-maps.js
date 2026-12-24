// Reading a weather map: why the wind circles a low instead of blowing into it, what a cold front does when it passes,
// and what the lines on the map are. Three scenes: the map from above, one air parcel with its forces, a slice through a front.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { house, tree, cloud } from '../sim/props.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180, smooth = (x, a = 0, b = 1) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

const OMEGA = 7.292e-5, RHO = 1.2, STEP = 400; // turn of the Earth per second, density of air at the ground, 4 hectopascal between isobars, in pascal
// The drag is chosen so that the wind crosses the isobars by the measured angle: about 30° over land, about 10° over water, more in hills.
const TILT = { sea: 10, land: 30, hills: 45 };
const feels = (v) => (v < 12 ? 'a light breeze' : v < 29 ? 'a moderate breeze' : v < 39 ? 'a fresh breeze' : v < 62 ? 'a strong wind' : v < 89 ? 'a gale' : v < 118 ? 'a storm' : 'a hurricane'); // km/h, after Beaufort
const slant = (a) => (Math.abs(a) < 1 ? 'along the lines' : `${fmt(Math.abs(a))}° across the lines${a < 0 ? ', back outwards' : ''}`);
const fOf = (lat) => 2 * OMEGA * Math.sin(Math.abs(lat) * DEG);
const push = (gap) => STEP / (RHO * gap * 1000); // the push of the pressure, m/s² , for isobars `gap` kilometres apart
/** Steady wind near the ground: speed and the angle by which it crosses the isobars, for a straight or a curved flow. */
function windAt(p) {
  const f = fOf(p.lat), k = f * Math.tan(TILT[p.ground] * DEG), P = push(p.gap), R = p.mode === 'map' ? 600e3 : 1e12;
  // 0 = P − f·V − k·V − V²/R (the last one only where the flow curves round a low)
  let lo = 0, hi = 120; for (let i = 0; i < 50; i++) { const V = (lo + hi) / 2; if (P - f * V - k * V - (V * V) / R > 0) lo = V; else hi = V; }
  const V = (lo + hi) / 2;
  return { V, geo: P / f, angle: Math.atan2(k * V, f * V + (V * V) / R) / DEG, f, k, P };
}

export default {
  id: 'weather-maps',
  label: 'A weather map on a table: closed rings of equal pressure around a low, with arrows of wind that circle it',
  mood: 'sky',
  shadow: 7,
  views: {
    home: { from: [0.2, 7.0, 8.2], at: [0, 1.6, 0] },
    low: { from: [-1.6, 4.6, 4.6], at: [-1.9, 1.5, -0.3] },
    high: { from: [2.2, 4.8, 5.2], at: [2.2, 1.5, 0.3] },
    forces: { from: [0.4, 6.0, 5.6], at: [0, 2.0, 0] },
    turn: { from: [-0.1, 5.4, 5.2], at: [-0.1, 2.0, 0.3] },
    front: { from: [0.3, 3.2, 12.0], at: [0.2, 2.1, 0] },
    town: { from: [2.0, 2.7, 6.4], at: [2.1, 2.0, 0.3] },
    wedge: { from: [0.2, 3.0, 7.4], at: [-0.2, 2.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'map', options: [{ value: 'map', label: 'The map from above', view: 'home' }, { value: 'forces', label: 'One parcel of air', view: 'forces' }, { value: 'front', label: 'A front goes past', view: 'front' }] },
    gap: { label: 'Isobars this far apart', min: 60, max: 600, step: 20, value: 200, unit: 'km', digits: 0, when: (p) => p.mode !== 'front' },
    ground: { label: 'Ground below', value: 'land', options: [{ value: 'sea', label: 'Open sea' }, { value: 'land', label: 'Flat land' }, { value: 'hills', label: 'Hills' }], when: (p) => p.mode !== 'front' },
    lat: { label: 'Latitude', min: -70, max: 70, step: 5, value: 50, format: (v) => (Math.abs(v) < 2.5 ? 'the equator' : `${fmt(Math.abs(v))}° ${v > 0 ? 'north' : 'south'}`), when: (p) => p.mode !== 'front' },
    spin: { label: 'The Earth turns', value: true, when: (p) => p.mode === 'forces' },
    kind: { label: 'Kind of front', value: 'cold', options: [{ value: 'cold', label: 'Cold front' }, { value: 'warm', label: 'Warm front' }], when: (p) => p.mode === 'front' },
    hour: { label: 'Hours', min: 0, max: 12, step: 0.25, value: 2, unit: 'h', digits: 2, when: (p) => p.mode === 'front' },
  },
  actions: { blow: { label: 'Let the air go', primary: true }, pass: 'Let the front pass', again: 'Start again' },
  readouts: {
    a: { map: 'Push of the pressure', forces: 'Push of the pressure', front: 'Where the front is' },
    b: { map: 'Wind without friction', forces: 'Turn of the Earth', front: 'Temperature in the town' },
    c: { map: 'Wind at the ground', forces: 'Friction of the ground', front: 'Air pressure there' },
    d: { map: 'It crosses the isobars by', forces: 'The parcel now', front: 'What it is like outside' },
  },
  notes: {
    low: { title: 'The low', text: 'Air rises in the middle. Rising air cools, its water turns to cloud, and it rains.' },
    high: { title: 'The high', text: 'Here the air sinks, warms as it sinks, and the clouds dissolve. Fair weather.' },
    isobar: { title: 'Lines of equal pressure', text: 'Each ring is 4 hectopascal from the next. Close together means a strong push, and a strong wind.' },
    pgf: { title: 'The push', text: 'Air is pushed from high pressure towards low pressure, straight across the lines.' },
    cor: { title: 'The turn of the Earth', text: 'The ground turns under the moving air. To the right in the north, to the left in the south.' },
    drag: { title: 'Friction', text: 'The ground holds the lowest air back. Slower air is turned less, so it slides inwards.' },
    nose: { title: 'The cold nose', text: 'Heavy cold air pushes under the warm air like a wedge and lifts it.' },
    vane: { title: 'The town', text: 'Thermometer, barometer and wind vane. Their traces are drawn below.' },
  },
  anchors: ['parcel', 'path', 'cloudtop', 'rain', 'warm', 'table', 'scene', 'red', 'yellow', 'pgf', 'cor', 'drag', 'nose', 'vane'],
  chart: { height: 146, label: 'Wind against the gap between the isobars, or what the town measures while the front goes past' },

  build(s) {
    const { p } = s, scenes = { map: chartTable(s), forces: parcel(s), front: slice(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        blow() { if (p.mode === 'front') s.set('mode', 'forces'); scenes[p.mode === 'map' ? 'map' : 'forces'].start(); },
        pass() { s.set('mode', 'front'); s.set('hour', 0); s.set('hour', 12); },
        again() { for (const [k, v] of Object.entries({ gap: 200, ground: 'land', lat: 50, spin: true, kind: 'cold', hour: 2 })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the map from above ----------

// The map is 1,350 km wide; one scene unit is 150 km. The low sits on the left, the high on the right.
const U = 150, LOW = [-1.9, -0.3], HIGH = [2.4, 0.4], MW = 9, MD = 6;
/** Pressure in hectopascal at a point of the map, from a low and a high of the same strength. */
const press = (x, z, gap) => { const d1 = Math.hypot(x - LOW[0], z - LOW[1]) * U, d2 = Math.hypot(x - HIGH[0], z - HIGH[1]) * U, k = 4 / gap; return 1013 - 28 * Math.exp(-((d1 / (gap * 2.6)) ** 2)) + 28 * Math.exp(-((d2 / (gap * 2.6)) ** 2)) + 0 * k; };
const slopeAt = (x, z, gap) => { const e = 0.03; return [(press(x + e, z, gap) - press(x - e, z, gap)) / (2 * e), (press(x, z + e, gap) - press(x, z - e, gap)) / (2 * e)]; };

function chartTable(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(3);
  const tex = s.paint(720, 480, () => {}), plate = s.textured(new THREE.PlaneGeometry(MW, MD).rotateX(-Math.PI / 2), tex, { rough: 0.85 }); take(plate, 0, 1.52, 0);
  take(s.box(MW + 0.3, 0.16, MD + 0.3, 'darkwood', { at: [0, 1.42, 0], r: 0.03 })); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) take(s.cyl(0.12, 1.34, 'darkwood'), x * (MW / 2 - 0.5), 0.67, z * (MD / 2 - 0.5));
  // The lines are traced through a coarse grid of pressures: one line for every four hectopascal.
  const draw = () => {
    const ctx = tex.image.getContext('2d'), W = 720, H = 480, NX = 161, NZ = 109;
    ctx.fillStyle = s.c.dark ? '#20262e' : '#f3efe4'; ctx.fillRect(0, 0, W, H);
    const g = new Float32Array(NX * NZ); let lo = 1e9, hi = -1e9;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const v = press((i / (NX - 1)) * MW - MW / 2, (j / (NZ - 1)) * MD - MD / 2, p.gap); g[j * NX + i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    const X = (i) => (i / (NX - 1)) * W, Y = (j) => (j / (NZ - 1)) * H;
    ctx.strokeStyle = s.c.dark ? '#9fb4c9' : '#5b6b7d'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (let v = Math.ceil(lo / 4) * 4; v <= hi; v += 4) {
      ctx.beginPath();
      for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
        const a0 = g[j * NX + i], b0 = g[j * NX + i + 1], c0 = g[(j + 1) * NX + i + 1], d0 = g[(j + 1) * NX + i];
        const mn = Math.min(a0, b0, c0, d0), mx = Math.max(a0, b0, c0, d0);
        if (v < mn || v > mx) continue;
        // Where the line crosses each side of the cell.
        const pts = [];
        if ((a0 - v) * (b0 - v) < 0) pts.push([X(i + (v - a0) / (b0 - a0)), Y(j)]);
        if ((b0 - v) * (c0 - v) < 0) pts.push([X(i + 1), Y(j + (v - b0) / (c0 - b0))]);
        if ((d0 - v) * (c0 - v) < 0) pts.push([X(i + (v - d0) / (c0 - d0)), Y(j + 1)]);
        if ((a0 - v) * (d0 - v) < 0) pts.push([X(i), Y(j + (v - a0) / (d0 - a0))]);
        for (let k = 0; k + 1 < pts.length; k += 2) { ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k + 1][0], pts[k + 1][1]); }
      }
      ctx.stroke();
    }
    tex.needsUpdate = true;
  };
  let drawnGap = -1;
  s.label('low', on(() => [LOW[0] - 0.55, 1.56, LOW[1] + 0.45]), { side: 'center', tone: 'hot' }); s.label('high', on(() => [HIGH[0] + 0.55, 1.56, HIGH[1] + 0.45]), { side: 'center', tone: 'cold' });
  // Arrows of wind on a grid, and two parcels that drift with the wind.
  const G = [], NX = 7, NZ = 5; for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = s.arrow('accent', { r: 0.022 }); root.add(a); G.push({ a, x: -MW / 2 + 0.9 + (i * (MW - 1.8)) / (NX - 1), z: -MD / 2 + 0.7 + (j * (MD - 1.4)) / (NZ - 1) }); }
  const trails = [0, 1].map((i) => { const r = s.rope(70, i ? 'warn' : 'hot', { r: 0.028, plain: true, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return { r, pts: [], x: LOW[0] + (i ? -2.6 : 2.4), z: LOW[1] + (i ? 1.4 : -1.6) }; });
  const balls = [0, 1].map((i) => take(s.ball(0.11, i ? 'warn' : 'hot', { glow: 0.3 })));
  const air = take(cloud(s, { size: 1.5, opacity: 0.85, name: '#c3ccd6' }), LOW[0], 2.5, LOW[1]); const sunny = take(s.ball(0.3, 'sun', { glow: 0.5, plain: true }), HIGH[0], 2.6, HIGH[1]);
  s.anchor('low', on(() => [LOW[0], 1.75, LOW[1]])); s.anchor('high', on(() => [HIGH[0], 1.7, HIGH[1]])); s.anchor('isobar', on(() => [LOW[0] + 1.5, 1.56, LOW[1] + 0.9])); s.anchor('table', on(() => [0, 1.6, 1.6])); s.anchor('red', on(() => balls[0].position)); s.anchor('yellow', on(() => balls[1].position));
  let clock = 0;
  const flow = (x, z) => { const [gx, gz] = slopeAt(x, z, p.gap), g = Math.hypot(gx, gz) || 1e-9, w = windAt(p), t = (90 - w.angle) * DEG * (p.lat < 0 ? -1 : 1); // from the push (towards the low) round to the right in the north, short of a right angle by the friction angle
    const ax = -gx / g, az = -gz / g, c = Math.cos(t), sn = Math.sin(t); return [(ax * c - az * sn) * w.V, (ax * sn + az * c) * w.V]; };
  return {
    root, start() { for (const q of trails) { q.pts = []; q.x = LOW[0] + (q === trails[0] ? 2.4 : -2.6); q.z = LOW[1] + (q === trails[0] ? -1.6 : 1.4); } },
    update(dt, t) {
      if (drawnGap !== p.gap) { drawnGap = p.gap; draw(); }
      const w = windAt(p), scale = 0.55 / Math.max(6, w.V);
      for (const g of G) { const [vx, vz] = flow(g.x, g.z); g.a.set([g.x, 1.56, g.z], [g.x + vx * scale, 1.56, g.z + vz * scale]); }
      for (const [i, q] of trails.entries()) { const [vx, vz] = flow(q.x, q.z); const k = dt * 0.35; q.x += vx * k * 0.06; q.z += vz * k * 0.06; if (Math.hypot(q.x - LOW[0], q.z - LOW[1]) < 0.25 || Math.abs(q.x) > MW / 2 || Math.abs(q.z) > MD / 2) { q.x = LOW[0] + (i ? -2.6 : 2.4); q.z = LOW[1] + (i ? 1.4 : -1.6); q.pts = []; }
        q.pts.push([q.x, 1.58, q.z]); if (q.pts.length > 70) q.pts.shift(); q.r.set(q.pts.length > 1 ? q.pts : [[q.x, 1.58, q.z], [q.x, 1.58, q.z]]); balls[i].position.set(q.x, 1.62, q.z); }
      air.position.set(LOW[0], 2.3 + 0.08 * Math.sin(t * 0.6), LOW[1]); sunny.position.set(HIGH[0], 2.5 + 0.06 * Math.sin(t * 0.8), HIGH[1]);
      if ((clock -= dt) < 0) { clock = 0.15; s.read('a', `${fmt(w.P * 1000, 2)} thousandths of a m/s²`); s.read('b', `${fmt(w.geo * 3.6)} km/h`); s.read('c', `${fmt(w.V * 3.6)} km/h, like ${feels(w.V * 3.6)}`); s.read('d', `${fmt(w.angle)}°, inwards`); }
    },
    chart(ctx, w, h, c) { speedChart(ctx, w, h, c, p); },
  };
}

/** Wind speed against the gap between the isobars, with the reader's setting marked. */
function speedChart(ctx, w, h, c, p) {
  const data = (ground) => Array.from({ length: 60 }, (_, i) => { const gap = 60 + (i * 540) / 59; return [gap, windAt({ ...p, gap, ground }) .V * 3.6]; });
  const { mx, my } = plot(ctx, { x: 62, y: 10, w: w - 78, h: h - 34, c, grid: 3, xmin: 60, xmax: 600, ymin: 0, ymax: 160, series: [{ data: data('sea'), color: c.cold, width: 2.4 }, { data: data('land'), color: c.accent, width: 2.8 }, { data: data('hills'), color: c.muted, width: 2.2 }] });
  const V = windAt(p).V * 3.6; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.gap), my(Math.min(160, V)), 5, 0, TAU); ctx.fill();
  label(ctx, '160 km/h', 56, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 56, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
  label(ctx, 'sea', w - 24, 26, { color: c.cold, size: 12, align: 'right' }); label(ctx, 'land', w - 24, 42, { color: c.accent, size: 12, align: 'right' }); label(ctx, 'hills', w - 24, 58, { color: c.muted, size: 12, align: 'right' });
  for (const g of [100, 200, 400]) label(ctx, `${g} km`, mx(g), h - 9, { color: c.muted, size: 11, align: 'center' });
  label(ctx, 'gap between the isobars', mx(600), h - 9, { color: c.muted, size: 11, align: 'right' });
}

// ---------- one parcel of air ----------

function parcel(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(8);
  const W = 7, D = 4.6, Y = 1.9;
  const tex = s.paint(700, 460, () => {}), plate = s.textured(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), tex, { rough: 0.85 }); take(plate, 0, Y + 0.02, 0);
  take(s.box(W + 0.25, 0.14, D + 0.25, 'darkwood', { at: [0, Y - 0.08, 0], r: 0.03 })); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) take(s.cyl(0.1, Y - 0.15, 'darkwood'), x * (W / 2 - 0.4), (Y - 0.15) / 2, z * (D / 2 - 0.4));
  const SC = 250e3, FAST = 4500; // one unit of the plate is 250 km, and the clock runs 4,500 times faster
  let drawnGap = 0;
  const draw = () => { drawnGap = p.gap; const ctx = tex.image.getContext('2d'), WW = 700, HH = 460, apart = (p.gap * 1000 / SC) * (HH / D); ctx.fillStyle = s.c.dark ? '#20262e' : '#f3efe4'; ctx.fillRect(0, 0, WW, HH); ctx.lineWidth = 3; ctx.strokeStyle = s.c.dark ? '#9fb4c9' : '#5b6b7d';
    for (let y = HH * 0.5 - Math.floor((HH * 0.5 - 6) / apart) * apart; y < HH - 4; y += apart) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WW, y); ctx.stroke(); } tex.needsUpdate = true; };
  draw(); s.lab.on(window, 'themechange', draw);
  s.label('low pressure', on(() => [0.4, Y + 0.05, -D / 2 + 0.2]), { side: 'top', tone: 'hot' }); s.label('high pressure', on(() => [0.4, Y + 0.05, D / 2 - 0.2]), { side: 'bottom', tone: 'cold' });
  const dot = take(s.ball(0.15, 'accent', { glow: 0.25 }), 1.6, Y + 0.2, 1.5);
  const trail = s.rope(140, 'faint', { r: 0.018, plain: true, cast: false }); root.add(trail.bodies.mesh, trail.joints.mesh);
  const A = { pgf: s.arrow('hot', { r: 0.05 }), cor: s.arrow('violet', { r: 0.05 }), fric: s.arrow('muted', { r: 0.045 }), wind: s.arrow('accent', { r: 0.055 }) }; for (const a of Object.values(A)) root.add(a);
  const tags = { pgf: s.label('push of the pressure', on(() => A.pgf.visible && A.pgf.tip), { side: 'top', tone: 'hot' }), cor: s.label('turn of the Earth', on(() => A.cor.visible && A.cor.tip), { side: 'right', tone: 'violet' }), fric: s.label('friction', on(() => A.fric.visible && A.fric.tip), { side: 'bottom' }), wind: s.label('the wind', on(() => A.wind.visible && A.wind.tip), { side: 'left', tone: 'accent' }) };
  s.anchor('pgf', on(() => A.pgf.tip)); s.anchor('cor', on(() => A.cor.tip)); s.anchor('drag', on(() => A.fric.tip)); s.anchor('parcel', on(() => dot.position)); s.anchor('path', on(() => [dot.position.x - 0.6, Y + 0.1, dot.position.z + 0.6]));
  const begin = () => { at = [p.lat < 0 ? 1.9 : -1.9, 1.5]; v = [0, 0]; pts = []; }; let v = [0, 0], at = [-1.9, 1.5], pts = [], clock = 0, side = 1;
  return {
    root, start: begin,
    update(dt, t) {
      if (drawnGap !== p.gap) draw(); const w = windAt({ ...p, mode: 'forces' }), f = p.spin ? w.f * (p.lat < 0 ? -1 : 1) : 0, k = w.k;
      let left = dt * FAST; while (left > 0) { const h = Math.min(300, left); left -= h;
        const az = -w.P; // the push points towards the low, which lies at −z; +x is a turn to the right of it
        v = [v[0] + (-f * v[1] - k * v[0]) * h, v[1] + (az + f * v[0] - k * v[1]) * h];
        at = [at[0] + (v[0] * h) / SC, at[1] + (v[1] * h) / SC];
      }
      if (Math.abs(at[0]) > W / 2 - 0.2 || Math.abs(at[1]) > D / 2 - 0.2 || (p.lat < 0 ? -1 : 1) !== side) { side = p.lat < 0 ? -1 : 1; begin(); }
      dot.position.set(at[0], Y + 0.2, at[1]); pts.push([at[0], Y + 0.06, at[1]]); if (pts.length > 140) pts.shift();
      trail.set(pts.length > 1 ? pts : [[at[0], Y + 0.06, at[1]], [at[0], Y + 0.06, at[1]]]);
      const S = 1 / Math.max(1e-4, w.P * 1.6), from = [at[0], Y + 0.22, at[1]];
      A.pgf.set(from, [from[0], from[1], from[2] - w.P * S]);
      A.cor.set(from, [from[0] - f * v[1] * S, from[1], from[2] + f * v[0] * S]); A.cor.visible = p.spin && Math.hypot(v[0], v[1]) > 1;
      A.fric.set(from, [from[0] - k * v[0] * S, from[1], from[2] - k * v[1] * S]); A.fric.visible = Math.hypot(v[0], v[1]) > 1;
      const sp = Math.hypot(v[0], v[1]), vs = 0.9 / Math.max(6, w.V); A.wind.set([at[0], Y + 0.1, at[1]], [at[0] + v[0] * vs, Y + 0.1, at[1] + v[1] * vs]); A.wind.visible = sp > 1;
      void tags; void rand; void t;
      if ((clock -= dt) < 0) { clock = 0.15; s.read('a', `${fmt(w.P * 1000, 2)} thousandths of a m/s², towards the low`); s.read('b', p.spin ? `${fmt(w.f * sp * 1000, 2)} thousandths, to the ${p.lat < 0 ? 'left' : 'right'} of its path` : 'switched off'); s.read('c', `${fmt(k * sp * 1000, 2)} thousandths, straight backwards`); s.read('d', !p.spin ? 'going straight into the low' : `${fmt(sp * 3.6)} km/h, ${slant(Math.atan2(-v[1], Math.abs(v[0])) / DEG)}`); }
    },
    chart(ctx, w, h, c) { speedChart(ctx, w, h, c, p); },
  };
}

// ---------- a slice through a front ----------

// West is on the left. The front starts 101 (cold) or 113 km (warm) west of the town and travels to the right, with the new air behind it.
const TOWN = 2.6, SPEED = { cold: 35, warm: 20 }, SLOPE = { cold: 1 / 70, warm: 1 / 200 }, START = { cold: 101, warm: 113 }, KM = 12; // one scene unit is 12 km
function slice(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(19);
  const W = 13;
  take(s.box(W, 0.3, 3.4, '#7f9b58', { at: [0, 1.35, -0.4], r: 0.02, tex: 'grass', texSize: 2 }));
  take(s.box(W, 1.4, 3.4, '#8a7257', { at: [0, 0.75, -0.4], r: 0, tex: 'soil', texSize: 2.4 }));
  for (let i = 0; i < 16; i++) { const x = rand.range(-W / 2 + 0.4, W / 2 - 0.4); if (Math.abs(x - TOWN) < 0.9) continue; take(tree(s, { h: rand.range(0.45, 0.75), kind: rand() < 0.4 ? 'pine' : 'round', seed: i }), x, 1.5, rand.range(-1.4, 0.6)); }
  const home = take(house(s, { w: 0.9, h: 0.6, d: 0.8, wall: 'plaster', roof: 'brick' }), TOWN, 1.5, 0.3);
  const mast = take(s.cyl(0.03, 0.9, 'steel'), TOWN + 0.75, 1.95, 0.3); const vane = s.group(s.box(0.32, 0.02, 0.1, 'white', { r: 0 }), s.cone(0.08, 0.18, 'red', { at: [0.2, 0, 0], rot: [0, 0, -Math.PI / 2] })); take(vane, TOWN + 0.75, 2.42, 0.3);
  // Cold air as a see-through wedge, warm air above and ahead of it.
  const cold = s.mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), '#4f8fc4', { opacity: 0.45, side: 'double', rough: 0.2, cast: false }); take(cold); const edge = s.rope(42, 'blue', { r: 0.03, plain: true, cast: false }); root.add(edge.bodies.mesh, edge.joints.mesh);
  const warm = s.mesh(new THREE.PlaneGeometry(W, 2.4), '#e8b48c', { opacity: 0.16, side: 'double', plain: true, cast: false }); take(warm, 0, 2.9, -1.9);
  const clouds = Array.from({ length: 9 }, (_, i) => { const m = cloud(s, { size: rand.range(1.0, 1.7), opacity: 0.85, seed: i + 1 }); take(m); return { m, u: i / 9 }; });
  const NR = s.low ? 60 : 160, rain = take(s.many(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), NR, '#9fd0e8', { cast: false, opacity: 0.8 })), drops = Array.from({ length: NR }, () => ({ x: 0, y: rand.range(0, 1), u: rand() }));
  s.label('warm air', on(() => (p.kind === 'cold' ? front() < W / 2 - 1.8 && [inside(front() + 2.6), 2.9, 0] : [inside(front() - 1.6), 2.9, 0])), { side: 'top', plain: true }); s.label('cold air', on(() => { const x = inside(front() + (p.kind === 'cold' ? -1.9 : 4.6)); return chilly(x) && [x, 1.72, 0.5]; }), { side: 'top', plain: true });
  s.anchor('nose', on(() => Math.abs(front()) < W / 2 && [front() - 0.15, 1.56, 0.45])); s.anchor('vane', on(() => [TOWN + 0.75, 2.5, 0.35])); s.anchor('cloudtop', on(() => [front() + (p.kind === 'cold' ? 0.3 : 2.2), 3.4, 0])); s.anchor('rain', on(() => [front() + (p.kind === 'cold' ? 0.1 : 1.6), 2.0, 0.3])); s.anchor('warm', on(() => [W / 2 - 0.9, 3.7, 0])); s.anchor('scene', on(() => [0, 1.7, 1.4]));
  /** Where the line between the two air masses meets the ground, in scene units. */
  const ahead = (hour) => START[p.kind] - hour * SPEED[p.kind], front = () => TOWN - ahead(p.hour) / KM, inside = (x) => clamp(x, -W / 2 + 0.6, W / 2 - 0.6), chilly = (x) => p.kind === 'cold' ? x < front() : x > front();
  const log = []; let clock = 0, drawn = '';
  // What the town measures. Cold front: a sharp drop and a jump in the wind; warm front: a slow rise.
  const weather = (hour) => {
    const d = ahead(hour); // kilometres of the front ahead of the town, negative once it has passed
    if (p.kind === 'cold') { const u = smooth(-d, -12, 25); return { T: lerp(21, 12, u), P: d > 0 ? 1006 + 8 * (1 - Math.exp(-d / 80)) : 1006 + 12 * (1 - Math.exp(d / 120)), wind: lerp(200, 290, smooth(-d, -8, 12)), rain: Math.exp(-((d / 18) ** 2)), cloudy: smooth(-d, -60, 10) * (1 - smooth(-d, 25, 110)) }; }
    const u = smooth(-d, -160, 20); return { T: lerp(8, 16, u), P: d > 0 ? 1004 + 8 * (1 - Math.exp(-d / 100)) : 1004, wind: lerp(130, 215, smooth(-d, -60, 30)), rain: 0.55 * smooth(-d, -260, -10) * smooth(d, -35, 15), cloudy: smooth(-d, -340, 20) };
  };
  return {
    root, start() { log.length = 0; },
    update(dt, t) {
      const x0 = front(), w = weather(p.hour), key = `${p.kind}|${(Math.round(x0 / 0.08) * 0.08).toFixed(2)}`;
      if (key !== drawn) { drawn = key;
        // Cold front: the cold air lies behind the line, on the left. Warm front: it lies ahead, and the warm air climbs over it.
        const top = p.kind === 'cold' ? 2.6 : 2.4, way = p.kind === 'cold' ? -1 : 1, height = (x) => Math.min(top, 1.5 + Math.max(0, (x - x0) * way) * SLOPE[p.kind] * KM), from = p.kind === 'cold' ? -W / 2 : clamp(x0, -W / 2, W / 2 - 0.02), to = p.kind === 'cold' ? clamp(x0, -W / 2 + 0.02, W / 2) : W / 2;
        const roof = Array.from({ length: 41 }, (_, i) => { const x = lerp(from, to, i / 40); return [x, height(x) + 0.002]; }), shape = new THREE.Shape([[from, 1.5], ...roof, [to, 1.5]].map(([x, y]) => new THREE.Vector2(x, y)));
        cold.geometry.dispose(); cold.geometry = new THREE.ExtrudeGeometry(shape, { depth: 3.0, bevelEnabled: false }).translate(0, 0, -1.9); edge.set(roof.map(([x, y]) => [x, y + 0.02, 0.45]));
        log.length = 0; for (let hh = 0; hh <= 12; hh += 0.1) { const q = weather(hh); log.push([hh, q.T, q.P, q.wind]); }
      }
      clouds.forEach((q, i) => { const base = p.kind === 'cold' ? x0 + lerp(-0.6, 0.9, q.u) : x0 + lerp(0.4, 5.5, q.u), hgt = p.kind === 'cold' ? lerp(2.3, 3.6, Math.sin(q.u * Math.PI)) : lerp(2.2, 3.4, q.u); q.m.position.set(base + 0.1 * Math.sin(t * 0.3 + i), hgt, lerp(-1.2, 0.4, (i % 3) / 2)); q.m.scale.setScalar(p.kind === 'cold' ? lerp(1.3, 0.8, q.u) : lerp(1.1, 0.7, q.u)); });
      let k = 0; for (const d of drops) { d.u += dt * 0.9; if (d.u > 1) { d.u = 0; d.x = (p.kind === 'cold' ? rand.range(-0.5, 0.9) : rand.range(0.4, 4.4)); d.y = rand.range(-0.2, 0.3); } const wet = p.kind === 'cold' ? 1 : 0.6; if (k < Math.round(NR * w.rain * wet)) rain.at(k++, x0 + d.x, lerp(2.9, 1.55, d.u) + d.y, lerp(-1.2, 0.5, (k % 5) / 4), 1); } rain.show(k).done();
      vane.rotation.y = (90 - w.wind) * DEG; // north lies at −z, east at +x; the arrow points to where the wind comes from
      void home;
      if ((clock -= dt) < 0) { clock = 0.12; const d = ahead(p.hour); s.read('a', Math.abs(d) < 3 ? 'going over the town now' : d > 0 ? `${fmt(d)} km away, coming` : `${fmt(-d)} km past the town`); s.read('b', `${fmt(w.T, 1)} °C`); s.read('c', `${fmt(w.P)} hPa`); s.read('d', w.rain > 0.45 ? (p.kind === 'cold' ? 'a short, heavy shower' : 'steady light rain') : w.cloudy > 0.6 ? 'grey and windy' : d > 0 ? 'still fine, cloud in the west' : 'clearing, cooler, brisk wind'); }
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 60, y: 10, w: w - 166, h: h - 34, c, grid: 3, xmin: 0, xmax: 12, ymin: 0, ymax: 24, series: [{ data: log.map((d) => [d[0], d[1]]), color: c.hot, width: 2.8 }, { data: log.map((d) => [d[0], (d[2] - 1000) * 1.2]), color: c.cold, width: 2.4, dash: [6, 4] }] });
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(mx(p.hour), 10); ctx.lineTo(mx(p.hour), h - 26); ctx.stroke();
      label(ctx, '24 °C', 54, 20, { color: c.hot, size: 11, align: 'right' }); label(ctx, '0 °C', 54, my(0) + 3, { color: c.hot, size: 11, align: 'right' });
      label(ctx, 'temperature', w - 92, 24, { color: c.hot, size: 12 }); label(ctx, 'pressure', w - 92, 40, { color: c.cold, size: 12 });
      for (const t of [0, 3, 6, 9, 12]) label(ctx, `${t} h`, mx(t), h - 9, { color: c.muted, size: 11, align: 'center' });
    },
  };
}
