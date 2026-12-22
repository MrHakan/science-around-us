// Forces change motion: a crate on a floor, a braking bus with loose passengers, an astronaut who throws
// balls, and a rocket cut open. Every speed on the chart is integrated from the forces.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, tree, house, globe } from '../sim/props.js';

const G = 9.81, K = 0.76; // K: scene units per metre in the bus
const V0 = 50 / 3.6; // the bus drives 50 km/h
const nice = (v) => { const u = 10 ** Math.floor(Math.log10(Math.max(1e-3, v * 1.05))); return u * [1, 1.5, 2, 3, 4, 5, 6, 8, 10].find((k) => k * u >= v * 1.05); };
const SPACE = (p) => p.mode === 'astronaut' || p.mode === 'rocket';

export default {
  id: 'forces-motion',
  label: 'A crate being pushed, a bus cut open while it brakes, an astronaut throwing balls and a rocket engine cut open',
  shadow: 7,
  views: {
    home: { from: [1.9, 2.1, 6.6], at: [0, 0.8, 0] },
    bus: { from: [1.6, 3.1, 10.8], at: [0, 1.45, 0] },
    rider: { from: [-0.3, 1.9, 5.2], at: [-1.1, 1.0, 0] },
    astronaut: { from: [0.6, 1.7, 7.6], at: [0, 1.6, 0] },
    rocket: { from: [0.3, 2.7, 9.8], at: [-0.7, 1.45, 0] },
    chamber: { from: [0.4, 2.6, 6.6], at: [-0.35, 1.5, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'crate', options: [{ value: 'crate', label: 'Crate', view: 'home' }, { value: 'bus', label: 'Bus', view: 'bus' }, { value: 'astronaut', label: 'Astronaut', view: 'astronaut' }, { value: 'rocket', label: 'Rocket', view: 'rocket' }] },
    push: { label: 'Push', min: 0, max: 400, step: 10, value: 150, unit: 'N', digits: 0, when: (p) => p.mode === 'crate' },
    mass: { label: 'Crate mass', min: 20, max: 100, step: 5, value: 50, unit: 'kg', digits: 0, when: (p) => p.mode === 'crate' },
    mu: { label: 'Friction', min: 0.05, max: 0.5, step: 0.05, value: 0.2, digits: 2, hint: 'ice … rubber', when: (p) => p.mode === 'crate' && !p.slick },
    slick: { label: 'Air cushion (no friction)', value: false, when: (p) => p.mode === 'crate' },
    brake: { label: 'Braking', min: 0, max: 8, step: 0.5, value: 3, unit: 'm/s²', digits: 1, hint: 'none … emergency', when: (p) => p.mode === 'bus' },
    hold: { label: 'Everyone holds a rail', value: false, when: (p) => p.mode === 'bus' },
    ball: { label: 'Mass of a ball', min: 1, max: 10, step: 1, value: 5, unit: 'kg', digits: 0, when: (p) => p.mode === 'astronaut' },
    toss: { label: 'Throwing speed', min: 2, max: 12, step: 1, value: 8, unit: 'm/s', digits: 0, when: (p) => p.mode === 'astronaut' },
    open: { label: 'Nozzle open at the back', value: true, when: (p) => p.mode === 'rocket' },
  },
  actions: { stop: 'Stop pushing', brake: { label: 'Brake the bus', primary: true }, go: 'Drive off', toss: 'Throw a ball', fire: 'Fire the rocket' },
  readouts: { a: 'Speed', b: 'Force', c: 'What happens' },
  notes: {
    net: { title: 'What is left over', text: 'Only the green arrow changes the speed: the push minus the friction. No green arrow, no change.' },
    luggage: { title: 'Nothing holds the suitcase', text: 'Its wheels hardly rub, so it keeps the speed it had.' },
    hand: { title: 'A push to each side', text: 'Pushing the ball away pushes the astronaut back, equally hard and at the same moment.' },
    front: { title: 'The front wall', text: 'Gas pushes here. If the back is open, no wall there cancels that push.' },
  },
  anchors: ['crate', 'grip', 'runner', 'rider', 'feet', 'rail', 'busbody', 'astronaut', 'ball', 'back', 'exhaust', 'side'],
  chart: { height: 130, label: 'Speed against time' },

  build(s) {
    const { p } = s, tracks = {};
    // One speed recorder per scene; each keeps the last seconds of its lines.
    const recorder = (names, span, unit, k = 1) => { const lines = names.map(([n, c]) => ({ n, c, data: [] })); let t0 = 0, last = -1; return { lines, clear() { t0 = 0; last = -1; lines.forEach((l) => { l.data.length = 0; }); }, add(dt, ...v) { t0 += dt; if (t0 - last < 0.05) return; last = t0; lines.forEach((l, i) => { l.data.push([t0, v[i] * k]); while (l.data[0][0] < t0 - span) l.data.shift(); }); }, span, unit, now: () => t0 }; };
    tracks.crate = recorder([['crate', 'accent']], 12, 'm/s'); tracks.bus = recorder([['bus', 'accent'], ['suitcase', 'hot']], 10, 'km/h', 3.6);
    tracks.astronaut = recorder([['astronaut', 'accent']], 16, 'm/s'); tracks.rocket = recorder([['rocket', 'accent']], 24, 'km/h', 3.6);
    const scenes = { crate: crate(s, tracks.crate), bus: bus(s, tracks.bus), astronaut: astronaut(s, tracks.astronaut), rocket: rocketEngine(s, tracks.rocket) };
    const floor = s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; if (floor) floor.visible = !SPACE(p); }, open: () => scenes.rocket.reset(), ball: () => scenes.astronaut.reset(), toss: () => scenes.astronaut.reset() },
      act: {
        stop() { s.set('mode', 'crate'); s.set('push', 0); }, brake() { s.set('mode', 'bus'); scenes.bus.brake(); }, go() { s.set('mode', 'bus'); scenes.bus.go(); },
        toss() { s.set('mode', 'astronaut'); scenes.astronaut.toss(); }, fire() { s.set('mode', 'rocket'); s.set('open', true); scenes.rocket.reset(true); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) {
        const r = tracks[p.mode], end = Math.max(r.span, r.now()), top = Math.max({ crate: 4, bus: 60, astronaut: 0.6, rocket: 1000 }[p.mode], ...r.lines.flatMap((l) => l.data.map((d) => nice(d[1]))));
        const { mx, my } = plot(ctx, { x: 52, y: 12, w: w - 156, h: h - 34, c, grid: 2, xmin: end - r.span, xmax: end, ymax: top, series: r.lines.map((l) => ({ data: l.data, color: c[l.c], width: 2.6 })) });
        label(ctx, fmt(top, top < 3 ? 1 : 0), 46, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, r.unit, 46, 32, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'time →', w - 98, h - 6, { color: c.muted, size: 11, align: 'right' });
        const at = r.lines.map((l) => (l.data.length ? my(l.data[l.data.length - 1][1]) + 4 : 0)); if (at.length > 1 && Math.abs(at[0] - at[1]) < 14) { const m = (at[0] + at[1]) / 2; const up = at[1] <= at[0]; at[1] = up ? m - 7 : m + 7; at[0] = up ? m + 7 : m - 7; }
        r.lines.forEach((l, i) => l.data.length && label(ctx, l.n, mx(end) + 6, clamp(at[i], 12, h - 22), { color: c[l.c], size: 12 }));
      },
    };
  },
};

// ---------- a person pushes a crate ----------

function crate(s, rec) {
  const { p } = s, root = s.add(s.group()), TOP = 6; // nobody can push faster than 6 m/s
  const box = s.group(s.box(1, 1, 1, 'wood', { r: 0.03, at: [0, 0.5, 0] })); for (const y of [0.09, 0.5, 0.91]) box.add(s.box(1.03, 0.1, 1.03, 'darkwood', { r: 0.02, at: [0, y, 0] })); root.add(box);
  const cushion = s.box(1.05, 0.06, 1.05, 'ice', { opacity: 0.55, r: 0.02, at: [0, 0.03, 0], cast: false }); root.add(cushion);
  const who = person(s, { h: 1.72 }); who.rotation.y = Math.PI / 2; root.add(who);
  const slabs = Array.from({ length: 11 }, () => s.box(0.03, 0.012, 2.6, 'muted', { cast: false, at: [0, 0.006, 0] })); const posts = Array.from({ length: 4 }, () => s.group(s.cyl(0.05, 1.3, 'grey', { at: [0, 0.65, 0] }), s.box(0.5, 0.28, 0.05, 'white', { at: [0, 1.25, 0.04], r: 0.02 }))); root.add(...slabs, ...posts);
  const signs = posts.map((q) => s.label('', () => root.visible && [q.position.x, 1.25, -1.45], { side: 'center', plain: true }));
  const push = s.arrow('accent', { r: 0.045 }), drag = s.arrow('hot', { r: 0.045 }), net = s.arrow('good', { r: 0.055 }); root.add(push, drag, net);
  s.label('push', () => root.visible && push.visible && [-0.52 - 0.004 * F, 0.72, 0.62], { side: 'left', tone: 'accent' }); s.label('friction', () => root.visible && drag.visible && [0.55 + fr * 0.004, 0.14, 0.62], { side: 'right', tone: 'hot' }); s.label('left over', () => root.visible && net.visible && [left * 0.002, 1.32, 0], { side: 'top', tone: 'good' });
  let v = 0, x = 0, F = 0, fr = 0, left = 0, clock = 1, step = 0, behind = 0;
  s.anchor('crate', () => root.visible && [0.2, 0.8, 0.5]); s.anchor('net', () => root.visible && [0, 1.12, 0]); s.anchor('grip', () => root.visible && [0.2, 0.03, 0.5]); s.anchor('runner', () => root.visible && [-0.95 - behind, 1.05, 0.1]);
  return {
    root,
    update(dt) {
      const N = p.mass * G, still = p.slick ? 0 : p.mu * 1.25 * N, slide = p.slick ? 0 : p.mu * N;
      F = p.push; if (v >= TOP - 1e-6) F = Math.min(F, slide);
      if (v < 1e-4 && F <= still) { v = 0; fr = F; } else fr = slide;
      left = F - fr; const was = v; v = Math.max(0, v + (left / p.mass) * dt); if (was > 0 && v === 0) fr = Math.min(F, still); v = Math.min(v, TOP);
      left = v === 0 && was === 0 ? 0 : left; x += v * dt; rec.add(dt, v);
      slabs.forEach((q, i) => { q.position.x = ((((i - x) % 11) + 11) % 11) - 5.5; });
      posts.forEach((q, i) => { const n = Math.ceil((x - 6 - i * 3) / 12), m = i * 3 + n * 12; q.position.set(m - x, 0, -1.5); signs[i].set(`${Math.round(m)} m`); });
      box.position.y = cushion.visible ? 0.07 : 0; cushion.visible = p.slick;
      // The runner keeps up while pushing and stops when told to stop.
      const pushing = p.push > 0; behind = pushing ? Math.max(0, behind - 5 * dt) : Math.min(6, behind + v * dt);
      step += (pushing ? v : 0) * dt * 3.4; who.walk(step, pushing && v > 0.05 ? 0.4 + v * 0.06 : 0);
      const lean = pushing ? 0.4 + Math.min(0.25, p.push / 1200) : 0, high = 0.91 + 0.466 * Math.cos(lean), up = Math.acos(clamp((high - 1.01) / 0.283, 0, 0.99)); // palms against the upper band of the crate, feet on the floor
      who.position.set(pushing ? -0.785 - 0.283 * Math.sin(up) - 0.466 * Math.sin(lean) - behind : -0.98 - behind, -0.91 * (1 - Math.cos(lean)), 0); who.joints.body.rotation.x = lean;
      if (pushing) { const a = -up - lean, b = up - 1.25; who.pose({ lArm: [a, 0, 0.06], rArm: [a, 0, -0.06], lFore: [b, 0, 0], rFore: [b, 0, 0], head: [-lean * 0.8, 0, 0] }); if (v <= 0.05) who.pose({ lLeg: [-0.25, 0, 0], rLeg: [0.45 + lean * 0.4, 0, 0], lShin: [0.3, 0, 0], rShin: [0.1, 0, 0] }); }
      const arrow = (q, from, to) => { q.visible = Math.abs(to[0] - from[0]) > 0.03; if (q.visible) q.set(from, to); };
      arrow(push, [-0.52 - F * 0.004, 0.72, 0.62], [-0.52, 0.72, 0.62]); arrow(drag, [0.55 + fr * 0.004, 0.14, 0.62], [0.55, 0.14, 0.62]); arrow(net, [0, 1.22, 0], [left * 0.004, 1.22, 0]);
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(v, 1)} m/s`); s.read('b', `Push ${fmt(F)} N, friction ${fmt(fr)} N`);
      s.read('c', v >= TOP - 1e-6 && p.push > slide ? 'Nobody can run and push faster' : left > 0.5 ? `Speeds up by ${fmt(left / p.mass, 1)} m/s every second` : left < -0.5 ? 'Friction slows the crate' : v > 0 ? 'Nothing pushes it, so it keeps its speed' : p.push > 0 ? 'Friction grips just as hard as the push' : 'Stands still');
    },
  };
}

// ---------- the bus ----------

function bus(s, rec) {
  const { p } = s, root = s.add(s.group()), Y = 0.52, frame = s.group(); root.add(frame);
  // Cut open: the side and the roof towards us are left out.
  frame.add(s.box(7.8, 0.14, 1.9, 'steel', { at: [0, Y - 0.07, 0], r: 0.04 }), s.box(7.8, 0.3, 0.08, 'accent', { at: [0, Y + 0.12, -0.95] }), s.box(7.8, 0.36, 0.08, 'accent', { at: [0, Y + 0.42, -0.95] }), s.box(7.8, 0.22, 0.08, 'accent', { at: [0, Y + 1.56, -0.95] }), s.box(7.8, 0.07, 0.95, 'white', { at: [0, Y + 1.69, -0.5], r: 0.02 }), s.box(7.6, 0.75, 0.02, 'glass', { opacity: 0.25, at: [0, Y + 1.02, -0.95], cast: false }), s.box(7.8, 0.22, 0.06, 'accent', { at: [0, Y - 0.2, 0.92], r: 0.02 }));
  for (let i = 0; i < 7; i++) frame.add(s.box(0.09, 0.9, 0.09, 'accent', { at: [-3.85 + i * 1.283, Y + 1.02, -0.95] }));
  frame.add(s.box(0.08, 1.75, 1.85, 'glass', { opacity: 0.28, at: [3.9, Y + 0.85, 0], cast: false }), s.box(0.1, 0.55, 1.9, 'accent', { at: [3.9, Y + 0.24, 0], r: 0.02 }), s.box(0.08, 1.7, 0.95, 'accent', { at: [-3.88, Y + 0.85, -0.48] }), s.box(0.06, 0.6, 1.1, 'grey', { at: [2.75, Y + 0.3, -0.35], r: 0.02 }));
  const wheels = []; for (const x of [-2.4, 2.5]) for (const z of [-0.8, 0.86]) { const w = s.group(s.cyl(0.38, 0.22, 'black', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.2, 0.24, 'steel', { rot: [Math.PI / 2, 0, 0], seg: 6 })); w.position.set(x, 0.38, z); wheels.push(w); frame.add(w); }
  for (const x of [-1.75, 0.15, 1.95]) frame.add(s.cyl(0.028, 1.68, 'yellow', { at: [x + 0.36, Y + 0.84, -0.1] })); frame.add(s.cyl(0.024, 7.2, 'yellow', { rot: [0, 0, Math.PI / 2], at: [0, Y + 1.6, -0.1] }));
  for (const x of [-3.2, -0.8, 1.1]) frame.add(s.box(0.42, 0.08, 0.42, 'violet', { at: [x, Y + 0.34, -0.66], r: 0.03 }), s.box(0.07, 0.5, 0.42, 'violet', { at: [x - 0.2, Y + 0.6, -0.66], r: 0.03 }), s.box(0.08, 0.32, 0.3, 'grey', { at: [x, Y + 0.16, -0.66] }));
  const sit = (x, z, opt) => { const q = person(s, { h: 1.25, ...opt }); q.rotation.y = Math.PI / 2; q.position.set(x, Y + 0.36 - 0.62, z); q.pose({ lLeg: [-1.5, 0, 0], rLeg: [-1.5, 0, 0], lShin: [1.4, 0, 0], rShin: [1.4, 0, 0], lArm: [-0.9, 0, 0.1], rArm: [-0.9, 0, -0.1], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0] }); frame.add(q); return q; };
  frame.add(s.box(0.4, 0.35, 0.45, 'black', { at: [3.18, Y + 0.18, -0.4], r: 0.03 }), s.ring(0.15, 0.02, 'black', { at: [3.62, Y + 0.72, -0.4], rot: [0, 1.1, 0] })); sit(3.2, -0.4, { shirt: 'ink' });
  const riders = [[-1.75, 'red', 0], [0.15, 'green', 1], [1.95, 'orange', 0]].map(([x, shirt, i]) => { const foot = s.group(), q = person(s, { h: 1.7 * K, shirt }); q.rotation.y = Math.PI / 2; foot.add(q); foot.position.set(x, Y, 0.08); frame.add(foot); return { foot, q, x, a: 0, w: 0, d: 0, walk: i }; });
  const bag = s.group(s.box(0.34, 0.5, 0.22, 'violet', { r: 0.05, at: [0, 0.33, 0] }), s.box(0.2, 0.24, 0.03, 'steel', { at: [0, 0.68, 0], r: 0.01 })); for (const x of [-0.12, 0.12]) bag.add(s.cyl(0.045, 0.2, 'black', { rot: [Math.PI / 2, 0, 0], at: [x, 0.045, 0] })); bag.position.set(0, Y, 0.6); frame.add(bag);
  // The street runs past: the camera rides along with the bus.
  const LEN = 24, street = []; const strip = (o, x, z) => { o.position.set(x, 0, z); street.push({ o, x }); root.add(o); };
  root.add(s.box(26, 0.02, 3.4, 'grey', { at: [0, 0.0, 0.2], cast: false })); for (let i = 0; i < 12; i++) strip(s.box(0.9, 0.012, 0.09, 'white', { at: [0, 0.02, 0], cast: false }), i * 2, 1.55);
  for (let i = 0; i < 4; i++) { strip(tree(s, { h: 2.1 + (i % 2) * 0.5, seed: i + 1 }), i * 6 + 1.4, -3); strip(house(s, { w: 2, h: 1.4, wall: i % 2 ? 'sand' : 'white' }), i * 6 + 4.4, -4); }
  const busArrow = s.arrow('accent', { r: 0.05 }), bagArrow = s.arrow('hot', { r: 0.05 }), pull = s.arrow('good', { r: 0.035 }), grip = s.arrow('good', { r: 0.035 }); root.add(busArrow, bagArrow, pull, grip);
  const tb = s.label('', () => root.visible && [-1.5 + (v / V0) * 3, 2.62, 0], { side: 'right', tone: 'accent' }), tg = s.label('', () => root.visible && [bagX, Y + 0.02, 0.98], { side: 'bottom', tone: 'hot' });
  let v = V0, vb = V0, bagX = 0.9, state = 'cruise', T = 0, dist = 0, clock = 1, acc = 0; const BAG0 = 0.9, FRONT = 3.55, BACK = -3.55;
  const me = riders[0];
  function reset() { v = V0; vb = V0; bagX = BAG0; T = 0; riders.forEach((r) => { r.a = 0; r.w = 0; r.d = 0; }); }
  s.anchor('luggage', () => root.visible && [bagX, Y + 0.45, 0.72]); s.anchor('rider', () => root.visible && [me.foot.position.x + Math.sin(me.a) * 1.0, Y + Math.cos(me.a) * 1.0, 0.2]); s.anchor('feet', () => root.visible && [me.foot.position.x + 0.05, Y + 0.05, 0.2]);
  s.anchor('rail', () => root.visible && [-1.39, Y + 0.95, -0.06]); s.anchor('busbody', () => root.visible && [-2.4, 0.42, 1]);
  return {
    root,
    brake() { reset(); rec.clear(); state = 'ready'; }, go() { reset(); rec.clear(); v = vb = 0; bagX = FRONT; state = 'wait'; },
    update(dt) {
      T += dt; acc = 0;
      if (state === 'ready' && T > 1) state = 'braking'; if (state === 'wait' && T > 1) state = 'driving off';
      if (state === 'cruise' && T > 7) { state = 'braking'; T = 0; }
      if (state === 'braking') { acc = -p.brake; v += acc * dt; if (v <= 0) { v = 0; state = 'stopped'; T = 0; } }
      if (state === 'stopped' && T > 6) { state = 'driving off'; } if (state === 'driving off') { acc = 1.6; v += acc * dt; if (v >= V0) { v = V0; state = 'cruise'; T = 0; } }
      // The suitcase keeps its own speed until the end wall takes it along.
      const roll = 0.015 * G * Math.sign(vb - v); if (Math.abs(vb - v) > 0.02) vb -= roll * dt; else if (Math.abs(acc) < 0.2) vb = v;
      bagX += (vb - v) * K * dt; if (bagX > FRONT) { bagX = FRONT; vb = Math.min(vb, v); } if (bagX < BACK) { bagX = BACK; vb = Math.max(vb, v); }
      dist += v * dt * K; rec.add(dt, v, vb);
      bag.position.x = bagX; wheels.forEach((w) => { w.rotation.z = -dist / 0.38; }); street.forEach((q) => { q.o.position.x = ((((q.x - dist) % LEN) + LEN) % LEN) - LEN / 2; });
      for (const r of riders) {
        // A standing body is a stick balanced on its feet; the floor drags the feet along, the rest follows late.
        const holds = p.hold, most = holds ? 9 : Math.abs(r.d) > 0.62 ? 12 : 1.1, want = -((G + 14) * r.a + 6 * r.w), u = clamp(want, -most, most);
        const run = !holds && Math.abs(r.a) > 0.2 ? clamp(5 * (Math.abs(r.a) - 0.2), 0, 1.6) * Math.sign(r.a) : 0;
        r.w += ((G * Math.sin(r.a) - acc * Math.cos(r.a) + u) / 1.3 - run * 3.2) * dt; r.a = clamp(r.a + r.w * dt, -0.8, 0.8); if (Math.abs(r.a) >= 0.8) r.w = 0;
        r.d = clamp(r.d + run * dt * K, -0.7, 0.7); if (!run && Math.abs(acc) < 0.2 && Math.abs(r.a) < 0.1) r.d -= Math.sign(r.d) * Math.min(Math.abs(r.d), 0.35 * dt);
        r.walk += (Math.abs(run) * 5 + (Math.abs(r.d) > 0.01 && !run ? 2 : 0)) * dt;
        r.foot.position.x = r.x + r.d; r.foot.rotation.z = -r.a; r.q.walk(r.walk, clamp(Math.abs(run) * 0.7 + (r.d && !run ? 0.2 : 0), 0, 0.8));
        const wave = clamp(Math.abs(r.a) * 2.2, 0, 1.2); if (holds) r.q.pose({ lArm: [-1.75, 0, 0.1], lFore: [-0.35, 0, 0], rArm: [0.1, 0, -0.1] }); else r.q.pose({ lArm: [-wave * Math.sign(r.a || 1), 0, 0.12 + wave * 0.6], rArm: [-wave * Math.sign(r.a || 1), 0, -0.12 - wave * 0.6], body: [Math.max(0, r.a) * 0.25, 0, 0] });
      }
      busArrow.visible = v > 0.4; if (busArrow.visible) busArrow.set([-1.5, 2.62, 0], [-1.5 + (v / V0) * 3, 2.62, 0]); bagArrow.visible = vb > 0.4; if (bagArrow.visible) bagArrow.set([bagX - (vb / V0) * 0.75, Y + 0.86, 0.62], [bagX + (vb / V0) * 0.75, Y + 0.86, 0.62]);
      const f = 70 * Math.abs(acc), dir = Math.sign(acc), hx = me.foot.position.x + Math.sin(me.a) * 0.95 + 0.3, len = Math.min(1.1, f * 0.0022);
      pull.visible = p.hold && f > 20; if (pull.visible) pull.set([hx, Y + 0.95, 0.12], [hx + dir * len * 0.7, Y + 0.95, 0.12]); grip.visible = f > 20; if (grip.visible) grip.set([me.foot.position.x, Y + 0.03, 0.34], [me.foot.position.x + dir * (p.hold ? len * 0.45 : Math.min(len, 0.3)), Y + 0.03, 0.34]);
      if ((clock += dt) < 0.1) return; clock = 0;
      tb.set(`bus ${fmt(v * 3.6)} km/h`); tg.set(`suitcase ${fmt(vb * 3.6)} km/h`);
      s.read('a', `Bus ${fmt(v * 3.6)} km/h, suitcase ${fmt(vb * 3.6)} km/h`); s.read('b', f > 20 ? `${fmt(f)} N needed to keep 70 kg with the bus` : 'None: nothing changes speed');
      s.read('c', state === 'braking' && p.brake > 0 ? (p.hold ? 'The rail slows each body along with the bus' : 'Bodies keep going: they tip forwards') : state === 'driving off' ? 'Bodies stay behind: they tip backwards' : state === 'stopped' || state === 'wait' ? 'The bus stands still' : 'Same speed for all: nobody feels a thing');
    },
  };
}

// ---------- an astronaut with nothing to hold on to ----------

function astronaut(s, rec) {
  const { p } = s, root = s.add(s.group()), who = person(s, { h: 1.7, shirt: 'white', trousers: 'white', skin: 'white' }), M = 100, BALLS = 6;
  who.joints.head.add(s.ball(0.2, 'white', { at: [0, 0.12, 0] }), s.ball(0.165, 'night', { at: [0, 0.13, 0.065], rough: 0.2 })); who.joints.body.add(s.box(0.42, 0.55, 0.2, 'bone', { r: 0.05, at: [0, 0.3, -0.24] }), s.box(0.2, 0.12, 0.06, 'accent', { r: 0.02, at: [0, 0.28, 0.16] }));
  who.rotation.y = -Math.PI / 2; root.add(who);
  // A station in the background, so that drifting can be seen. One scene unit is one metre.
  const st = s.group(s.cyl(0.75, 8.6, 'bone', { rot: [0, 0, Math.PI / 2] }), s.cyl(0.8, 0.2, 'steel', { rot: [0, 0, Math.PI / 2], at: [-2.2, 0, 0] }), s.cyl(0.8, 0.2, 'steel', { rot: [0, 0, Math.PI / 2], at: [2.2, 0, 0] })); for (let i = 0; i < 6; i++) st.add(s.cyl(0.17, 0.06, 'glass', { rot: [Math.PI / 2, 0, 0], at: [-3.6 + i * 1.45, 0.1, 0.74] })); for (const x of [-3, 3]) for (const y of [-1, 1]) st.add(s.box(1.9, 1.1, 0.04, 'physics', { at: [x, y * 1.75, -0.2] }), s.cyl(0.04, 0.8, 'steel', { at: [x, y * 0.95, -0.2] }));
  st.position.set(0, 2.7, -3.6); root.add(st); const earth = globe(s, { r: 7 }); earth.position.set(2, -9.4, -9); root.add(earth);
  const balls = Array.from({ length: BALLS }, () => { const b = s.ball(0.2, 'orange'); root.add(b); return { b, x: 0, v: 0, on: false }; });
  const mine = s.arrow('accent', { r: 0.045 }), its = s.arrow('hot', { r: 0.045 }); root.add(mine, its);
  const tag = s.label('', () => root.visible && v > 0.01 && [x + 0.3, 2.62, 0], { side: 'top', tone: 'accent' }), tag2 = s.label('', () => root.visible && last && last.x > -5 && [last.x, y0(last) + 0.25, 0], { side: 'top', tone: 'hot' });
  let x = -0.6, v = 0, mass = M, n = 0, T = 0, arm = 0, clock = 1, last = null, kick = 0; const y0 = () => 1.62;
  const reset = () => { x = -0.6; rec.clear(); v = 0; mass = M; n = 0; last = null; balls.forEach((q) => { q.on = false; }); };
  s.anchor('astronaut', () => root.visible && [x + 0.05, 1.35, 0.2]); s.anchor('hand', () => root.visible && [x - 0.52, 1.5, 0.12]); s.anchor('ball', () => root.visible && (last && last.x > -4.4 ? [last.x, 1.62, 0.2] : [x - 0.62, 1.62, 0.15]));
  return {
    root, reset, toss() { if (n >= BALLS || x > 2.6) reset(); arm = 0.35; },
    update(dt, t) {
      T += dt;
      if (arm > 0) { arm -= dt; if (arm <= 0) { // momentum: what the ball gets to the left, the astronaut gets to the right
        const m = p.ball, u = p.toss, rest = mass - m; v += (m * u) / mass; mass = rest; const q = balls[n++]; q.on = true; q.x = x - 0.7; q.v = v - u; q.r = 0.1 + 0.06 * Math.cbrt(m); last = q; kick = 0.5; } }
      kick = Math.max(0, kick - dt); x += v * dt; if (x > 4.9) reset();
      for (const q of balls) { q.b.visible = q.on && q.x > -9; if (q.on) { q.x += q.v * dt; q.b.position.set(q.x, y0(), 0); q.b.scale.setScalar(q.r / 0.2); q.b.rotation.z += dt * 2; } }
      who.position.set(x, 0.42 + 0.04 * Math.sin(t * 0.8), 0); who.rotation.z = 0.05 * Math.sin(t * 0.5);
      const reach = arm > 0 ? 0.7 : 1.45; who.pose({ lArm: [-reach, 0, -0.25], rArm: [-reach, 0, 0.25], lFore: [arm > 0 ? -1.4 : -0.15, 0, 0], rFore: [arm > 0 ? -1.4 : -0.15, 0, 0], lLeg: [-0.35, 0, 0.06], rLeg: [-0.12, 0, -0.06], lShin: [0.6, 0, 0], rShin: [0.45, 0, 0] });
      const held = !balls[n] || arm <= 0 && kick > 0 ? null : balls[n]; if (held && !held.on) { held.b.visible = true; held.b.scale.setScalar((0.1 + 0.06 * Math.cbrt(p.ball)) / 0.2); held.b.position.set(x - (arm > 0 ? 0.45 : 0.68), y0() + 0.04 * Math.sin(t * 0.8), 0); }
      mine.visible = v > 0.01; if (mine.visible) mine.set([x + 0.3, 2.42, 0], [x + 0.3 + Math.min(2.4, 0.25 + v * 0.7), 2.42, 0]); its.visible = kick > 0; if (kick > 0 && last) { its.set([x - 0.7, 1.95, 0], [x - 1.7, 1.95, 0]); }
      rec.add(dt, v); if ((clock += dt) < 0.1) return; clock = 0;
      tag.set(`${fmt(v, 2)} m/s`); tag2.set(last ? `ball: ${fmt(-last.v, 1)} m/s` : '');
      s.read('a', `${fmt(v, 2)} m/s to the right`); s.read('b', `${n} ${n === 1 ? 'ball' : 'balls'} thrown, ${BALLS - n} left`); s.read('c', n ? 'Balls go left, so the astronaut goes right' : 'Floating: arms and legs find nothing to push');
    },
  };
}

// ---------- a rocket engine cut open ----------

function rocketEngine(s, rec) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), N = s.low ? 150 : 260, L = 1.25, R = 0.62, HOLE = 0.24, Y = 1.5, X0 = -0.35;
  const ship = s.group(); ship.position.set(X0, Y, 0); root.add(ship);
  // Shells turned around the x axis; the quarter towards us is cut away.
  const shell = (pts, c, opt = {}) => { const m = s.mesh(new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), 56, 0.35, Math.PI * 1.42), c, { side: 'double', ...opt }); const g = s.group(m); g.rotation.z = -Math.PI / 2; return g; };
  const hull = shell([[-L - 0.12, R + 0.14], [L + 0.1, R + 0.14], [L + 1.3, R + 0.02], [L + 2, 0.36], [L + 2.45, 0.0]], 'white'), chamber = shell([[-L, HOLE], [-L, R], [L, R], [L, 0]], 'copper'), bell = shell([[-L - 1.05, 0.72], [-L - 0.55, 0.52], [-L - 0.2, 0.32], [-L, HOLE]], 'iron'), rim = shell([[-L - 0.12, R + 0.14], [-L - 0.12, HOLE + 0.02]], 'steel');
  const plug = s.cyl(HOLE + 0.03, 0.08, 'iron', { rot: [0, 0, Math.PI / 2], at: [-L, 0, 0] }), tank = s.capsule(0.42, 0.55, 'cold', { rot: [0, 0, Math.PI / 2], at: [L + 0.95, -0.1, -0.1], opacity: 0.85 }); ship.add(hull, chamber, bell, rim, plug, tank);
  for (const a of [-0.4, 2.8, -1.9]) { const f = s.extrude([[-L - 0.6, R + 0.6], [-L - 0.05, R + 0.12], [-L + 0.8, R + 0.12]], 0.05, 'accent'); const g = s.group(f); g.rotation.x = a; ship.add(g); }
  const gas = s.many('ball', N, 'orange', { r: 0.05 }); root.add(gas.mesh); const JET = s.low ? 90 : 170, jet = s.many('ball', JET, 'orange', { r: 0.055 }); root.add(jet.mesh); const dust = s.many('ball', 40, 'muted', { r: 0.022 }); root.add(dust.mesh);
  const rand = s.rng(5), q = Array.from({ length: N }, () => spawn({})), specks = Array.from({ length: 40 }, () => [rand.range(-6, 6), rand.range(-0.6, 3.8), rand.range(-3, -1.4)]);
  function spawn(o) { const a = rand() * Math.PI * 2, r = R * 0.9 * Math.sqrt(rand()), z = rand.range(-1, 1), b = rand() * Math.PI * 2, k = Math.sqrt(1 - z * z), v = rand.range(2.2, 3.4); return Object.assign(o, { x: rand.range(-L, L) * 0.95, y: r * Math.cos(a), z: r * Math.sin(a), vx: v * z, vy: v * k * Math.cos(b), vz: v * k * Math.sin(b), out: false }); }
  const front = s.arrow('good', { r: 0.07 }), back = s.arrow('hot', { r: 0.07 }), up = s.arrow('muted', { r: 0.04 }), down = s.arrow('muted', { r: 0.04 }); root.add(front, back, up, down);
  const A = 1.15; s.label('push on the front', () => root.visible && burning && [X0 + L + A * 0.6, Y - 0.12, 0.72], { side: 'bottom', tone: 'good' }); s.label('push on the back', () => root.visible && burning && !p.open && [X0 - L - A * 0.7, Y + 0.14, 0.72], { side: 'top', tone: 'hot' });
  const jets = Array.from({ length: JET }, () => { const a = rand() * Math.PI * 2, r = Math.sqrt(rand()); return { k: rand(), y: r * Math.cos(a), z: r * Math.sin(a), on: false }; });
  let fuel = 600, v = 0, burning = true, T = 0, clock = 1, travel = 0;
  // 1 tonne at the start, 600 kg of it fuel, thrown out at 3,000 m/s, 5 kg every second. The show runs ten times faster.
  const reset = (go) => { fuel = 600; v = 0; T = 0; burning = true; rec.clear(); q.forEach(spawn); if (!go && !p.open) burning = true; };
  s.anchor('front', () => root.visible && [X0 + L, Y + 0.1, 0.1]); s.anchor('back', () => root.visible && [X0 - L, Y, 0.12]); s.anchor('exhaust', () => root.visible && [X0 - L - 1.7, Y + 0.1, 0.1]); s.anchor('side', () => root.visible && [X0 + 0.2, Y - R, 0.1]);
  return {
    root, reset,
    update(dt) {
      T += dt; plug.visible = !p.open;
      if (p.open && burning) { const m = 400 + fuel, use = Math.min(fuel, 5 * dt * 10); v += (3000 * use) / m; fuel -= use; if (fuel <= 0) burning = false; }
      if (!burning && T > 24) reset(); rec.add(dt, v);
      q.forEach((o, i) => {
        if (o.out && o.x < -L - 1) { if (burning) spawn(o); else { gas.hide(i); return; } }
        o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const r = Math.hypot(o.y, o.z);
        if (!o.out) {
          if (o.x > L) { o.x = L; o.vx = -Math.abs(o.vx); }
          if (o.x < -L) { if (p.open && r < HOLE) { o.out = true; const k = rand.range(4.4, 5.6), w = r / HOLE; o.vx = -k; o.vy = (o.y / (r || 1)) * w * k * 0.2; o.vz = (o.z / (r || 1)) * w * k * 0.2; } else { o.x = -L; o.vx = Math.abs(o.vx); } }
          if (r > R) { const ny = o.y / r, nz = o.z / r, d = o.vy * ny + o.vz * nz; if (d > 0) { o.vy -= 2 * d * ny; o.vz -= 2 * d * nz; } o.y = ny * R; o.z = nz * R; }
          else if (p.open && Math.abs(o.x) < L && rand() < dt * 0.9 && o.vx > -1) { o.vx -= 0.7; }
        }
        gas.at(i, X0 + o.x, Y + o.y, o.z, burning || o.out ? 1 : 0.5);
      }); gas.done();
      jets.forEach((o, i) => { // the stream outside, wider and thinner the further it gets
        o.k += dt * 1.1; if (o.k > 1) { o.k -= 1; o.on = p.open && burning; } const w = HOLE * 0.8 + o.k * 0.95; if (!o.on) jet.hide(i); else jet.at(i, X0 - L - o.k * 4.6, Y + o.y * w, o.z * w, 1.15 - o.k * 0.75); }); jet.done();
      travel += dt * Math.min(9, v / 260); dust.show(40); specks.forEach((d, i) => dust.at(i, ((((d[0] - travel) % 12) + 12) % 12) - 6, d[1], d[2])); dust.done();
      const on = burning, side = 0.34; front.visible = back.visible = up.visible = down.visible = on;
      if (on) { front.set([X0 + L - 0.35, Y, 0.72], [X0 + L - 0.35 + A, Y, 0.72]); back.visible = !p.open; if (!p.open) back.set([X0 - L + 0.35, Y, 0.72], [X0 - L + 0.35 - A, Y, 0.72]); up.set([X0, Y + R - 0.12, 0.5], [X0, Y + R + side + 0.1, 0.5]); down.set([X0, Y - R + 0.12, 0.5], [X0, Y - R - side - 0.1, 0.5]); }
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(v * 3.6)} km/h`); s.read('b', !p.open ? 'All pushes cancel' : burning ? '15,000 N forwards' : 'None: the engine is off'); s.read('c', !p.open ? 'Closed on all sides: it goes nowhere' : burning ? `${fmt(fuel)} kg of fuel left to throw out` : 'No fuel, no push: it coasts at the same speed');
    },
  };
}
