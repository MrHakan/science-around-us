// The clock in your head: how it drifts out of step after a long flight, how sleep pressure builds
// through the day, and what a cup of coffee does at the docking sites that measure that pressure.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, latLon, person, table, cup as mug, plane, sun as sunBall, starfield, organ, bed as bedMade, lamp as lampMade, MOLECULES } from '../sim/props.js';

const CITY = { home: { name: 'London', lat: 51.5, lon: -0.1 }, east: { name: 'Tokyo', lat: 35.7, lon: 139.7 }, west: { name: 'Los Angeles', lat: 34.1, lon: -118.2 } };
const hhmm = (h) => { const x = ((h % 24) + 24) % 24, m = Math.round((x % 1) * 60); return `${String(Math.floor(x) + (m === 60 ? 1 : 0)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
// Sleep pressure after Borbély's two-process model: it rises while you are awake and falls while you sleep.
const WAKE = 7, S0 = 0.25, UP = 18.2, DOWN = 4.2, CUPS = { breakfast: 7.5, lunch: 13, six: 17, three: 20 };
const caffeine = (t, p) => { const d = p.cup === 'none' ? 0 : p.big ? 200 : 100, t0 = CUPS[p.cup]; if (!d || t < t0) return 0; const u = t - t0; return d * (1 - Math.exp(-u / 0.5)) * Math.exp((-u * Math.LN2) / 5); };
const busy = (C) => C / (C + 450); // share of docking sites held by caffeine
const line = (t) => 0.7 + 0.08 * Math.cos((2 * Math.PI * (t - 16)) / 24); // the level at which sleep comes
function night(p) {
  let S = S0, onset = 0; const pts = [];
  for (let t = WAKE; t <= 31.001; t += 0.05) {
    const q = busy(caffeine(t, p)), eff = S * (1 - 0.16 * q);
    pts.push([t, S, eff, line(t)]);
    if (!onset && t > 21 && eff >= line(t)) onset = t;
    S += onset && t >= onset ? (-S * 0.05) / DOWN : ((1 - S) * 0.05) / UP;
  }
  return { pts, onset: onset || 31 };
}
const at = (res, t) => res.pts[clamp(Math.round((t - WAKE) / 0.05), 0, res.pts.length - 1)];

export default {
  id: 'body-clock',
  label: 'A globe with your two clocks beside it, a long day at a desk, and the docking sites where coffee gets in the way',
  mood: 'night',
  shadow: 5,
  views: {
    home: { from: [1.2, 4.7, 13.4], at: [1.1, 3, 0] },
    globe: { from: [1.2, 4.7, 13.4], at: [1.1, 3, 0] },
    dials: { from: [3.9, 2.3, 8.6], at: [3.85, 2.2, 0] },
    desk: { from: [0.8, 3.2, 8.6], at: [0.35, 1.5, 0] },
    tube: { from: [-1.1, 2.9, 4.6], at: [-2.3, 1.9, 0] },
    docks: { from: [0, 4.3, 7.2], at: [0, 2.1, 0] },
    close: { from: [0.5, 2.95, 3.9], at: [0.45, 2.05, 0.1] },
  },
  params: {
    mode: { label: 'Show', value: 'clock', options: [{ value: 'clock', label: 'Jet lag', view: 'globe' }, { value: 'pressure', label: 'A whole day awake', view: 'desk' }, { value: 'docks', label: 'Where coffee acts', view: 'docks' }] },
    zones: { label: 'Time zones crossed', min: 1, max: 11, step: 1, value: 8, format: (v) => `${v} h`, when: (p) => p.mode === 'clock' },
    light: { label: 'Daylight at the helpful hour', value: true, when: (p) => p.mode === 'clock' },
    cup: { label: 'Coffee', value: 'none', options: [{ value: 'none', label: 'None' }, { value: 'breakfast', label: 'With breakfast' }, { value: 'lunch', label: 'After lunch' }, { value: 'six', label: 'Six hours before bed' }, { value: 'three', label: 'Three hours before bed' }], when: (p) => p.mode !== 'clock' },
    big: { label: 'Large cup (200 mg)', value: false, when: (p) => p.mode !== 'clock' },
    hour: { label: 'Time of day', min: 7, max: 31, step: 0.25, value: 7, format: hhmm, when: (p) => p.mode !== 'clock' },
  },
  actions: { east: 'Fly east', west: 'Fly west', day: { label: 'One more day', primary: true }, week: 'A week there', coffee: 'Drink a coffee', reset: 'Start again' },
  readouts: { a: { clock: 'Where and when', pressure: 'When', docks: 'When' }, b: { clock: 'The two clocks', pressure: 'Sleep pressure', docks: 'Adenosine' }, c: { clock: 'Out of step', pressure: 'Caffeine', docks: 'Caffeine' }, d: 'What that feels like' },
  chart: { height: 140, label: 'Hours out of step, or the day’s sleep pressure' },
  notes: {
    city: { title: 'You are here', text: 'The globe turns once a day. Where you stand, the local clock follows the Sun, however your own clock is set.' },
    dial: { title: 'Two clocks', text: 'The upper dial is the city. The lower one is the clock in your head. It moves by about an hour a day, no faster.' },
    tube: { title: 'Sleep pressure', text: 'A substance called adenosine builds up in your brain while you are awake. The fuller the tube, the sleepier you feel.' },
    dock: { title: 'A docking site', text: 'Adenosine lands here and tells the cell to slow down. Many such cells, quietening together, make you feel sleepy.' },
  },
  anchors: ['city', 'dial', 'tube', 'cup', 'dock', 'caff'],

  build(s) {
    const scenes = { clock: flying(s), pressure: desk(s), docks: docks(s) }, { p } = s, go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, hour: (v) => { scenes.pressure.jump(v); scenes.docks.jump(v); }, cup: () => { scenes.pressure.redo(); scenes.docks.redo(); }, big: () => { scenes.pressure.redo(); scenes.docks.redo(); } },
      act: {
        east() { go('clock'); scenes.clock.fly('east'); }, west() { go('clock'); scenes.clock.fly('west'); },
        day() { go('clock'); scenes.clock.run(1); }, week() { go('clock'); scenes.clock.run(7); },
        coffee() { if (p.mode === 'clock') s.set('mode', 'pressure'); s.set('cup', 'three'); s.set('hour', 20.5); },
        reset() { if (p.mode === 'clock') scenes.clock.reset(); else { s.set('cup', 'none'); s.set('big', false); s.set('hour', 7); } },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const own = (s) => { const root = s.add(s.group()); return { root, take: (m) => { root.add(m.mesh || m); return m; } }; };

/** Joins meshes (with their positions and turns) into one shape. */
function joined(s, list) {
  const P = [], N = [], I = [];
  for (const m of list) { m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix), base = P.length / 3, n = g.attributes.position.count; for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (let i = 0, c = g.index ? g.index.count : n; i < c; i++) I.push(base + (g.index ? g.index.getX(i) : i)); }
  const q = new s.THREE.BufferGeometry(); q.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new s.THREE.Float32BufferAttribute(N, 3)); q.setIndex(I);
  return q;
}

/** A 24-hour dial: noon at the top (a small sun), midnight at the bottom (a moon). z: how far back it hangs. */
function dial(s, take, x, y, name, side = 'bottom', { z = 0, far = 1.05 } = {}) {
  const g = take(s.group()); g.position.set(x, y, z);
  g.add(s.cyl(0.78, 0.09, 'white', { rot: [Math.PI / 2, 0, 0], rough: 0.4 }), s.lathe([[0.74, -0.09], [0.86, -0.08], [0.88, 0], [0.86, 0.07], [0.8, 0.1], [0.755, 0.075], [0.75, 0.04]], 'steel', { rot: [Math.PI / 2, 0, 0], seg: 72 }));
  g.add(s.mesh(joined(s, Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return s.box(i % 6 ? (i % 3 ? 0.018 : 0.03) : 0.05, i % 6 ? 0.07 : 0.13, 0.012, 'black', { r: 0, at: [Math.sin(a) * 0.67, Math.cos(a) * 0.67, 0.05], rot: [0, 0, -a] }); })), 'black', { cast: false }));
  const flat = { r: 0, cast: false }, rays = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return s.box(0.014, 0.04, 0.01, 'sun', { ...flat, at: [Math.sin(a) * 0.092, 0.46 + Math.cos(a) * 0.092, 0.05], rot: [0, 0, -a] }); });
  g.add(s.mesh(joined(s, [s.cyl(0.056, 0.012, 'sun', { ...flat, seg: 24, rot: [Math.PI / 2, 0, 0], at: [0, 0.46, 0.05] }), ...rays]), 'orange', { cast: false }));
  g.add(s.extrude([...Array.from({ length: 17 }, (_, i) => { const a = -2.1 + (i / 16) * 4.2 + Math.PI; return [Math.cos(a) * 0.075, Math.sin(a) * 0.075]; }), ...Array.from({ length: 13 }, (_, i) => { const a = 1.75 - (i / 12) * 3.5 + Math.PI; return [0.052 + Math.cos(a) * 0.066, Math.sin(a) * 0.066]; })], 0.012, 'deep', { cast: false, at: [-0.01, -0.46, 0.05] }));
  const hand = s.group(s.extrude([[-0.032, -0.14], [0.032, -0.14], [0.02, 0.42], [0.04, 0.42], [0, 0.6], [-0.04, 0.42], [-0.02, 0.42]], 0.018, 'red', { bevel: 0.004 })); hand.position.z = 0.085; g.add(hand, s.cyl(0.055, 0.04, 'black', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.1] }));
  s.label(name, () => g.visible && g.parent.visible && [x, y + (side === 'top' ? far : -far), z], { side });
  return { set: (h) => { hand.rotation.z = -((h % 24) / 24) * Math.PI * 2 + Math.PI; }, g };
}

// ---------- 1. jet lag ----------

function flying(s) {
  const { p, THREE: T } = s, { root, take } = own(s), R = 2.2, C = new T.Vector3(0.2, 3, 0);
  const g = take(globe(s, { r: R, real: true, grid: true, air: false })); g.position.copy(C); take(starfield(s, { n: 500, r: 60 }));
  // The night half stays where it is while the globe turns; dusk is a soft edge.
  const dusk = new T.MeshBasicNodeMaterial({ color: s.tone('#070b18'), transparent: true, depthWrite: false }); dusk.opacityNode = s.TSL.smoothstep(0.13, -0.13, s.TSL.normalGeometry.x).mul(0.76);
  const veil = take(new T.Mesh(new T.SphereGeometry(R * 1.018, 64, 40), dusk)); veil.position.copy(C); veil.renderOrder = 3;
  const sun = take(sunBall(s, { r: 0.72 })); sun.position.set(4.3, 5.7, 2); sun.halo.scale.setScalar(2.6); s.label('sunlight', () => root.visible && [3.5, 5.7, 2], { side: 'left', plain: true });
  const pin = (name) => { const q = s.group(s.lathe([[0, 0], [0.02, 0.05], [0.05, 0.16], [0.105, 0.31], [0.13, 0.4], [0.125, 0.47], [0.09, 0.535], [0.045, 0.56], [0, 0.565]], name, { rough: 0.3 }), s.ball(0.055, name === 'white' ? 'hot' : 'white', { at: [0, 0.42, 0.095] })); g.add(q); return q; };
  const pins = { home: pin('white'), east: pin('hot'), west: pin('hot') };
  for (const [k, q] of Object.entries(pins)) { const v = latLon(CITY[k].lat, CITY[k].lon, R); q.position.copy(v); q.lookAt(v.clone().multiplyScalar(2)); q.rotateX(Math.PI / 2); }
  const flier = take(plane(s, { l: 1.1, name: 'white', trim: 'hot' })); const route = s.rope(26, 'hot', { r: 0.035 }); root.add(route.bodies.mesh, route.joints.mesh);
  const upper = dial(s, take, 3.9, 3.2, 'the city clock', 'top'), lower = dial(s, take, 3.9, 1.1, 'your body clock', 'bottom', { far: 1.2 });
  const brain = take(organ(s, 'brain', { size: 2.45 })); brain.rotation.y = -Math.PI / 2; brain.position.set(3.9, 1.2, -1.2); // the lower clock is the one in your head
  for (const k of ['home', 'east', 'west']) s.label(CITY[k].name, () => root.visible && pins[k].visible && pins[k].getWorldPosition(new T.Vector3()).z > -0.4 && pins[k].getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.3, 0)), { side: 'top', plain: true });
  const V = new T.Vector3(), W = new T.Vector3();
  let city, mis, day, hour, run, hist, fly, clock;
  const reset = () => { city = 'home'; mis = 0; day = 0; hour = 9; run = 0; hist = [[0, 0]]; fly = -1; clock = 0; }; reset();
  const rate = () => (mis < 0 ? (p.light ? 1 : 0.4) : -(p.light ? 1.5 : 0.7));
  s.anchor('city', () => root.visible && pins[city].getWorldPosition(V).clone().add(W.set(0, 0.2, 0)));
  s.anchor('dial', () => root.visible && [3.9, 0.42, 0.75]);
  return {
    root, reset,
    fly(dir) { if (city === dir) return; const back = city !== 'home'; city = back ? 'home' : dir; const z = back ? -(dir === 'east' ? -p.zones : p.zones) : dir === 'east' ? -p.zones : p.zones; mis = clamp(mis + z, -12, 12); day = 0; hour = 9; hist = [[0, mis]]; run = 0; fly = 0; },
    run(n) { run += n; },
    update(dt, t) {
      if (fly >= 0) { fly += dt / 1.6; if (fly > 1) fly = -1; }
      if (run > 0 && fly < 0) { const dd = Math.min(run, dt / 1.5); run -= dd; day += dd; hour = (hour + dd * 24) % 24; if (Math.abs(mis) > 0.02) { const was = mis; mis = Math.abs(mis) < Math.abs(rate() * dd) ? 0 : mis + rate() * dd; if (was * mis < 0) mis = 0; } hist.push([day, mis]); if (hist.length > 400) hist.shift(); }
      g.rotation.y = -(CITY[city].lon * Math.PI) / 180 + ((hour - 12) * Math.PI) / 12;
      for (const [k, q] of Object.entries(pins)) q.visible = k === 'home' || k === city || fly >= 0;
      const from = pins[city === 'home' ? (p.zones, 'home') : 'home'], to = pins[city];
      if (fly >= 0 && city !== 'home') { const a = from.getWorldPosition(V).clone().sub(C), b = to.getWorldPosition(W).clone().sub(C), pts = []; for (let i = 0; i <= 25; i++) { const u = i / 25, q = a.clone().lerp(b, u); q.normalize().multiplyScalar(R + 0.1 + 1.3 * Math.sin(u * Math.PI)); pts.push(q.add(C)); } route.set(pts); route.show(true); const u = clamp(fly, 0, 1) * 25, i = Math.floor(u), q = pts[i].clone().lerp(pts[Math.min(25, i + 1)], u - i); flier.position.copy(q); flier.lookAt(pts[Math.min(25, i + 2)]); flier.rotateY(-Math.PI / 2); flier.visible = true; } else { flier.visible = false; route.show(false); }
      sun.scale.setScalar(1 + 0.03 * Math.sin(t * 1.4));
      upper.set(hour); lower.set(hour + mis);
      if ((clock += dt) < 0.12) return; clock = 0;
      const sleep = ((23 - mis) % 24 + 24) % 24;
      s.read('a', `${CITY[city].name}, day ${Math.floor(day) + (city === 'home' && !day ? 0 : 1)}`);
      s.read('b', `Your clock says ${hhmm(hour + mis)}, the city says ${hhmm(hour)}`);
      s.read('c', Math.abs(mis) < 0.05 ? 'In step with the city' : `${fmt(Math.abs(mis), 1)} h out of step`);
      s.read('d', Math.abs(mis) < 0.05 ? 'Sleepy in the evening, awake in the morning' : Math.abs(mis) < 2 ? `Nearly there: you get sleepy about ${hhmm(sleep)}` : `You get sleepy about ${hhmm(sleep)} local time`);
    },
    chart(ctx, w, h, c) {
      const x = 44, W = w - 60, hi = Math.max(10, Math.ceil(day + 1));
      plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 0, xmax: hi, ymin: -12, ymax: 12, c, grid: 2, series: [{ data: [[0, 0], [hi, 0]], color: c.muted, width: 1, dash: [4, 4] }, { data: hist, color: c.hot, width: 2.4 }] });
      label(ctx, 'hours out of step', x + 6, 22, { color: c.hot, size: 12 });
      label(ctx, 'in step', x + W - 4, 10 + (h - 34) / 2 - 5, { color: c.muted, size: 11, align: 'right' });
      label(ctx, '+12 h', x - 5, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '−12 h', x - 5, h - 28, { color: c.muted, size: 11, align: 'right' });
      label(ctx, `day ${hi}`, x + W, h - 5, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. a whole day awake ----------

function desk(s) {
  const { p } = s, { root, take } = own(s);
  // A room: board floor, a wall with a window that shows the time of day, a rug.
  take(s.box(9.4, 0.1, 5, 'planks', { at: [0.35, -0.05, 0.55] })); take(s.box(9.4, 4.3, 0.12, '#8793a8', { tex: 'plaster', at: [0.35, 2.15, -1.95], cast: false })); take(s.box(9.4, 0.16, 0.05, 'white', { at: [0.35, 0.08, -1.87] }));
  take(s.box(3, 0.025, 1.9, '#9c4a3c', { r: 0.01, tex: 'fabric', at: [0.1, 0.012, 0.05] })); take(s.box(2.8, 0.027, 1.7, '#c9a27a', { r: 0.01, tex: 'fabric', at: [0.1, 0.013, 0.05] }));
  const WX = -0.55, WY = 2.5, view = take(s.mesh(new s.THREE.PlaneGeometry(1.5, 1.6), 'sky', { plain: true, at: [WX, WY, -1.88] })); view.material = view.material.clone();
  const stars = take(s.many('ball', 16, 'white', { r: 0.011, plain: true })), pick = s.rng(5); for (let i = 0; i < 16; i++) stars.at(i, WX + pick.range(-0.68, 0.68), WY + pick.range(-0.5, 0.74), -1.87, pick.range(0.6, 1.3)); stars.done(); const crescent = take(s.disc(0.1, '#f4eecb', { plain: true, rot: [0, 0, 0], at: [WX + 0.36, WY + 0.42, -1.868] }));
  take(s.mesh(joined(s, [[0, 0.83, 1.68, 0.08], [0, -0.83, 1.68, 0.08], [-0.79, 0, 0.08, 1.6], [0.79, 0, 0.08, 1.6], [0, 0, 0.045, 1.6], [0, 0.18, 1.5, 0.045]].map(([x, y, w, h]) => s.box(w, h, 0.07, 'white', { at: [WX + x, WY + y, -1.86] }))), 'white')); take(s.box(1.86, 0.06, 0.22, 'white', { at: [WX, WY - 0.9, -1.8] }));
  for (const k of [-1, 1]) { const folds = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [WX + k * (0.76 + u * 0.36), -1.76 + 0.045 * Math.sin(u * 24)]; }); take(s.extrude([...folds, ...folds.map(([x, z]) => [x, z + 0.02]).reverse()], 2.05, 'teal', { side: 'double', tex: 'fabric', rot: [Math.PI / 2, 0, 0], at: [0, WY - 0.03, 0] })); } take(s.cyl(0.022, 2.7, 'darkwood', { rot: [0, 0, Math.PI / 2], at: [WX, WY + 1.02, -1.74] }));
  take(table(s, { w: 2.3, d: 1.1, h: 0.09, y: 0.78, legs: 0.69, name: 'wood' }));
  // Work on the table: a laptop, and a book with a pencil.
  const screen = s.box(0.52, 0.35, 0.014, 'steel', { r: 0.006, at: [0, 0.18, 0] }); screen.add(s.box(0.48, 0.31, 0.004, 'sky', { r: 0, plain: true, at: [0, 0, -0.009] })); const lid2 = s.group(screen); lid2.position.set(0, 0.02, 0.17); lid2.rotation.x = 0.28; const laptop = take(s.group(s.box(0.52, 0.022, 0.36, 'steel', { r: 0.008, at: [0, 0.011, 0] }), s.box(0.45, 0.006, 0.16, 'black', { r: 0.002, at: [0, 0.023, 0.05] }), lid2)); laptop.position.set(0.02, 0.78, -0.12);
  take(s.box(0.3, 0.04, 0.4, 'white', { r: 0.004, at: [-0.42, 0.8, 0.22], rot: [0, 0.3, 0] })); take(s.box(0.31, 0.012, 0.41, 'orange', { at: [-0.42, 0.826, 0.22], rot: [0, 0.3, 0] })); take(s.cyl(0.011, 0.28, 'yellow', { seg: 6, at: [-0.4, 0.843, 0.22], rot: [Math.PI / 2, 0, 0.8] }));
  const who = take(person(s, { h: 1.72, shirt: 'teal' })); who.position.set(0.1, 0, -0.95);
  const cupG = take(mug(s, { r: 0.12, h: 0.19, drink: 'brown' })); cupG.position.set(0.62, 0.78, 0.26);
  const lamp = take(lampMade(s, { kind: 'desk', h: 0.72 })); lamp.position.set(-0.88, 0.78, -0.2); const shine = take(s.glow('sun', 0.9, { opacity: 0.5 })); shine.position.set(-0.7, 1.33, -0.2);
  const bed = take(bedMade(s, { l: 2.35, wide: 1.05, cover: 'blue', name: 'darkwood' })); bed.position.set(2.95, 0, -0.75);
  // The tube: a measuring glass on a foot, with marks.
  const tube = take(s.lathe([[0.46, 0.2], [0.46, 3.24], [0.5, 3.3], [0.49, 3.32], [0.44, 3.26], [0.44, 0.24]], 'glass', { at: [-2.3, 0, 0], opacity: 0.26, cast: false, seg: 64 })); take(s.lathe([[0, 0], [0.66, 0], [0.67, 0.05], [0.52, 0.12], [0.47, 0.2], [0, 0.2]], 'steel', { at: [-2.3, 0.0, 0], seg: 64 }));
  take(s.mesh(joined(s, Array.from({ length: 14 }, (_, i) => s.ring(0.463, 0.006, 'white', { seg: 14, arc: i % 5 ? 0.35 : 0.75, rot: [Math.PI / 2, 0, -Math.PI / 2 - (i % 5 ? 0.175 : 0.375) + Math.PI], at: [-2.3, 0.5 + i * 0.2, 0] }))), 'white', { cast: false }));
  const mark = take(s.ring(0.5, 0.035, 'hot', { at: [-2.3, 2.2, 0], rot: [Math.PI / 2, 0, 0] }));
  const N = 54, beads = take(s.many('ball', N, 'orange', { r: 0.105, cast: false })), lid = take(s.cyl(0.43, 0.09, 'white', { at: [-2.3, 2.1, 0], opacity: 0.85, cast: false }));
  const face = dial(s, take, 1.6, 2.85, 'time of day', 'top', { z: -1.8 }), day = s.tone('#a9cfe6'), gold = s.tone('#e8a468'), dark2 = s.tone('#131b34');
  const stand = { body: [0.08, 0, 0], lArm: [-0.5, 0, 0.25], rArm: [-0.5, 0, -0.25], lFore: [-0.9, 0, 0], rFore: [-0.9, 0, 0], lLeg: [0, 0, 0], rLeg: [0, 0, 0], lShin: [0, 0, 0], rShin: [0, 0, 0], head: [0, 0, 0] };
  const lying = { ...stand, body: [0, 0, 0], lArm: [0.15, 0, -0.05], rArm: [0.2, 0, -0.12], lFore: [-0.45, 0, 0], rFore: [-0.25, 0, 0], head: [0, 0, 0] };
  let res = night(p), shown = 7, clock = 0, down = 0, lit = 0;
  s.anchor('tube', () => root.visible && [-2.05, mark.position.y, 0.43]); s.anchor('cup', () => root.visible && [0.62, 0.95, 0.26]);
  return {
    root, redo() { res = night(p); }, jump(v) { shown = v; },
    update(dt) {
      shown += clamp(p.hour - shown, -6, 6) * Math.min(1, dt * 4);
      const [, S, eff] = at(res, shown), asleep = shown >= res.onset, dark = shown > 19.5 || shown < 7.6;
      for (let i = 0; i < N; i++) { const k = (i + 0.5) / N; if (k < S) { const a = i * 2.4, r2 = 0.3 * Math.sqrt((i % 7) / 7 + 0.08); beads.at(i, -2.3 + Math.cos(a) * r2, 0.3 + k * 2.6, Math.sin(a) * r2); } else beads.hide(i); }
      beads.done(); lid.position.y = 0.3 + eff * 2.6 + 0.07; lid.visible = eff < S - 0.004; mark.position.y = 0.3 + line(shown) * 2.6;
      face.set(shown); lit += ((dark && !asleep ? 1 : 0) - lit) * Math.min(1, dt * 5); lamp.light(lit); shine.visible = lit > 0.05; shine.material.opacity = 0.5 * lit;
      // The sky in the window: Sun up at six, down at eight.
      const high = Math.sin(((((shown % 24) - 6) / 14) * Math.PI)) * ((shown % 24) > 6 && (shown % 24) < 20 ? 1 : 0), up2 = clamp(high * 3.2, 0, 1); view.material.color.copy(up2 > 0.5 ? gold : dark2).lerp(up2 > 0.5 ? day : gold, up2 > 0.5 ? up2 * 2 - 1 : up2 * 2); stars.mesh.visible = crescent.visible = up2 < 0.1;
      down += ((asleep ? 1 : 0) - down) * Math.min(1, dt * 3.5);
      who.position.set(0.1 + down * 3.68, down * 0.7, -0.95 + down * 0.2); who.rotation.z = down * Math.PI * 0.5;
      who.pose(down > 0.5 ? lying : { ...stand, body: [0.08 + 0.3 * S, 0, 0], head: [0.12 * S, 0, 0] });
      cupG.visible = p.cup !== 'none' && shown >= CUPS[p.cup] - 0.2;
      if ((clock += dt) < 0.12) return; clock = 0;
      const C = caffeine(shown, p), base = night({ ...p, cup: 'none' }).onset, late = res.onset - base;
      s.read('a', asleep ? `Asleep since ${hhmm(res.onset)}` : `${hhmm(shown)}, awake for ${fmt(shown - WAKE, 1)} h`);
      s.read('b', `${fmt(S * 100)} %${C > 1 ? `, felt as ${fmt(eff * 100)} %` : ''}`);
      s.read('c', C > 1 ? `${fmt(C)} mg of caffeine still in you` : 'No caffeine in you');
      s.read('d', late > 0.08 ? `You fall asleep about ${fmt(late * 60)} minutes later than usual` : asleep ? 'Asleep: the pressure is falling again' : S < 0.45 ? 'Fresh' : S < 0.62 ? 'The day is telling' : 'Nearly ready for bed');
    },
    chart(ctx, w, h, c) { dayChart(ctx, w, h, c, res, shown, p); },
  };
}

function dayChart(ctx, w, h, c, res, shown, p) {
  const x = 40, W = w - 56, plain = night({ ...p, cup: 'none' });
  plot(ctx, { x, y: 10, w: W, h: h - 34, xmin: 7, xmax: 31, ymin: 0.1, ymax: 1, c, grid: 2, series: [
    { data: res.pts.map((q) => [q[0], q[3]]), color: c.muted, width: 1.2, dash: [4, 4] },
    { data: plain.pts.map((q) => [q[0], q[2]]), color: c.muted, width: 1.2 },
    { data: res.pts.map((q) => [q[0], q[2]]), color: c.hot, width: 2.4 }] });
  const X = x + ((clamp(shown, 7, 31) - 7) / 24) * W; ctx.fillStyle = c.ink; ctx.fillRect(X, 10, 1.5, h - 34);
  label(ctx, 'sleep pressure as the brain feels it', x + 6, 22, { color: c.hot, size: 12 });
  label(ctx, 'sleep comes at this line', x + W - 4, 22, { color: c.muted, size: 11, align: 'right' });
  for (const [t, n] of [[7, '07:00'], [13, '13:00'], [19, '19:00'], [25, '01:00'], [31, '07:00']]) label(ctx, n, x + ((t - 7) / 24) * W, h - 5, { color: c.muted, size: 11, align: t === 31 ? 'right' : t === 7 ? 'left' : 'center' });
}

// ---------- 3. where coffee acts ----------

function docks(s) {
  const { p, THREE: T } = s, { root, take } = own(s), ND = 18, rand = s.rng(12);
  // The skin of a nerve cell: a double layer whose round heads stand side by side.
  const skin = take(s.mesh(new T.SphereGeometry(7, 90, 40, 0, Math.PI * 2, 0, 0.55), 'teal', { at: [0, -5.1, 0], rough: 0.5 })); skin.material = skin.material.clone(); if (!s.low) { const X = s.TSL; skin.material.colorNode = X.materialColor.mul(X.float(1.12).sub(X.mx_worley_noise_float(X.positionGeometry.mul(5.2)).mul(0.42))); }
  const P = Array.from({ length: ND }, (_, i) => { const a = i * 2.4, r = 2.5 * Math.sqrt((i + 0.6) / ND); return [Math.cos(a) * r, Math.sin(a) * r * 0.62]; });
  const CO = [...P.keys()].sort((a, b) => P[a][0] ** 2 + P[a][1] ** 2 - P[b][0] ** 2 - P[b][1] ** 2);
  const /* A docking site is a protein of seven coils that stand in a ring and leave a pocket. */
    dockShape = joined(s, [...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return s.capsule(0.062, 0.36, 'violet', { at: [Math.cos(a) * 0.165, 0.02 * Math.sin(i * 2.3), Math.sin(a) * 0.165], rot: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2] }); }), s.ball(0.14, 'violet', { seg: 16, at: [0, -0.14, 0] })]);
  // Adenosine and caffeine in their real outlines; the double ring they share is what fits the pocket.
  const ring = (n, x, y, q, a0, r2) => Array.from({ length: n }, (_, i) => ['C', x + Math.cos(a0 + (i / n) * 6.2832) * q, y + Math.sin(a0 + (i / n) * 6.2832) * q, 0, r2]), adenosine = [...ring(6, -1.2, 0.9, 1.4, Math.PI / 6), ...ring(5, 1.05, 0.9, 1.18, 0), ['N', -1.2, 3.6, 0], ...ring(5, 2.3, -2.2, 1.25, 0.3), ['O', 4.6, -2.6, 0.5], ['O', 1.6, -4.6, 0.4], ['C', 0.2, -2.6, 0.6], ['O', -1, -3.4, 0.6]];
  const lump = (atoms, k) => joined(s, atoms.map(([el, x, y, z]) => s.ball((el === 'H' ? 0.75 : 1.12) * k, 'white', { seg: s.low ? 8 : 14, at: [x * k, z * k, -y * k] }))), aden = lump(adenosine, 0.062), caff = lump(MOLECULES.caffeine.atoms, 0.068);
  const cups = take(s.many(dockShape, ND, 'violet', { rough: 0.45 })), balls = take(s.many(aden, ND, 'orange', { rough: 0.45 })), caps = take(s.many(caff, ND, 'white', { rough: 0.45 }));
  const FL = 26, free = take(s.many(aden, FL, 'orange', { cast: false, rough: 0.45 })), freeC = take(s.many(caff, 14, 'white', { cast: false, rough: 0.45 })), spin = new T.Quaternion(), tilt = new T.Euler();
  // The nerve fibre that leaves the cell, in its fatty sleeves with bare gaps between them.
  const line2 = new T.CatmullRomCurve3([[-5.6, 2.5, -3.6], [-2, 3.05, -3.8], [2, 3.05, -3.8], [5.6, 2.5, -3.6]].map((v) => new T.Vector3(...v))); take(s.tube([[-5.6, 2.5, -3.6], [-2, 3.05, -3.8], [2, 3.05, -3.8], [5.6, 2.5, -3.6]], 0.1, 'nerve'));
  for (let i = 0; i < 7; i++) { const m = take(s.loft([[0, 0.1], [0.05, 0.19], [0.2, 0.215], [0.8, 0.215], [0.95, 0.19], [1, 0.1]].map(([u, q]) => ({ at: line2.getPointAt((i + 0.06 + u * 0.88) / 7).toArray(), r: q })), 'nerve', { opacity: 0.42, cast: false })); m.renderOrder = 2; }
  const pulses = take(s.many('ball', 4, 'yellow', { r: 0.16, glow: 0.7, cast: false }));
  s.label('what the cell sends on', () => root.visible && [0, 3.5, -3.8], { side: 'top', plain: true });
  const Y = (x, z) => 1.9 + Math.sqrt(Math.max(0, 49 - x * x - z * z)) - 7;
  const F = Array.from({ length: FL }, () => ({ a: rand() * 6.3, r: 0.9 + rand() * 2.1, h: 0.35 + rand() * 0.6, w: 0.3 + rand() * 0.5 }));
  let res = night(p), shown = 7, clock = 0, run = 0, held = 0;
  s.anchor('dock', () => root.visible && [P[1][0], Y(P[1][0], P[1][1]) + 0.45, P[1][1]]);
  s.anchor('caff', () => root.visible && [P[CO[0]][0], Y(P[CO[0]][0], P[CO[0]][1]) + 0.45, P[CO[0]][1]]);
  return {
    root, redo() { res = night(p); }, jump(v) { shown = v; },
    update(dt, t) {
      shown += clamp(p.hour - shown, -6, 6) * Math.min(1, dt * 4);
      const [, S] = at(res, shown), q = busy(caffeine(shown, p)), nC = Math.round(ND * q), nA = Math.min(ND - nC, Math.round(ND * (0.15 + 0.78 * S) * (1 - q)));
      held = nA;
      const held2 = new Set(CO.slice(0, nC)); let left2 = nA;
      P.forEach(([x, z], i) => { const y = Y(x, z), blocked = held2.has(i), full = !blocked && left2 > 0 && (left2 -= 1) >= 0; cups.at(i, x, y + 0.15, z, 1); cups.tint(i, s.tone(blocked ? 'stone' : 'violet')); if (full) balls.turn(i, x, y + 0.36, z, 1, spin.setFromEuler(tilt.set(0.12, i * 1.9, 0.1))); else balls.hide(i); if (blocked) caps.turn(i, x, y + 0.36, z, 1, spin.setFromEuler(tilt.set(-0.1, i * 2.6, 0.12))); else caps.hide(i); });
      cups.done(); balls.done(); caps.done();
      const nF = Math.round(FL * (0.1 + 0.9 * S)), nFC = Math.round(14 * q * 2.2);
      F.forEach((f, i) => { const a = f.a + t * f.w * 0.25; if (i < nF) free.turn(i, Math.cos(a) * f.r, 2.35 + f.h + 0.08 * Math.sin(t * f.w + i), Math.sin(a) * f.r * 0.7, 0.85, spin.setFromEuler(tilt.set(i + t * f.w, i * 2, t * 0.4))); else free.hide(i); if (i < Math.min(14, nFC)) freeC.turn(i, Math.cos(a + 2) * (f.r + 0.35), 2.5 + f.h, Math.sin(a + 2) * (f.r + 0.35) * 0.7, 0.85, spin.setFromEuler(tilt.set(i - t * f.w, i * 3, t * 0.5))); else freeC.hide(i); });
      free.done(); freeC.done();
      const fire = clamp(1 - (held / ND) * 1.15, 0.08, 1); run += dt * fire * 1.9;
      for (let i = 0; i < 4; i++) { const u = (run + i * 0.25) % 1; pulses.at(i, -5.6 + u * 11.2, 2.5 + Math.sin(u * Math.PI) * 0.62, -3.7, u < 0.98 ? 1 : 0); } pulses.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${hhmm(shown)}, sleep pressure ${fmt(S * 100)} %`);
      s.read('b', `On ${nA} of ${ND} docking sites`);
      s.read('c', nC ? `On ${nC} of them` : 'No caffeine here');
      s.read('d', held > 11 ? 'The cell has gone quiet: you feel sleepy' : held > 6 ? 'The cell is slowing down' : 'The cell still fires briskly: you feel awake');
    },
    chart(ctx, w, h, c) { dayChart(ctx, w, h, c, res, shown, p); },
  };
}
