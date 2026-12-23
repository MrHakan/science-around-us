// Going round. Three scenes: an open car on a small roundabout (seen from the street or from its own seat), the
// drum of a washing machine cut open, and a bucket of water swung over the head.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, springCoil, tree } from '../sim/props.js';

const G = 9.81, TAU = Math.PI * 2, KMH = 3.6;
const ROADS = { dry: 0.9, wet: 0.5, ice: 0.1 };
/** Water left in the washing after spinning, in % of its dry weight: a fit to the values on energy labels. */
const left = (rpm) => Math.min(200, 230 * Math.max(0.4, ((rpm * TAU) / 60) ** 2 * 0.24 / G) ** -0.24);

export default {
  id: 'circular-motion',
  label: 'An open car drives round a small roundabout with arrows for its speed and for the push towards the middle',
  shadow: 8,
  views: {
    home: { from: [1.4, 6, 11.4], at: [0, 0.5, 0.5] },
    front: { from: [0.5, 3.7, 9.8], at: [0, 0.55, 2.9] },
    above: { from: [0, 16.6, 3.2], at: [0, 0, 0.95] },
    seat: { from: [-4.9, 3.3, 7.4], at: [0.4, 0.5, 3.9] },
    drum: { from: [1.1, 3.1, 11.2], at: [0, 2.72, 0], tall: true },
    wall: { from: [2.5, 1.6, 5], at: [1.25, 1.55, 0.3] },
    bucket: { from: [1.3, 3, 9.8], at: [0.1, 2.35, 0], tall: true },
    top: { from: [1, 4.3, 6.4], at: [0, 3.3, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'bend', options: [{ value: 'bend', label: 'Car in a bend', view: 'home' }, { value: 'drum', label: 'Spin dryer', view: 'drum' }, { value: 'bucket', label: 'Bucket', view: 'bucket' }] },
    speed: { label: 'Speed of the car', min: 5, max: 50, step: 1, value: 25, unit: 'km/h', when: (p) => p.mode === 'bend' },
    road: { label: 'Road', value: 'dry', options: [{ value: 'dry', label: 'Dry' }, { value: 'wet', label: 'Wet' }, { value: 'ice', label: 'Icy' }], when: (p) => p.mode === 'bend' },
    from: { label: 'Look from', value: 'street', options: [{ value: 'street', label: 'The street', view: 'home' }, { value: 'seat', label: 'The car itself', view: 'seat' }], when: (p) => p.mode === 'bend' },
    rpm: { label: 'Turns per minute', min: 30, max: 1600, step: 10, value: 50, when: (p) => p.mode === 'drum' },
    turn: { label: 'Time for one turn', min: 0.9, max: 3, step: 0.05, value: 1.3, unit: 's', digits: 2, when: (p) => p.mode === 'bucket' },
    forces: { label: 'Show the forces', value: true, when: (p) => p.mode !== 'drum' },
  },
  actions: { free: { label: 'Let go of the ball', primary: true }, wash: 'Wet washing again', fill: 'Fill the bucket', drop: 'Let go of the bucket' },
  readouts: { a: 'Speed', b: { bend: 'Turning needs', drum: 'The wall', bucket: 'Turning needs' }, c: { bend: 'Grip', drum: 'The washing', bucket: 'At the top' }, d: { bend: 'In short', drum: 'Water left', bucket: 'In short' } },
  notes: {
    pull: { title: 'Towards the middle', text: 'The road pushes the tyres sideways, always towards the middle of the bend. Without this push the car would go straight on.' },
    cloth: { title: 'Wet washing', text: 'The wall of the drum pushes it towards the middle. That is what keeps it on its circle.' },
    pail: { title: 'Water in the bucket', text: 'At the top it wants to fly on sideways. The bottom of the bucket pushes it down into the curve.' },
  },
  anchors: ['car', 'ball', 'passenger', 'tyre', 'drop', 'holes', 'sump', 'fibre', 'crown', 'hand', 'spill'],
  chart: { height: 150, label: 'Push needed against speed, water left in the washing against speed, or push of the bucket on the water during one turn' },

  build(s) {
    const { p } = s;
    const scenes = { bend: bend(s), drum: drum(s), bucket: bucket(s) };
    s.ground(-0.4);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, speed: () => scenes.bend.start(), road: () => scenes.bend.start(), from: () => scenes.bend.start(), turn: () => scenes.bucket.fill() },
      act: { free() { s.set('mode', 'bend'); scenes.bend.free(); }, wash() { s.set('mode', 'drum'); scenes.drum.start(); }, fill() { s.set('mode', 'bucket'); scenes.bucket.fill(); }, drop() { s.set('mode', 'bucket'); scenes.bucket.drop(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const dot = (ctx, x, y, colour, r = 5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const ticksX = (ctx, mx, y, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`, mx(v), y, { color: c.muted, size: 10.5, align: 'center' }); };
const ticksY = (ctx, my, x, list, unit, c) => { for (const v of list) label(ctx, `${v}${unit}`.replace('-', '−'), x, my(v) + 4, { color: c.muted, size: 10.5, align: 'right' }); };

// ---------- 1. car in a bend ----------

/** Small open two-seater along x (nose +x), wheels on y = 0, 4.2 m long at 1 unit = 3 m. Its boot lid is a flat tray. */
function roadster(s) {
  const { THREE } = s, g = s.group(), body = s.group(); g.add(body);
  const ring = (x, y, w, h) => ({ at: [x, y, 0], r: [h, w] });
  body.add(s.loft([ring(-0.71, 0.235, 0.2, 0.06), ring(-0.66, 0.24, 0.28, 0.105), ring(-0.4, 0.245, 0.31, 0.12), ring(0, 0.24, 0.315, 0.115), ring(0.4, 0.235, 0.305, 0.105), ring(0.63, 0.215, 0.265, 0.08), ring(0.71, 0.2, 0.19, 0.045)], 'red', { power: 4.5, seg: 40, steps: 6, rough: 0.28 }));
  // Cockpit: a dark hollow with doors around it.
  body.add(s.box(0.52, 0.05, 0.5, 'black', { at: [-0.04, 0.345, 0], r: 0.02 }));
  for (const z of [-1, 1]) { body.add(s.box(0.56, 0.1, 0.045, 'red', { at: [-0.04, 0.37, z * 0.275], r: 0.02, rough: 0.28 })); body.add(s.box(0.13, 0.04, 0.2, 'brown', { at: [-0.05, 0.38, z * 0.13], r: 0.02 }), s.box(0.045, 0.21, 0.2, 'brown', { at: [-0.18, 0.47, z * 0.13], r: 0.02, rot: [0, 0, 0.18] }), s.ball(0.035, 'white', { at: [0.69, 0.235, z * 0.19] }), s.box(0.02, 0.035, 0.09, 'lava', { at: [-0.71, 0.265, z * 0.2], r: 0.008 })); }
  body.add(s.box(0.02, 0.15, 0.5, 'glass', { at: [0.27, 0.42, 0], rot: [0, 0, 0.5], opacity: 0.45, cast: false }), s.box(0.022, 0.016, 0.52, 'steel', { at: [0.235, 0.488, 0], rot: [0, 0, 0.5] }), s.ring(0.055, 0.009, 'black', { at: [0.13, 0.43, -0.13], rot: [0, Math.PI / 2 - 0.35, 0] }));
  // The tray for the ball, with a low red cup that lets it go.
  body.add(s.box(0.34, 0.015, 0.5, 'steel', { at: [-0.5, 0.362, 0], r: 0.006 }));
  g.wheels = []; for (const x of [-0.44, 0.44]) for (const z of [-1, 1]) { const w = s.group(s.cyl(0.115, 0.085, 'black', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.075, 0.09, 'steel', { rot: [Math.PI / 2, 0, 0] }), ...[0, 1, 2, 3, 4].map((i) => s.box(0.02, 0.06, 0.096, 'iron', { at: [Math.sin((i * TAU) / 5) * 0.045, Math.cos((i * TAU) / 5) * 0.045, 0], rot: [0, 0, (-i * TAU) / 5], r: 0 }))); w.position.set(x, 0.115, z * 0.275); if (x > 0) w.rotation.order = 'YXZ'; g.add(w); g.wheels.push(w); }
  const sit = (z, shirt, hair, style) => { const q = person(s, { h: 0.58, shirt, hair, hairstyle: style }); q.rotation.y = Math.PI / 2; const lean = s.group(q); lean.position.set(-0.1, 0.38, z); q.position.y = -0.27; q.pose({ lLeg: [-1.45, 0, 0], rLeg: [-1.45, 0, 0], lShin: [1.1, 0, 0], rShin: [1.1, 0, 0], lArm: [-0.9, 0, 0.1], rArm: [-0.9, 0, -0.1], lFore: [-0.5, 0, 0], rFore: [-0.5, 0, 0] }); body.add(lean); return lean; };
  g.people = [sit(-0.13, 'accent', 'black', 'short'), sit(0.13, 'yellow', 'brown', 'long')]; g.body = body; void THREE;
  return g;
}

// 1 unit = 3 m: a roundabout with a radius of 12 m. The car is a point that can turn no harder than its grip allows.
function bend(s) {
  const { p } = s, root = s.add(s.group()), world = s.group(), U = 1 / 3, R = 12 * U, W = 0.95; root.add(world);
  world.add(s.cyl(7, 0.36, 'soil', { at: [0, -0.2, 0], seg: 96 }), s.cyl(7.02, 0.07, 'grass', { at: [0, -0.035, 0], seg: 96 }));
  const flat = (a, b, name, y, o = {}) => world.add(s.mesh(new s.THREE.RingGeometry(a, b, 96, 1), name, { rot: [-Math.PI / 2, 0, 0], at: [0, y, 0], cast: false, ...o }));
  const road = s.mesh(new s.THREE.RingGeometry(R - W, R + W, 96, 1), '#5d5f64', { rot: [-Math.PI / 2, 0, 0], at: [0, 0.006, 0], cast: false, tex: 'concrete', texSize: 0.8, rough: 0.95 }); road.material = road.material.clone(); world.add(road);
  for (const r of [R - W + 0.09, R + W - 0.09]) flat(r - 0.025, r + 0.025, 'white', 0.01); for (const r of [R - W, R + W]) world.add(s.ring(r, 0.035, 'concrete', { rot: [Math.PI / 2, 0, 0], at: [0, 0.01, 0], seg: 120 }));
  const beds = s.group(s.lathe([[0, 0.34], [0.8, 0.3], [1.5, 0.16], [2.1, 0]], 'grass', { seg: 64, tex: 'grass' })); world.add(beds); const rand = s.rng(8), blooms = s.many('ball', 90, 'red', { r: 0.045 }); world.add(blooms.mesh);
  for (let i = 0; i < 90; i++) { const a = rand() * TAU, r = 1 + (i % 3) * 0.22 + rand() * 0.1; blooms.at(i, Math.cos(a) * r, 0.33 - r * 0.1, Math.sin(a) * r, rand.range(0.8, 1.3)); blooms.tint(i, ['red', 'yellow', 'white'][i % 3]); } blooms.done();
  const mid = tree(s, { h: 1.7, seed: 5 }); mid.position.y = 0.3; world.add(mid); for (const [a, r, h, kind] of [[0.7, 6, 1.5, 'pine'], [1.6, 6.1, 1.35, 'round'], [2.5, 5.9, 1.5, 'round'], [3.6, 6.1, 1.2, 'pine'], [5.9, 6.2, 1, 'round']]) { const o = tree(s, { h, kind, seed: Math.round(h * 7) }); o.position.set(Math.cos(a) * r, 0, -Math.sin(a) * r); world.add(o); }
  const auto = roadster(s); world.add(auto); const ball = s.ball(0.1, 'orange', { rough: 0.35 }); world.add(ball);
  const trail = s.many('ball', 60, 'orange', { r: 0.03, cast: false }), skid = s.many(new s.THREE.BoxGeometry(0.1, 0.004, 0.06), 160, 'black', { cast: false }); world.add(trail.mesh, skid.mesh);
  const speed = s.arrow('physics', { r: 0.05 }), pull = s.arrow('good', { r: 0.06 }); world.add(speed, pull);
  const V = new s.THREE.Vector3(), at = (o) => o.getWorldPosition(new s.THREE.Vector3()), q = new s.THREE.Quaternion(), UP = new s.THREE.Vector3(0, 1, 0);
  s.label('speed: straight on', () => root.visible && speed.visible && world.localToWorld(V.copy(speed.tip)), { side: 'top', tone: 'physics' });
  s.label('push of the road', () => root.visible && pull.visible && world.localToWorld(V.copy(pull.tip)), { side: 'top', tone: 'good' });
  // State in metres: position, heading (angle of the velocity), ball.
  let x = 0, z = 0, h = 0, off = 0, lean = 0, clock = 0, loose = null, due = 0, marks = 0, last = 0, time = 0;
  const v = () => p.speed / KMH, need = () => v() ** 2 / 12, grip = () => ROADS[p.road] * G;
  s.anchor('pull', () => root.visible && at(auto).add(V.set(0, 0.12, 0))); s.anchor('car', () => root.visible && at(auto).add(V.set(0, 0.35, 0))); s.anchor('ball', () => root.visible && at(ball)); s.anchor('passenger', () => root.visible && at(auto.people[1]).add(V.set(0, 0.28, 0))); s.anchor('tyre', () => root.visible && at(auto.wheels[3]).add(V.set(0, 0, 0.05)));
  return {
    root,
    start() { // enters at the front, going to the right (counter-clockwise from above)
      const a = p.from === 'seat' ? -Math.PI / 2 : -Math.PI * 0.75; x = Math.cos(a) * 12; z = -Math.sin(a) * 12; h = a + Math.PI / 2; off = 0; loose = null; due = 0; time = 0; marks = 0; last = 0; clock = 1; for (let i = 0; i < 160; i++) skid.hide(i); skid.done(); world.rotation.y = 0;
    },
    free() { this.start(); due = 0.55; },
    let() { const ex = Math.cos(h), ez = -Math.sin(h); loose = { x: x - ex * 1.5, z: z - ez * 1.5, y: 1.26, vy: 0, ux: ex * v(), uz: ez * v(), t: 0, path: [] }; },
    update(dt) {
      time += dt; if (due && time > due) { due = 0; this.let(); } const slide = need() > grip(), n = Math.max(1, Math.ceil(dt / 0.01)), d = dt / n;
      for (let i = 0; i < n; i++) { // turning rate: what the bend asks for, or as much as the grip gives
        const r = Math.hypot(x, z), want = v() / 12 + (r - 12) * 0.05 * (slide ? 0 : 1); h += Math.min(want, grip() / v()) * d; x += Math.cos(h) * v() * d; z -= Math.sin(h) * v() * d;
      }
      const r = Math.hypot(x, z), rim = 19.6; if (r > rim) { off += dt; x *= rim / r; z *= rim / r; } if (off > 1.6) this.start();
      if (slide && r < rim && (last += dt) > 0.03) { last = 0; for (const k of [-1, 1]) { skid.turn(marks++ % 160, (x + Math.sin(h) * 0.8 * k) * U, 0.02, (z + Math.cos(h) * 0.8 * k) * U, 1, q.setFromAxisAngle(UP, h)); } skid.done(); }
      auto.position.set(x * U, 0.012, z * U); auto.rotation.y = h + (slide ? Math.min(0.35, time * 0.3) : 0); for (const [i, w] of auto.wheels.entries()) { w.rotation.z -= (v() * U * dt) / 0.115; if (i > 1) w.rotation.y = 0.16 + (slide ? 0.3 : 0); }
      // Seen from the car, everybody inside is thrown outwards; the seat bends them back.
      const a = Math.min(need(), grip()); lean += (clamp(a / G, 0, 0.9) - lean) * Math.min(1, dt * 5); auto.people.forEach((o) => { o.rotation.x = lean * 0.75; }); auto.body.rotation.x = lean * 0.1;
      if (loose) { // no force acts on the ball once it is free: it keeps its speed and direction
        loose.t += dt; loose.x += loose.ux * dt; loose.z += loose.uz * dt; const rel = Math.hypot(loose.x - (x - Math.cos(h) * 1.5), loose.z - (z + Math.sin(h) * 1.5)); if (rel > 0.85 || loose.fell) { loose.fell = 1; loose.vy -= G * dt; loose.y += loose.vy * dt; if (loose.y < 0.33) { loose.y = 0.33; loose.vy = Math.abs(loose.vy) > 1 ? -loose.vy * 0.5 : 0; } }
        const far = Math.hypot(loose.x, loose.z); if (far > 20.4) { loose.gone = (loose.gone || 0) + dt; loose.ux = loose.uz = 0; } if (loose.gone > 5) loose = null; else ball.position.set(loose.x * U, loose.y * U, loose.z * U);
        if (loose && !loose.gone && loose.path.length < 60 && loose.t > loose.path.length * 0.06) loose.path.push(p.from === 'seat' ? auto.worldToLocal(world.localToWorld(new s.THREE.Vector3(loose.x * U, loose.y * U - 0.06, loose.z * U))) : [loose.x * U, 0.03, loose.z * U]);
      }
      if (!loose) { V.set(-0.5, 0.47, 0); auto.updateMatrixWorld(); ball.position.copy(world.worldToLocal(auto.localToWorld(V))); }
      for (let i = 0; i < 60; i++) { const o = loose?.path[i]; if (o?.isVector3) { V.copy(o); world.worldToLocal(auto.localToWorld(V)); trail.at(i, V.x, V.y, V.z); } else if (o) trail.at(i, ...o); else trail.hide(i); } trail.done();
      const ex = Math.cos(h), ez = -Math.sin(h), px = x * U, pz = z * U; speed.set([px + ex * 0.78, 0.22, pz + ez * 0.78], [px + ex * (0.78 + v() * 0.11), 0.22, pz + ez * (0.78 + v() * 0.11)]); const L = a * 0.27; pull.set([px - Math.sin(h) * 0.36, 0.13, pz - Math.cos(h) * 0.36], [px - Math.sin(h) * (0.36 + L), 0.13, pz - Math.cos(h) * (0.36 + L)]); if (!p.forces || off) speed.visible = pull.visible = false;
      world.rotation.y = p.from === 'seat' ? -(h - 0) : 0; if (p.from === 'seat') { V.set(px, 0, pz).applyAxisAngle(UP, world.rotation.y); world.position.set(-V.x, 0, R - V.z); } else world.position.set(0, 0, 0);
      road.material.color.set(p.road === 'ice' ? '#b9cdd6' : p.road === 'wet' ? '#3f454d' : '#5d5f64'); road.material.roughness = p.road === 'dry' ? 0.95 : 0.25;
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(p.speed)} km/h on a circle of 12 m radius`); s.read('b', `${fmt(need() * 1.1, 1)} kN for a car of 1.1 tonnes`); s.read('c', `Needs ${fmt(need() / G, 2)} of the weight, the road can give ${fmt(ROADS[p.road], 1)}`); s.read('d', slide ? 'Not enough grip: the car slides almost straight on' : p.from === 'seat' ? 'From here it seems that something pushes outwards' : 'The road pushes the car round the bend');
    },
    chart(ctx, w, hh, c) {
      const d = []; for (let k = 0; k <= 50; k++) d.push([k, (k / KMH) ** 2 / 12 / G]); const { mx, my } = plot(ctx, { x: 52, y: 20, w: w - 70, h: hh - 46, xmax: 50, ymax: 1.8, c, grid: 3, series: [...Object.entries(ROADS).map(([k, m]) => ({ data: [[0, m], [50, m]], color: k === p.road ? c.good : c.faint, width: k === p.road ? 2 : 1, dash: [5, 4] })), { data: d, color: c.accent, width: 3 }] });
      label(ctx, 'push needed to stay in the bend (1 = your weight)', 56, 12, { color: c.ink, size: 11.5, weight: 600 }); for (const [k, m] of Object.entries(ROADS)) label(ctx, `grip, ${k === 'ice' ? 'icy' : k} road`, mx(0.6), my(m) - 4, { color: k === p.road ? c.good : c.muted, size: 10.5 });
      ticksX(ctx, mx, hh - 12, [0, 10, 20, 30, 40, 50], '', c); label(ctx, 'km/h', w - 18, hh - 30, { color: c.muted, size: 10.5, align: 'right' }); ticksY(ctx, my, 47, [0, 0.6, 1.2, 1.8], '', c); dot(ctx, mx(p.speed), my(need() / G), need() > grip() ? c.hot : c.accent);
    },
  };
}

// ---------- 2. spin dryer ----------

// 1 unit = 14 cm: a drum of 48 cm. Up to 70 turns per minute it runs in real time, above that it is shown slowed down.
function drum(s) {
  const { p, THREE } = s, root = s.add(s.group()), hub = s.group(), R = 1.7, R2 = 2.12, CY = 2.62, D = 1.9; hub.position.y = CY; root.add(hub);
  // The case, open at the front: side walls, back, top with the control panel.
  for (const x of [-1, 1]) root.add(s.box(0.07, 5.2, 2.7, 'white', { at: [x * 2.42, 2.75, -0.35], rough: 0.35 })); root.add(s.box(4.85, 5.2, 0.06, 'white', { at: [0, 2.75, -1.72], rough: 0.5 }), s.box(4.95, 0.1, 2.8, 'white', { at: [0, 5.38, -0.35], rough: 0.35 }), s.box(4.85, 0.1, 2.7, 'grey', { at: [0, 0.16, -0.35] }), s.box(4.9, 0.44, 0.09, 'white', { at: [0, 5.1, 1], r: 0.03, rough: 0.35 }), s.cyl(0.15, 0.1, 'steel', { at: [0.2, 5.1, 1.08], rot: [Math.PI / 2, 0, 0] }), s.box(0.7, 0.2, 0.02, 'black', { at: [1.1, 5.1, 1.05], r: 0.01, rough: 0.15 }), s.box(1.2, 0.26, 0.02, 'white', { at: [-1.5, 5.1, 1.055], r: 0.01, rough: 0.3 }));
  for (const x of [-2.1, 2.1]) for (const z of [-1.4, 0.7]) root.add(s.cyl(0.12, 0.14, 'black', { at: [x, 0.05, z] })); root.add(s.box(7.4, 0.3, 4.2, 'tiles', { at: [0, -0.17, 0], r: 0.02, tex: 'concrete', texSize: 2 }));
  // Tub (does not turn), hanging on springs, with a drain at the bottom.
  const tub = s.mesh(new THREE.CylinderGeometry(R2, R2, D, 72, 1, true), 'glass', { opacity: 0.32, side: 'double', cast: false, rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.15] }); hub.add(tub, s.ring(R2, 0.045, 'grey', { at: [0, 0, 0.8] }), s.ring(R2, 0.045, 'grey', { at: [0, 0, -1.1] }), s.cyl(R2, 0.05, 'grey', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -1.13] }));
  for (const x of [-1, 1]) { const c = springCoil(s, { l: 1.1, r: 0.09, turns: 11 }); c.position.set(x * 1.72, 2.68, -0.2); c.rotation.z = x * -0.16; c.stretch(1.22); hub.add(c); } hub.add(s.tube([[0, -R2 + 0.02, 0.3], [0.1, -R2 - 0.2, 0.3], [0.7, -R2 - 0.28, 0.3], [1.5, -R2 - 0.24, 0.2], [2.3, -R2 - 0.22, 0.1]], 0.09, 'black'));
  // Drum with holes and three ribs.
  const spin = s.group(); hub.add(spin); spin.add(s.mesh(new THREE.CylinderGeometry(R, R, D - 0.3, 72, 1, true), 'steel', { side: 'back', rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.18], cast: false, metal: 0.6, rough: 0.45 }), s.mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, D - 0.3, 72, 1, true), 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.18], cast: false }), s.cyl(R - 0.01, 0.05, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, -0.98], metal: 0.6, rough: 0.5 }), s.ring(R + 0.01, 0.05, 'steel', { at: [0, 0, 0.62] }));
  const holes = s.many(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10), 36 * 5, 'black', { cast: false }); spin.add(holes.mesh); const q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1); for (let i = 0; i < 36; i++) for (let j = 0; j < 5; j++) { const a = ((i + (j % 2) / 2) / 36) * TAU; holes.turn(i * 5 + j, Math.cos(a) * R, Math.sin(a) * R, 0.45 - j * 0.31, 1, q.setFromAxisAngle(Z, a - Math.PI / 2)); } holes.done();
  for (let i = 0; i < 3; i++) { const g = s.group(s.extrude([[-0.2, 0], [0.2, 0], [0.07, 0.3], [-0.07, 0.3]], 1.4, 'white', { bevel: 0.03, at: [0, -R + 0.03, -0.18] })); g.rotation.z = (i * TAU) / 3 + 0.5; spin.add(g); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; if (i % 2) spin.add(s.box(0.5, 0.035, 0.02, 'iron', { at: [Math.cos(a) * 1.15, Math.sin(a) * 1.15, -0.94], rot: [0, 0, a], r: 0.01, cast: false })); }
  // The washing: crumpled lumps that are carried up, fall, or stick to the wall.
  const rand = s.rng(14), COL = ['accent', 'red', 'white', 'yellow', 'teal', 'white', 'orange', 'violet', 'white', 'accent', 'green'], lumps = COL.map((c, i) => { const g = s.sculpt([{ ball: [0, 0, 0], r: [0.4, 0.17, 0.4] }, { ball: [0.2, 0.08, 0.12], r: [0.24, 0.13, 0.28], turn: [0.3, 0.5, 0.3] }, { ball: [-0.22, 0.07, -0.1], r: [0.25, 0.14, 0.24], turn: [-0.3, 0.2, -0.4] }, { limb: [[-0.3, 0.1, 0.24], [0.26, 0.18, -0.22]], r: [0.08, 0.05] }, { limb: [[-0.1, 0.14, -0.28], [0.3, 0.12, 0.26]], r: [0.05, 0.09] }], c, { cell: 0.045, melt: 0.09, tex: 'fabric', texSize: 0.35, rough: 0.95 }); g.scale.set(0.95 + (i % 3) * 0.12, 1, 0.95 + (i % 2) * 0.15); hub.add(g); return { g, a: rand() * TAU, z: 0.25 - (i % 4) * 0.24, fly: null, r: R - 0.2, spinA: rand() * 6 }; });
  const M = 150, drops = s.many('ball', M, 'water', { r: 0.05, cast: false }); hub.add(drops.mesh); const Q = Array.from({ length: M }, () => ({ on: 0 })); const path = s.many('ball', 14, 'water', { r: 0.028, cast: false }); hub.add(path.mesh);
  const push = s.arrow('good', { r: 0.055 }); hub.add(push); s.label('push of the wall', () => root.visible && push.visible && [push.tip.x, push.tip.y + CY, push.tip.z], { side: 'top', tone: 'good' });
  let water = 200, ang = 0, clock = 0, out = 0, hero = null, best = null; const om = () => (p.rpm * TAU) / 60, force = () => (om() ** 2 * 0.24) / G, shown = () => (p.rpm <= 70 ? om() : 2.2 + 1.6 * clamp((p.rpm - 70) / 1500, 0, 1));
  const place = (u) => [Math.cos(u.a) * u.r, Math.sin(u.a) * u.r, u.z];
  s.anchor('cloth', () => { if (!root.visible) return false; const u = lumps[0], q0 = u.fly ? [u.fly.x, u.fly.y, u.z] : place(u); return [q0[0], q0[1] + CY, q0[2] + 0.3]; }); s.anchor('holes', () => root.visible && [1.35, CY - 1.05, 0.5]); s.anchor('sump', () => root.visible && [0.05, CY - R2 + 0.05, 0.75]); s.anchor('drop', () => root.visible && (best ? [best.x, best.y + CY, best.z] : [1.75, CY - 0.6, 0.6])); s.anchor('fibre', () => { const u = lumps.reduce((m, o) => (Math.cos(o.a) * 1.5 - Math.abs(Math.sin(o.a)) > Math.cos(m.a) * 1.5 - Math.abs(Math.sin(m.a)) ? o : m)); return root.visible && [Math.cos(u.a) * (u.r - 0.15), Math.sin(u.a) * u.r + CY, u.z + 0.3]; });
  return {
    root, start() { water = 200; Q.forEach((o) => { o.on = 0; }); hero = null; clock = 1; },
    update(dt) {
      const w = shown(), real = om(), n = Math.max(1, Math.ceil(dt / 0.012)), d = dt / n, g = G / 0.14; ang += w * dt; spin.rotation.z = ang;
      for (let k = 0; k < n; k++) for (const u of lumps) {
        if (!u.fly) { // rides on the wall while the wall still has to push: ω²r + the part of gravity that presses outwards
          u.a += w * d; const press = real * real * 0.22 - G * Math.sin(u.a); if (press < 0 && Math.sin(u.a) > 0.2 && p.rpm <= 70) u.fly = { x: Math.cos(u.a) * u.r, y: Math.sin(u.a) * u.r, vx: -Math.sin(u.a) * w * u.r, vy: Math.cos(u.a) * w * u.r };
        } else { const f = u.fly; f.vy -= g * d; f.x += f.vx * d; f.y += f.vy * d; u.spinA += d * 5; if (Math.hypot(f.x, f.y) > u.r && f.x * f.vx + f.y * f.vy > 0) { u.a = Math.atan2(f.y, f.x); u.fly = null; } }
      }
      for (let i = 0; i < lumps.length; i++) for (let j = 0; j < i; j++) { const a = lumps[i], b = lumps[j]; if (a.fly || b.fly || Math.abs(a.z - b.z) > 0.42) continue; const e = Math.atan2(Math.sin(a.a - b.a), Math.cos(a.a - b.a)); if (Math.abs(e) < 0.42) { const m = (0.42 - Math.abs(e)) * Math.min(1, dt * 4) * (e < 0 ? -0.5 : 0.5); a.a += m; b.a -= m; } }
      const flat = clamp(force() / 60, 0, 0.62); for (const u of lumps) { const P = u.fly ? [u.fly.x, u.fly.y, u.z] : place(u); u.g.position.set(...P); u.g.rotation.set(0, 0, (u.fly ? Math.atan2(u.fly.y, u.fly.x) + u.spinA * 0.3 : u.a) + Math.PI / 2); u.g.scale.y = 1 - flat; u.r = R - 0.19 + flat * 0.12; }
      // Water: the harder the wall pushes, the less the cloth can hold.
      const goal = left(p.rpm), was = water; if (goal < water) water += (goal - water) * (1 - Math.exp(-dt / 4)); out += Math.min(5, (was - water) * 2.2) + (force() > 1 && water > goal + 0.4 ? dt * 6 : 0);
      for (const o of Q) { if (!o.on && out > 1) { out -= 1; const u = lumps[Math.floor(rand() * lumps.length)]; if (u.fly) continue; const a = u.a + rand.range(-0.2, 0.2); Object.assign(o, { on: 1, x: Math.cos(a) * (R + 0.03), y: Math.sin(a) * (R + 0.03), z: u.z + rand.range(-0.2, 0.3), vx: -Math.sin(a) * w * R, vy: Math.cos(a) * w * R, wall: 0, k: rand.range(0.7, 1.25), t: 0 }); if (!hero || !hero.on || hero.t > 1.6) { if (Math.cos(a) > 0.2 && Math.sin(a) < 0.1) { hero = o; o.from = [o.x, o.y, o.z]; } } } }
      Q.forEach((o, i) => {
        if (!o.on) { drops.hide(i); return; } o.t += dt;
        if (!o.wall) { o.vy -= (p.rpm <= 70 ? g : g * 0.02) * dt; o.x += o.vx * dt; o.y += o.vy * dt; const r = Math.hypot(o.x, o.y); if (r > R2 - 0.05) { o.wall = 1; o.a = Math.atan2(o.y, o.x); o.va = 0; } } else { o.va -= Math.cos(o.a) * 5 * dt; o.va *= Math.exp(-dt * 1.4); o.a += o.va * dt; o.x = Math.cos(o.a) * (R2 - 0.05); o.y = Math.sin(o.a) * (R2 - 0.05); if (Math.sin(o.a) < -0.985 || o.t > 7) o.on = 0; }
        drops.at(i, o.x, o.y, o.z, o.k);
      }); drops.done(); best = hero?.on ? hero : null;
      for (let i = 0; i < 14; i++) { if (hero?.on && hero.from && i / 14 < Math.hypot(hero.x - hero.from[0], hero.y - hero.from[1]) / 1.2 && !hero.wall) { const u = i / 14, sx = hero.from[0], sy = hero.from[1], l = Math.hypot(hero.vx, hero.vy) || 1; path.at(i, sx + (hero.vx / l) * u * 1.2, sy + (hero.vy / l) * u * 1.2, hero.from[2]); } else path.hide(i); } path.done();
      const u = lumps[0], P = place(u), L = u.fly ? 0 : clamp(0.25 + Math.log10(Math.max(1, force() + 1)) * 0.33, 0, 1.1); push.set([P[0] * 0.86, P[1] * 0.86, u.z + 0.35], [P[0] * (0.86 - L * 0.62), P[1] * (0.86 - L * 0.62), u.z + 0.35]); push.visible = L > 0.1;
      if ((clock += dt) < 0.1) return; clock = 0; const slow = om() / shown();
      s.read('a', `${fmt(p.rpm)} turns per minute${slow > 1.05 ? ` (shown ${fmt(slow)} times slower)` : ''}`); s.read('b', `Moves at ${fmt(om() * 0.24 * KMH)} km/h`); s.read('c', `Pressed on with ${force() < 10 ? fmt(force(), 1) : fmt(force())} times its weight`); s.read('d', `${fmt(water)} g in 100 g of cloth${p.rpm < 62 ? ': too slow, the washing tumbles' : ''}`);
    },
    chart(ctx, w, h, c) {
      const d = []; for (let k = 60; k <= 1600; k += 20) d.push([k, left(k)]); const { mx, my } = plot(ctx, { x: 52, y: 20, w: w - 70, h: h - 46, xmax: 1600, ymax: 200, c, series: [{ data: d, color: c.accent, width: 3 }] });
      label(ctx, 'water left in 100 g of cloth (g)', 56, 12, { color: c.ink, size: 11.5, weight: 600 }); ticksX(ctx, mx, h - 12, [0, 400, 800, 1200, 1600], '', c); label(ctx, 'turns per minute', w - 18, my(0) - 6, { color: c.muted, size: 10.5, align: 'right' }); ticksY(ctx, my, 47, [0, 100, 200], '', c);
      ctx.strokeStyle = c.muted; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(mx(p.rpm), my(water)); ctx.lineTo(mx(p.rpm), my(left(p.rpm))); ctx.stroke(); ctx.setLineDash([]); dot(ctx, mx(p.rpm), my(water), c.hot);
    },
  };
}

// ---------- 3. bucket ----------

// 1 unit = 60 cm. The water is 1 m from the shoulder. It stays in as long as the bottom of the bucket has to push.
function bucket(s) {
  const { p, THREE } = s, root = s.add(s.group()), K = 1 / 0.6, RW = 1, SY = 1.43 * K, N = 110;
  root.add(s.cyl(4.6, 0.34, 'soil', { at: [0, -0.2, 0], seg: 80 }), s.cyl(4.62, 0.07, 'grass', { at: [0, -0.035, 0], seg: 80 })); for (const [x, z, h, kind] of [[-3.4, -2, 2.3, 'round'], [3.5, -1.9, 1.9, 'pine']]) { const o = tree(s, { h, kind, seed: 3 }); o.position.set(x, 0, z); root.add(o); }
  const you = person(s, { h: 1.75 * K, shirt: 'orange', trousers: '#46506a', hairstyle: 'bun' }); you.rotation.y = Math.PI / 2; root.add(you); const zArm = 0.2 * K; you.position.z = -0.06;
  const pail = s.group(); root.add(pail); const H = 0.27 * K, r0 = 0.1 * K, r1 = 0.14 * K; // the bucket hangs along −y from the hand at its origin
  const inner = s.group(); inner.position.y = -0.27 * K - H; pail.add(inner); inner.add(s.lathe([[0, 0], [r0, 0], [r1, H]], 'glass', { opacity: 0.4, seg: 48, cast: false }), s.ring(r1, 0.02, 'accent', { rot: [Math.PI / 2, 0, 0], at: [0, H, 0] }), s.ring(r0, 0.018, 'accent', { rot: [Math.PI / 2, 0, 0], at: [0, 0.01, 0] }), s.cyl(r0, 0.02, 'accent', { at: [0, 0.01, 0] }));
  pail.add(s.tube(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return [0, -0.27 * K + Math.sin(a) * 0.25 * K, Math.cos(a) * r1]; }), 0.014, 'steel'), s.cyl(0.03, 0.16, 'wood', { rot: [Math.PI / 2, 0, 0], at: [0, -0.02 * K, 0] }));
  const wet = s.mesh(new THREE.CylinderGeometry(r1 * 0.9, r0 * 0.97, 1, 40, 1), 'water', { opacity: 0.75, cast: false }); inner.add(wet); const pos = wet.geometry.attributes.position, base = pos.array.slice();
  const drops = s.many('ball', N, 'water', { r: 0.055 }); root.add(drops.mesh); const rand = s.rng(6), Q = Array.from({ length: N }, () => ({ on: 0 }));
  const orbit = s.many('ball', 48, 'faint', { r: 0.018, cast: false }); root.add(orbit.mesh); for (let i = 0; i < 48; i++) orbit.at(i, Math.sin((i / 48) * TAU) * RW * K, SY + Math.cos((i / 48) * TAU) * RW * K, zArm); orbit.done();
  const weight = s.arrow('hot', { r: 0.05 }), push = s.arrow('good', { r: 0.05 }), go = s.arrow('physics', { r: 0.045 }); root.add(weight, push, go);
  s.label('weight', () => root.visible && weight.visible && weight.tip, { side: 'left', tone: 'hot' }); s.label('push of the bucket', () => root.visible && push.visible && push.tip, { side: 'right', tone: 'good' }); s.label('this way without a bucket', () => root.visible && go.visible && go.tip, { side: 'top', tone: 'physics' });
  let a = 0, full = 1, clock = 0, free = null, ease = 0, dry = 0; const om = () => TAU / p.turn, N0 = (al) => (om() ** 2 * RW + G * Math.cos(al)) / G; // push on the water in units of its weight
  const at = (al, r = RW) => [Math.sin(al) * r * K, SY - Math.cos(al) * r * K, zArm];
  s.anchor('pail', () => root.visible && (free ? [free.x, free.y, zArm] : at(a, 0.95))); s.anchor('crown', () => root.visible && at(Math.PI, 1.02)); s.anchor('hand', () => root.visible && at(a, 0.62)); s.anchor('spill', () => { const o = Q.find((e) => e.on === 1 && e.y > 0.6); return root.visible && (o ? [o.x, o.y, o.z] : at(Math.PI, 0.9)); });
  return {
    root, start() { this.fill(); }, fill() { full = 1; free = null; a = Math.PI * 0.55; dry = 0; Q.forEach((o) => { o.on = 0; }); clock = 1; },
    drop() { this.fill(); a = Math.PI * 0.75; ease = 1; },
    update(dt) {
      if (full < 0.05 && !free && (dry += dt) > 3) this.fill(); // somebody fills it up again
      const w = om(); if (!free) a = (a + w * dt) % TAU; if (ease && a > Math.PI * 0.98 && !free) { ease = 0; const [x, y] = at(a, 0.62); free = { x, y, vx: Math.cos(a) * w * 0.9 * K, vy: Math.sin(a) * w * 0.9 * K, r: a, t: 0 }; }
      if (free) { free.t += dt; if (free.y > 0.62) { free.vy -= G * K * dt; free.x += free.vx * dt; free.y += free.vy * dt; } else { if (full > 0) { full = 0; Q.forEach((o, i) => Object.assign(o, { on: 1, x: free.x + rand.range(-0.2, 0.2), y: 0.4, z: zArm + rand.range(-0.2, 0.2), vx: rand.range(-2, 2.5), vy: rand.range(1, 4), vz: rand.gauss() * 1.2, k: 1 + (i % 3) * 0.2 })); } free.y = 0.62; } if (free.t > 5) this.fill(); }
      const al = free ? 0 : a, press = N0(al); pail.position.set(...(free ? [free.x, free.y, zArm] : at(a, 0.62))); pail.rotation.z = free ? free.r : a;
      // Whatever the bucket no longer pushes flies on as a free throw.
      if (!free && press < 0 && full > 0) { const lose = Math.min(full, -press * dt * 9 + dt * 0.8); full -= lose; let n = Math.ceil(lose * N); for (const o of Q) if (!o.on && n > 0) { n--; const rr = 1 - rand() * 0.22, [x, y] = at(a, rr); Object.assign(o, { on: 1, x: x + rand.range(-0.12, 0.12), y, z: zArm + rand.range(-0.15, 0.15), vx: Math.cos(a) * w * rr * K, vy: Math.sin(a) * w * rr * K, vz: rand.gauss() * 0.1, k: rand.range(0.8, 1.5) }); } }
      Q.forEach((o, i) => { if (!o.on) { drops.hide(i); return; } if (o.on === 1) { o.vy -= G * K * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < 0.03) { o.y = 0.02; o.on = 2; } if (Math.hypot(o.x, o.z) > 4.5 && o.y < 0.1) o.on = 0; } drops.turn(i, o.x, o.y, o.z, o.on === 2 ? [o.k * 1.5, o.k * 0.25, o.k * 1.5] : o.k, new THREE.Quaternion()); }); drops.done();
      // The surface stands square to weight and swing taken together.
      const lvl = Math.max(0.001, H * 0.68 * full), tilt = free ? 0 : clamp(Math.atan2(G * Math.sin(al), Math.max(0.3, w * w * RW + G * Math.cos(al))), -0.8, 0.8); wet.visible = full > 0.03; wet.scale.y = 1; for (let i = 0; i < pos.count; i++) { const up = base[i * 3 + 1] > 0, f = up ? (0.97 * (r0 + (r1 - r0) * (lvl / H))) / (r1 * 0.9) : 1; pos.setXYZ(i, base[i * 3] * f, up ? clamp(lvl - Math.tan(tilt) * base[i * 3] * f, 0.02, H * 0.99) : 0.02, base[i * 3 + 2] * f); } pos.needsUpdate = true; wet.geometry.computeVertexNormals();
      const L = al, shoulder = free ? Math.min(1, free.t * 2) : 0; you.pose({ rArm: [-(free ? Math.PI * 0.98 + shoulder * 0.9 : L), 0, 0], rFore: [0, 0, 0], lArm: [0.25, 0, 0.12], lFore: [-0.3, 0, 0], body: [0.04 * Math.sin(L), 0, 0], lLeg: [-0.22, 0, 0], rLeg: [0.22, 0, 0], head: [-0.1, 0, 0] });
      const [cx, cy] = at(a, 0.97), f = zArm + 0.32, U = 0.42; weight.set([cx - 0.09, cy, f], [cx - 0.09, cy - U * 1.25, f]); const inx = -Math.sin(a), iny = Math.cos(a), len = Math.max(0, press) * U * 0.62, sx = cx + 0.11; push.set([sx + inx * 0.05, cy + iny * 0.05, f], [sx + inx * (0.05 + len), cy + iny * (0.05 + len), f]); const near = Math.abs(a - Math.PI) < 0.5; go.set([cx, cy, f], [cx + Math.cos(a) * 1.1, cy + Math.sin(a) * 1.1, f]); if (!near) go.visible = false; if (!p.forces || free || full < 0.05) weight.visible = push.visible = go.visible = false;
      if ((clock += dt) < 0.1) return; clock = 0; const top = N0(Math.PI);
      s.read('a', `${fmt(w * RW, 1)} m/s, one turn in ${fmt(p.turn, 2)} s`); s.read('b', `${fmt((w * w * RW) / G, 1)} times the weight of the water`); s.read('c', top > 0 ? `The bucket still pushes with ${fmt(top, 1)} times the weight` : 'The weight alone is more than the turn needs'); s.read('d', free ? 'Free: it flies on straight, then falls' : top > 0 ? 'The water stays in' : full > 0.05 ? 'Too slow: the water leaves the bucket' : 'Empty');
    },
    chart(ctx, w, h, c) {
      const d = []; for (let k = 0; k <= 360; k += 5) d.push([k, N0((k / 360) * TAU)]); const top = Math.max(3, Math.ceil(N0(0))), { mx, my } = plot(ctx, { x: 52, y: 20, w: w - 70, h: h - 46, xmax: 360, ymin: -1, ymax: top, c, series: [{ data: [[0, 0], [360, 0]], color: c.muted, width: 1.5 }, { data: d.map((q) => [q[0], Math.max(0, q[1])]), color: c.good, width: 3 }, { data: d.filter((q) => q[1] <= 0.02), color: c.hot, width: 3, dash: [5, 4] }] });
      label(ctx, 'push of the bucket on the water (1 = its weight)', 56, 12, { color: c.ink, size: 11.5, weight: 600 }); ticksY(ctx, my, 47, [0, Math.round(top / 2), top], '', c); [[4, 'bottom'], [180, 'top'], [352, 'bottom']].forEach(([x, q]) => label(ctx, q, mx(x), h - 12, { color: c.muted, size: 10.5, align: 'center' })); if (N0(Math.PI) < 0) label(ctx, 'less than nothing: water flies off', mx(180), my(-0.35) + 8, { color: c.hot, size: 10.5, align: 'center' }); if (!free) dot(ctx, mx((a / TAU) * 360), my(Math.max(-0.9, N0(a))), c.good);
    },
  };
}
