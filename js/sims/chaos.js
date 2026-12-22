// Three kinds of surprise from exact rules: twin double pendulums, a small model of the weather round the Earth
// (40 places on a circle, Lorenz 1996) and a tossed coin that follows the equations of a spinning disc.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe } from '../sim/props.js';

const G = 9.81, TAU = Math.PI * 2, DEG = Math.PI / 180, ARM = 0.5, U = 1.42 / ARM, PIN = 3.15; // pendulum arms of half a metre
const N = 40, FORCE = 8, MEAN = 2.29, SD = 3.62, STEP = 0.025, MONTH = 30, TOWN = 21; // 8 steps are one day
const SLOW = 7, HEIGHT = 9.5, R = 0.19; // coins: slower than real; units per metre; drawn radius

// Double pendulum with two equal arms and weights: angles a, b and their speeds p, q.
const swing = ([a, b, p, q]) => { const d = a - b, m = ARM * (3 - Math.cos(2 * d)); return [p, q, (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * ARM * (q * q + p * p * Math.cos(d))) / m, (2 * Math.sin(d) * (2 * p * p * ARM + 2 * G * Math.cos(a) + q * q * ARM * Math.cos(d))) / m]; };
const air = (x) => x.map((v, i) => (x[(i + 1) % N] - x[(i + N - 2) % N]) * x[(i + N - 1) % N] - v + FORCE);
const move = (f, x, h) => { const add = (k, c) => x.map((v, i) => v + c * k[i]), k1 = f(x), k2 = f(add(k1, h / 2)), k3 = f(add(k2, h / 2)), k4 = f(add(k3, h)); return x.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); };
// How far the coin has turned when it is caught, and which way its face then looks (above 0: heads, as it started).
const turnsOf = (up, spin) => (2 * up * spin) / G, facing = (turns, w) => Math.sin(w) ** 2 + Math.cos(w) ** 2 * Math.cos(TAU * turns);

export default {
  id: 'chaos',
  label: 'Twin pendulums, two Earths with their weather, and tossed coins, each started twice in almost the same way',
  mood: 'paper',
  shadow: 7,
  views: {
    home: { from: [2.2, 3.7, 10.6], at: [0, 2.85, 0] },
    near: { from: [1.3, 2.4, 7.4], at: [0, 1.75, 0] },
    weather: { from: [0, 3.0, 9.2], at: [0, 2.35, 0] },
    coin: { from: [2.2, 3.7, 9.0], at: [0.7, 1.4, 0] },
    hundred: { from: [0, 8.6, 6], at: [0, 0.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'pendulum', options: [{ value: 'pendulum', label: 'Twin pendulums', view: 'home' }, { value: 'weather', label: 'Weather' }, { value: 'coin', label: 'Two coins' }, { value: 'hundred', label: 'A hundred coins' }] },
    high: { label: 'Height of the start', min: 10, max: 160, step: 5, value: 120, unit: '°', digits: 0, when: (p) => p.mode === 'pendulum' },
    gap: { label: 'Difference at the start', value: '0.01', options: [{ value: '1', label: '1°' }, { value: '0.1', label: '0.1°' }, { value: '0.01', label: '0.01°' }, { value: '0.001', label: '0.001°' }], when: (p) => p.mode === 'pendulum' },
    error: { label: 'Error of the measurements', value: '0.01', options: [{ value: '0.1', label: '10 %' }, { value: '0.01', label: '1 %' }, { value: '0.001', label: '0.1 %' }], when: (p) => p.mode === 'weather' },
    eight: { label: 'Eight forecasts', value: false, when: (p) => p.mode === 'weather' },
    up: { label: 'Speed upwards', min: 0.8, max: 2.6, step: 0.05, value: 2.4, unit: 'm/s', digits: 2, when: (p) => p.mode === 'coin' || p.mode === 'hundred' },
    spin: { label: 'Turns per second', min: 2, max: 40, step: 1, value: 20, digits: 0, when: (p) => p.mode === 'coin' || p.mode === 'hundred' },
    wobble: { label: 'Wobble of the coin', min: 0, max: 60, step: 1, value: 0, unit: '°', digits: 0, when: (p) => p.mode === 'coin' || p.mode === 'hundred' },
    more: { label: 'Second toss is stronger by', min: 0, max: 5, step: 0.5, value: 3, unit: '%', digits: 1, when: (p) => p.mode === 'coin' },
    hand: { label: 'Who tosses', value: 'hand', options: [{ value: 'machine', label: 'A machine' }, { value: 'skilled', label: 'A trained hand' }, { value: 'hand', label: 'An ordinary hand' }], when: (p) => p.mode === 'hundred' },
  },
  actions: { go: { label: 'Start again', primary: true } },
  readouts: { a: 'Time', b: 'Result', c: 'What it means' },
  notes: {
    twins: { title: 'Two of the same kind', text: 'Same arms, same weights, no friction. Only the angle at the start is a tiny bit different.' },
    town: { title: 'One town', text: 'The chart below shows the weather at this one place, day by day.' },
    toss: { title: 'Like a flash photo', text: 'Each coin is drawn many times along its way. Gold is heads, blue is tails.' },
    board: { title: 'All start with heads up', text: 'Each coin gets nearly the same push. The small rest decides how it lands.' },
  },
  anchors: ['blue', 'orange', 'pivot', 'real', 'forecast', 'wrong', 'one', 'two', 'top', 'coins'],
  chart: { height: 150, label: 'Twins: their distance. Weather: one town over 30 days. Coins: which throws give heads and which give tails' },

  build(s) {
    const { p } = s, { THREE } = s, V = THREE.Vector3, rigs = { pendulum: s.group(), weather: s.group(), coin: s.group(), hundred: s.group() }; for (const g of Object.values(rigs)) s.add(g); let clock = 1, run = 0;

    // 1 — twin double pendulums on one stand
    const pend = rigs.pendulum, colours = ['blue', 'orange']; pend.add(s.cyl(1.0, 0.14, 'darkwood', { at: [0, 0.07, -0.75] }), s.cyl(0.07, PIN + 0.05, 'steel', { at: [0, PIN / 2, -0.75] })); const axle = s.cyl(0.05, 1.3, 'iron', { at: [0, PIN, -0.2], seg: 16 }); axle.rotation.x = Math.PI / 2; pend.add(axle);
    const twins = colours.map((c, k) => { const z = k ? 0.0 : 0.26, arms = [0, 1].map(() => s.cyl(0.04, 1.42, c)), bobs = [0, 1].map((i) => s.ball(i ? 0.17 : 0.12, c)), trail = s.rope(70, c, { r: 0.022 }); pend.add(...arms, ...bobs, trail.bodies.mesh, trail.joints.mesh); return { z, arms, bobs, trail, path: [], tip: [0, 0] }; });
    let state = [], time = 0, apart = [], part = 0; const gapNow = () => Math.hypot(twins[0].tip[0] - twins[1].tip[0], twins[0].tip[1] - twins[1].tip[1]);
    const posePend = () => twins.forEach((o, k) => { const [a, b] = state[k], x1 = ARM * Math.sin(a), y1 = -ARM * Math.cos(a), x2 = x1 + ARM * Math.sin(b), y2 = y1 - ARM * Math.cos(b); o.tip = [x2, y2]; o.arms[0].position.set((x1 / 2) * U, PIN + (y1 / 2) * U, o.z); o.arms[0].rotation.z = a; o.arms[1].position.set(((x1 + x2) / 2) * U, PIN + ((y1 + y2) / 2) * U, o.z); o.arms[1].rotation.z = b; o.bobs[0].position.set(x1 * U, PIN + y1 * U, o.z); o.bobs[1].position.set(x2 * U, PIN + y2 * U, o.z); });
    const keep = () => twins.forEach((o, k) => { const [a, b] = state[k]; o.path.push([ARM * (Math.sin(a) + Math.sin(b)) * U, PIN - ARM * (Math.cos(a) + Math.cos(b)) * U, o.z]); if (o.path.length > 64) o.path.shift(); });
    const startPend = () => { const a = p.high * DEG; state = [[a, a, 0, 0], [a + Number(p.gap) * DEG, a, 0, 0]]; time = 0; part = 0; apart = []; twins.forEach((o) => { o.path = []; }); posePend(); keep(); twins.forEach((o) => o.trail.set(o.path)); };

    // 2 — the weather: the real one, and forecasts that start with a small error
    const sky = rigs.weather, base = globe(s, { r: 1 }), balls = [], PUFF = [[33, -0.7], [41, 0], [49, 0.7], [57, 1.4]], white = s.tone('white').clone(), rain = s.tone('stone').clone().lerp(s.tone('night'), 0.55), wrong = s.tone('red').clone(), tint = white.clone();
    const makeEarth = (x, y, r) => { const g = s.group(), ball = base.ball.clone(), puffs = s.many('ball', N * PUFF.length, 'white', { r: 0.105 }); puffs.mesh.castShadow = false; g.add(ball, puffs.mesh, s.cone(0.055, 0.24, 'yellow', { at: [0, 0, 0] })); const pin = g.children[2], at = base.at(41, TOWN * 9 - 180, 0.2); pin.position.copy(at); pin.quaternion.setFromUnitVectors(new V(0, 1, 0), at.clone().normalize().negate()); g.scale.setScalar(r); g.position.set(x, y, 0); g.rotation.set(0.55, -TOWN * 9 * DEG + Math.PI / 2 + 0.12, 0, 'XYZ'); sky.add(g); balls.push({ g, puffs, pin, x: [] }); return balls.at(-1); };
    const real = makeEarth(-1.95, 2.35, 1.5), single = makeEarth(1.95, 2.35, 1.5), small = Array.from({ length: 8 }, (_, i) => makeEarth(0.45 + (i % 4) * 1.02, 2.95 - Math.floor(i / 4) * 1.2, 0.45)), forecasts = () => (p.eight ? small : [single]); let day = 0, lines = [], lost = 0, spot = N + TOWN + 4;
    const drawEarth = (o, truth) => { let most = 0, best = -1, keepIt = false; PUFF.forEach(([lat, off], j) => { for (let i = 0; i < N; i++) { const at = (arr) => { const f = i + off + N, a = Math.floor(f), k = f - a; return arr[a % N] * (1 - k) + arr[(a + 1) % N] * k; }, v = (at(o.x) - MEAN) / SD, k = clamp((v + 0.25) * 0.85, 0, 1.45), w = truth ? Math.abs(at(truth) - at(o.x)) / SD : 0, idx = j * N + i; if (k < 0.12 && w < 0.9) { o.puffs.hide(idx); continue; } const q = base.at(lat, i * 9 - 180, 0.03); o.puffs.at(idx, q.x, q.y, q.z, Math.max(k, w > 0.9 ? 0.6 : 0)); tint.copy(white).lerp(rain, clamp((k - 0.75) * 1.4, 0, 1)); if (w > 0.45) tint.lerp(wrong, clamp((w - 0.45) * 2, 0, 0.9)); o.puffs.tint(idx, tint); if (o === single && truth && w > 0.9) { const d = Math.abs(((i - TOWN - 1 + N * 1.5) % N) - N / 2); if (d < 7 && j < 3 && w > most) { most = w; best = idx; } if (idx === spot) keepIt = true; } } }); if (o === single && !keepIt && best >= 0) spot = best; o.puffs.done(); };
    const off = (o) => Math.sqrt(o.x.reduce((q, v, i) => q + (v - real.x[i]) ** 2, 0) / N) / SD, note = () => lines.push([day, real.x[TOWN], ...forecasts().map((o) => o.x[TOWN])]);
    const startSky = () => { const g = s.rng(5 + run * 7), bell = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, g()))) * Math.cos(TAU * g()); let x = Array.from({ length: N }, () => FORCE + bell()); for (let i = 0; i < 700; i++) x = move(air, x, STEP); real.x = x; for (const o of [single, ...small]) o.x = x.map((v) => v + Number(p.error) * SD * bell()); day = 0; lost = 0; lines = []; note(); single.g.visible = !p.eight; for (const o of small) o.g.visible = p.eight; [real, ...forecasts()].forEach((o) => drawEarth(o, o === real ? null : real.x)); };

    // 3 and 4 — coins: a gold half and a blue half, turned together
    const half = (y) => { const g = new THREE.CylinderGeometry(R, R, 0.022, 28); g.translate(0, y, 0); return g; }, coins = (n, parent) => { const a = s.many(half(0.011), n, 'gold'), b = s.many(half(-0.011), n, 'blue'); for (const m of [a, b]) { m.mesh.material = m.mesh.material.clone(); m.mesh.material.metalness = 0.25; m.mesh.material.roughness = 0.4; parent.add(m.mesh); } return { set(i, x, y, z, quat) { a.turn(i, x, y, z, 1, quat); b.turn(i, x, y, z, 1, quat); }, show(k) { a.show(k); b.show(k); }, done() { a.done(); b.done(); } }; };
    const axis = new V(), quat = new THREE.Quaternion(), flip = new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), Math.PI), flat = new THREE.Quaternion(), turned = (turns) => { const w = p.wobble * DEG; axis.set(0, Math.sin(w), Math.cos(w)).normalize(); return quat.setFromAxisAngle(axis, TAU * turns); }, heads = (up, spin) => facing(turnsOf(up, spin), p.wobble * DEG) > 0;
    const pair = rigs.coin, SHOTS = 72, WAY = 2.6, two = [0, 1].map((k) => { const z = k ? -0.75 : 0.75; for (const x of [-1, 1]) pair.add(s.cyl(0.34, 0.24, 'wood', { at: [x * WAY, 0.12, z] })); return { c: coins(SHOTS + 1, pair), z }; }); let shown = 1;
    const throwOf = (k) => { const m = k ? 1 + p.more / 100 : 1; return [p.up * m, p.spin * m]; };
    const drawPair = () => two.forEach((o, k) => { const [up, spin] = throwOf(k), T = (2 * up) / G, turns = up * spin * 2 / G, n = clamp(Math.round(turns * 7), 16, SHOTS), upTo = Math.floor(shown * n); for (let i = 0; i <= n; i++) { const f = i / n, t = f * T; if (i === n) { o.c.set(i, WAY, 0.27, o.z, heads(up, spin) ? flat : flip); continue; } o.c.set(i, -WAY + 2 * WAY * f, 0.3 + (up * t - (G / 2) * t * t) * HEIGHT, o.z, turned(spin * t)); } o.c.show(upTo + 1); o.c.done(); });
    const field = rigs.hundred, board = s.box(5.1, 0.12, 5.1, 'wood', { r: 0.05, at: [0, 0.06, 0] }), all = coins(100, field); field.add(board); let toss = [], fly = 0, total = 0, sum = 0, counted = true, round = 0;
    const startToss = () => { const g = s.rng(11 + round++), spread = { machine: 0, skilled: 0.012, hand: 0.06 }[p.hand], bell = () => (g() + g() + g() + g() - 2) * 1.73; toss = Array.from({ length: 100 }, () => [p.up * (1 + spread * bell()), p.spin * (1 + spread * bell())]); fly = 0; counted = false; }, landed = () => toss.filter(([u, w]) => fly >= (2 * u) / G).length, golds = () => toss.filter(([u, w]) => heads(u, w)).length;
    const drawField = () => { toss.forEach(([u, w], i) => { const x = ((i % 10) - 4.5) * 0.48, z = (Math.floor(i / 10) - 4.5) * 0.48, T = (2 * u) / G; if (fly >= T) all.set(i, x, 0.145, z, heads(u, w) ? flat : flip); else all.set(i, x, 0.15 + (u * fly - (G / 2) * fly * fly) * HEIGHT, z, turned(w * fly)); }); all.done(); };

    const start = () => { clock = 1; if (p.mode === 'pendulum') startPend(); else if (p.mode === 'weather') startSky(); else if (p.mode === 'coin') { shown = 0; drawPair(); } else { startToss(); drawField(); } }, on = (m) => p.mode === m, look = () => { if (on('coin')) { shown = 1; drawPair(); } if (on('hundred')) { total = sum = 0; startToss(); } };
    s.anchor('twins', () => on('pendulum') && [twins[0].bobs[0].position.x, twins[0].bobs[0].position.y, 0.4]); s.anchor('pivot', () => on('pendulum') && [0, PIN, 0.42]); s.anchor('blue', () => on('pendulum') && [...twins[0].path.at(-1).slice(0, 2), 0.42]); s.anchor('orange', () => on('pendulum') && [...twins[1].path.at(-1).slice(0, 2), 0.16]);
    const pinAt = (o) => o.pin.getWorldPosition(new V()).toArray(); s.anchor('town', () => on('weather') && pinAt(real)); s.anchor('real', () => on('weather') && [-1.95, 3.0, 1.35]); s.anchor('forecast', () => on('weather') && (p.eight ? [2.49, 3.15, 0.45] : [1.95, 3.0, 1.35])); s.anchor('wrong', () => on('weather') && (p.eight ? [2.49, 1.95, 0.45] : single.puffs.mesh.localToWorld(base.at(PUFF[Math.floor(spot / N)][0], (spot % N) * 9 - 180, 0.1)).toArray()));
    s.anchor('toss', () => on('coin') && [0, 0.3 + (p.up ** 2 / (2 * G)) * HEIGHT, 0.75]); s.anchor('top', () => on('coin') && [0, 0.3 + (p.up ** 2 / (2 * G)) * HEIGHT, 0.75]); s.anchor('one', () => on('coin') && [WAY, 0.32, 0.75]); s.anchor('two', () => on('coin') && [WAY, 0.32, -0.75]); s.anchor('board', () => on('hundred') && [-2.4, 0.16, 2.4]); s.anchor('coins', () => on('hundred') && [0.72, 0.2, 1.2]);
    s.label('the real weather', () => on('weather') && [-1.95, 0.72, 0.6], { side: 'bottom' }); const fcLabel = s.label('the forecast', () => on('weather') && [p.eight ? 1.98 : 1.95, 0.72, 0.6], { side: 'bottom', tone: 'accent' }), dayLabel = s.label('', () => on('weather') && [0, 4.0, 0.4], { side: 'top' }), ends = [0, 1].map((k) => s.label('', () => on('coin') && [WAY + 0.35, 0.32, k ? -0.75 : 0.75], { side: 'right' }));
    const change = (m) => { if (on(m)) start(); }; startPend(); startSky(); startToss();
    return {
      on: { mode(v) { for (const [k, g] of Object.entries(rigs)) g.visible = k === v; run = 0; round = 0; total = sum = 0; start(); }, high: () => change('pendulum'), gap: () => change('pendulum'), error: () => { run = 0; change('weather'); }, eight: () => { run = 0; change('weather'); }, up: look, spin: look, wobble: look, more: look, hand: look },
      act: { go() { if (on('weather')) run += 1; start(); } },
      update(dt) {
        dt = Math.min(dt, 0.1);
        if (on('pendulum')) { const n = Math.max(1, Math.ceil(dt / 0.002)); for (let i = 0; i < n; i++) { state = state.map((x) => move(swing, x, dt / n)); if (i % 8 === 7 || i === n - 1) keep(); } time += dt; posePend(); twins.forEach((o) => o.trail.set(o.path)); const d = gapNow(); if (!part && d > 0.2) part = time; if (!apart.length || time - apart.at(-1)[0] > 0.05) { apart.push([time, Math.log10(Math.max(1e-7, d))]); if (apart.length > 420) apart.shift(); } }
        else if (on('weather')) { if (day < MONTH) { const before = Math.floor(day * 8); day = Math.min(MONTH, day + dt * 2); const n = Math.floor(day * 8) - before; for (let i = 0; i < n; i++) for (const o of [real, ...forecasts()]) o.x = move(air, o.x, STEP); if (n) { note(); drawEarth(real); for (const o of forecasts()) drawEarth(o, real.x); if (!lost && forecasts().reduce((q, o) => q + off(o), 0) / forecasts().length > 0.8) lost = day; } } }
        else if (on('coin')) { if (shown < 1) { shown = Math.min(1, shown + dt / (((2 * p.up) / G) * SLOW)); drawPair(); } }
        else { fly += dt / SLOW; if (!counted || fly < 0.8) drawField(); if (!counted && landed() === 100) { counted = true; total += 100; sum += golds(); } }
        if ((clock += dt) < 0.1) return; clock = 0;
        if (on('pendulum')) { const d = gapNow(); s.read('a', `${fmt(time, 1)} s`); s.read('b', d < 0.001 ? `${fmt(d * 1e6, 0)} µm apart` : d < 0.1 ? `${fmt(d * 1000, d < 0.01 ? 1 : 0)} mm apart` : `${fmt(d * 100, 0)} cm apart`); s.read('c', part ? `They parted after ${fmt(part, 1)} seconds` : 'They still move as one'); }
        else if (on('weather')) { const e = forecasts().reduce((q, o) => q + off(o), 0) / forecasts().length; dayLabel.set(`day ${Math.floor(day)}`); fcLabel.set(p.eight ? 'eight forecasts' : 'the forecast'); s.read('a', `Day ${Math.floor(day)}`); s.read('b', `Off by ${fmt(e * 100, e < 0.02 ? 1 : 0)} % of the usual ups and downs`); s.read('c', lost ? `No use since day ${Math.floor(lost)}` : e > 0.35 ? 'Only the large pattern is right' : 'A good forecast'); }
        else if (on('coin')) { const a = throwOf(0), b = throwOf(1), n = (q) => (heads(...q) ? 'heads' : 'tails'); ends.forEach((l, k) => l.set(`${k ? 'second' : 'first'} toss${shown < 1 ? '' : `: ${n(k ? b : a)}`}`)); s.read('a', `${fmt((2 * p.up) / G, 2)} s in the air`); s.read('b', shown < 1 ? '…' : `${n(a)} and ${n(b)}`); s.read('c', `${fmt(turnsOf(...a), 1)} and ${fmt(turnsOf(...b), 1)} turns`); }
        else { const g = golds(); s.read('a', `${fmt((2 * p.up) / G, 2)} s in the air`); s.read('b', counted ? `${g} heads, ${100 - g} tails` : '…'); s.read('c', total ? `${fmt((sum / total) * 100, 1)} % heads in ${total} tosses` : '…'); }
      },
      chart(ctx, w, h, c) {
        const box = { x: 58, y: 10, w: w - 72, h: h - 32, c, grid: 2 }, small = { color: c.muted, size: 11 };
        if (on('pendulum')) { const x1 = Math.max(12, time), { my } = plot(ctx, { ...box, xmin: x1 - Math.max(12, Math.min(20, time)), xmax: x1, ymin: -6, ymax: 0.5, series: [{ data: apart, color: c.accent, width: 2.6 }] }); for (const [v, t] of [[0, '1 m'], [-3, '1 mm'], [-6, '1 µm']]) label(ctx, t, 52, my(v) + 4, { ...small, align: 'right' }); label(ctx, 'distance between the two ends, in steps of ten', box.x, h - 6, small); label(ctx, 'time →', w - 14, h - 6, { ...small, align: 'right' }); return; }
        if (on('weather')) { const n = lines[0].length - 1, { mx } = plot(ctx, { ...box, xmin: 0, xmax: MONTH, ymin: -9, ymax: 15, series: [...Array.from({ length: n - 1 }, (_, k) => ({ data: lines.map((d) => [d[0], d[k + 2]]), color: c.accent, width: n > 2 ? 1.2 : 2.2 })), { data: lines.map((d) => [d[0], d[1]]), color: c.ink, width: 2.6 }] }); label(ctx, 'rain', 52, 20, { ...small, align: 'right' }); label(ctx, 'sun', 52, h - 26, { ...small, align: 'right' }); label(ctx, 'real', 66, 22, { color: c.ink, size: 12 }); label(ctx, 'forecast', 100, 22, { color: c.accent, size: 12 }); for (const d of [10, 20, 30]) label(ctx, `day ${d}`, mx(d), h - 6, { ...small, align: d === 30 ? 'right' : 'center' }); return; }
        const X = (v) => box.x + ((v - 2) / 40) * box.w, Y = (v) => box.y + box.h - ((v - 0.7) / 2.1) * box.h, wob = Math.tan(p.wobble * DEG) ** 2, edge = wob >= 1 ? 0.5 : Math.acos(-wob) / TAU; ctx.fillStyle = c.gold ?? '#d9a72e'; ctx.globalAlpha = 0.75; ctx.fillRect(box.x, box.y, box.w, box.h); ctx.fillStyle = c.accent; for (let x = 0; x < box.w && edge < 0.5; x += 2) { const spin = 2 + (x / box.w) * 40, k = G / (2 * spin); for (let j = 0; (j + edge) * k < 2.8; j++) { const a = Math.max(0.7, (j + edge) * k), b = Math.min(2.8, (j + 1 - edge) * k); if (b > a) ctx.fillRect(box.x + x, Y(b), 2, Y(a) - Y(b)); } } ctx.globalAlpha = 1;
        const dot = (u, v, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(clamp(X(v), box.x, box.x + box.w), clamp(Y(u), box.y, box.y + box.h), r, 0, 7); ctx.fill(); }; if (on('coin')) for (const k of [0, 1]) { const [u, v] = throwOf(k); dot(u, v, 6, c.paper); dot(u, v, 4, c.ink); } else for (const [u, v] of toss) { dot(u, v, 2.6, c.paper); dot(u, v, 1.8, c.ink); }
        label(ctx, 'fast', 52, 20, { ...small, align: 'right' }); label(ctx, 'slow', 52, h - 26, { ...small, align: 'right' }); label(ctx, 'every throw has its place: gold lands heads, blue lands tails', box.x, h - 6, small); label(ctx, 'more turns →', w - 14, h - 6, { ...small, align: 'right' });
      },
    };
  },
};
