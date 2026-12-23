// Images from lenses and mirrors: an optical bench (1/f = 1/o + 1/i), an eye with glasses (reduced eye: 60 dioptres,
// n = 1.336, 22.3 mm long), a telescope (magnification = f₁ / f₂, sharpness 138″ / aperture in mm), and a glass fibre
// whose rays are traced wall by wall with the laws of refraction and total reflection.
import { fmt, clamp } from '../kit.js';
import { house, led, lens, mirror, moon, person, table, telescope, tree } from '../sim/props.js';

const PI = Math.PI, EYE = { ok: { label: 'Normal', d: 0 }, short: { label: 'Short-sighted', d: -3 }, long: { label: 'Long-sighted', d: 3 } };
const COAT = { air: { label: 'Air', n: 1 }, water: { label: 'Water', n: 1.333 }, oil: { label: 'Cooking oil', n: 1.47 } }, CORE = 1.48;
/** Image distance of a thin lens; negative: the image stands on the side of the object. */
const imageAt = (o, f) => (Math.abs(o - f) < 1e-3 ? 1e6 : (o * f) / (o - f));
/** What the eye does with an object at `far` metres: accommodation, focus and blur (dioptres too much or too little). */
function look(p) {
  const V = p.at === 'near' ? -4 : 0, goal = 60 + EYE[p.eye].d, room = p.young ? 9 : 1, help = clamp(goal - V - p.glass - 60, 0, room), left = 60 + help + V + p.glass - goal;
  return { V, goal, help, left, L: 1336 / goal, v: 1336 / (60 + help + V + p.glass) };
}

export default {
  id: 'lenses',
  label: 'An optical bench with a figure in front of a lens, rays of light, and the upside-down image behind it',
  shadow: 7,
  views: {
    home: { from: [-2.4, 3.3, 10.6], at: [0, 1.75, 0] },
    long: { from: [-3, 3.7, 13.2], at: [-0.9, 1.75, 0] },
    image: { from: [-1.4, 2.9, 7.6], at: [0.9, 1.75, 0] },
    eye: { from: [0.6, 3.5, 12.6], at: [0.1, 2, 0] },
    retina: { from: [2.3, 2.9, 6.6], at: [1.2, 1.95, 0] },
    picture: { from: [3.4, 2.9, 7.6], at: [3.2, 2.3, -0.6] },
    scope: { from: [0.4, 4.6, 13], at: [0, 2.35, 0] },
    ocular: { from: [2.4, 2.4, 6.2], at: [1.8, 1.35, 0.5] },
    moonview: { from: [2.2, 3.8, 5], at: [2.9, 3.25, -1.4] },
    fibre: { from: [0.8, 3.6, 12.6], at: [0.05, 2.05, 0] },
    corner: { from: [0, 2.6, 6.6], at: [-0.9, 1.7, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'bench', options: [{ value: 'bench', label: 'Lens or mirror', view: 'home' }, { value: 'eye', label: 'Eye and glasses' }, { value: 'scope', label: 'Telescope' }, { value: 'fibre', label: 'Glass fibre' }] },
    kind: { label: 'On the bench', value: 'convex', options: [{ value: 'convex', label: 'Collecting lens' }, { value: 'concave', label: 'Spreading lens' }, { value: 'mirror', label: 'Hollow mirror' }], when: (p) => p.mode === 'bench' },
    o: { label: 'Distance of the figure', min: 5, max: 50, step: 1, value: 30, unit: 'cm', when: (p) => p.mode === 'bench' },
    f: { label: 'Focal length', min: 6, max: 20, step: 1, value: 12, unit: 'cm', when: (p) => p.mode === 'bench' },
    eye: { label: 'Eye', value: 'short', options: Object.entries(EYE).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'eye' },
    glass: { label: 'Strength of the glasses', min: -6, max: 6, step: 0.5, value: 0, format: (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), 1)} dioptres`, when: (p) => p.mode === 'eye' },
    at: { label: 'Look at', value: 'far', options: [{ value: 'far', label: 'Something far away' }, { value: 'near', label: 'A book' }], when: (p) => p.mode === 'eye' },
    young: { label: 'Young, elastic eye lens', value: true, when: (p) => p.mode === 'eye' },
    fo: { label: 'Focal length of the front lens', min: 200, max: 1200, step: 50, value: 800, unit: 'mm', when: (p) => p.mode === 'scope' },
    fe: { label: 'Focal length of the eyepiece', min: 5, max: 40, step: 1, value: 25, unit: 'mm', when: (p) => p.mode === 'scope' },
    wide: { label: 'Width of the front lens', min: 10, max: 150, step: 5, value: 70, unit: 'mm', when: (p) => p.mode === 'scope' },
    into: { label: 'Slant of the light', min: 0, max: 80, step: 1, value: 25, unit: '°', when: (p) => p.mode === 'fibre' },
    bend: { label: 'Bends', min: 0.35, max: 1.1, step: 0.05, value: 1.1, format: (v) => (v < 0.6 ? 'very sharp' : v < 0.95 ? 'sharp' : 'gentle'), when: (p) => p.mode === 'fibre' },
    coat: { label: 'Around the glass', value: 'air', options: Object.entries(COAT).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'fibre' },
  },
  actions: { fit: 'Find the right glasses', reset: 'Reset' },
  readouts: { a: { bench: 'The figure', eye: 'Light', scope: 'Without it', fibre: 'Light goes in' }, b: { bench: 'The image', eye: 'The rays meet', scope: 'With it', fibre: 'Light comes out' }, c: { bench: 'Size', eye: 'The eye', scope: 'The gain', fibre: 'On the way' }, d: { bench: 'Strength', eye: 'The eye lens', scope: 'Detail', fibre: 'The limit' }, e: 'What happens' },
  notes: {
    lens: { title: 'Lens', text: 'Light that arrives parallel to the axis leaves through one point, the focus. The more the glass bulges, the closer that point.' },
    image: { title: 'Image', text: 'All light from the head of the figure meets again here. Put a screen in this place, and you see the figure on it.' },
    lensEye: { title: 'Lens of the eye', text: 'A soft lens that a muscle can make rounder for near things. With age it stiffens.' },
    retina: { title: 'Retina', text: 'The light-sensitive skin at the back. The picture is sharp only if the rays meet exactly here.' },
    front: { title: 'Front lens', text: 'It gathers light and makes a small image of the Moon inside the tube. The wider it is, the finer the detail.' },
    ocular: { title: 'Eyepiece', text: 'A small magnifying glass with which you look at the image in the tube.' },
    wall: { title: 'Wall of the glass', text: 'A ray that hits the wall at a flat angle cannot get out. It is thrown back completely.' },
    end: { title: 'The other end', text: 'Here the flashes of light arrive and are turned back into electricity.' },
  },
  anchors: ['focus', 'figure', 'glasses', 'seen', 'inner', 'moonpic', 'leak', 'start', 'cable'],
  chart: { height: 150, label: 'Image distance against object distance, blur against strength of the glasses, or light left along the fibre' },

  build(s) {
    const { p } = s, scenes = { bench: bench(s), eye: eyeScene(s), scope: scope(s), fibre: fibre(s) };
    s.ground(-0.18);
    const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); }, on = { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(); } };
    for (const [m, keys] of [['bench', ['kind', 'o', 'f']], ['eye', ['eye', 'glass', 'at', 'young']], ['scope', ['fo', 'fe', 'wide']], ['fibre', ['into', 'bend', 'coat']]]) for (const k of keys) on[k] = redo(m);
    return {
      on,
      act: {
        fit() { s.set('mode', 'eye'); s.set('glass', p.at === 'near' && !p.young ? clamp(EYE[p.eye].d + 3, -6, 6) : EYE[p.eye].d); },
        reset() { const back = { bench: { kind: 'convex', o: 30, f: 12 }, eye: { eye: 'short', glass: 0, at: 'far', young: true }, scope: { fo: 800, fe: 25, wide: 70 }, fibre: { into: 25, bend: 1.1, coat: 'air' } }[p.mode]; for (const [k, v] of Object.entries(back)) s.set(k, v); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

/** Joins the parts of a group that never move: one mesh per material. */
function bake(s, g) {
  const lots = new Map(), { THREE } = s;
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const q = o.geometry.clone().applyMatrix4(o.matrixWorld), key = `${o.material.uuid}${o.castShadow}`;
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    if (!lots.has(key)) lots.set(key, { m: o, list: [] });
    lots.get(key).list.push(q.index ? q.toNonIndexed() : q);
  });
  const out = s.group();
  for (const { m, list } of lots.values()) { const q = new THREE.Mesh(THREE.mergeGeometries(list), m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; out.add(q); }
  return out;
}
const scene = (s) => { const root = s.add(s.group()); root.visible = false; return { root, tag: (text, at, o) => s.label(text, () => root.visible && at(), o), pin: (name, at) => s.anchor(name, () => root.visible && at()) }; };
/** A ray of light with beads that run along it. */
function ray(s, root, name, max = 8, r = 0.024) {
  const line = s.rope(max, name, { r, cast: false, plain: true }), dots = s.many(new s.THREE.SphereGeometry(r * 2.1, 10, 7), 5, name, { cast: false, plain: true }); root.add(line.bodies.mesh, line.joints.mesh, dots.mesh);
  let P = [], cum = [0]; const V = new s.THREE.Vector3();
  return {
    set(pts) { P = pts.map((q) => new s.THREE.Vector3(q[0], q[1], q[2] || 0)); cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); line.set(P); },
    show(on) { line.show(on); dots.mesh.visible = on; },
    run(t, speed = 1.6) { const all = cum.at(-1) || 1; for (let k = 0; k < 5; k++) { const d = ((t * speed) / all + k / 5) % 1 * all; let i = 1; while (i < P.length - 1 && cum[i] < d) i++; if (P.length > 1) { V.lerpVectors(P[i - 1], P[i], clamp((d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), 0, 1)); dots.at(k, V.x, V.y, V.z); } } dots.done(); },
  };
}
/** Dashed line out of beads: where light only seems to come from. */
function dashes(s, root, n, name) { const m = s.many(new s.THREE.SphereGeometry(0.026, 8, 6), n, name, { cast: false, plain: true }); root.add(m.mesh); return (lines) => { let i = 0; for (const [a, b] of lines) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(n - i, Math.floor(len / 0.13)); for (let j = 0; j < k; j++, i++) { const u = (j + 0.5) / k; m.at(i, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0); } } for (; i < n; i++) m.hide(i); m.done(); }; }
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
const trace = (ctx, pts, col, width = 2.4) => { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };
const spotAt = (ctx, c, x, y) => { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); };

// ---------- 1. the optical bench ----------

function bench(s) {
  const { p } = s, { root, tag, pin } = scene(s), U = 0.1, Y = 1.75, H = 0.85, END = 5.6; // 1 unit = 10 cm
  root.add(table(s, { w: 11.8, d: 3.4, h: 0.18, name: 'wood' }));
  const still = s.group(s.box(11.2, 0.14, 0.42, 'iron', { at: [0, 0.07, 0] })); for (const z of [-0.13, 0.13]) still.add(s.box(11.2, 0.05, 0.05, 'steel', { r: 0.01, at: [0, 0.16, z] })); for (let i = -55; i <= 55; i++) still.add(s.box(0.012, 0.012, i % 5 ? 0.05 : 0.1, 'white', { r: 0, cast: false, at: [i * 0.1, 0.135, 0.215] })); root.add(bake(s, still));
  const glass = { convex: lens(s, { r: 1.2, bulge: 0.2, high: Y - 0.18 }), concave: lens(s, { kind: 'concave', r: 1.2, bulge: 0.2, high: Y - 0.18 }), mirror: mirror(s, { kind: 'concave', r: 1.2, bulge: 0.2, high: Y - 0.18 }) }; for (const g of Object.values(glass)) { g.position.y = Y; root.add(g); }
  const stand = () => s.group(s.box(0.6, 0.05, 0.6, 'darkwood', { at: [0, -0.025, 0] }), s.cyl(0.05, Y - 0.25, 'steel', { at: [0, -(Y - 0.25) / 2 - 0.05, 0] }), s.box(0.34, 0.16, 0.5, 'black', { r: 0.03, at: [0, 0.24 - Y, 0] }));
  const thing = s.group(person(s, { h: H, shirt: 'red' }), stand()), copy = person(s, { h: H, shirt: 'red' }); thing.children[0].rotation.y = PI / 2.6; thing.position.y = Y; copy.rotation.y = PI / 2.6; root.add(thing); const picture = s.group(copy); picture.position.y = Y; root.add(picture);
  copy.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.62; o.castShadow = false; } });
  s.drag(thing, { plane: 'xy', onMove(v) { s.set('o', Math.round(clamp(-v.x / U, 5, 50))); } });
  const screen = s.group(s.disc(1.25, 'white', { rot: [0, -PI / 2, 0], opacity: 0.5, side: 'double' }), s.ring(1.25, 0.03, 'steel', { rot: [0, PI / 2, 0] }), s.cyl(0.035, Y - 1.4, 'steel', { at: [0, -1.25 - (Y - 1.4) / 2, 0] })); screen.position.y = Y; root.add(screen);
  root.add(s.cyl(0.012, 11, 'faint', { rot: [0, 0, PI / 2], at: [0, Y, 0], cast: false }));
  const foci = s.many('ball', 2, 'warn', { r: 0.06, cast: false }); root.add(foci.mesh); const rays = ['warn', 'good', 'physics'].map((c) => ray(s, root, c)), back = dashes(s, root, 170, 'muted');
  let i = 0, m = 0, clock = 0, f = 12; const ix = () => (p.kind === 'mirror' ? -i : i) * U;
  pin('lens', () => [0.1, Y + 1.25, 0]); pin('image', () => Math.abs(ix()) < END && [ix(), Y + clamp(m, -1.3, 2.2) * H * 0.75, 0.2]); pin('figure', () => [thing.position.x, Y + H * 0.8, 0.15]); pin('focus', () => [(p.kind === 'convex' ? 1 : -1) * p.f * U, Y, 0]);
  tag('focus', () => [(p.kind === 'convex' ? 1 : -1) * p.f * U, Y - 0.06, 0], { side: 'bottom', tone: 'warn' }); tag('image', () => Math.abs(m) < 6 && Math.abs(ix()) < END && [ix() + (m > 0 ? 0 : 0.35), Y + (m > 0 ? Math.min(2.3, m * H) + 0.1 : Math.max(-1.25, m * H * 0.5)), 0], { side: m > 0 ? 'top' : 'right', tone: 'accent' });
  return {
    root,
    refresh() {
      f = p.kind === 'concave' ? -p.f : p.f; i = imageAt(p.o, f); m = -i / p.o; const x = -p.o * U, F = f * U, dir = p.kind === 'mirror' ? -1 : 1, X = ix();
      for (const [k, g] of Object.entries(glass)) { g.visible = k === p.kind; if (g.glass) g.glass.scale.y = clamp(12 / p.f, 0.55, 1.6); }
      thing.position.x = x; const shown = Math.abs(X) < END && Math.abs(m) < 6; picture.visible = shown; if (shown) { picture.position.x = X; picture.scale.set(Math.abs(m), Math.abs(m), Math.abs(m)); picture.rotation.x = m < 0 ? PI : 0; } screen.visible = i > 0 && shown; screen.position.x = X + dir * 0.05;
      foci.at(0, F, Y, 0).at(1, -F, Y, 0).done();
      // Three rays from the head whose way is known: parallel to the axis, through the middle, through the near focus.
      const top = Y + H, hits = [H, 0, (-H * F) / (p.o * U - F)], lines = []; if (dir < 0) hits[1] = 0;
      rays.forEach((r, k) => { const h = hits[k]; if (!Number.isFinite(h) || Math.abs(h) > 1.5) { r.show(false); return; } r.show(true); const slope = (m * H - h) / (i * U); let far = END; const y = (u) => h + slope * u; if (Math.abs(y(far)) > 2.4) far = Math.abs((Math.sign(slope) * 2.4 - h) / slope); r.set([[x, top], [0, Y + h], [dir * far, Y + y(far)]]); if (i < 0 && shown) lines.push([[0, Y + h], [X, Y + m * H]]); });
      back(lines);
    },
    update(dt, t) {
      rays.forEach((r) => r.run(t));
      if ((clock += dt) < 0.12) return; clock = 0; const far = Math.abs(i) > 400;
      s.read('a', `at ${fmt(p.o, 0)} cm`); s.read('b', far ? 'none: the rays never meet' : i > 0 ? `at ${fmt(i, 1)} cm` : `seems to stand at ${fmt(-i, 1)} cm`); s.read('c', far ? 'no image' : `${fmt(Math.abs(m), 2)} times as large, ${m < 0 ? 'upside down' : 'upright'}`); s.read('d', `${f > 0 ? '+' : '−'}${fmt(100 / Math.abs(f), 1)} dioptres`); s.read('e', far ? 'Figure exactly in the focus' : i > 0 ? (Math.abs(m) > 1.02 ? 'Like a projector' : Math.abs(m) < 0.98 ? 'Like a camera' : 'Image as large as the figure') : p.kind === 'concave' ? 'Smaller, upright, only seen through the lens' : p.kind === 'mirror' ? 'Like a make-up mirror' : 'Like a magnifying glass');
    },
    chart(ctx, w, h, c) {
      const X = (o) => 46 + (o / 52) * (w - 60), top = 62, Y2 = (v) => h - 26 - ((clamp(v, -top * 0.6, top) + top * 0.6) / (top * 1.6)) * (h - 48);
      axes(ctx, c, X(0), Y2(top), X(52), Y2(-top * 0.6), 'image distance (cm)', 'distance of the figure (cm)', [10, 20, 30, 40].map((v) => [X(v), v])); ctx.fillStyle = c.muted; ctx.fillText('50', 24, Y2(50) + 4); ctx.fillText('0', 32, Y2(0) + 4); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(X(0), Y2(0)); ctx.lineTo(X(52), Y2(0)); ctx.stroke();
      if (f > 0) { ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(f), Y2(top)); ctx.lineTo(X(f), Y2(-40)); ctx.stroke(); ctx.setLineDash([]); ctx.fillText('focus', X(f) + 5, Y2(top) + 14); }
      const part = (a, b) => { const pts = []; for (let o = a; o <= b; o += 0.25) { const v = imageAt(o, f); if (Math.abs(v) < top && v > -top * 0.6) pts.push([X(o), Y2(v)]); } if (pts.length > 1) trace(ctx, pts, c.accent); }; if (f > 0) { part(1, f - 0.2); part(f + 0.2, 52); } else part(1, 52); spotAt(ctx, c, X(p.o), Y2(i));
    },
  };
}

// ---------- 2. an eye and its glasses ----------

function eyeScene(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), Y = 1.95, X0 = 0.45, LEN = 2.35, R = 1.28, GX = -0.95, K = 0.062, ZOOM = 3; // differences in length are drawn three times too large
  root.add(table(s, { w: 11.8, d: 4.6, h: 0.18, name: 'wood' }));
  // Eyeball seen from the side, its front half taken away. The back part stretches with the length of the eye.
  const half = { arc: PI, from: PI / 2 }, arcPts = (a0, a1, r, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.max(0, Math.sin(a) * r), Math.cos(a) * r]; }), turned = (pts, name, o = {}) => { const g = s.group(s.lathe(pts, name, { ...half, seg: 60, ...o })); g.rotation.z = PI / 2; return g; };
  // Flat face of the cut: a strip of ring between two radii (angle 0 = towards the light).
  const rim = (a0, a1, r0, r1, name) => s.extrude([...Array.from({ length: 31 }, (_, i) => a0 + ((a1 - a0) * i) / 30).map((a) => [-Math.cos(a) * r1, Math.sin(a) * r1]), ...Array.from({ length: 31 }, (_, i) => a1 - ((a1 - a0) * i) / 30).map((a) => [-Math.cos(a) * r0, Math.sin(a) * r0])], 0.012, name, { side: 'double', cast: false });
  const ball = s.group(); ball.position.set(X0 + 1.0, Y, 0); root.add(ball); const rear = s.group(), front = s.group(); ball.add(rear, front);
  rear.add(turned([...arcPts(PI / 2, PI, R + 0.1), ...arcPts(PI, PI / 2, R + 0.03)], 'white', { rough: 0.45 }), turned(arcPts(PI / 2 - 0.05, PI, R + 0.02), '#d8806a', { rough: 0.6 }), rim(PI / 2, PI * 1.5, R, R + 0.05, '#c2604f'), rim(PI / 2, PI * 1.5, R + 0.05, R + 0.11, 'bone'));
  front.add(turned([...arcPts(0.52, PI / 2, R + 0.1), ...arcPts(PI / 2, 0.52, R + 0.02)], 'white', { rough: 0.45 }), rim(0.52, PI / 2, R + 0.01, R + 0.11, 'bone'), rim(-PI / 2, -0.52, R + 0.01, R + 0.11, 'bone'), turned(arcPts(0, 0.95, 0.76).map(([a, b]) => [a, b + 0.68]), 'glass', { opacity: 0.42 }), turned([[0.62, 1.0], [0.6, 1.06], [0.3, 1.03], [0.3, 0.98], [0.62, 1.0]], 'physics', { rough: 0.6 }));
  const nerve = s.group(s.cyl(0.17, 0.8, 'nerve', { rot: [0, 0, PI / 2 + 0.35], at: [0.35, 0.12, -0.2] })); ball.add(nerve);
  const soft = s.ball(1, 'fat', { opacity: 0.72, rough: 0.15 }); front.add(soft); for (const k of [-1, 1]) front.add(s.ball(0.11, 'muscle', { at: [-0.8, k * 0.72, -0.06] }));
  root.add(s.cyl(0.05, Y - R - 0.05, 'steel', { at: [X0 + 1.1, (Y - R) / 2, -0.1] }), s.cyl(0.55, 0.08, 'iron', { at: [X0 + 1.1, 0.04, -0.1] }));
  // Glasses: the near lens stands in the light, the frame goes on behind it.
  const specs = s.group(); specs.position.set(GX, Y, 0); root.add(specs); const plus = lens(s, { r: 0.88, bulge: 0.2 }), minus = lens(s, { kind: 'concave', r: 0.88, bulge: 0.2 }), plus2 = lens(s, { r: 0.88, bulge: 0.2 }), minus2 = lens(s, { kind: 'concave', r: 0.88, bulge: 0.2 }); for (const g of [plus2, minus2]) g.position.z = -2.25; specs.add(plus, minus, plus2, minus2);
  specs.add(bake(s, s.group(s.ring(0.91, 0.05, 'black', { rot: [0, PI / 2, 0] }), s.ring(0.91, 0.05, 'black', { rot: [0, PI / 2, 0], at: [0, 0, -2.25] }), s.tube([[0, 0.3, -0.88], [-0.06, 0.42, -1.12], [0, 0.3, -1.37]], 0.05, 'black'), s.tube([[0, 0.25, -3.15], [0.4, 0.28, -3.2], [2.6, 0.22, -3.1], [3.2, -0.2, -3.05]], 0.05, 'black'))));
  // What is looked at.
  const far = s.group(); const h1 = house(s, { w: 0.9, h: 0.55, d: 0.7 }), t1 = tree(s, { h: 1.35 }); h1.position.set(0.25, 0, -0.45); t1.position.set(-0.35, 0, 0.35); far.add(s.box(1.9, 0.1, 2, 'grass', { at: [0, -0.05, 0] }), h1, t1, s.cyl(0.09, 1.3, 'steel', { at: [0, -0.75, 0] }), s.cyl(0.4, 0.08, 'iron', { at: [0, -1.36, 0] })); far.position.set(-4.85, 1.4, 0); root.add(far);
  const book = s.group(...[-1, 1].map((k) => s.box(0.72, 0.09, 1.0, 'white', { r: 0.02, at: [k * 0.36, 0, 0], rot: [0, 0, k * 0.12] })), s.box(1.6, 0.05, 1.12, 'red', { r: 0.02, at: [0, -0.1, 0] })); for (const k of [-1, 1]) for (let i = 0; i < 7; i++) book.add(s.box(0.02, 0.008, i % 3 ? 0.78 : 0.55, 'black', { r: 0, cast: false, at: [k * 0.36 + (i - 3) * 0.085, 0.052 + k * (i - 3) * 0.0102, 0], rot: [0, 0, k * 0.12] })); book.rotation.set(0, 0, -PI / 2 + 0.25); book.position.set(X0 - 1 / (K * 4) - 0.1, Y, 0); const shelf = s.cyl(0.05, 1.2, 'steel', { at: [X0 - 1 / (K * 4) - 0.2, 0.65, 0] }); root.add(book, shelf);
  const rays = Array.from({ length: 5 }, () => ray(s, root, 'warn', 6, 0.02)), glowSpot = s.ball(0.07, 'hot', { plain: true, cast: false }); root.add(glowSpot);
  // The picture as it arrives: drawn once for each distance, then softened.
  const W = 360, HH = 270, draw = (what) => { const el = document.createElement('canvas'); el.width = W; el.height = HH; const c = el.getContext('2d'); if (what === 'far') { const g = c.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, '#8fbfe0'); g.addColorStop(0.62, '#e8f0ea'); c.fillStyle = g; c.fillRect(0, 0, W, HH); c.fillStyle = '#87ac62'; c.fillRect(0, 175, W, 95); c.fillStyle = '#f4efe2'; c.fillRect(196, 110, 112, 76); c.fillStyle = '#b5593f'; c.beginPath(); c.moveTo(184, 112); c.lineTo(252, 62); c.lineTo(320, 112); c.fill(); c.fillStyle = '#7d5a3c'; c.fillRect(240, 142, 24, 44); c.fillStyle = '#5a7f96'; for (const x of [206, 276]) { c.fillRect(x, 126, 22, 24); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x, 126, 22, 24); c.beginPath(); c.moveTo(x + 11, 126); c.lineTo(x + 11, 150); c.stroke(); } c.fillStyle = '#7a5a40'; c.fillRect(87, 130, 14, 66); c.fillStyle = '#4f8a4a'; for (const [x, y, r] of [[94, 96, 42], [66, 116, 28], [122, 118, 28]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = '#2b2a28'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 40); c.quadraticCurveTo(180, 66, 360, 34); c.stroke(); c.fillStyle = '#2b2a28'; for (const x of [140, 156, 206]) { c.beginPath(); c.ellipse(x, 47, 6, 4, 0, 0, 7); c.fill(); } } else { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, HH); c.fillStyle = '#33302c'; const r = s.rng(4); for (let y = 0; y < 9; y++) { let x = 26; while (x < 320) { const l = 10 + r() * 34; if (x + l > 336) break; for (let q = 0; q < l; q += 7) { c.fillRect(x + q, 26 + y * 26 - (r() < 0.25 ? 6 : 0), 4.4, 9 + (r() < 0.2 ? 5 : 0)); c.fillRect(x + q, 30 + y * 26, 6, 2); } x += l + 9; } } } return el; };
  const plates = { far: draw('far'), near: draw('near') }, tiny = document.createElement('canvas'); let paint = null; const seen = s.paint(W, HH, (c) => { paint = c; }), board = s.group(s.box(3.0, 2.3, 0.12, 'darkwood', { r: 0.04 })), pic = s.textured(new THREE.PlaneGeometry(2.76, 2.07), seen, { rough: 0.8 }); pic.position.z = 0.066; board.add(pic); board.position.set(4.35, 2.35, -1.15); board.rotation.y = -0.28; root.add(board, s.box(0.16, 1.3, 0.16, 'darkwood', { at: [4.35, 0.65, -1.2] }), s.box(1.2, 0.08, 0.7, 'darkwood', { at: [4.35, 0.04, -1.2] }));
  const blurred = (d) => { const src = plates[p.at], k = Math.max(1, Math.min(26, 1 + Math.abs(d) * 4.6)); paint.imageSmoothingEnabled = true; paint.imageSmoothingQuality = 'high'; tiny.width = Math.max(8, Math.round(W / k)); tiny.height = Math.max(6, Math.round(HH / k)); const c = tiny.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, tiny.width, tiny.height); paint.drawImage(k < 1.2 ? src : tiny, 0, 0, W, HH); if (k > 3) { paint.globalAlpha = 0.5; const o = k * 0.5; paint.drawImage(tiny, -o, -o * 0.6, W + 2 * o, HH + 1.2 * o); paint.drawImage(tiny, o * 0.6, o * 0.5, W - o, HH - o); paint.globalAlpha = 1; } seen.needsUpdate = true; };
  let q = look(p), clock = 0, bulgeNow = 0, back = X0 + LEN; const drawn = (mm) => X0 + LEN * (1 + ZOOM * (mm / 22.27 - 1));
  pin('lensEye', () => [X0 + 0.28, Y + 0.34, 0.1]); pin('retina', () => [back - 0.06, Y + 0.05, 0.05]); pin('glasses', () => Math.abs(p.glass) > 0.2 && [GX, Y + 0.9, 0]); pin('seen', () => [3.95, 3.1, -0.95]); pin('inner', () => [clamp(drawn(q.v), X0 + 1.2, X0 + 3.6), Y, 0.05]);
  tag('what this eye sees', () => [4.35, 3.55, -1.15], { side: 'top', plain: true }); const meet = tag('rays meet here', () => Math.abs(q.left) > 0.3 && drawn(q.v) < X0 + 3.5 && [drawn(q.v), Y - 0.08, 0], { side: 'bottom', tone: 'hot' });
  return {
    root,
    refresh() {
      q = look(p); back = drawn(q.L); const long = (back - X0 - 1.0) / R; rear.scale.x = long; nerve.position.x = back - X0 - 1.05;
      const G = p.glass, near = p.at === 'near'; specs.visible = Math.abs(G) > 0.2; plus.visible = plus2.visible = G > 0; minus.visible = minus2.visible = G < 0; for (const g of [plus, plus2, minus, minus2]) g.glass.scale.y = 0.35 + Math.abs(G) * 0.22; far.visible = !near; book.visible = shelf.visible = near; meet.set(q.left > 0 ? 'rays meet here' : 'rays would meet here');
      const Xf = drawn(q.v), xi = X0 + 0.18; rays.forEach((r, i) => {
        const h = (i - 2) * 0.2, hG = h * (1 + (q.V + G) * K * (xi - GX)), pts = []; // height at the glasses, followed back from the pupil
        pts.push(near ? [book.position.x + 0.12, Y] : [-3.75, Y + (G ? hG : h)]); if (G) pts.push([GX, Y + hG]);
        pts.push([xi, Y + h]); const end = back - 0.04, y = (x) => h * (1 - (x - xi) / (Xf - xi)); if (Xf < end) pts.push([Xf, Y]); pts.push([end, Y + y(end)]); r.set(pts);
      });
      glowSpot.position.set(Math.min(Xf, back - 0.05), Y, 0.02); glowSpot.visible = Xf <= back + 0.02; blurred(q.left);
    },
    update(dt, t) {
      rays.forEach((r) => r.run(t, 1.4)); bulgeNow += (q.help - bulgeNow) * Math.min(1, dt * 5); soft.position.set(-0.76, 0, 0); soft.scale.set(0.2 + bulgeNow * 0.016, 0.52 - bulgeNow * 0.012, 0.5);
      if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', p.at === 'far' ? 'from far away, so the rays are parallel' : 'from a book at 25 cm'); s.read('b', `${fmt(q.v, 1)} mm behind the front`); s.read('c', `${fmt(q.L, 1)} mm long`); s.read('d', `helps with ${fmt(q.help, 1)} dioptres`); s.read('e', Math.abs(q.left) < 0.3 ? (p.at === 'far' && q.help > 0.6 ? 'Sharp, but the eye has to strain' : 'Sharp') : q.left > 0 ? 'Blurred: the rays meet too early' : 'Blurred: the rays would meet too late');
    },
    chart(ctx, w, h, c) {
      const X = (g) => 46 + ((g + 6) / 12) * (w - 60), Y2 = (b) => h - 26 - (Math.min(b, 8) / 8) * (h - 48), pts = []; axes(ctx, c, X(-6), Y2(8), X(6), Y2(0), 'blur', 'glasses (dioptres)', [-4, -2, 0, 2].map((v) => [X(v), v < 0 ? `−${-v}` : v]));
      for (let g = -6; g <= 6.001; g += 0.1) pts.push([X(g), Y2(Math.abs(look({ ...p, glass: g }).left))]); trace(ctx, pts, c.accent); spotAt(ctx, c, X(p.glass), Y2(Math.abs(q.left)));
    },
  };
}

// ---------- 3. a telescope ----------

function scope(s) {
  const { p, THREE, TSL } = s, { root, tag, pin } = scene(s), Y = 1.25, Z = 1.1, XO = -3.9, SLOPE = 0.045;
  root.add(s.box(12, 0.18, 6.4, 'grass', { r: 0.05, at: [0, -0.09, 0] }));
  root.add(s.box(6.4, 0.95, 2.3, 'bricks', { r: 0.03, at: [-2.35, 0.47, -2.0] }), s.box(6.6, 0.1, 2.5, 'stone', { r: 0.03, at: [-2.35, 0.99, -2.0] })); const real = telescope(s, { h: 2.3 }); real.position.set(-1.7, 1.04, -1.9); real.aim(0.5, PI - 0.25); root.add(real); const who = person(s, { h: 2, shirt: 'orange' }); who.position.set(-0.25, 1.04, -2.05); who.rotation.y = -PI / 2 - 0.1; who.pose({ body: [0.06, 0, 0], head: [0.35, 0, 0], rArm: [-0.7, 0, -0.1], rFore: [-0.8, 0, 0] }); root.add(who); const t = tree(s, { h: 2, seed: 3 }); t.position.set(-4.5, 1.04, -2.3); root.add(t);
  const sky = moon(s, { r: 0.33 }); sky.position.set(-3.7, 4.95, -1.8); root.add(sky);
  // The tube cut open lengthwise, with both lenses in it.
  const tube = s.group(); root.add(tube); const shell = (len, r, name, o) => { const g = s.group(s.cyl(1, 1, name, { arc: PI * 1.04, open: true, side: 'double', rot: [0, PI / 2 - 0.06, 0], ...o })); g.children[0].scale.set(r, len, r); g.rotation.z = PI / 2; const q = s.group(g); q.rotation.x = -0.32; tube.add(q); return q; };
  const main = shell(1, 0.95, 'bone', { rough: 0.35 }), dew = shell(0.75, 1.06, 'black'), draw = shell(1, 0.42, 'black'), cone = s.group(), front = lens(s, { r: 0.92, bulge: 0.14 }), rear = lens(s, { r: 0.4, bulge: 0.14 }); tube.add(front, rear, cone); tube.position.set(0, Y, Z);
  for (const x of [-2.9, 0.4]) root.add(s.box(0.26, 0.42, 0.9, 'wood', { at: [x, 0.2, Z - 0.1] }));
  const rays = Array.from({ length: 6 }, (_, i) => ray(s, root, i < 3 ? 'warn' : 'physics', 6, 0.017));
  const eye = s.group(s.ball(0.42, 'white', { rough: 0.35 }), s.ball(0.24, 'physics', { at: [-0.24, 0, 0] }), s.ball(0.13, 'black', { at: [-0.38, 0, 0] })); eye.position.set(4.35, Y, Z); root.add(eye, s.cyl(0.04, Y - 0.42, 'steel', { at: [4.35, (Y - 0.42) / 2, Z] }), s.cyl(0.32, 0.06, 'iron', { at: [4.35, 0.03, Z] }));
  // View through the eyepiece, upside down as in most telescopes: the lunar map wrapped round a ball, cut by the edge of the field, softened by the width of the lens.
  const VR = 1.42, T = TSL, size = T.uniform(0.3), soft = T.uniform(0), bright = T.uniform(1), m = new THREE.MeshBasicNodeMaterial(), q = T.uv().sub(0.5).mul(-2).div(size), r2 = T.dot(q, q), z = T.sqrt(T.max(0.0001, T.float(1).sub(r2))), at = T.vec2(T.atan(z, q.x.negate()).div(PI * 2), T.asin(T.clamp(q.y, -1, 1)).div(PI).add(0.5)), surface = T.texture(sky.material.map, at).level(soft).rgb;
  m.colorNode = T.mix(T.vec3(0.012, 0.016, 0.035), surface.mul(z.mul(0.55).add(0.55)).mul(bright), T.smoothstep(1.03, 0.97, r2)); const view = new THREE.Mesh(new THREE.CircleGeometry(VR, 80), m);
  const board = s.group(view, s.ring(VR + 0.05, 0.1, 'black', { seg: 90 }), s.cyl(0.07, 1.9, 'iron', { at: [0, -VR - 0.95, -0.05] }), s.cyl(0.5, 0.08, 'iron', { at: [0, -VR - 1.75, 0] })); board.position.set(3.05, 3.2, -1.5); board.rotation.y = -0.22; root.add(board);
  let M = 32, xF = 0, xE = 0, clock = 0, yF = 0;
  pin('front', () => [XO + 0.05, Y + 0.75, Z + 0.1]); pin('ocular', () => [xE, Y + 0.36, Z + 0.05]); pin('moonpic', () => [2.7, 3.5, -1.35]);
  tag('image inside the tube', () => [xF, Y - Math.abs(yF) - 0.1, Z], { side: 'bottom', tone: 'good' }); tag('in the eyepiece', () => [3.05, 3.2 + VR + 0.12, -1.5], { side: 'top', plain: true });
  const little = s.many('ball', 2, 'good', { r: 0.055, cast: false }), bar = s.cyl(0.03, 1, 'good', { cast: false }); root.add(little.mesh, bar);
  return {
    root,
    refresh() {
      M = p.fo / p.fe; const Lo = 1.7 + 3.4 * ((p.fo - 200) / 1000) ** 0.8, Le = 0.3 + (p.fe / 40) * 0.95; xF = XO + Lo; xE = xF + Le; yF = -SLOPE * Lo * 1.35;
      const place2 = (g, a, b) => { g.children[0].children[0].scale.y = b - a; g.position.x = (a + b) / 2; }; place2(main, XO - 0.1, xF - 0.25); place2(dew, XO - 0.75, XO + 0.05); place2(draw, xF - 0.55, xE + 0.12); front.position.x = XO; rear.position.x = xE; const a = clamp(0.2 + (p.wide / 150) * 0.68, 0.2, 0.88); front.scale.set(1, a / 0.92 + 0.04, a / 0.92 + 0.04); front.glass.scale.y = clamp(900 / p.fo, 0.6, 2); rear.glass.scale.y = clamp(22 / p.fe, 0.7, 2.2);
      rays.forEach((r, i) => { const k = i < 3 ? 1 : -1, h = (i % 3 - 1) * a * 0.92, tilt = SLOPE * 1.35 * k, yi = yF * k, slope = (yi - h) / Lo, hE = yi + slope * Le, s2 = -yi / Le, x2 = 4.1; r.set([[XO - 1.6, Y + h + tilt * 1.6, Z], [XO, Y + h, Z], [xF, Y + yi, Z], [xE, Y + hE, Z], [Math.min(x2, xE + Math.abs((0.02 - hE) / (s2 || 1)) + 1.0), Y + hE + s2 * (Math.min(x2, xE + Math.abs((0.02 - hE) / (s2 || 1)) + 1.0) - xE), Z]]); });
      little.at(0, xF, Y + yF, Z).at(1, xF, Y - yF, Z).done(); bar.position.set(xF, Y, Z); bar.scale.y = Math.abs(yF) * 2;
      // A usual eyepiece shows a field about 50 degrees wide; the Moon is half a degree wide without a telescope.
      size.value = (0.52 * M) / 50; const sharp = 138 / p.wide; soft.value = Math.max(0, Math.log2((3 * sharp) / 2.6)); // blur shown three times too strong: this disc is far smaller than the view of a real eye
      // Brightness goes with the square of the light beam that enters the eye (at most 7 mm wide); squeezed here, so that a hundredfold difference still fits on a screen.
      bright.value = Math.min(1.2, 0.35 + 0.4 * Math.log10(1 + 40 * (Math.min(7, p.wide / M) / 2.2) ** 2));
    },
    update(dt, t2) {
      rays.forEach((r) => r.run(t2, 1.8)); if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', 'the Moon, half a degree wide'); s.read('b', `${fmt(0.52 * M, 0)} degrees wide`); s.read('c', `${fmt(M, 0)} times larger, ${fmt((p.wide / 7) ** 2, 0)} times more light`); s.read('d', `craters from ${fmt(Math.max(138 / p.wide, 60 / M) * 1.86, 0)} km across`); s.read('e', M > p.wide * 2 ? 'Too much: larger, but not sharper' : 0.52 * M > 50 ? 'Only a part of the Moon fits in' : 'The Moon fills more of your view');
    },
    chart(ctx, w, h, c) {
      const X = (f) => 46 + (f / 42) * (w - 60), Y2 = (v) => h - 26 - (Math.min(v, 200) / 200) * (h - 48), pts = []; axes(ctx, c, X(0), Y2(200), X(42), Y2(0), 'magnification', 'focal length of the eyepiece (mm)', [10, 20, 30].map((v) => [X(v), v])); ctx.fillStyle = c.muted; for (const v of [100, 200]) ctx.fillText(v, 18, Y2(v) + 4);
      const top = Math.min(200, p.wide * 2); ctx.fillStyle = c.bad; ctx.globalAlpha = 0.12; ctx.fillRect(X(0), Y2(200), X(42) - X(0), Y2(top) - Y2(200)); ctx.globalAlpha = 1; if (top < 180) ctx.fillText('no finer detail for this front lens', X(14), Y2(top) - 6);
      for (let f = 3; f <= 42; f += 0.5) if (p.fo / f <= 200) pts.push([X(f), Y2(p.fo / f)]); trace(ctx, pts, c.accent); spotAt(ctx, c, X(p.fe), Y2(M));
    },
  };
}

// ---------- 4. a glass fibre ----------

function fibre(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), R = 0.17, YA = 1.05, XA = -4.1; // a glass rod in place of a fibre about as thin as a hair
  root.add(table(s, { w: 11.4, d: 4, h: 0.18, name: 'darkwood' }));
  const lamp2 = s.group(s.cyl(0.2, 1.1, 'black', { rot: [0, 0, PI / 2], at: [-0.62, 0, 0] }), s.cyl(0.23, 0.16, 'steel', { rot: [0, 0, PI / 2], at: [-0.12, 0, 0] }), s.box(0.2, 0.06, 0.1, 'red', { r: 0.02, at: [-0.6, 0.2, 0] })); lamp2.scale.setScalar(0.85); lamp2.position.set(XA - 0.28, YA, 0); root.add(lamp2, s.cyl(0.05, YA, 'steel', { at: [XA - 0.95, YA / 2, 0] }), s.box(0.7, 0.08, 0.6, 'iron', { at: [XA - 0.95, 0.04, 0] }));
  const catcher = s.group(s.box(0.16, 1.1, 1.1, 'white', { r: 0.03 })), card = s.glow('hot', 1.6, { opacity: 0 }), sign = led(s, { size: 0.8, legs: 0.25 }); sign.position.set(0.1, 0.85, 0); catcher.add(sign); root.add(catcher, card); const post = s.cyl(0.05, 1, 'steel'); root.add(post, s.box(0.7, 0.08, 0.6, 'iron', { at: [4.55, 0.04, 0] }));
  // A piece of real cable, one layer after the other laid bare.
  const cable = s.group(); let x = 0; for (const [r, l, c, o] of [[0.34, 0.95, 'physics', {}], [0.26, 0.4, 'yellow', { tex: 'fabric' }], [0.17, 0.4, 'white', {}], [0.095, 0.4, 'accent', {}], [0.045, 0.45, 'glass', { opacity: 0.7 }]]) { cable.add(s.cyl(r, l + 0.05, c, { rot: [0, 0, PI / 2], at: [x + l / 2, 0, 0], ...o })); x += l; } cable.position.set(-1.6, 0.36, 1.35); cable.rotation.y = 0.12; root.add(cable, s.box(0.3, 0.14, 0.5, 'wood', { at: [-1.2, 0.07, 1.3] }));
  let rod = null, skin = null, parts = [], out = [], rest = 1, clock = 0, log = [], leakAt = null; const beams = [0, 1, 2].map(() => ray(s, root, 'hot', 130, 0.015)), gone = s.many(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), 90, 'warn', { cast: false, plain: true }), tips = s.many(new THREE.ConeGeometry(0.05, 0.14, 8), 90, 'warn', { cast: false, plain: true }), pulse = s.many(new THREE.SphereGeometry(0.06, 12, 8), 30, '#ff5a3c', { cast: false, plain: true }); root.add(gone.mesh, tips.mesh, pulse.mesh);
  pin('wall', () => [XA + 1.35, YA + R, 0.1]); pin('end', () => [4.3, catcher.position.y + 0.1, 0.4]); pin('leak', () => leakAt && [leakAt[0], leakAt[1], 0]); pin('start', () => [XA, YA, 0.2]); pin('cable', () => [0.55, 0.42, 1.35]); tag('a real cable, laid bare', () => [-0.45, 0.14, 1.55], { side: 'bottom', plain: true });
  const curveOf = (pts) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, 'centripetal').getSpacedPoints(64).map((q) => q.toArray());
  /** Middle line of the rod: straight, a bend up, straight, a bend back, straight. */
  const build = () => {
    const B = p.bend, x1 = -0.6 - B, y2 = 3.35; parts = [{ a: [XA, YA], b: [x1, YA] }, { c: [x1, YA + B], r: B, from: -PI / 2, to: 0 }, { a: [x1 + B, YA + B], b: [x1 + B, y2 - B] }, { c: [x1 + 2 * B, y2 - B], r: B, from: PI, to: PI / 2 }, { a: [x1 + 2 * B, y2], b: [4.35, y2] }];
    const pts = []; for (const q of parts) { if (q.a) for (let i = 0; i < 6; i++) pts.push([q.a[0] + ((q.b[0] - q.a[0]) * i) / 6, q.a[1] + ((q.b[1] - q.a[1]) * i) / 6, 0]); else for (let i = 0; i < 12; i++) { const a = q.from + ((q.to - q.from) * i) / 12; pts.push([q.c[0] + Math.cos(a) * q.r, q.c[1] + Math.sin(a) * q.r, 0]); } } pts.push([4.35, y2, 0]); const even = curveOf(pts);
    if (rod) { for (const m of [rod, skin]) { root.remove(m); m.geometry.dispose(); } } const pipe = (r, name, opacity) => s.loft(even.map((at) => ({ at, r })), name, { opacity, seg: 28, steps: 2, closed: [false, false], cast: false }); rod = pipe(R, 'glass', 0.36); skin = pipe(R * 1.75, p.coat === 'oil' ? 'yellow' : 'water', 0.16); skin.visible = p.coat !== 'air'; root.add(rod, skin); rod.renderOrder = 3; skin.renderOrder = 4; catcher.position.set(4.72, y2, 0); card.position.set(4.6, y2, 0.05); post.scale.y = y2 - 0.55; post.position.set(4.72, (y2 - 0.55) / 2, 0);
  };
  /** Offset from the middle line and the outward direction at a point; end: true behind the last face. */
  const wall = (x2, y) => { let best = null; for (const q of parts) { let d, nx, ny; if (q.a) { const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), ux = (q.b[0] - q.a[0]) / L, uy = (q.b[1] - q.a[1]) / L, t = (x2 - q.a[0]) * ux + (y - q.a[1]) * uy; if (t < -0.02 || t > L + 0.02) continue; const o = (x2 - q.a[0]) * -uy + (y - q.a[1]) * ux; d = Math.abs(o); nx = -uy * Math.sign(o); ny = ux * Math.sign(o); } else { const dx = x2 - q.c[0], dy = y - q.c[1], rr = Math.hypot(dx, dy), a = Math.atan2(dy, dx), lo = Math.min(q.from, q.to), hi = Math.max(q.from, q.to); if (a < lo - 0.02 || a > hi + 0.02) continue; const o = rr - q.r; d = Math.abs(o); nx = (dx / rr) * Math.sign(o); ny = (dy / rr) * Math.sign(o); } if (!best || d < best.d) best = { d, nx, ny }; } return best; };
  const shoot = (y0) => {
    const n2 = COAT[p.coat].n, a = Math.asin(Math.sin((p.into * PI) / 180) / CORE), pts = [[XA - 0.28, YA + y0 - Math.tan((p.into * PI) / 180) * 0.28], [XA, YA + y0]], leaks = [], track = [[0, 1]]; let x2 = XA, y = YA + y0, dx = Math.cos(a), dy = Math.sin(a), I = 1, run = 0;
    for (let k = 0; k < 1400; k++) {
      const h = 0.02; x2 += dx * h; y += dy * h; run += h; if (x2 > 4.35 && y > 2.6) { pts.push([x2, y]); track.push([run, I]); return { pts, leaks, I, track }; }
      const w = wall(x2, y); if (!w) break; if (w.d < R || dx * w.nx + dy * w.ny <= 0) continue;
      const c1 = dx * w.nx + dy * w.ny, s1 = Math.sqrt(Math.max(0, 1 - c1 * c1)), s2 = (CORE / n2) * s1; pts.push([x2, y]);
      if (s2 < 1) { const c2 = Math.sqrt(1 - s2 * s2), rs = ((CORE * c1 - n2 * c2) / (CORE * c1 + n2 * c2)) ** 2, rp = ((CORE * c2 - n2 * c1) / (CORE * c2 + n2 * c1)) ** 2, back = (rs + rp) / 2, k2 = CORE / n2; if (I > 0.02) leaks.push([x2, y, k2 * dx + (c2 - k2 * c1) * w.nx, k2 * dy + (c2 - k2 * c1) * w.ny, I * (1 - back)]); I *= back; }
      track.push([run, I]); dx -= 2 * c1 * w.nx; dy -= 2 * c1 * w.ny; if (I < 0.02 || pts.length > 128) { I = 0; break; }
    }
    return { pts, leaks, I: 0, track };
  };
  const up = new THREE.Vector3(0, 1, 0), q4 = new THREE.Quaternion(), V = new THREE.Vector3();
  return {
    root,
    refresh() {
      build(); out = [-0.07, 0, 0.07].map(shoot); beams.forEach((b, i) => b.set(out[i].pts)); rest = out.reduce((a, q) => a + q.I, 0) / 3; log = out[1].track;
      let i = 0; leakAt = null; for (const o of out) for (const [x2, y, dx, dy, I] of o.leaks) { if (i >= 90) break; const l = 0.35 + 0.75 * I; leakAt ??= [x2 + dx * l * 0.7, y + dy * l * 0.7]; q4.setFromUnitVectors(up, V.set(dx, dy, 0).normalize()); gone.turn(i, x2 + (dx * l) / 2, y + (dy * l) / 2, 0, [0.011, l, 0.011], q4); tips.turn(i, x2 + dx * l, y + dy * l, 0, 0.6 + I * 0.6, q4); i++; } for (; i < 90; i++) { gone.hide(i); tips.hide(i); } gone.done(); tips.done();
    },
    update(dt, t) {
      beams.forEach((b) => b.run(t, 0)); const P = out[1].pts, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const all = cum.at(-1), BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1]; let lit = 0;
      // Flashes: on, off, on, on, off … a message in ones and zeros.
      for (let k = 0; k < 30; k++) { const d = ((t * 2.1 + k * 0.55) % 16.5), bit = BITS[(k + 60 - Math.floor((t * 2.1 + k * 0.55) / 16.5)) % 10]; if (!bit || d > all) { pulse.hide(k); if (bit && d > all && d < all + 0.35) lit = 1; continue; } let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const u = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); pulse.at(k, P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, 0.02); } pulse.done();
      sign.light(lit * rest); card.material.opacity = 0.75 * rest;
      if ((clock += dt) < 0.12) return; clock = 0; const crit = (Math.asin(COAT[p.coat].n / CORE) * 180) / PI, most = Math.asin(Math.min(1, Math.sqrt(CORE ** 2 - COAT[p.coat].n ** 2))) * 180 / PI;
      s.read('a', `at ${fmt(p.into, 0)}°`); s.read('b', `${fmt(rest * 100, 0)} % of it`); s.read('c', `${out[1].pts.length - 2} bounces`); s.read('d', `thrown back if it hits at more than ${fmt(crit, 0)}°`); s.read('e', rest > 0.98 ? 'Nothing gets out through the walls' : rest > 0.5 ? 'Some light escapes at the bends' : rest > 0.02 ? 'Most of the light escapes at the bends' : most < p.into ? 'Too steep: the light leaves at once' : 'The bend is too sharp');
    },
    chart(ctx, w, h, c) {
      const far = 11.5, X = (d) => 46 + (d / far) * (w - 60), Y2 = (v) => h - 26 - v * (h - 50); axes(ctx, c, X(0), Y2(1), X(far), Y2(0), 'light left in the glass', 'way along the ray'); ctx.fillStyle = c.muted; ctx.fillText('100 %', 6, Y2(1) + 4); ctx.fillText('0', 32, Y2(0) + 4);
      const pts = []; log.forEach(([d, v], i) => { if (i) pts.push([X(Math.min(d, far)), Y2(log[i - 1][1])]); pts.push([X(Math.min(d, far)), Y2(v)]); }); trace(ctx, pts, c.accent, 2.6);
    },
  };
}
