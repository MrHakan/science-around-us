// Forces change motion: a crate on a floor, a braking bus with loose passengers, an astronaut who throws
// balls, and a rocket cut open. Every speed on the chart is integrated from the forces.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, tree, house, globe, truck } from '../sim/props.js';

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
    bus: { from: [1.6, 3.1, 11.5], at: [0.08, 1.45, 0] },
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
  readouts: { a: 'Speed', b: { crate: 'Forces', bus: 'Force', astronaut: 'Balls', rocket: 'Force' }, c: 'What happens' },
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

/** Wooden crate, one metre wide: planks with gaps, a frame along the edges, a brace across each side, nails. */
function crateModel(s) {
  const g = s.group(), pine = ['#c0915f', '#b78754', '#c99a68'], board = (w, h, d, x, y, z, i, rot) => { const m = s.box(w, h, d, pine[i % 3], { tex: 'wood', texSize: 1.7 + (i % 3) * 0.4, at: [x, y, z], r: 0.008, ...(rot ? { rot } : {}) }); g.add(m); return m; };
  g.add(s.box(0.92, 0.92, 0.92, '#3b2c20', { at: [0, 0.5, 0] }));
  for (let i = 0; i < 6; i++) { const q = -0.415 + i * 0.166; board(0.156, 0.94, 0.03, q, 0.5, 0.465, i); board(0.156, 0.94, 0.03, q, 0.5, -0.465, i + 1); board(0.03, 0.94, 0.156, 0.465, 0.5, q, i + 2); board(0.03, 0.94, 0.156, -0.465, 0.5, q, i); board(0.156, 0.03, 0.96, q, 0.965, 0, i + 1); }
  for (const z of [-1, 1]) { for (const y of [0.07, 0.93]) board(1.02, 0.12, 0.032, 0, y, z * 0.494, y > 0.5 ? 0 : 1); for (const x of [-1, 1]) board(0.12, 0.74, 0.032, x * 0.45, 0.5, z * 0.494, 2); board(1.06, 0.1, 0.026, 0, 0.5, z * 0.492, 1, [0, 0, 0.7]); }
  for (const x of [-1, 1]) { for (const y of [0.07, 0.93]) board(0.032, 0.12, 0.96, x * 0.494, y, 0, y > 0.5 ? 1 : 2); for (const z of [-1, 1]) board(0.032, 0.74, 0.11, x * 0.494, 0.5, z * 0.42, 0); board(0.026, 0.1, 1.0, x * 0.492, 0.5, 0, 2, [0.7, 0, 0]); }
  const nails = s.many('ball', 48, 'iron', { r: 0.011, cast: false }); let n = 0; for (const z of [-1, 1]) for (const y of [0.05, 0.09, 0.91, 0.95]) for (const x of [-0.45, 0.45, 0]) nails.at(n++, x, y, z * 0.51); for (const x of [-1, 1]) for (const y of [0.05, 0.09, 0.91, 0.95]) for (const z of [-0.42, 0.42, 0]) nails.at(n++, x * 0.51, y, z); nails.done(); g.add(nails.mesh);
  return g;
}

function crate(s, rec) {
  const { p } = s, root = s.add(s.group()), TOP = 6; // nobody can push faster than 6 m/s
  const box = crateModel(s); root.add(box);
  // The concrete floor runs past: its pattern repeats every metre, like its joints.
  const floor = s.box(14, 0.06, 3.7, 'concrete', { tex: 'concrete', texSize: 1, at: [0, -0.027, -0.35], cast: false }); root.add(floor);
  const cushion = s.box(1.05, 0.06, 1.05, 'ice', { opacity: 0.55, r: 0.02, at: [0, 0.03, 0], cast: false }); root.add(cushion);
  const who = person(s, { h: 1.72 }); who.rotation.y = Math.PI / 2; root.add(who);
  const slabs = Array.from({ length: 11 }, () => s.box(0.022, 0.006, 3.7, '#8a8378', { cast: false, at: [0, 0.003, -0.35], r: 0 })); const posts = Array.from({ length: 4 }, () => s.group(s.cyl(0.13, 0.03, 'iron', { at: [0, 0.02, 0] }), s.cyl(0.028, 1.3, 'steel', { at: [0, 0.65, 0] }), s.box(0.56, 0.3, 0.03, 'steel', { at: [0, 1.25, 0.03], r: 0.012 }), s.box(0.52, 0.26, 0.012, 'panel', { at: [0, 1.25, 0.05], r: 0 }))); root.add(...slabs, ...posts);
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
      floor.position.x = -(((x % 1) + 1) % 1); slabs.forEach((q, i) => { q.position.x = ((((i - x) % 11) + 11) % 11) - 5.5; });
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
  // Cut open: the side and the half of the roof towards us are left out.
  const { THREE } = s, AXLES = [-2.4, 2.5], coach = { rough: 0.35 }, arches = (o) => { for (const x of AXLES) { o.lineTo(x - 0.438, 0.24); o.absarc(x, 0.38, 0.46, Math.PI + 0.309, -0.309, true); } }, panel = (o, depth, name, at, opts) => { const g = new THREE.ExtrudeGeometry(o, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 18 }); frame.add(s.mesh(g, name, { at, ...opts })); };
  const wall = new THREE.Shape(); wall.moveTo(-3.88, 0.24); arches(wall); wall.lineTo(3.9, 0.24); wall.lineTo(3.93, 1.1); wall.lineTo(3.8, 2.06); wall.quadraticCurveTo(3.76, 2.2, 3.6, 2.2); wall.lineTo(-3.74, 2.2); wall.quadraticCurveTo(-3.88, 2.2, -3.88, 2.06);
  for (let i = 0; i < 6; i++) { const x0 = -3.66 + i * 1.23, x1 = x0 + 1.13, y0 = Y + 0.64, y1 = Y + 1.44, q = 0.09, h = new THREE.Path(); h.moveTo(x0 + q, y0); h.lineTo(x1 - q, y0); h.quadraticCurveTo(x1, y0, x1, y0 + q); h.lineTo(x1, y1 - q); h.quadraticCurveTo(x1, y1, x1 - q, y1); h.lineTo(x0 + q, y1); h.quadraticCurveTo(x0, y1, x0, y1 - q); h.lineTo(x0, y0 + q); h.quadraticCurveTo(x0, y0, x0 + q, y0); wall.holes.push(h); }
  panel(wall, 0.05, 'accent', [0, 0, -0.985], coach); frame.add(s.box(7.5, 0.84, 0.012, 'glass', { opacity: 0.2, at: [0, Y + 1.04, -0.96], cast: false }), s.box(7.6, 0.56, 0.02, '#d9d6cd', { at: [0, Y + 0.33, -0.905], rough: 0.8 }), s.box(7.6, 0.05, 0.07, '#b9b5aa', { at: [0, Y + 0.62, -0.9] }));
  const sill = new THREE.Shape(); sill.moveTo(-3.88, 0.24); arches(sill); sill.lineTo(3.9, 0.24); sill.lineTo(3.9, Y); for (const x of [...AXLES].reverse()) { sill.lineTo(x + 0.438, Y); sill.lineTo(x + 0.438, Y + 0.3); sill.lineTo(x - 0.438, Y + 0.3); sill.lineTo(x - 0.438, Y); } sill.lineTo(-3.88, Y); panel(sill, 0.03, 'accent', [0, 0, 0.93], coach);
  frame.add(s.box(7.76, 0.1, 1.84, '#8f959a', { at: [0, Y - 0.055, 0], rough: 0.8 }), s.box(7.76, 0.012, 0.05, 'yellow', { at: [0, Y + 0.001, 0.88], cast: false }), s.box(7.6, 0.16, 1.4, 'iron', { at: [0, 0.34, 0] }));
  for (const x of AXLES) for (const k of [-1, 1]) frame.add(s.cyl(0.475, 0.2, '#6f7478', { arc: Math.PI, rot: [Math.PI / 2, Math.PI / 2, 0], at: [x, 0.38, k * 0.83], side: 'double' }));
  // Roof with a rounded edge, the cooling unit on top, a lining inside.
  frame.add(s.extrude([[-0.99, 2.12], [-0.985, 2.2], [-0.93, 2.275], [-0.72, 2.325], [-0.3, 2.35], [0, 2.355], [0, 2.3], [-0.3, 2.295], [-0.7, 2.268], [-0.88, 2.225], [-0.925, 2.16], [-0.925, 2.12]], 7.62, 'white', { rot: [0, -Math.PI / 2, 0], at: [-0.03, 0, 0], bevel: 0.008, ...coach }), s.box(1.7, 0.16, 0.8, 'white', { at: [-1.6, 2.41, -0.48], r: 0.05 }), s.box(1.2, 0.02, 0.5, '#9aa0a4', { at: [-1.6, 2.495, -0.48], r: 0.005 }));
  // Front: a curved nose with lamps, the big windscreen, a display for the line, wipers and a mirror. Rear: half a wall with lamps.
  frame.add(s.loft([[0.2, 0.05], [0.42, 0.1], [0.9, 0.11], [1.1, 0.06]].map(([y, q]) => ({ at: [3.9, y, 0], r: [q, 0.96] })), 'accent', { power: 5, ...coach }), s.box(0.03, 0.98, 1.8, 'glass', { opacity: 0.26, at: [3.88, 1.58, 0], rot: [0, 0, 0.12], cast: false }), s.box(0.16, 0.2, 1.86, 'accent', { at: [3.74, 2.16, 0], r: 0.05, ...coach }), s.box(0.02, 0.13, 1.1, 'black', { at: [3.826, 2.16, 0], rough: 0.2 }), s.box(0.012, 0.05, 0.6, 'orange', { at: [3.836, 2.16, 0.1], glow: 0.6, cast: false }));
  for (const k of [-1, 1]) frame.add(s.tube([[3.95, 1.08, k * 0.91], [3.9, 1.6, k * 0.91], [3.79, 2.12, k * 0.91]], 0.032, 'accent', coach), s.ball(0.1, 'white', { at: [3.965, 0.66, k * 0.72], rough: 0.15 }), s.box(0.05, 0.06, 0.2, 'orange', { at: [3.99, 0.52, k * 0.72], r: 0.02 })); for (const z of [-0.4, 0.35]) frame.add(s.tube([[4.0, 1.12, z], [3.95, 1.3, z + 0.18], [3.9, 1.6, z + 0.4]], 0.01, 'black'));
  frame.add(s.tube([[3.86, 1.98, 0.93], [4.02, 2.02, 1.03], [4.1, 1.9, 1.08]], 0.016, 'black'), s.box(0.06, 0.3, 0.17, 'black', { at: [4.1, 1.75, 1.08], r: 0.03 }), s.box(0.1, 1.94, 0.97, 'accent', { at: [-3.88, 1.24, -0.485], r: 0.04, ...coach }), s.box(0.03, 0.6, 0.7, 'glass', { at: [-3.94, 1.68, -0.42], r: 0.05 }), ...[0.62, 0.8].map((y) => s.box(0.03, 0.13, 0.16, y > 0.7 ? 'red' : 'orange', { at: [-3.94, y, -0.8], r: 0.02 })), s.box(0.05, 0.75, 1.0, '#8f959a', { at: [2.72, Y + 0.375, -0.42], r: 0.02 }));
  // Real lorry wheels, borrowed from the shared lorry.
  const wheels = truck(s, { l: 10 }).wheels.slice(0, 4); wheels.forEach((w, i) => { w.scale.setScalar(0.76); w.position.set(AXLES[i < 2 ? 1 : 0], 0.38, (i % 2 ? -1 : 1) * 0.83); frame.add(w); });
  // Poles, the rail along the ceiling with its loops, and seats with a grab bar.
  for (const x of [-1.75, 0.15, 1.95]) frame.add(s.cyl(0.026, 1.76, 'yellow', { at: [x + 0.36, Y + 0.88, -0.1], rough: 0.35 }), s.cyl(0.05, 0.02, 'steel', { at: [x + 0.36, Y + 0.012, -0.1] })); frame.add(s.cyl(0.024, 7.2, 'yellow', { rot: [0, 0, Math.PI / 2], at: [0, Y + 1.6, -0.1], rough: 0.35 }));
  const loops = s.many(new THREE.TorusGeometry(0.052, 0.011, 8, 24), 12, 'white', { cast: false }), bands = s.many(new THREE.BoxGeometry(0.03, 0.17, 0.008), 12, 'black', { cast: false }), side = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2); for (let i = 0; i < 12; i++) { const x = -3.1 + i * 0.5; bands.turn(i, x, Y + 1.52, -0.1, 1, side); loops.turn(i, x, Y + 1.39, -0.1, 1, side); } loops.done(); bands.done(); frame.add(loops.mesh, bands.mesh);
  for (const x of [-3.2, -0.8, 1.1]) frame.add(s.sculpt([{ ball: [0, 0.35, 0], r: [0.24, 0.055, 0.21] }, { limb: [[-0.2, 0.4, 0], [-0.27, 0.86, 0]], r: [0.04, 0.035], flat: [1, 1, 5] }, { limb: [[-0.18, 0.35, -0.1], [-0.18, 0.35, 0.1]], r: [0.06, 0.06] }], 'violet', { cell: 0.025, melt: 0.08, tex: 'fabric', texSize: 0.25, at: [x, Y, -0.64] }), s.tube([[x - 0.27, Y + 0.7, -0.84], [x - 0.29, Y + 0.93, -0.8], [x - 0.29, Y + 0.95, -0.64], [x - 0.29, Y + 0.93, -0.48], [x - 0.27, Y + 0.7, -0.44]], 0.014, 'yellow'), s.box(0.1, 0.3, 0.12, 'iron', { at: [x, Y + 0.15, -0.66] }), s.box(0.3, 0.02, 0.2, 'iron', { at: [x, Y + 0.012, -0.66] }));
  const sit = (x, z, opt) => { const q = person(s, { h: 1.25, ...opt }); q.rotation.y = Math.PI / 2; q.position.set(x, Y + 0.36 - 0.62, z); q.pose({ lLeg: [-1.5, 0, 0], rLeg: [-1.5, 0, 0], lShin: [1.4, 0, 0], rShin: [1.4, 0, 0], lArm: [-0.9, 0, 0.1], rArm: [-0.9, 0, -0.1], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0] }); frame.add(q); return q; };
  frame.add(s.sculpt([{ ball: [3.2, Y + 0.32, -0.4], r: [0.22, 0.07, 0.2] }, { limb: [[3.0, Y + 0.36, -0.4], [2.93, Y + 0.95, -0.4]], r: [0.045, 0.04], flat: [1, 1, 4.6] }], '#3f444a', { cell: 0.025, melt: 0.08, tex: 'fabric', texSize: 0.25 }), s.cyl(0.07, 0.26, 'iron', { at: [3.2, Y + 0.13, -0.4] }), s.ring(0.15, 0.015, 'black', { at: [3.56, Y + 0.68, -0.4], rot: [Math.PI / 2, 0.5, 0] }), s.tube([[3.57, Y + 0.68, -0.4], [3.72, Y + 0.3, -0.4]], 0.02, 'black'), s.sculpt([{ limb: [[3.8, Y + 0.5, -0.75], [3.8, Y + 0.5, 0.1]], r: [0.11, 0.11] }, { ball: [3.7, Y + 0.6, -0.4], r: [0.1, 0.07, 0.2] }], '#3a3c3e', { cell: 0.03, melt: 0.1 })); sit(3.2, -0.4, { shirt: '#2f4a6b', sleeves: 'long' });
  const riders = [[-1.75, 'red', 0], [0.15, 'green', 1], [1.95, 'orange', 0]].map(([x, shirt, i]) => { const foot = s.group(), q = person(s, { h: 1.7 * K, shirt }); q.rotation.y = Math.PI / 2; foot.add(q); foot.position.set(x, Y, 0.08); frame.add(foot); return { foot, q, x, a: 0, w: 0, d: 0, walk: i }; });
  const bag = s.group(s.box(0.34, 0.5, 0.21, 'violet', { r: 0.06, at: [0, 0.34, 0], rough: 0.4 }), s.box(0.35, 0.51, 0.012, 'black', { r: 0.005, at: [0, 0.34, 0] }), s.tube([[-0.08, 0.58, -0.06], [-0.08, 0.83, -0.06], [0.08, 0.83, -0.06], [0.08, 0.58, -0.06]], 0.011, 'steel', { tension: 0.05, seg: 60 }), s.box(0.13, 0.03, 0.03, 'black', { at: [0, 0.83, -0.06], r: 0.012 }), s.tube([[-0.05, 0.59, 0.03], [0, 0.625, 0.03], [0.05, 0.59, 0.03]], 0.01, 'black')); for (const x of [-0.11, -0.055, 0, 0.055, 0.11]) bag.add(s.box(0.02, 0.42, 0.014, 'violet', { at: [x, 0.34, 0.107], r: 0.005, rough: 0.4 })); for (const x of [-0.12, 0.12]) for (const z of [-0.07, 0.07]) bag.add(s.cyl(0.042, 0.03, 'black', { rot: [Math.PI / 2, 0, 0], at: [x, 0.044, z] })); bag.position.set(0, Y, 0.6); frame.add(bag);
  // The street runs past: the camera rides along with the bus.
  const LEN = 24, street = []; const strip = (o, x, z) => { o.position.set(x, 0, z); street.push({ o, x }); root.add(o); };
  const REP = 1.3, ground = [s.box(30, 0.04, 3.2, '#77797b', { at: [0, -0.012, 0.35], tex: 'concrete', texSize: REP, cast: false }), s.box(30, 0.09, 0.8, 'stone', { at: [0, 0.0, -1.65], tex: 'concrete', texSize: REP, cast: false }), s.box(30, 0.05, 3.2, 'grass', { at: [0, 0.0, -3.65], tex: 'grass', texSize: REP, cast: false })]; root.add(...ground); for (let i = 0; i < 12; i++) strip(s.box(0.9, 0.012, 0.09, 'white', { at: [0, 0.02, 0], cast: false }), i * 2, 1.55);
  for (let i = 0; i < 4; i++) { strip(tree(s, { h: 2.1 + (i % 2) * 0.5, seed: i + 1 }), i * 6 + 1.4, -3); strip(house(s, { w: 2, h: 1.4, wall: i % 2 ? '#e6cf9d' : 'white' }), i * 6 + 4.4, -4); }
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
      bag.position.x = bagX; wheels.forEach((w) => { w.rotation.z = -dist / 0.38; }); ground.forEach((q) => { q.position.x = -(dist % REP); }); street.forEach((q) => { q.o.position.x = ((((q.x - dist) % LEN) + LEN) % LEN) - LEN / 2; });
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

/** Space suit over the joints of a person: soft white segments, bearings, gloves, boots, a golden visor and the life-support pack. */
function suit(s) {
  const who = person(s, { h: 1.7, hairstyle: 'bald' }), J = who.joints, cloth = { tex: 'fabric', texSize: 0.3, cell: 0.022, melt: 0.06 }; who.traverse((o) => { if (o.isMesh) o.visible = false; });
  const ring = (r, y, c, t = 0.012) => s.ring(r, t, c, { rot: [Math.PI / 2, 0, 0], at: [0, y, 0], seg: 40, rough: 0.4 });
  J.body.add(s.sculpt([{ limb: [[0, 0.12, 0], [0, 0.4, 0]], r: [0.185, 0.215], flat: [1.05, 1, 0.84] }, { limb: [[-0.17, 0.45, 0], [0.17, 0.45, 0]], r: [0.115, 0.115] }, { ball: [0, 0.0, 0], r: [0.2, 0.13, 0.16] }, { ball: [0, 0.27, 0], r: [0.225, 0.03, 0.185], cut: false, melt: 0.03 }], 'white', cloth), s.ring(0.135, 0.022, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.565, 0] }), s.ring(0.2, 0.014, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.09, 0] }));
  J.body.add(s.box(0.44, 0.68, 0.2, 'white', { r: 0.05, at: [0, 0.34, -0.29], rough: 0.6 }), s.box(0.3, 0.2, 0.03, '#c9cdcf', { r: 0.02, at: [0, 0.44, -0.39] }), s.box(0.36, 0.1, 0.18, '#c9cdcf', { r: 0.03, at: [0, 0.71, -0.28] }), s.box(0.25, 0.17, 0.09, '#d5d8d9', { r: 0.02, at: [0, 0.3, 0.215] }), s.box(0.12, 0.05, 0.01, 'black', { at: [-0.04, 0.33, 0.262], rough: 0.2, r: 0.003 }), s.cyl(0.02, 0.025, 'red', { rot: [Math.PI / 2, 0, 0], at: [0.08, 0.33, 0.265] }), s.cyl(0.016, 0.02, 'black', { rot: [Math.PI / 2, 0, 0], at: [0.08, 0.27, 0.265] }), s.cyl(0.016, 0.02, 'accent', { rot: [Math.PI / 2, 0, 0], at: [0.02, 0.27, 0.265] }));
  for (const k of [-1, 1]) J.body.add(s.tube([[k * 0.1, 0.25, 0.24], [k * 0.2, 0.17, 0.2], [k * 0.27, 0.2, 0.02], [k * 0.23, 0.26, -0.2]], 0.017, '#8d9296'));
  const from = Math.PI / 2, visor = new s.THREE.SphereGeometry(0.183, 40, 24, from - 1.05, 2.1, 0.98, 1.2);
  J.head.add(s.sculpt([{ ball: [0, 0.14, 0], r: [0.175, 0.185, 0.185] }, { limb: [[0, 0.03, 0], [0, 0.06, 0]], r: [0.13, 0.14] }], 'white', { cell: 0.02, melt: 0.05, rough: 0.35 }), s.mesh(visor, 'gold', { at: [0, 0.14, 0.014], rough: 0.12 }), s.ring(0.13, 0.011, 'white', { at: [0, 0.145, 0.146] }), ...[-1, 1].flatMap((k) => [s.box(0.04, 0.06, 0.09, '#b6bbbe', { r: 0.012, at: [k * 0.183, 0.2, 0.05] }), s.cyl(0.018, 0.01, 'yellow', { rot: [Math.PI / 2, 0, 0], at: [k * 0.183, 0.2, 0.1], glow: 0.5 })])); J.head.children.at(-6).scale.set(1.12, 0.92, 1);
  for (const [n, k] of [['l', 1], ['r', -1]]) {
    J[`${n}Arm`].add(s.sculpt([{ limb: [[0, 0.01, 0], [0, -0.13, 0]], r: [0.1, 0.09] }, { limb: [[0, -0.15, 0], [0, -0.27, 0]], r: [0.09, 0.08], melt: 0.02 }], 'white', cloth), ring(0.096, -0.055, 'red'));
    J[`${n}Fore`].add(s.sculpt([{ ball: [0, 0, 0], r: 0.083 }, { limb: [[0, -0.03, 0], [0, -0.17, 0]], r: [0.082, 0.066], melt: 0.03 }], 'white', cloth), ring(0.066, -0.19, 'steel', 0.013), s.sculpt([{ limb: [[0, -0.21, 0], [0, -0.3, 0.005]], r: [0.05, 0.05], flat: [0.8, 1, 1.1] }, ...[-0.04, -0.013, 0.014, 0.04].map((z) => ({ limb: [[0, -0.32, z], [-k * 0.02, -0.395, z * 1.1]], r: [0.019, 0.016], melt: 0.02 })), { limb: [[-k * 0.01, -0.26, 0.05], [-k * 0.025, -0.32, 0.085]], r: [0.02, 0.017], melt: 0.03 }], '#c4c8c9', { cell: 0.012, melt: 0.03 }));
    J[`${n}Leg`].add(s.sculpt([{ limb: [[0, 0.0, 0], [0, -0.2, 0]], r: [0.118, 0.11] }, { limb: [[0, -0.22, 0], [0, -0.4, 0]], r: [0.11, 0.1], melt: 0.02 }], 'white', cloth), ring(0.114, -0.12, 'red'));
    J[`${n}Shin`].add(s.sculpt([{ ball: [0, 0, 0], r: 0.103 }, { limb: [[0, -0.04, 0], [0, -0.2, 0]], r: [0.1, 0.095], melt: 0.02 }, { limb: [[0, -0.21, 0], [0, -0.33, 0]], r: [0.095, 0.085], melt: 0.02 }], 'white', cloth), s.sculpt([{ limb: [[0, -0.34, 0], [0, -0.4, 0]], r: [0.082, 0.075] }, { ball: [0, -0.43, 0.055], r: [0.075, 0.05, 0.145] }], '#d9dcdc', { cell: 0.02, melt: 0.06 }), s.box(0.15, 0.03, 0.3, '#8d9296', { r: 0.012, at: [0, -0.475, 0.055] }));
  }
  return who;
}

function astronaut(s, rec) {
  const { p } = s, root = s.add(s.group()), who = suit(s), M = 100, BALLS = 6;
  who.rotation.y = -Math.PI / 2; root.add(who);
  // A station in the background, so that drifting can be seen. One scene unit is one metre.
  const st = s.group(), along = [0, 0, -Math.PI / 2], turn = (pts, c, opts) => st.add(s.lathe(pts.map(([x, r]) => [r, x]), c, { rot: along, side: 'front', ...opts }));
  const mod = (x0, x1, q, c) => turn([[x0, 0.3], [x0 + 0.16, q - 0.04], [x0 + 0.2, q], [x1 - 0.2, q], [x1 - 0.16, q - 0.04], [x1, 0.3]].flatMap((v, i, l) => (i === 2 ? [v, ...Array.from({ length: 6 }, (_, k) => { const x = x0 + 0.2 + ((k + 1) * (x1 - x0 - 0.4)) / 7; return [[x - 0.02, q], [x - 0.012, q + 0.018], [x + 0.012, q + 0.018], [x + 0.02, q]]; }).flat()] : [v])), c, { rough: 0.55 });
  mod(-5.2, -1.55, 0.75, '#e9e6dc'); mod(-1.35, 1.35, 0.82, '#dcd8cb'); mod(1.55, 5.2, 0.75, '#e9e6dc'); turn([[-1.62, 0.44], [-1.28, 0.44]], 'steel'); turn([[1.28, 0.44], [1.62, 0.44]], 'steel');
  for (const [x, y] of [[-4.4, 0.12], [-3.2, 0.12], [-0.55, 0.1], [0.55, 0.1], [2.6, 0.12], [3.8, 0.12]]) { const q = Math.abs(x) < 1 ? 0.82 : 0.75, z = Math.sqrt(q * q - y * y); st.add(s.ring(0.18, 0.035, '#a9aeb2', { at: [x, y, z - 0.01] }), s.ball(0.165, '#27495f', { at: [x, y, z - 0.09], rough: 0.08 })); }
  for (const [a, b, q] of [[-4.9, -1.9, 0.75], [-1.1, 1.1, 0.82], [1.9, 4.9, 0.75]]) for (const y of [0.46, -0.42]) { const z = Math.sqrt((q + 0.06) ** 2 - y * y); st.add(s.cyl(0.016, b - a, 'yellow', { rot: [0, 0, Math.PI / 2], at: [(a + b) / 2, y * 1.06, z], cast: false })); for (let i = 0; i <= 3; i++) st.add(s.cyl(0.012, 0.07, 'yellow', { rot: [Math.PI / 2 - Math.atan2(y, z), 0, 0], at: [a + ((b - a) * i) / 3, y * 1.02, z - 0.03], cast: false })); }
  // Solar wings: blue cells on thin masts.
  const cells = s.many(new s.THREE.BoxGeometry(0.29, 0.235, 0.02), 4 * 24, s.c.dark ? '#31538f' : '#27498a', { rough: 0.2, cast: false }), none = new s.THREE.Quaternion(); let nc = 0; st.add(cells.mesh);
  for (const x of [-3, 3]) for (const y of [-1, 1]) { st.add(s.box(1.98, 1.12, 0.02, '#cfcabb', { at: [x, y * 1.82, -0.22] }), s.cyl(0.05, 0.62, 'steel', { at: [x, y * 0.98, -0.2] }), s.box(2.04, 0.05, 0.06, 'gold', { at: [x, y * 1.25, -0.2] }), s.box(2.04, 0.05, 0.06, 'gold', { at: [x, y * 2.39, -0.2] })); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) cells.turn(nc++, x - 0.81 + i * 0.324, y * 1.82 - 0.405 + j * 0.27, -0.205, 1, none); } cells.done();
  st.position.set(0, 2.7, -3.6); root.add(st); const earth = globe(s, { r: 7, real: true }); earth.position.set(2, -9.4, -9); earth.rotation.set(0.5, 1.9, 0); root.add(earth);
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
      s.read('a', `${fmt(v, 2)} m/s to the right`); s.read('b', `${n} thrown, ${BALLS - n} left`); s.read('c', n ? 'Balls go left, so the astronaut goes right' : 'Floating: arms and legs find nothing to push');
    },
  };
}

// ---------- a rocket engine cut open ----------

function rocketEngine(s, rec) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), N = s.low ? 150 : 260, L = 1.25, R = 0.62, HOLE = 0.24, Y = 1.5, X0 = -0.35;
  const ship = s.group(); ship.position.set(X0, Y, 0); root.add(ship);
  // Walls turned around the x axis; the quarter towards us is cut away, and the cut shows how thick they are.
  const wall = (pts, c, { t = 0.05, cut = c, ...opt } = {}) => {
    const line = pts.map(([x, r]) => [r, x]), dir = line.map((q, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), ring = [...line, ...line.map(([r, x], i) => [Math.max(0, r + dir[i][0] * t), x + dir[i][1] * t]).reverse()], F0 = 0.35, FL = Math.PI * 1.42;
    const g = s.group(s.mesh(new THREE.LatheGeometry([...ring, ring[0]].map(([r, x]) => new THREE.Vector2(r, x)), s.low ? 32 : 64, F0, FL), c, { side: 'double', ...opt })), face = new THREE.ShapeGeometry(new THREE.Shape(ring.map(([r, x]) => new THREE.Vector2(r, x)))); for (const f of [F0, F0 + FL]) g.add(s.mesh(face, cut, { side: 'double', rot: [0, f - Math.PI / 2, 0], tex: false })); g.rotation.z = -Math.PI / 2; ship.add(g); return g;
  };
  const RO = R + 0.16; wall([[-L - 0.12, RO], [-0.4, RO], [-0.39, RO + 0.012], [-0.35, RO + 0.012], [-0.34, RO], [L + 0.1, RO], [L + 0.11, RO + 0.012], [L + 0.15, RO + 0.012], [L + 0.16, RO], [L + 0.9, RO - 0.03], [L + 1.4, RO - 0.12], [L + 1.9, 0.46], [L + 2.25, 0.24], [L + 2.45, 0.03]], 'white', { t: -0.05, cut: '#c7c2b5', rough: 0.4 }); wall([[L + 1.42, RO - 0.115], [L + 1.62, 0.605]], 'accent', { t: 0.012, rough: 0.4 });
  // The chamber has a wall with cooling channels: rings of copper around it, a bell with bands behind it, the plate where the fuel comes in at the front.
  wall([[-L, HOLE], [-L, R], [L, R]], 'copper', { t: 0.055, cut: '#8d4f2c' }); wall([[L, R + 0.05], [L, 0.0]], 'steel', { t: 0.07, cut: '#6f7a83' }); for (let i = 0; i < 9; i++) wall([[-L + 0.1 + i * 0.28, R + 0.09], [-L + 0.16 + i * 0.28, R + 0.09]], 'copper', { t: -0.03, cut: '#8d4f2c' });
  wall([[-L - 1.05, 0.74], [-L - 0.8, 0.64], [-L - 0.55, 0.52], [-L - 0.3, 0.36], [-L - 0.12, 0.27], [-L, HOLE]], 'iron', { t: 0.03, cut: '#4b5055' }); for (const [x, q] of [[-L - 1.03, 0.735], [-L - 0.7, 0.59], [-L - 0.4, 0.43]]) wall([[x, q + 0.035], [x + 0.05, q + 0.012]], 'iron', { t: -0.03 }); wall([[-L - 0.12, RO], [-L - 0.12, HOLE + 0.06]], 'steel', { t: 0.03 });
  const plug = s.cyl(HOLE + 0.03, 0.08, 'iron', { rot: [0, 0, Math.PI / 2], at: [-L, 0, 0] }), tank = s.lathe([[0, 0.24], [0.2, 0.28], [0.36, 0.4], [0.44, 0.58], [0.44, 1.05], [0.36, 1.23], [0.2, 1.35], [0, 1.39]], 'cold', { rot: [0, 0, -Math.PI / 2], at: [L, 0, 0], rough: 0.35 });
  ship.add(plug, tank, s.ring(0.445, 0.014, 'steel', { rot: [0, Math.PI / 2, 0], at: [L + 0.6, 0, 0] }), s.ring(0.445, 0.014, 'steel', { rot: [0, Math.PI / 2, 0], at: [L + 1.04, 0, 0] }), s.cyl(0.06, 0.24, 'steel', { rot: [0, 0, Math.PI / 2], at: [L + 0.17, 0, 0] }), s.ball(0.09, 'steel', { at: [L + 0.15, 0, 0] }));
  for (const a of [-0.4, 2.8, -1.9]) { const f = s.extrude([[-L - 0.62, R + 0.62], [-L - 0.4, R + 0.66], [-L + 0.1, R + 0.34], [-L + 0.85, R + 0.14], [-L - 0.05, R + 0.14], [-L - 0.3, R + 0.24]], 0.03, 'accent', { bevel: 0.014, rough: 0.4 }); const g = s.group(f); g.rotation.x = a; ship.add(g); }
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
