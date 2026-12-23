// Light bounces and bends. Six scenes, all from the same two laws (equal angles; Snell's law): a straw in a
// glass with the place where the eye sees it, a beam with its wave fronts crossing a surface, one raindrop,
// a whole rainbow of falling drops, a mirror, and a lens.
import { fmt, clamp } from '../kit.js';
import { cloud, flame, organ, person, table, tree, vessel } from '../sim/props.js';

const RAD = Math.PI / 180;
const N = { air: 1, water: 1.333, glass: 1.5, oil: 1.47 };
// Refractive index of water per colour (20 °C).
const HUES = [['#d63a2a', 1.3311, 'red'], ['#ef9526', 1.3327, 'orange'], ['#e9c92f', 1.3334, 'yellow'], ['#3fa356', 1.3353, 'green'], ['#3a76d8', 1.3385, 'blue'], ['#7a4cc0', 1.3427, 'violet']];
/** Angle between the light a drop sends back and the point opposite the Sun: k = 1 main bow, 2 second bow. */
const back = (b, n, k = 1) => { const i = Math.asin(b), r = Math.asin(b / n); return k === 1 ? (4 * r - 2 * i) / RAD : 180 + (2 * i - 6 * r) / RAD; };
const edge = (n, k = 1) => { let v = k === 1 ? 0 : 180; for (let b = 0.5; b < 1; b += 0.002) v = k === 1 ? Math.max(v, back(b, n)) : Math.min(v, back(b, n, 2)); return v; };

export default {
  id: 'optics',
  label: 'A straw in a glass of water, with rays of light bending at the surface on their way to an eye',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [5.6, 4.4, 11.6], at: [-0.55, 2.75, 1] },
    surface: { from: [4.4, 3.5, 5.6], at: [-0.1, 2, 0.3] },
    eye: { from: [-1.95, 4.75, 3.95], at: [-0.1, 1.9, 0], fov: 44 },
    bend: { from: [1.4, 1.6, 10.6], at: [0, 0, 0] },
    front: { from: [0.8, 1.1, 6.4], at: [0.2, 0, 0] },
    drop: { from: [-0.6, 0.2, 12.8], at: [-1.3, -1, 0] },
    exit: { from: [-1.4, -1.4, 7.4], at: [-1.5, -2.2, 0] },
    bow: { from: [6.2, 3.6, 11.4], at: [0, 2.7, -2.4] },
    behind: { from: [0.35, 2.1, 3.6], at: [0, 2.75, -5], fov: 62 },
    side: { from: [11.6, 3.6, 3.4], at: [0, 2.3, -2.2] },
    mirror: { from: [3.3, 2.7, 6.2], at: [0.1, 1.2, -0.1] },
    page: { from: [3.3, 2.2, 4.2], at: [0.25, 1.3, -0.1] },
    top: { from: [4.4, 5.6, 5.4], at: [0, 0.7, -0.1] },
    lens: { from: [1.8, 2.6, 12.4], at: [0.6, 0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'straw', options: [{ value: 'straw', label: 'Straw', view: 'home' }, { value: 'bend', label: 'Bending' }, { value: 'drop', label: 'Raindrop' }, { value: 'bow', label: 'Rainbow' }, { value: 'mirror', label: 'Mirror' }, { value: 'lens', label: 'Lens' }] },
    fill: { label: 'In the glass', value: 'water', options: [{ value: 'air', label: 'Nothing' }, { value: 'water', label: 'Water' }, { value: 'oil', label: 'Cooking oil' }], when: (p) => p.mode === 'straw' },
    real: { label: 'Show the rays and the real straw', value: true, when: (p) => p.mode === 'straw' },
    way: { label: 'Light goes', value: 'aw', options: [{ value: 'aw', label: 'Air → water' }, { value: 'ag', label: 'Air → glass' }, { value: 'ga', label: 'Glass → air' }], when: (p) => p.mode === 'bend' },
    angle: { label: 'Slant of the beam', min: 0, max: 85, step: 1, value: 50, unit: '°', when: (p) => p.mode === 'bend' },
    hit: { label: 'Where the light hits the drop', min: 0, max: 0.98, step: 0.01, value: 0.86, format: (v) => (v < 0.05 ? 'centre' : `${Math.round(v * 100)} % of the way up`), when: (p) => p.mode === 'drop' },
    crowd: { label: 'Many rays', value: false, when: (p) => p.mode === 'drop' },
    sun: { label: 'Height of the Sun', min: 0, max: 50, step: 1, value: 12, unit: '°', when: (p) => p.mode === 'bow' },
    cone: { label: 'Show the angle', value: true, when: (p) => p.mode === 'bow' },
    hold: { label: 'In front of the mirror', value: 'hand', options: [{ value: 'hand', label: 'Raise a hand' }, { value: 'page', label: 'Hold a page' }, { value: 'side', label: 'Turn it sideways' }, { value: 'over', label: 'Tip it over' }], when: (p) => p.mode === 'mirror' },
    twin: { label: 'Walk a twin round to face you', min: 0, max: 180, step: 1, value: 0, unit: '°', when: (p) => p.mode === 'mirror' && p.hold === 'hand' },
    axes: { label: 'Show directions', value: false, when: (p) => p.mode === 'mirror' },
    dist: { label: 'Distance of the candle', min: 8, max: 60, step: 1, value: 45, unit: 'cm', when: (p) => p.mode === 'lens' },
  },
  readouts: { a: { straw: 'Below the surface', bend: 'Comes in at', drop: 'Comes in at', bow: 'The Sun', mirror: 'In front', lens: 'The candle' }, b: { straw: 'Above it', bend: 'Leaves at', drop: 'Leaves at', bow: 'The colours', mirror: 'In the mirror', lens: 'The image' }, c: { straw: 'Result', bend: 'Result', drop: 'Result', bow: 'The bow', mirror: 'Why', lens: 'Size' } },
  notes: {
    surface: { title: 'The surface', text: 'Light from the straw changes direction here. Everything above and below travels in straight lines.' },
    bent: { title: 'The bend', text: 'The side of each wave front that enters first slows down first, and the front swings round.' },
    exit: { title: 'Out again', text: 'Each colour leaves at a slightly different angle. The light is brightest near 42°.' },
    bow: { title: 'Only these drops', text: 'A drop shines at you only if it sits about 42° away from the shadow of your head.' },
    image: { title: 'The image', text: 'Every point of it is as far behind the mirror as the real point is in front.' },
    focus: { title: 'The image', text: 'Light from one point of the candle meets again here. Closer than 20 cm it never meets.' },
  },
  anchors: ['eye', 'kink', 'tip', 'seen', 'slow', 'entry', 'backwall', 'head', 'shadow', 'rain', 'rim', 'hand', 'hand2', 'twin', 'page', 'page2', 'nose'],

  build(s) {
    const { p } = s;
    const ground = s.ground(-0.02);
    const scenes = { straw: straw(s), bend: bend(s), drop: drop(s), bow: bow(s), mirror: mirror(s), lens: lens(s) };
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.position.y = { straw: -0.22, bend: -2.6, drop: -3.4, bow: -0.12, mirror: -0.12, lens: -2.42 }[v]; scenes[v].refresh(); },
        fill: redo('straw'), real: redo('straw'), way: redo('bend'), angle: redo('bend'), hit: redo('drop'), crowd: redo('drop'), sun: redo('bow'), cone: redo('bow'), hold: redo('mirror'), twin: redo('mirror'), axes: redo('mirror'), dist: redo('lens'),
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

/** A ray of light: a thin line with bright beads running along it. */
function ray(s, root, name, max = 6, r = 0.028, beads = 3) {
  const line = s.rope(max, name, { r, cast: false }), dots = s.many('ball', beads, name, { r: r * 2.3, cast: false });
  root.add(line.bodies.mesh, line.joints.mesh, dots.mesh);
  let pts = [], len = 0; const at = new s.THREE.Vector3();
  return {
    line, get pts() { return pts; },
    set(list, width) { pts = list.map((q) => (q.isVector3 ? q.clone() : new s.THREE.Vector3(...q))); len = 0; for (let i = 1; i < pts.length; i++) len += pts[i].distanceTo(pts[i - 1]); line.set(pts, width ?? r); },
    show(on) { line.show(on); dots.mesh.visible = on; },
    run(t, speed = 1.6) {
      for (let k = 0; k < beads; k++) {
        let d = ((t * speed) / Math.max(len, 0.1) + k / beads) % 1 * len, i = 1;
        while (i < pts.length - 1 && d > pts[i].distanceTo(pts[i - 1])) { d -= pts[i].distanceTo(pts[i - 1]); i++; }
        if (pts.length > 1) { at.subVectors(pts[i], pts[i - 1]).setLength(d).add(pts[i - 1]); dots.at(k, at.x, at.y, at.z); }
      }
      dots.done();
    },
  };
}
/** An eye (from a scan) looking along +z of its own frame. */
const eyeball = (s, r) => { const e = organ(s, 'eye', { size: r * 2.4, parts: { ciliaryBody: false, zonules: false, choroid: false, retina: false, macula: false, opticDisc: false, vitreous: false } }); e.position.z = -0.32 * r; return s.group(e); }; // the ball itself in the middle, its nerve behind

// ---------- 1. the straw ----------

function straw(s) {
  const { p, THREE } = s, root = s.add(s.group()), S = 2.35, E = new THREE.Vector3(-2.4, 5.3, 4.7);
  const glass = vessel(s, { kind: 'glass', r: 1.5, h: 3, level: S / 3 }); root.add(glass, table(s, { w: 8.4, d: 6.2, h: 0.2, y: 0 }));
  const low = new THREE.Vector3(1, 0.12, -0.25), high = new THREE.Vector3(-1.75, 4.55, 0.2), at = (u) => low.clone().lerp(high, u), us = (S - low.y) / (high.y - low.y);
  const rope = (name, r, o) => { const q = s.rope(16, name, { r, ...o }); root.add(q.bodies.mesh, q.joints.mesh); return q; };
  const above = rope('red', 0.085), under = rope('red', 0.085), ghost = rope('accent', 0.09, { cast: false });
  // Red and white stripes run on from the upper to the lower part.
  const striped = (q, a, b) => { const list = [a], n = 0.09; for (let k = Math.floor(a / n) + 1; k * n < b; k++) list.push(k * n); list.push(b); q.set(list.map(at)); for (let i = 0; i < 16; i++) { const tone = Math.floor((list[Math.min(i, list.length - 2)] + 1e-6) / n) % 2 ? 'white' : 'red'; q.bodies.tint(i, tone); } q.joints.show(0); };
  striped(above, us, 1); root.add(s.cyl(0.062, 0.02, '#7a1f16', { at: at(1.0005).toArray(), cast: false }).rotateZ(Math.atan2(high.y - low.y, high.x - low.x) - Math.PI / 2));
  const eye = eyeball(s, 0.36); eye.position.copy(E); eye.lookAt(0, S, 0); root.add(eye);
  const rays = [0, 1].map(() => ray(s, root, 'warn', 3, 0.024)), trace = s.many('ball', 40, 'accent', { r: 0.03, cast: false }); root.add(trace.mesh);
  const look = (P) => { // where light from P leaves the surface towards the eye, and where P seems to be
    const n = N[p.fill], h = S - P.y, H = E.y - S, dx = E.x - P.x, dz = E.z - P.z, D = Math.hypot(dx, dz);
    let a = 0, b = D; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if ((n * m) / Math.hypot(m, h) > (D - m) / Math.hypot(D - m, H)) b = m; else a = m; }
    const x = (a + b) / 2;
    return { out: new THREE.Vector3(P.x + (dx * x) / D, S, P.z + (dz * x) / D), seen: new THREE.Vector3(P.x, S - (x * H) / (D - x), P.z), i: Math.atan2(x, h) / RAD, o: Math.atan2(D - x, H) / RAD };
  };
  let tip = look(low), mid = new THREE.Vector3();
  s.anchor('surface', () => root.visible && tip.out); s.anchor('kink', () => root.visible && at(us)); s.anchor('eye', () => root.visible && eye); s.anchor('tip', () => root.visible && low); s.anchor('seen', () => root.visible && tip.seen);
  s.label('where you see it', () => root.visible && p.fill !== 'air' && mid, { side: 'left', tone: 'accent' }); s.label('where it is', () => root.visible && p.real && p.fill !== 'air' && [low.x + 0.1, low.y + 0.3, low.z], { side: 'right', tone: 'red' });
  return {
    root,
    refresh() {
      const wet = p.fill !== 'air'; glass.liquid.visible = wet; glass.liquid.material.color.copy(s.tone(p.fill === 'oil' ? 'yellow' : 'water')); glass.liquid.material.opacity = 0.34;
      striped(under, 0, us); under.show(p.real || !wet);
      ghost.set(Array.from({ length: 15 }, (_, i) => look(at(us * (i / 14) * 0.999)).seen)); ghost.show(wet);
      tip = look(low); mid.copy(look(at(us * 0.35)).seen);
      rays[0].set([low, tip.out, E]); const q = look(at(us * 0.5)); rays[1].set([at(us * 0.5), q.out, E]); rays.forEach((k) => k.show(p.real)); eye.visible = trace.mesh.visible = p.real;
      const d = tip.seen.clone().sub(tip.out); for (let i = 0; i < 40; i++) if (wet && i < 16) trace.at(i, tip.out.x + (d.x * i) / 16, tip.out.y + (d.y * i) / 16, tip.out.z + (d.z * i) / 16); else trace.hide(i); trace.done();
      s.read('a', `${fmt(tip.i, 0)}° (in the ${p.fill === 'air' ? 'glass' : p.fill})`); s.read('b', `${fmt(tip.o, 0)}° (in the air)`); s.read('c', wet ? `The tip looks ${fmt(((tip.seen.y - low.y) / (S - low.y)) * 100, 0)} % less deep` : 'The straw looks straight');
    },
    update(dt, t) { rays.forEach((q) => q.run(t)); },
  };
}

// ---------- 2. a beam and its wave fronts ----------

function bend(s) {
  const { p, THREE } = s, root = s.add(s.group()), X = 0.55, LAM = 0.62, F = 26;
  root.visible = false;
  const upper = s.box(8.6, 2.5, 2.6, 'glass', { at: [0, 1.25, 0], opacity: 0.3 }), lower = s.box(8.6, 2.5, 2.6, 'water', { at: [0, -1.25, 0], opacity: 0.34 }); lower.material = lower.material.clone(); root.add(upper, lower);
  const pole = s.many(new THREE.BoxGeometry(0.03, 0.16, 0.03), 16, 'muted', { cast: false }); root.add(pole.mesh); for (let i = 0; i < 16; i++) pole.at(i, 0, -2.4 + i * 0.32, 0.7); pole.done();
  const inn = ray(s, root, 'warn', 2, 0.05), out = ray(s, root, 'warn', 2, 0.05), mir = ray(s, root, 'warn', 2, 0.03);
  const bars = s.many(new THREE.BoxGeometry(1, 0.05, 1.1), F * 2, 'accent', { cast: false, opacity: 0.8 }); root.add(bars.mesh);
  const q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  let n1 = 1, n2 = 1.33, i = 0, r = 0, total = false, phase = 0;
  s.anchor('bent', () => root.visible && [0.1, 0, 0.55]); s.anchor('slow', () => root.visible && [Math.sin(r) * 1.5, -Math.cos(r) * 1.5, 0.55]);
  const tag = s.label('air', () => root.visible && [3.6, 2.1, 1.3], { side: 'left' }), tag2 = s.label('water', () => root.visible && [-3.4, -2.1, 1.3], { side: 'center' });
  return {
    root,
    refresh() {
      n1 = p.way === 'ga' ? 1.5 : 1; n2 = p.way === 'ga' ? 1 : p.way === 'ag' ? 1.5 : 1.333; i = p.angle * RAD;
      const k = (n1 / n2) * Math.sin(i); total = k >= 1; r = total ? Math.PI / 2 : Math.asin(k);
      upper.visible = p.way === 'ga'; lower.visible = p.way !== 'ga'; lower.material.color.copy(s.tone(p.way === 'ag' ? 'glass' : 'water')); tag.set(p.way === 'ga' ? 'glass' : 'air'); tag2.set(p.way === 'aw' ? 'water' : p.way === 'ag' ? 'glass' : 'air');
      const c1 = Math.cos(i), c2 = total ? 0 : Math.cos(r), rs = ((n1 * c1 - n2 * c2) / (n1 * c1 + n2 * c2)) ** 2, rp = ((n1 * c2 - n2 * c1) / (n1 * c2 + n2 * c1)) ** 2, R = total ? 1 : (rs + rp) / 2;
      const reach = (g) => Math.min(2.45 / Math.max(0.02, Math.cos(g)), 4.1 / Math.max(0.02, Math.sin(g)));
      const L = reach(i), M = reach(r);
      inn.set([[-Math.sin(i) * L, c1 * L, 0], [0, 0, 0]]); mir.set([[0, 0, 0], [Math.sin(i) * L, c1 * L, 0]], 0.05 * Math.sqrt(R) + 0.004); out.set([[0, 0, 0], [Math.sin(r) * M, -Math.cos(r) * M, 0]], 0.05 * Math.sqrt(1 - R)); out.show(!total);
      s.read('a', `${fmt(p.angle, 0)}° from upright`); s.read('b', total ? 'does not leave' : `${fmt(r / RAD, 0)}° from upright`); s.read('c', total ? 'All of it is reflected back' : `${fmt(R * 100, 0)} % is reflected`);
    },
    update(dt, t) {
      phase = (phase + dt * 0.9) % LAM;
      // One front: the same moment of the wave for every point across the beam. It kinks where it meets the surface.
      const place = (x0, f) => { const lag = f - n1 * Math.sin(i) * x0; return lag < 0 ? [x0 + (Math.sin(i) * lag) / n1, -(Math.cos(i) * lag) / n1, 1] : [x0 + (Math.sin(r) * lag) / n2, -(Math.cos(r) * lag) / n2, 2]; };
      const bar = (k, u, v) => { a.set(u[0], u[1], 0); b.set(v[0], v[1], 0); const d = b.clone().sub(a), l = d.length(); if (l < 0.01 || Math.max(Math.abs(u[1]), Math.abs(v[1])) > 2.45 || Math.max(Math.abs(u[0]), Math.abs(v[0])) > 4.2) { bars.hide(k); return; } bars.turn(k, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2, 0, [l, 1, 1], q.setFromAxisAngle(Z, Math.atan2(d.y, d.x))); };
      const half = X / Math.max(0.35, Math.cos(i));
      for (let k = 0; k < F; k++) {
        const f = (k - F / 2) * LAM + phase, u = place(-half, f), v = place(half, f), x = n1 * Math.sin(i) > 1e-3 ? clamp(f / (n1 * Math.sin(i)), -half, half) : f < 0 ? -half : half;
        const one = f <= -n1 * Math.sin(i) * half ? [u, v] : null, two = f >= n1 * Math.sin(i) * half ? [u, v] : null;
        if (one) { bar(k * 2, u, v); bars.hide(k * 2 + 1); } else if (two) { if (total) bars.hide(k * 2); else bar(k * 2, u, v); bars.hide(k * 2 + 1); } else { bar(k * 2, [x, 0], v); if (total) bars.hide(k * 2 + 1); else bar(k * 2 + 1, u, [x, 0]); }
      }
      bars.done(); inn.run(t, 0.9 / n1); mir.run(t, 0.9 / n1); out.run(t, 0.9 / n2);
    },
  };
}

// ---------- 3. one raindrop ----------

function drop(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 2;
  root.visible = false;
  const ball = s.ball(R, 'water', { opacity: 0.26, rough: 0.15, seg: 48 }); root.add(ball, s.ring(R, 0.014, 'deep'));
  const white = ray(s, root, 'sun', 2, 0.05), hues = HUES.map(([c]) => ray(s, root, c, 4, 0.022)), many = Array.from({ length: 22 }, () => { const q = s.rope(5, 'red', { r: 0.013, cast: false }); root.add(q.bodies.mesh, q.joints.mesh); return q; });
  const eye = eyeball(s, 0.3); root.add(eye);
  const on = (a) => [R * Math.cos(a), R * Math.sin(a), 0], mean = 1.3362;
  let A = [0, 0, 0], B = A, C = A, out = 0;
  const path = (b, n, L = 3.1, spread = 1) => { // enter, bounce off the back, leave
    const i = Math.asin(b), r = Math.asin(b / n), c = 4 * r - i - Math.PI, ang = (back(b, mean) + spread * (back(b, n) - back(b, mean))) * RAD, e = on(c);
    return [on(Math.PI - i), on(2 * r - i), e, [e[0] - Math.cos(ang) * L, e[1] - Math.sin(ang) * L, 0]];
  };
  s.anchor('entry', () => root.visible && A); s.anchor('backwall', () => root.visible && B); s.anchor('exit', () => root.visible && [C[0] - Math.cos(out) * 1.8, C[1] - Math.sin(out) * 1.8, 0]);
  const ang = s.label('', () => root.visible && [C[0] - 1.35, C[1] - 0.25, 0], { side: 'left', tone: 'hot' }); s.label('sunlight', () => root.visible && [-4.6, A[1], 0], { side: 'top' });
  const flat = s.rope(1, 'muted', { r: 0.012, cast: false }); root.add(flat.bodies.mesh, flat.joints.mesh);
  return {
    root,
    refresh() {
      const b = p.hit; [A, B, C] = path(b, mean); out = back(b, mean) * RAD;
      white.set([[-5.4, A[1], 0], A]);
      hues.forEach((h, k) => { h.set(path(b, HUES[k][1], 3.1, 3)); h.show(!p.crowd); });
      many.forEach((q, k) => { const m = 0.3 + (k / 21) * 0.69, l = path(m, HUES[0][1]); q.set([[-5.4, l[0][1], 0], ...l]); q.show(p.crowd); });
      const best = p.crowd ? path(0.86, HUES[0][1])[2] : C, g = p.crowd ? 42.4 * RAD : out; if (p.crowd) C = best; out = g;
      flat.set([C, [C[0] - 2.6, C[1], 0]]);
      eye.position.set(C[0] - Math.cos(g) * 3.4, C[1] - Math.sin(g) * 3.4, 0); eye.lookAt(root.localToWorld(new THREE.Vector3(...C)));
      ang.set(`${fmt(g / RAD, 0)}°`);
      s.read('a', p.crowd ? 'every height' : `${fmt(Math.asin(b) / RAD, 0)}° to the surface`); s.read('b', `${fmt(back(b, HUES[0][1]), 1)}° (red), ${fmt(back(b, HUES[5][1]), 1)}° (violet)`); s.read('c', p.crowd ? 'The rays crowd at 42.4° (red)' : Math.abs(b - 0.86) < 0.05 ? 'The largest angle: brightest here' : 'Weak light, spread out');
    },
    update(dt, t) { white.run(t); hues.forEach((h) => h.run(t + 1)); },
  };
}

// ---------- 4. a rainbow of falling drops ----------

function bow(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), COUNT = s.low ? 2800 : 4800, H = 7;
  root.visible = false;
  // A curtain of rain under dark clouds: dense in the middle, open at the sides. In front of it a meadow with far hills.
  const veil = s.textured(new THREE.PlaneGeometry(17.5, H + 1.6), s.paint(256, 128, (ctx, w, h) => { const q = ctx.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#46535e'); q.addColorStop(0.75, '#5f6e79'); q.addColorStop(1, '#7c8a92'); ctx.fillStyle = q; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'destination-in'; const e = ctx.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.09, 'rgba(0,0,0,1)'); e.addColorStop(0.91, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = e; ctx.fillRect(0, 0, w, h); }), { plain: true }); veil.material.transparent = true; veil.position.set(0, (H + 1.6) / 2 - 0.1, -6.2); veil.renderOrder = -1; root.add(veil);
  for (const [x, y, size, seed, tone] of [[-5.6, 7.9, 5.2, 1, '#7b8791'], [-1.7, 8.2, 6, 2, '#6c7882'], [2.6, 8.1, 5.8, 3, '#74808a'], [6.2, 7.8, 4.8, 4, '#838e97']]) { const g = cloud(s, { size, name: tone, seed }); g.position.set(x, y, -6); root.add(g); }
  root.add(s.cyl(9.6, 0.1, 'grass', { at: [0, -0.06, -1.9], texSize: 2.2, seg: 96 })); for (const [x, w, h, tone] of [[-5.2, 4.6, 0.75, '#6f9455'], [0.6, 5.4, 0.5, '#7c9f60'], [5.6, 4.2, 0.85, '#6f9455']]) root.add(s.extrude([[-w / 2, 0], ...Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [w * (u - 0.5), h * Math.sin(u * Math.PI) ** 1.3 + 0.02]; }), [w / 2, 0]], 0.25, tone, { at: [x, 0, -5.98], cast: false }));
  for (const [x, z, h, seed] of [[-7.2, -4.6, 1.7, 1], [-6.3, -3.4, 1.35, 2], [7.4, -3.9, 1.6, 3], [6.7, -5.2, 1.2, 4]]) { const g = tree(s, { h, seed }); g.position.set(x, 0, z); root.add(g); }
  const who = person(s, { h: 1.7, shirt: 'orange' }); who.rotation.y = Math.PI; root.add(who);
  const eye = new THREE.Vector3(0, 1.56, 0), d = new THREE.Vector3(), v = new THREE.Vector3(), tint = new THREE.Color(), pale = new THREE.Color('#93a3ad'), inside = new THREE.Color('#b9c4cb');
  const cols = HUES.map(([c]) => new THREE.Color(c)), one = HUES.map(([, n]) => edge(n)), two = HUES.map(([, n]) => edge(n, 2));
  const rain = s.many('ball', COUNT, pale, { r: 0.038, seg: 1, cast: false, plain: true }); root.add(rain.mesh);
  const D = Array.from({ length: COUNT }, () => [rand.range(-7, 7), rand() * H, rand.range(-5.5, -4.9), rand.range(1.8, 2.3)]);
  const cone = s.cone(1, 1, 'white', { open: true, opacity: 0.09, plain: true, side: 'double' }); root.add(cone);
  const axis = s.rope(1, 'ink', { r: 0.02, cast: false }), lines = HUES.filter((_, i) => i === 0 || i === 5).map(([c]) => ray(s, root, c, 2, 0.024)), sunRay = s.arrow('sun', { r: 0.04 }), sunRay2 = s.arrow('sun', { r: 0.04 }); root.add(axis.bodies.mesh, axis.joints.mesh, sunRay, sunRay2);
  // At angle g from the axis, straight up from it: the top of the bow, at distance l from the eye.
  const top = (g, l, side = 0) => { const e = p.sun * RAD; v.set(Math.sin(g * RAD) * Math.sin(side), Math.sin(g * RAD) * Math.cos(side), -Math.cos(g * RAD)); return v.clone().applyAxisAngle(new THREE.Vector3(1, 0, 0), -e).multiplyScalar(l).add(eye); };
  s.anchor('head', () => root.visible && eye); s.anchor('shadow', () => root.visible && top(0, Math.min(5, 1.5 / Math.max(0.02, Math.sin(p.sun * RAD))))); s.anchor('bow', () => root.visible && top(41.6, 6.9, -0.6)); s.anchor('rain', () => root.visible && top(18, 5.4, 0.9)); s.anchor('rim', () => root.visible && top(52, 8.2, 0.5));
  const label = s.label('42°', () => root.visible && p.cone && top(20, 2.6), { side: 'left', tone: 'hot' });
  return {
    root,
    refresh() {
      const e = p.sun * RAD; d.set(0, -Math.sin(e), -Math.cos(e));
      const L = 5.1; cone.scale.set(Math.tan(42 * RAD) * L, L, Math.tan(42 * RAD) * L); cone.position.copy(eye).addScaledVector(d, L / 2); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
      cone.visible = p.cone; axis.show(p.cone); axis.set([eye, eye.clone().addScaledVector(d, Math.min(5.4, e > 0.01 ? eye.y / Math.sin(e) : 5.4))]);
      lines.forEach((q, i) => { const g = one[i ? 5 : 0], a = top(g, 5.2 / Math.cos(g * RAD), 0.5 * (i ? -1 : 1)); q.set([a, eye]); q.show(p.cone); });
      [sunRay, sunRay2].forEach((q, i) => { const from = eye.clone().addScaledVector(d, -2.4).add(new THREE.Vector3(i ? -2.4 : 2.4, 0.9, 0)); q.set(from, from.clone().addScaledVector(d, 1.6)); });
      label.show(p.cone);
      s.read('a', `${fmt(p.sun, 0)}° above the horizon`); s.read('b', 'At 40.7° (violet) to 42.4° (red)'); s.read('c', p.sun >= 42 ? 'All of it is below the horizon' : `Its top is ${fmt(42 - p.sun, 0)}° above the horizon`);
    },
    update(dt, t) {
      for (let i = 0; i < COUNT; i++) {
        const q = D[i]; q[1] -= q[3] * dt; if (q[1] < 0) q[1] += H;
        v.set(q[0], q[1], q[2]).sub(eye); const g = Math.acos(clamp(v.dot(d) / v.length(), -1, 1)) / RAD;
        // The Sun is half a degree wide, which blurs the colours a little: nearest colour within 0.3°.
        let k = 1; if (g > one[5] - 0.35 && g < one[0] + 0.35) { let best = 9, c = 0; for (let j = 0; j < 6; j++) { const m = Math.abs(one[j] - g); if (m < best) { best = m; c = j; } } tint.copy(cols[c]); k = 2.6; } else if (g > two[0] - 0.35 && g < two[5] + 0.35) { let best = 9, c = 0; for (let j = 0; j < 6; j++) { const m = Math.abs(two[j] - g); if (m < best) { best = m; c = j; } } tint.copy(cols[c]).lerp(pale, 0.45); k = 1.7; } else tint.copy(g < one[5] ? inside : pale);
        rain.at(i, q[0], q[1], q[2], k); rain.tint(i, tint);
      }
      rain.done(); if (p.cone) lines.forEach((q) => q.run(t));
    },
  };
}

// ---------- 5. the mirror ----------

function mirror(s) {
  const { p, THREE } = s, root = s.add(s.group()), Z = 1.35;
  root.visible = false;
  // The same model is built twice; the second copy has its depth turned round (z → −z). That is all a mirror does.
  const figure = () => {
    const g = s.group(), who = person(s, { h: 1.9, shirt: 'orange' }); who.position.z = Z; who.rotation.y = Math.PI;
    who.joints.rFore.children[1].material = s.mat('accent'); const page = s.group(s.box(0.84, 1, 0.03, 'white'), ...[[-0.15, 0, 0.12, 0.7], [0.05, 0.29, 0.4, 0.12], [0.01, 0.02, 0.3, 0.12]].map(([x, y, w, h]) => s.box(w, h, 0.02, 'accent', { at: [x, y, 0.025] }))); page.position.set(0, 1.35, 0.72);
    g.add(who, page); g.who = who; g.page = page; return g;
  };
  const here = figure(), there = figure(); there.scale.z = -1; root.add(here, there);
  const twin = person(s, { h: 1.9, shirt: 'teal' }); twin.joints.rFore.children[1].material = s.mat('accent'); twin.joints.rFore.children[1].scale.setScalar(1.7); const walk = s.group(twin); root.add(walk);
  // A standing mirror in a carved frame. The floor and the rug go on behind it, as everything does in a mirror.
  root.add(s.box(5.2, 0.1, 5.6, 'planks', { at: [0, -0.06, 0] }), ...[-1, 1].map((k) => s.cyl(0.92, 0.015, 'teal', { at: [0, 0.0, k * Z], tex: 'fabric', texSize: 0.4 })), ...[-1, 1].map((k) => s.ring(0.82, 0.02, 'sand', { at: [0, 0.008, k * Z], rot: [Math.PI / 2, 0, 0], cast: false })));
  root.add(s.box(3.1, 2.5, 0.03, 'glass', { at: [0, 1.32, 0], opacity: 0.22, rough: 0.1 }), ...[-1, 1].flatMap((k) => [s.box(0.13, 2.76, 0.13, 'darkwood', { at: [k * 1.6, 1.32, 0], r: 0.03 }), s.box(0.03, 2.5, 0.15, 'gold', { at: [k * 1.53, 1.32, 0] }), s.ball(0.085, 'gold', { at: [k * 1.6, 2.76, 0] }), s.box(0.16, 0.1, 0.62, 'darkwood', { at: [k * 1.6, 0.04, 0], r: 0.03 })]), ...[0.02, 2.62].map((y) => s.box(3.2, 0.13, 0.13, 'darkwood', { at: [0, y, 0], r: 0.03 })), ...[0.09, 2.55].map((y) => s.box(3.06, 0.03, 0.15, 'gold', { at: [0, y, 0] })));
  const light = ray(s, root, 'warn', 3, 0.02), A = [0, 1, 2, 3, 4, 5].map((i) => { const a = s.arrow(['good', 'physics', 'hot'][i % 3], { r: 0.035 }); root.add(a); return a; });
  s.label('mirror', () => root.visible && [1.58, 2.5, 0], { side: 'right', plain: true });
  const hand = new THREE.Vector3(), hand2 = new THREE.Vector3(), eye = new THREE.Vector3(0, 1.77, Z - 0.12), t1 = new THREE.Vector3();
  s.anchor('image', () => root.visible && [0, 1.1, -Z + 0.15]); s.anchor('hand', () => root.visible && hand); s.anchor('hand2', () => root.visible && hand2); s.anchor('twin', () => root.visible && p.twin > 5 && twin.joints.rFore.children[1].getWorldPosition(t1));
  s.anchor('page', () => root.visible && [0.3, 1.5, 0.72]); s.anchor('page2', () => root.visible && [0.3, 1.5, -0.72]); s.anchor('nose', () => root.visible && [0, 0.9, -Z + 0.62]);
  const pose = (w, up) => { w.joints.rArm.rotation.set(0, 0, up ? -2.55 : -0.12); w.joints.rFore.rotation.set(up ? 0 : -1.3, 0, 0); w.joints.lFore.rotation.set(up ? 0 : -1.3, 0, 0); if (!up) { w.joints.lArm.rotation.set(-0.55, 0, 0.05); w.joints.rArm.rotation.set(-0.55, 0, -0.05); } else w.joints.lArm.rotation.set(0, 0, 0.12); };
  let turn = 0;
  const show = () => {
    const up = p.hold === 'hand'; for (const g of [here, there]) { pose(g.who, up); g.page.visible = !up; g.who.joints.rFore.children[1].scale.setScalar(up ? 1.7 : 1); g.page.rotation.set(p.hold === 'over' ? turn : 0, p.hold === 'side' ? turn : 0, 0); }
    pose(twin, true); walk.visible = up && p.twin > 0; twin.position.set(0, 0, Z); twin.rotation.y = Math.PI; walk.rotation.y = p.twin * RAD; walk.position.x = 1.2 * Math.min(1, p.twin / 20);
  };
  return {
    root,
    refresh() {
      turn = 0; show(); root.updateMatrixWorld(true); here.who.joints.rFore.children[1].getWorldPosition(hand); hand2.set(hand.x, hand.y, -hand.z);
      // Light from the hand to the eye: it seems to come straight from the image, so it meets the mirror on that line.
      const f = eye.z / (eye.z + hand.z), m = [eye.x + (hand.x - eye.x) * f, eye.y + (hand.y - eye.y) * f, 0]; light.set([hand, m, eye]); light.show(p.hold === 'hand' && !p.axes);
      const o = [0.75, 0.95, Z - 0.1], q = [0.75, 0.95, -Z + 0.1], L = 0.62;
      [[o, [-L, 0, 0]], [o, [0, L, 0]], [o, [0, 0, -L]], [q, [-L, 0, 0]], [q, [0, L, 0]], [q, [0, 0, L]]].forEach(([c, d], i) => { if (p.axes) A[i].dir(c, d); else A[i].visible = false; });
      s.read('a', p.hold === 'hand' ? 'Right hand up' : 'A page with the letter F'); s.read('b', p.hold === 'hand' ? 'Hand up on the same side' : p.hold === 'side' ? 'Left and right swapped' : p.hold === 'over' ? 'Upside down' : 'The back of the page'); s.read('c', p.twin > 170 && p.hold === 'hand' ? 'A twin facing you has it on the other side' : 'The mirror swaps front and back');
    },
    update(dt, t) { if (p.hold !== 'hand') { turn += (Math.PI - turn) * Math.min(1, dt * 1.6); show(); } light.run(t); },
  };
}

// ---------- 6. a lens ----------

function lens(s) {
  const { p, THREE } = s, root = s.add(s.group()), f = 1.6, U = 0.08; // 1 unit = 12.5 cm; the focus is 20 cm away
  root.visible = false;
  const prof = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 20; prof.push([1.45 * Math.cos(a) ** 0.55, 0.26 * Math.sin(a)]); }
  // An optical bench: a metal rail with a scale (a tick every 5 cm), and riders that carry the candle, the lens and the screen.
  const rider = (h, w = 0.5) => s.group(s.box(w, 0.2, 0.74, 'black', { at: [0, -2.02, 0], r: 0.03 }), s.cyl(0.06, h, 'steel', { at: [0, -1.95 + h / 2, 0] }), s.cyl(0.045, 0.16, 'steel', { at: [0, -2.02, 0.42], rot: [Math.PI / 2, 0, 0] }), s.cyl(0.09, 0.05, 'black', { at: [0, -2.02, 0.5], rot: [Math.PI / 2, 0, 0] })); const ticks = s.many(new THREE.BoxGeometry(0.02, 0.012, 1), 31, 'white', { cast: false }), flat = new THREE.Quaternion();
  root.add(s.lathe(prof, 'glass', { rot: [0, 0, Math.PI / 2], opacity: 0.5, rough: 0.1, seg: 72 }), s.ring(1.47, 0.07, 'black', { rot: [0, Math.PI / 2, 0], rough: 0.4 }), rider(0.5), s.cyl(0.02, 13, 'faint', { rot: [0, 0, Math.PI / 2], cast: false }), s.box(12.6, 0.18, 0.62, 'zinc', { at: [0.4, -2.2, 0] }), s.box(12.6, 0.05, 0.3, 'black', { at: [0.4, -2.1, 0] }), ticks.mesh, ...[-5.4, 6.2].map((x) => s.box(0.3, 0.12, 1.3, 'black', { at: [x, -2.34, 0] })));
  for (let i = 0; i < 31; i++) { const long = i % 2 ? 0.07 : 0.13; ticks.turn(i, -5.6 + i * 0.4, -2.105, 0.31 - long / 2, [1, 1, long], flat); } ticks.done();
  for (const x of [-f, f]) root.add(s.ball(0.07, 'hot', { at: [x, 0, 0] })); s.label('focus', () => root.visible && [f, 0, 0], { side: 'bottom', plain: true });
  const wax = () => { const g = s.group(s.lathe([[0, 0], [0.13, 0], [0.13, 0.57], [0.122, 0.62], [0.1, 0.61], [0.05, 0.585], [0, 0.58]], 'bone', { rough: 0.45 }), s.capsule(0.024, 0.2, 'bone', { at: [0.125, 0.46, 0.03], rough: 0.45 }), s.capsule(0.02, 0.09, 'bone', { at: [-0.06, 0.53, 0.112], rough: 0.45 }), s.cyl(0.012, 0.09, 'black', { at: [0, 0.62, 0] })), fl = flame(s, { size: 0.52 }); fl.position.y = 0.62; g.add(fl); g.fl = fl; return g; };
  const real = wax(), img = wax(), sheet = s.group(s.box(0.03, 3.4, 1.8, 'white', { opacity: 0.5 }), ...[-1, 1].map((k) => s.box(0.05, 3.44, 0.04, 'black', { at: [0, 0, k * 0.91] })), ...[-1, 1].map((k) => s.box(0.05, 0.04, 1.86, 'black', { at: [0, k * 1.71, 0] })), rider(0.28)); real.add(s.cyl(0.24, 0.04, 'gold', { at: [0, -0.02, 0] }), s.cyl(0.15, 0.1, 'gold', { at: [0, 0.04, 0], top: 0.145 }), rider(1.92)); root.add(real, img, sheet);
  const rays = [0, 1, 2].map((i) => ray(s, root, ['warn', 'orange', 'gold'][i], 3, 0.02)), dash = s.many('ball', 60, 'accent', { r: 0.022, cast: false }); root.add(dash.mesh);
  const h = 0.98; let di = 1;
  s.anchor('focus', () => root.visible && [clamp(di, -5, 6.6), clamp(-di * h / (p.dist * U), -2, 2) * 0.6, 0.15]);
  return {
    root,
    refresh() {
      const o = p.dist * U, near = Math.abs(o - f) < 0.03; di = near ? 1e4 : 1 / (1 / f - 1 / o); const m = -di / o, tip = [di, m * h, 0];
      real.position.x = -o; img.visible = !near && Math.abs(di) < 6.8 && Math.abs(m) < 6; sheet.visible = di > 0 && di < 6.8; sheet.position.x = di + 0.05;
      img.position.x = di; img.scale.setScalar(Math.max(0.01, Math.abs(m))); img.rotation.z = m < 0 ? Math.PI : 0;
      const yF = -h * f / (o - f), end = (y) => { const X = di > 0 && di < 6.4 ? di : 6.4; return near ? [X, y - (h / o) * X, 0] : [X, y + ((tip[1] - y) / di) * X, 0]; };
      const heights = [h, 0, Math.abs(yF) < 1.35 ? yF : 0.55]; rays.forEach((r, i) => r.set([[-o, h, 0], [0, heights[i], 0], end(heights[i])]));
      for (let i = 0; i < 60; i++) { const k = i % 20, y = heights[Math.floor(i / 20)]; if (di < 0 && di > -9) dash.at(i, di * (k / 20), y + (tip[1] - y) * (k / 20), 0); else dash.hide(i); } dash.done();
      s.read('a', `${fmt(p.dist, 0)} cm away`); s.read('b', near ? 'Rays leave side by side' : di > 0 ? `${fmt(di / U, 0)} cm behind the lens` : 'Rays spread: no image on a screen'); s.read('c', near ? 'No image' : `${fmt(Math.abs(m), 1)} × as big, ${m < 0 ? 'upside down' : 'upright: a magnifying glass'}`);
    },
    update(dt, t) { real.fl.flicker(t); if (img.visible) img.fl.flicker(t); rays.forEach((r) => r.run(t)); },
  };
}
