// The clock in your head: how it drifts out of step after a long flight, how sleep pressure builds
// through the day, and what a cup of coffee does at the docking sites that measure that pressure.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, latLon, person, table, cup as mug, plane } from '../sim/props.js';

const CITY = { home: { name: 'London', lat: 51.5, lon: -0.1 }, east: { name: 'Tokyo', lat: 35.7, lon: 139.7 }, west: { name: 'New York', lat: 40.7, lon: -74 } };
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
  readouts: { a: 'Where and when', b: 'The two clocks', c: 'Out of step', d: 'What that feels like' },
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

/** A 24-hour dial: noon at the top, midnight at the bottom. */
function dial(s, take, x, y, name, side = 'bottom') {
  const g = take(s.group()); g.position.set(x, y, 0);
  g.add(s.cyl(0.78, 0.09, 'white', { rot: [Math.PI / 2, 0, 0] }), s.ring(0.8, 0.05, 'steel', { rot: [0, 0, 0] }));
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.add(s.box(i % 6 ? 0.03 : 0.07, i % 6 ? 0.09 : 0.15, 0.03, 'ink', { at: [Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0.06], rot: [0, 0, -a] })); }
  const hand = s.group(s.box(0.055, 0.58, 0.035, 'red', { at: [0, 0.26, 0] })); hand.position.z = 0.08; g.add(hand, s.ball(0.07, 'ink', { at: [0, 0, 0.1] }));
  s.label(name, () => g.visible && g.parent.visible && [x, y + (side === 'top' ? 1.05 : -1.05), 0], { side });
  return { set: (h) => { hand.rotation.z = -((h % 24) / 24) * Math.PI * 2 + Math.PI; }, g };
}

// ---------- 1. jet lag ----------

function flying(s) {
  const { p, THREE: T } = s, { root, take } = own(s), R = 2.2, C = new T.Vector3(0.2, 3, 0);
  const g = take(globe(s, { r: R, grid: true })); g.position.copy(C);
  take(s.mesh(new T.SphereGeometry(R * 1.015, 48, 32, Math.PI / 2, Math.PI), 'night', { opacity: 0.6, side: 'double', cast: false, at: [C.x, C.y, C.z], rot: [0, Math.PI, 0] }));
  const sun = take(s.ball(0.72, 'sun', { at: [4.1, 5.3, 2.2], glow: 0.95, cast: false })); s.label('sunlight', () => root.visible && [3.35, 5.3, 2.2], { side: 'left', plain: true });
  const pin = (name) => { const q = s.group(s.cone(0.14, 0.42, name, { rot: [Math.PI, 0, 0], at: [0, 0.21, 0] }), s.ball(0.12, name, { at: [0, 0.47, 0] })); g.add(q); return q; };
  const pins = { home: pin('white'), east: pin('hot'), west: pin('hot') };
  for (const [k, q] of Object.entries(pins)) { const v = latLon(CITY[k].lat, CITY[k].lon, R); q.position.copy(v); q.lookAt(v.clone().multiplyScalar(2)); q.rotateX(Math.PI / 2); }
  const flier = take(plane(s, { l: 1.1, name: 'white', trim: 'hot' })); const route = s.rope(26, 'hot', { r: 0.035 }); root.add(route.bodies.mesh, route.joints.mesh);
  const upper = dial(s, take, 3.9, 3.2, 'the city clock', 'top'), lower = dial(s, take, 3.9, 1.1, 'your body clock');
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
  take(s.disc(8, 'ink', { at: [0, 0, 0], opacity: 0.5 }));
  take(table(s, { w: 2.3, d: 1.1, h: 0.09, y: 0.78, legs: 0.69, name: 'wood' }));
  const who = take(person(s, { h: 1.72, shirt: 'teal' })); who.position.set(0.1, 0, -0.95);
  const cupG = take(mug(s, { r: 0.17, h: 0.26, drink: 'brown' })); cupG.position.set(0.62, 0.78, 0.26);
  const lamp = take(s.ball(0.24, 'sun', { at: [-1.25, 1.5, -0.35], glow: 0.8, cast: false })); take(s.cyl(0.045, 0.75, 'steel', { at: [-1.25, 1.12, -0.35] })); take(s.cyl(0.22, 0.06, 'steel', { at: [-1.25, 0.78, -0.35] }));
  const bed = take(s.group(s.box(2.2, 0.34, 1.05, 'darkwood', { r: 0.05, at: [0, 0.42, 0] }), s.box(2.1, 0.2, 1, 'white', { r: 0.06, at: [0, 0.68, 0] }), s.box(0.52, 0.14, 0.74, 'white', { r: 0.06, at: [-0.74, 0.84, 0] }), s.box(1.3, 0.17, 1, 'blue', { r: 0.06, at: [0.4, 0.85, 0] })));
  bed.position.set(2.85, 0, -0.5);
  const tube = take(s.cyl(0.46, 3.1, 'glass', { at: [-2.3, 1.75, 0], opacity: 0.3, open: true, side: 'double', cast: false }));
  take(s.disc(0.46, 'steel', { at: [-2.3, 0.22, 0] })); const mark = take(s.ring(0.5, 0.035, 'hot', { at: [-2.3, 2.2, 0], rot: [Math.PI / 2, 0, 0] }));
  const N = 54, beads = take(s.many('ball', N, 'orange', { r: 0.105, cast: false })), lid = take(s.cyl(0.43, 0.09, 'white', { at: [-2.3, 2.1, 0], opacity: 0.85, cast: false }));
  const face = dial(s, take, 1.5, 2.55, 'time of day', 'top');
  const stand = { body: [0.08, 0, 0], lArm: [-0.5, 0, 0.25], rArm: [-0.5, 0, -0.25], lFore: [-0.9, 0, 0], rFore: [-0.9, 0, 0], lLeg: [0, 0, 0], rLeg: [0, 0, 0], lShin: [0, 0, 0], rShin: [0, 0, 0], head: [0, 0, 0] };
  const lying = { ...stand, body: [0, 0, 0], lArm: [0.2, 0, 0.12], rArm: [0.2, 0, -0.12], lFore: [-0.25, 0, 0], rFore: [-0.25, 0, 0], head: [0, 0, 0] };
  let res = night(p), shown = 7, clock = 0, down = 0;
  s.anchor('tube', () => root.visible && [-2.3, 2.6, 0.5]); s.anchor('cup', () => root.visible && [0.62, 1.05, 0.26]);
  return {
    root, redo() { res = night(p); }, jump(v) { shown = v; },
    update(dt) {
      shown += clamp(p.hour - shown, -6, 6) * Math.min(1, dt * 4);
      const [, S, eff] = at(res, shown), asleep = shown >= res.onset, dark = shown > 19.5 || shown < 7.6;
      for (let i = 0; i < N; i++) { const k = (i + 0.5) / N; if (k < S) { const a = i * 2.4, r2 = 0.3 * Math.sqrt((i % 7) / 7 + 0.08); beads.at(i, -2.3 + Math.cos(a) * r2, 0.3 + k * 2.6, Math.sin(a) * r2); } else beads.hide(i); }
      beads.done(); lid.position.y = 0.3 + eff * 2.6 + 0.07; lid.visible = eff < S - 0.004; mark.position.y = 0.3 + line(shown) * 2.6;
      face.set(shown); lamp.material.emissive.setScalar(dark ? 0.08 : 0.5); lamp.scale.setScalar(dark ? 0.82 : 1);
      down += ((asleep ? 1 : 0) - down) * Math.min(1, dt * 3.5);
      who.position.set(0.1 + down * 3.61, down * 0.93, -0.95 + down * 0.45); who.rotation.z = down * Math.PI * 0.5;
      who.pose(down > 0.5 ? lying : { ...stand, body: [0.08 + 0.3 * S, 0, 0], head: [0.12 * S, 0, 0] });
      cupG.visible = p.cup !== 'none' && shown >= CUPS[p.cup] - 0.2;
      if ((clock += dt) < 0.12) return; clock = 0;
      const C = caffeine(shown, p), base = night({ ...p, cup: 'none' }).onset, late = res.onset - base;
      s.read('a', asleep ? `Asleep since ${hhmm(res.onset)}` : `${hhmm(shown)}, awake for ${fmt(shown - WAKE, 1)} h`);
      s.read('b', `Sleep pressure ${fmt(S * 100)} %${C > 1 ? `, felt as ${fmt(eff * 100)} %` : ''}`);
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
  take(s.mesh(new T.SphereGeometry(7, 64, 32, 0, Math.PI * 2, 0, 0.55), 'teal', { at: [0, -5.1, 0], opacity: 0.95 }));
  const P = Array.from({ length: ND }, (_, i) => { const a = i * 2.4, r = 2.5 * Math.sqrt((i + 0.6) / ND); return [Math.cos(a) * r, Math.sin(a) * r * 0.62]; });
  const CO = [...P.keys()].sort((a, b) => P[a][0] ** 2 + P[a][1] ** 2 - P[b][0] ** 2 - P[b][1] ** 2);
  const cups = take(s.many(new T.CylinderGeometry(0.2, 0.15, 0.3, 14), ND, 'violet')), balls = take(s.many('ball', ND, 'orange', { r: 0.17 })), caps = take(s.many('ball', ND, 'white', { r: 0.17 }));
  const FL = 26, free = take(s.many('ball', FL, 'orange', { r: 0.13, cast: false })), freeC = take(s.many('ball', 14, 'white', { r: 0.13, cast: false }));
  const fibre = take(s.tube([[-5.6, 2.5, -3.6], [-2, 3.05, -3.8], [2, 3.05, -3.8], [5.6, 2.5, -3.6]], 0.2, 'nerve', { opacity: 0.9 })), pulses = take(s.many('ball', 4, 'yellow', { r: 0.16, glow: 0.7, cast: false }));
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
      P.forEach(([x, z], i) => { const y = Y(x, z), blocked = held2.has(i), full = !blocked && left2 > 0 && (left2 -= 1) >= 0; cups.at(i, x, y + 0.15, z, 1); cups.tint(i, s.tone(blocked ? 'stone' : 'violet')); if (full) balls.at(i, x, y + 0.42, z); else balls.hide(i); if (blocked) caps.at(i, x, y + 0.42, z); else caps.hide(i); });
      cups.done(); balls.done(); caps.done();
      const nF = Math.round(FL * (0.1 + 0.9 * S)), nFC = Math.round(14 * q * 2.2);
      F.forEach((f, i) => { const a = f.a + t * f.w * 0.25; if (i < nF) free.at(i, Math.cos(a) * f.r, 2.35 + f.h + 0.08 * Math.sin(t * f.w + i), Math.sin(a) * f.r * 0.7); else free.hide(i); if (i < Math.min(14, nFC)) freeC.at(i, Math.cos(a + 2) * (f.r + 0.35), 2.5 + f.h, Math.sin(a + 2) * (f.r + 0.35) * 0.7); else freeC.hide(i); });
      free.done(); freeC.done();
      const fire = clamp(1 - (held / ND) * 1.15, 0.08, 1); run += dt * fire * 1.9;
      for (let i = 0; i < 4; i++) { const u = (run + i * 0.25) % 1; pulses.at(i, -5.6 + u * 11.2, 2.5 + Math.sin(u * Math.PI) * 0.62, -3.7, u < 0.98 ? 1 : 0); } pulses.done();
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', `${hhmm(shown)}, sleep pressure ${fmt(S * 100)} %`);
      s.read('b', `Adenosine on ${nA} of ${ND} docking sites`);
      s.read('c', nC ? `Caffeine on ${nC} of them` : 'No caffeine here');
      s.read('d', held > 11 ? 'The cell has gone quiet: you feel sleepy' : held > 6 ? 'The cell is slowing down' : 'The cell still fires briskly: you feel awake');
    },
    chart(ctx, w, h, c) { dayChart(ctx, w, h, c, res, shown, p); },
  };
}
