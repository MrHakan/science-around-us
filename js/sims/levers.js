// Levers: a seesaw with two people, a door with a closing spring, and a car lifted by a bar or a screw jack.
// The turning effects are force × distance from the pivot, and every motion follows from their difference.
import { fmt, clamp, lerp } from '../kit.js';
import { person, car, hand, tree } from '../sim/props.js';

const G = 9.81;
const CLOSER = 18; // N·m, what a common door closer pushes back with
const FRONT = 3600; // N, to lift the nose of a 900 kg car by its bumper
const SHORT = 0.2, SELF = 70 * G; // the short end of the bar in metres; a person's own weight in newtons
const CRANK = 0.2, PITCH = 0.004, JACK = 38; // jack: handle 20 cm, 4 mm per turn; 38 N on the handle with friction in the thread

export default {
  id: 'levers',
  label: 'A seesaw with two people, a door pushed at different places, and a car lifted with a long bar or a jack',
  shadow: 7,
  views: {
    home: { from: [1.4, 2.5, 9.4], at: [0, 1.0, 0] },
    door: { from: [3.6, 4.6, 6.6], at: [0.55, 1.25, -0.1] },
    hinge: { from: [2.9, 5, 5.3], at: [0.3, 1.15, -0.1] },
    car: { from: [3.4, 3, 8.8], at: [1.75, 0.95, 0] },
    nose: { from: [3.4, 1.7, 5.4], at: [2.2, 0.7, 0] },
    jack: { from: [3.75, 1.15, 1.9], at: [1.75, 0.42, 0.22] },
  },
  params: {
    mode: { label: 'Show', value: 'seesaw', options: [{ value: 'seesaw', label: 'Seesaw', view: 'home' }, { value: 'door', label: 'Door', view: 'door' }, { value: 'car', label: 'Car', view: 'car' }] },
    ma: { label: 'Left person', min: 10, max: 120, step: 5, value: 30, unit: 'kg', digits: 0, when: (p) => p.mode === 'seesaw' },
    da: { label: 'Left distance', min: 0.5, max: 3.6, step: 0.1, value: 3, unit: 'm', digits: 1, when: (p) => p.mode === 'seesaw' },
    mb: { label: 'Right person', min: 10, max: 120, step: 5, value: 60, unit: 'kg', digits: 0, when: (p) => p.mode === 'seesaw' },
    db: { label: 'Right distance', min: 0.5, max: 3.6, step: 0.1, value: 1, unit: 'm', digits: 1, when: (p) => p.mode === 'seesaw' },
    reach: { label: 'Distance from the hinge', min: 5, max: 80, step: 5, value: 80, unit: 'cm', digits: 0, when: (p) => p.mode === 'door' },
    push: { label: 'Push', min: 0, max: 200, step: 5, value: 30, unit: 'N', digits: 0, when: (p) => p.mode === 'door' },
    tool: { label: 'Tool', value: 'bar', options: [{ value: 'bar', label: 'Long bar', view: 'car' }, { value: 'jack', label: 'Screw jack', view: 'jack' }], when: (p) => p.mode === 'car' },
    arm: { label: 'Your end of the bar', min: 0.4, max: 3, step: 0.1, value: 3, unit: 'm', digits: 1, when: (p) => p.mode === 'car' && p.tool === 'bar' },
  },
  actions: { open: { label: 'Push the door', primary: true }, lift: 'Push the bar down', turn: 'Turn the jack' },
  readouts: { a: 'Turning effects', b: 'Distance moved', c: 'Result' },
  notes: {
    pivot: { title: 'The pivot', text: 'The plank turns around this point. A weight right above it would turn nothing.' },
    closer: { title: 'The door closer', text: 'A spring in here pushes the door shut with a turning effect of 18 newton-metres.' },
    block: { title: 'The pivot', text: 'It sits close to the car, so the car’s end of the bar is short and yours is long.' },
    thread: { title: 'A ramp around a rod', text: 'The screw is a long, gentle slope wound up. Each turn lifts the car by one thread, 4 millimetres.' },
  },
  anchors: ['left', 'right', 'hinge', 'hand', 'path', 'bumper', 'grip', 'barend', 'handle', 'screw'],

  build(s) {
    const { p } = s, scenes = { seesaw: seesaw(s), door: door(s), car: lifting(s) };
    s.ground(0);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, reach: () => scenes.door.again(), push: () => scenes.door.again(), arm: () => scenes.car.again(), tool: () => scenes.car.again() },
      act: { open() { s.set('mode', 'door'); scenes.door.again(); }, lift() { s.set('mode', 'car'); s.set('tool', 'bar'); scenes.car.again(); }, turn() { s.set('mode', 'car'); s.set('tool', 'jack'); scenes.car.again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- the seesaw, one unit = one metre ----------

function seesaw(s) {
  const { p } = s, root = s.add(s.group()), H = 0.85, HALF = 3.9, beam = s.group(); beam.position.y = H; root.add(beam);
  // A playground: a lawn, wood chips under the seesaw, two frames of steel tube that carry the axle.
  root.add(s.disc(5.6, 'grass', { at: [0, 0.004, 0], rough: 1 }), s.extrude(Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, k = 1 + 0.02 * Math.sin(a * 9) + 0.02 * Math.sin(a * 17 + 1); return [Math.cos(a) * 4.5 * k, Math.sin(a) * 1.45 * k]; }), 0.02, '#a9804f', { tex: 'soil', texSize: 0.7, rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 0], cast: false }));
  for (const [x, z, h, seed] of [[-3.4, -3.6, 3.1, 2], [3.7, -3.2, 2.5, 5]]) root.add(s.group(tree(s, { h, seed })).translateX(x).translateZ(z));
  for (const z of [-0.36, 0.36]) root.add(s.tube([[-0.62, 0.03, z * 1.15], [-0.1, H - 0.08, z], [0, H - 0.015, z], [0.1, H - 0.08, z], [0.62, 0.03, z * 1.15]], 0.045, 'red', { rough: 0.4, seg: 60 }), s.cyl(0.085, 0.09, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, H, z] }), ...[-0.62, 0.62].map((x) => s.cyl(0.12, 0.04, 'concrete', { at: [x, 0.025, z * 1.15] })));
  root.add(s.cyl(0.03, 0.8, 'red', { rot: [Math.PI / 2, 0, 0], at: [-0.42, 0.36, 0], rough: 0.4 }), s.cyl(0.03, 0.8, 'red', { rot: [Math.PI / 2, 0, 0], at: [0.42, 0.36, 0], rough: 0.4 }));
  beam.add(s.cyl(0.04, 0.95, 'steel', { rot: [Math.PI / 2, 0, 0] }), s.box(0.5, 0.05, 0.3, 'steel', { at: [0, 0.01, 0] }), s.box(2 * HALF, 0.09, 0.5, 'wood', { at: [0, 0.07, 0], r: 0.03 }), ...[-1, 1].map((k) => s.cyl(0.11, 0.09, 'black', { rot: [Math.PI / 2, 0, 0], at: [k * (HALF - 0.16), -0.02, 0] })));
  for (let i = -7; i <= 7; i++) if (i) beam.add(s.box(0.02, 0.012, 0.5, 'darkwood', { at: [i / 2, 0.121, 0], cast: false }));
  // Light riders get the figure of a child. Everyone brings a seat and a handle along.
  const make = (shirt, k) => {
    const g = s.group(), sit = (child) => { const q = person(s, { h: 1.7, shirt, child, hairstyle: k > 0 ? 'long' : 'short' }); q.rotation.y = (-k * Math.PI) / 2; q.pose({ lLeg: [-1.36, 0, 0.5], rLeg: [-1.36, 0, -0.5], lShin: [1.25, 0, 0], rShin: [1.25, 0, 0], lArm: [-0.62, 0, 0.05], rArm: [-0.62, 0, -0.05], lFore: [-0.62, 0, 0], rFore: [-0.62, 0, 0] }); g.add(q); return q; };
    const bar = s.group(s.tube([[0, 0, -0.13], [0, 0.3, -0.15], [0, 0.36, -0.07], [0, 0.36, 0.07], [0, 0.3, 0.15], [0, 0, 0.13]], 0.018, 'steel', { seg: 60 }), s.box(0.36, 0.03, 0.44, shirt, { at: [k * 0.42, 0.015, 0], r: 0.012 })); beam.add(g, bar); return { g, bar, old: sit(false), young: sit(true), k, tall: 1 };
  };
  const A = make('accent', -1), B = make('red', 1), wa = s.arrow('accent', { r: 0.05 }), wb = s.arrow('red', { r: 0.05 }); root.add(wa, wb);
  const la = s.label('', () => root.visible && beam.localToWorld(new s.THREE.Vector3(-p.da, 0.15 + 0.95 * A.tall, 0)), { side: 'top', tone: 'accent' }), lb = s.label('', () => root.visible && beam.localToWorld(new s.THREE.Vector3(p.db, 0.15 + 0.95 * B.tall, 0)), { side: 'top', tone: 'hot' });
  s.drag(A.g, { plane: 'z', onMove: (q) => s.set('da', clamp(Math.round(-q.x * 10) / 10, 0.5, 3.6)) }); s.drag(B.g, { plane: 'z', onMove: (q) => s.set('db', clamp(Math.round(q.x * 10) / 10, 0.5, 3.6)) });
  s.anchor('pivot', () => root.visible && [0, H - 0.12, 0.4]); s.anchor('left', () => root.visible && beam.localToWorld(new s.THREE.Vector3(-p.da, 0.75 * A.tall, 0.15))); s.anchor('right', () => root.visible && beam.localToWorld(new s.THREE.Vector3(p.db, 0.75 * B.tall, 0.15)));
  let a = 0, w = 0, clock = 1; const MAX = Math.asin((H - 0.02) / HALF);
  return {
    root,
    update(dt) {
      const L = p.ma * G * p.da, R = p.mb * G * p.db, even = Math.abs(L - R) < 0.02 * Math.max(L, R), I = p.ma * p.da ** 2 + p.mb * p.db ** 2 + 60;
      w += ((even ? -a * I * 6 - w * I * 3 : (L - R) * Math.cos(a)) / I - w * 0.5) * dt; a += w * dt; if (Math.abs(a) > MAX) { a = Math.sign(a) * MAX; w = Math.abs(w) > 0.25 ? -w * 0.22 : 0; }
      beam.rotation.z = a;
      for (const [q, m, d] of [[A, p.ma, p.da], [B, p.mb, p.db]]) { q.tall = clamp(Math.cbrt(m / 65), 0.55, 1.2); const child = m < 45; q.old.visible = !child; q.young.visible = child; (child ? q.young : q.old).scale.setScalar(q.tall); q.g.position.set(q.k * d, 0.15 - (child ? 0.7 : 0.77) * q.tall, 0); q.bar.position.set(q.k * (d - 0.42 * q.tall), 0.115, 0); q.bar.scale.setScalar(q.tall); }
      for (const [q, m, x] of [[wa, p.ma, -p.da], [wb, p.mb, p.db]]) { const at = beam.localToWorld(new s.THREE.Vector3(x, 0, 0.42)); q.set([at.x, at.y, at.z], [at.x, at.y - Math.max(0.16, m * 0.0125), at.z]); }
      if ((clock += dt) < 0.1) return; clock = 0;
      la.set(`${fmt(p.ma)} kg × ${fmt(p.da, 1)} m`); lb.set(`${fmt(p.mb)} kg × ${fmt(p.db, 1)} m`);
      s.read('a', `Left ${fmt(L)} N·m, right ${fmt(R)} N·m`); const k = p.da / p.db; s.read('b', Math.abs(k - 1) < 0.03 ? 'Both ends move equally far' : k > 1 ? `Left moves ${fmt(k, 1)}× as far as right` : `Right moves ${fmt(1 / k, 1)}× as far as left`);
      s.read('c', even ? 'Balanced' : L > R ? 'The left side goes down' : 'The right side goes down');
    },
  };
}

// ---------- the door ----------

function door(s) {
  const { p } = s, S = 1.55, root = s.add(s.group()), m = s.group(); m.scale.setScalar(S); m.position.set(-0.75, 0, 0); root.add(m); // m: metres, hinge at x = 0
  const W = 0.9, H = 2, leaf = s.group();
  leaf.add(s.box(W, H, 0.012, 'glass', { opacity: 0.3, at: [W / 2, H / 2, 0], cast: false }), s.box(0.09, H, 0.045, 'physics', { at: [0.045, H / 2, 0] }), s.box(0.09, H, 0.045, 'physics', { at: [W - 0.045, H / 2, 0] }), s.box(W, 0.09, 0.045, 'physics', { at: [W / 2, H - 0.045, 0] }), s.box(W, 0.14, 0.045, 'physics', { at: [W / 2, 0.07, 0] }), s.box(W, 0.07, 0.045, 'physics', { at: [W / 2, 1.0, 0] }), s.box(0.14, 0.03, 0.03, 'steel', { at: [W - 0.1, 1.06, 0.05], r: 0.01 })); m.add(leaf);
  // Wall, cut down so that the floor behind stays in view; hinge post and closer.
  m.add(s.box(0.08, H + 0.08, 0.12, 'darkwood', { at: [-0.04, H / 2 + 0.04, 0] }), s.box(0.08, H + 0.08, 0.12, 'darkwood', { at: [W + 0.05, H / 2 + 0.04, 0] }), s.box(W + 0.17, 0.08, 0.12, 'darkwood', { at: [W / 2, H + 0.08, 0] }), ...[[1.15, -0.66], [1.0, W + 0.6]].flatMap(([w, x]) => [s.box(w, 0.5, 0.1, 'plaster', { at: [x, 0.25, 0], r: 0 }), s.box(w, 0.08, 0.125, 'darkwood', { at: [x, 0.04, 0] }), s.box(w, 0.012, 0.1, '#c9bfa9', { at: [x, 0.505, 0], cast: false })]), s.box(4.0, 0.03, 3.1, 'planks', { at: [0.55, -0.011, -0.05], cast: false }));
  for (const y of [0.3, 1.7]) m.add(s.cyl(0.03, 0.14, 'steel', { at: [0, y, -0.02] }));
  const box = s.box(0.26, 0.07, 0.07, 'steel', { r: 0.01, at: [0.2, H - 0.05, -0.06] }); leaf.add(box);
  const who = person(s, { h: 1.7 }), stand = s.group(who); m.add(stand); who.rotation.y = Math.PI;
  const arrow = s.arrow('accent', { r: 0.05 }); root.add(arrow);
  // The path of the hand and of the door edge, drawn on the floor.
  const path = s.rope(40, 'accent', { r: 0.035 }), edge = s.rope(40, 'muted', { r: 0.012 }); root.add(path.bodies.mesh, path.joints.mesh, edge.bodies.mesh, edge.joints.mesh);
  const ruler = s.box(1, 0.03, 0.03, 'hot', { cast: false }); leaf.add(ruler);
  // Column: how much turning effect there is, and how much the spring asks for.
  const post = s.group(); post.position.set(2.15, 0, 0.75); root.add(post); post.add(s.box(0.42, 2.1, 0.42, 'glass', { opacity: 0.25, at: [0, 1.05, 0], cast: false }), s.box(0.56, 0.05, 0.56, 'wood', { at: [0, 0.02, 0] })); const fill = s.box(0.36, 1, 0.36, 'accent'), need = s.box(0.6, 0.035, 0.6, 'bad', { cast: false }); post.add(fill, need);
  const PER = 1.05 / CLOSER; need.position.y = 1.05; s.label('needed: 18 N·m', () => root.visible && [2.15 + 0.3, 1.05, 1.05], { side: 'right', tone: 'bad' }); const got = s.label('', () => root.visible && [2.15, Math.min(2.2, 0.05 + M * PER), 1.05], { side: 'top', tone: 'accent' });
  const lr = s.label('', () => root.visible && point(p.reach / 200, 0.03), { side: 'bottom', tone: 'hot' });
  let a = 0, w = 0, T = 0, M = 0, clock = 1, far = 0, step = 0, shown = 0; const STOP = 1.5;
  const point = (r, h = 1.06, z = 0) => m.localToWorld(new s.THREE.Vector3(r * Math.cos(a) + z * Math.sin(a), h, -r * Math.sin(a) + z * Math.cos(a)));
  s.anchor('hinge', () => root.visible && m.localToWorld(new s.THREE.Vector3(0, 1.7, 0.03))); s.anchor('closer', () => root.visible && point(0.2, H - 0.05, -0.02)); s.anchor('hand', () => root.visible && point(shown / 100, 1.06, 0.06)); s.anchor('path', () => root.visible && (() => { const r = shown / 100, q = far * 0.55; return m.localToWorld(new s.THREE.Vector3(r * Math.cos(q), 0.03, -r * Math.sin(q))); })());
  return {
    root, again() { a = 0; w = 0; T = 0; far = 0; },
    update(dt) {
      T += dt; shown = p.reach; const r = p.reach / 100, on = T > 0.6 && T < 13; M = p.push * r;
      // Turning effect of the push against the spring; the closer also brakes the door with oil.
      const net = (on ? M : 0) - CLOSER; w += ((net - 5 * w) / 8.1) * dt; a += w * dt; if (a < 0) { a = 0; w = 0; } if (a > STOP) { a = STOP; w = 0; } if (T > 17) { T = 0; far = 0; } if (on) far = Math.max(far, a);
      leaf.rotation.y = a; const hold = on || T <= 0.6, near = hold ? 0.52 : 0.8, rr = r - 0.2, at = [rr * Math.cos(hold ? a : far) + near * Math.sin(hold ? a : far), -rr * Math.sin(hold ? a : far) + near * Math.cos(hold ? a : far)], was = stand.position.clone(); stand.position.set(at[0], 0, at[1]); stand.rotation.y = hold ? a : far;
      step += Math.min(0.1, was.distanceTo(stand.position)) * 5; const strain = clamp(p.push / 200, 0, 1) * (hold ? 1 : 0); who.walk(step, w > 0.05 && on ? 0.35 : 0); if (w <= 0.05) who.pose({ lLeg: [-0.2 - strain * 0.2, 0, 0], rLeg: [0.15 + strain * 0.5, 0, 0], lShin: [0.2 + strain * 0.2, 0, 0] }); who.joints.body.rotation.x = strain * 0.3; const ar = hold ? -1.2 - strain * 0.5 : -0.1; who.pose({ rArm: [ar, 0, 0], rFore: [hold ? -0.15 : -0.1, 0, 0], lArm: [strain > 0.35 ? ar : 0.1, 0, strain > 0.35 ? 0.25 : 0.1] });
      arrow.visible = on && p.push > 0; if (arrow.visible) { const e = point(r, 1.06, -0.05), f = point(r, 1.06, -0.2 - p.push * 0.0045); arrow.set([e.x, e.y, e.z], [f.x, f.y, f.z]); }
      const arc = (q, R, end, y) => q.set(Array.from({ length: 40 }, (_, i) => { const u = (end * i) / 39, k = m.localToWorld(new s.THREE.Vector3(R * Math.cos(u), y, -R * Math.sin(u))); return [k.x, k.y, k.z]; }));
      arc(path, r, Math.max(0.02, far), 0.018); arc(edge, W, STOP, 0.008);
      ruler.scale.x = r; ruler.position.set(r / 2, 0.02, 0.04); fill.scale.y = Math.max(0.01, Math.min(2.1, M * PER)); fill.position.y = 0.045 + fill.scale.y / 2;
      if ((clock += dt) < 0.1) return; clock = 0;
      lr.set(`${fmt(p.reach)} cm`); got.set(`${fmt(M, 1)} N·m`); s.read('a', `${fmt(p.push)} N × ${fmt(r, 2)} m = ${fmt(M, 1)} N·m`); s.read('b', `The hand moved ${fmt(far * r * 100)} cm`);
      s.read('c', M > CLOSER ? 'The door opens' : `Stays shut: here it takes ${fmt(CLOSER / r)} N`);
    },
  };
}

// ---------- the car, one unit = one metre ----------

function lifting(s) {
  const { p } = s, root = s.add(s.group()), body = car(s, { l: 4, name: 'accent' }), axle = s.group(body); axle.position.set(-1.16, 0.38, 0); body.position.set(1.16, -0.38, 0); root.add(axle);
  const X = 1.8, PX = X + SHORT, BASE = 0.42, A0 = 0.27, A1 = -0.11, HP = BASE + SHORT * Math.sin(A0) + 0.03, LONG = 3.06, JZ = 0.3; // the bumper sits at X, the pivot at PX
  root.add(s.box(9.4, 0.05, 3.6, 'concrete', { at: [0.55, -0.021, 0], cast: false }));
  const bar = s.group(), rod = s.mesh(new s.THREE.CylinderGeometry(0.034, 0.034, 1, 20).rotateZ(Math.PI / 2), 'steel'); bar.add(rod, s.extrude([[-0.1, -0.03], [0.1, -0.034], [0.1, 0.034], [-0.02, 0.034], [-0.1, 0.0]], 0.075, 'steel', { at: [-SHORT, 0, 0], bevel: 0.006 })); bar.position.set(PX, HP, 0); const block = s.group(...[0, 1, 2].map((i) => { const h = (HP - 0.1) / 3; return s.box(i % 2 ? 0.44 : 0.34, h - 0.006, i % 2 ? 0.42 : 0.52, 'wood', { r: 0.014, at: [0, h * (i + 0.5), 0], texSize: 1 + i * 0.3 }); }), s.extrude([[-0.12, 0], [0.12, 0], [0, 0.09]], 0.44, 'iron', { at: [0, HP - 0.115, 0] })); block.position.x = PX; const marks = Array.from({ length: 14 }, (_, i) => { const q = s.cyl(0.0355, 0.014, 'black', { rot: [0, 0, Math.PI / 2], cast: false }); bar.add(q); q.position.x = SHORT * (i + 1); return q; });
  const who = person(s, { h: 1.7, shirt: 'orange' }); who.rotation.y = -Math.PI / 2; root.add(bar, block, who);
  // The screw jack: a stand with a nut on top, a threaded rod and a handle.
  const jack = s.group(); jack.position.set(X - 0.02, 0, JZ); root.add(jack); jack.add(s.box(0.4, 0.03, 0.4, 'iron', { r: 0.01, at: [0, 0.015, 0] }), s.lathe([[0.18, 0.03], [0.09, 0.17], [0.09, 0.25], [0.05, 0.25], [0.05, 0.03]], 'red'));
  const screw = s.group(s.cyl(0.036, 0.3, 'steel', { at: [0, 0.0, 0] }), s.tube(Array.from({ length: 160 }, (_, i) => { const u = (i / 159) * 15 * Math.PI * 2; return [Math.cos(u) * 0.04, -0.14 + (i / 159) * 0.27, Math.sin(u) * 0.04]; }), 0.0065, 'iron', { seg: 480 }), s.box(CRANK * 2, 0.022, 0.022, 'yellow', { at: [0, 0.06, 0], r: 0.008 }), s.ball(0.028, 'black', { at: [CRANK, 0.06, 0] })); const cap = s.cyl(0.06, 0.03, 'iron'); jack.add(screw, cap);
  const mitt = hand(s, { size: 0.42 }).curl(0.9), palm = s.group(mitt); mitt.rotation.y = Math.PI / 2; mitt.position.y = 0.17; palm.rotation.z = -Math.PI / 2; root.add(palm);
  const load = s.arrow('hot', { r: 0.05 }), press = s.arrow('good', { r: 0.045 }); root.add(load, press); const trace = s.rope(40, 'good', { r: 0.018 }); root.add(trace.bodies.mesh, trace.joints.mesh);
  const lab = s.label('', () => root.visible && [X - 0.1, 1.72 + up, 0.45], { side: 'top', tone: 'hot' }), lab2 = s.label('', () => root.visible && press.visible && press.tip && [tip[0], tip[1] + 0.02, tip[2]], { side: 'right', tone: 'good' });
  let T = 0, a = A0, turns = 0, up = 0, clock = 1, tip = [0, 0, 0], F = 0, able = true;
  const bend = (hx, hy) => { // reach for the bar: knees and back bend until the hands are at the right height
    const u = clamp((1.2 - hy) / 1.0, 0, 1), lean = u * 1.0, drop = u * 0.5, k = Math.acos(1 - drop / 0.84), J = who.joints; who.position.set(hx + 0.42 + lean * 0.12, 0, 0); J.body.position.y = 0.9 - drop; J.body.rotation.x = lean; who.pose({ lLeg: [-k - lean, 0, 0.06], rLeg: [-k - lean, 0, -0.06], lShin: [2 * k, 0, 0], rShin: [2 * k, 0, 0] });
    const sy = 0.9 - drop + 0.46 * Math.cos(lean), sx = hx + 0.42 + lean * 0.12 - 0.46 * Math.sin(lean), psi = Math.atan2(sx - hx, Math.max(0.05, sy - hy)); who.pose({ lArm: [-psi - lean, 0, -0.2], rArm: [-psi - lean, 0, 0.2], lFore: [0, 0, 0], rFore: [0, 0, 0] }); };
  s.anchor('bumper', () => root.visible && [X + 0.02, 0.62 + up, 0.3]); s.anchor('block', () => root.visible && p.tool === 'bar' && [PX, HP - 0.12, 0.26]); s.anchor('thread', () => root.visible && p.tool === 'jack' && [X - 0.02, 0.275 + up * 0.5, JZ + 0.05]);
  s.anchor('grip', () => root.visible && p.tool === 'bar' && [PX + p.arm * Math.cos(a) - 0.05, HP + p.arm * Math.sin(a), 0.05]); s.anchor('barend', () => root.visible && p.tool === 'bar' && [PX + (p.arm + 0.16) * Math.cos(0.17), HP + (p.arm + 0.16) * Math.sin(0.17), 0.03]); s.anchor('handle', () => root.visible && p.tool === 'jack' && [palm.position.x, palm.position.y + 0.04, palm.position.z]); s.anchor('screw', () => root.visible && p.tool === 'jack' && [X - 0.02, 0.2, JZ + 0.1]);
  return {
    root, again() { T = 0; a = A0; turns = 0; },
    update(dt) {
      T += dt; const lever = p.tool === 'bar', hx = PX + p.arm * Math.cos(a), hy = HP + p.arm * Math.sin(a); F = (FRONT * SHORT) / p.arm; able = F <= SELF;
      bar.visible = block.visible = who.visible = lever; jack.visible = palm.visible = !lever;
      if (lever) {
        const go = clamp((T - 0.8) / 2.6, 0, 1); a = able ? lerp(A0, A1, go * go * (3 - 2 * go)) : A0 - 0.012 * Math.sin(Math.min(T, 40) * 5) * (T > 0.8 ? 1 : 0); up = SHORT * (Math.sin(A0) - Math.sin(a)); if (T > 14) { T = 0; }
        rod.scale.x = SHORT + p.arm + 0.12; rod.position.x = (p.arm + 0.12 - SHORT) / 2; marks.forEach((q) => { q.visible = q.position.x < p.arm; }); bar.rotation.z = a; bend(hx, hy + 0.03);
        const on = T > 0.5; press.visible = on; const f = on ? Math.min(F, SELF) : 0; tip = [hx, hy + 0.12 + 0.2 + f * 0.0011, 0.2]; if (on) press.set(tip, [hx, hy + 0.06, 0.2]);
        trace.show(true); trace.set(Array.from({ length: 40 }, (_, i) => { const u = lerp(A0, Math.min(a, A0 - 0.004), i / 39); return [PX + (p.arm + 0.16) * Math.cos(u), HP + (p.arm + 0.16) * Math.sin(u), 0]; }));
      } else {
        turns = Math.min(20, Math.max(0, T - 0.8) * 1.6); if (T > 17) T = 0; up = turns * PITCH; const u = -turns * Math.PI * 2; screw.position.y = 0.25 + up; screw.rotation.y = -u; cap.position.y = 0.405 + up; const hx2 = X - 0.02 + Math.cos(u) * (CRANK + 0.01), hz = JZ + Math.sin(u) * (CRANK + 0.01), y = 0.31 + up; palm.position.set(hx2, y + 0.01, hz);
        press.visible = turns < 20 && T > 0.5; tip = [hx2 - Math.sin(-u) * 0.0, y + 0.02, hz]; const tx = Math.sin(u), tz = -Math.cos(u); tip = [hx2 + tx * 0.34, y, hz + tz * 0.34]; if (press.visible) press.set([hx2 + tx * 0.08, y, hz + tz * 0.08], tip);
        trace.show(true); trace.set(Array.from({ length: 40 }, (_, i) => { const q = (i / 39) * Math.PI * 2; return [X - 0.02 + Math.cos(q) * CRANK, 0.31 + up, JZ + Math.sin(q) * CRANK]; }), 0.006);
      }
      axle.rotation.z = up / LONG; load.set([X - 0.1, 1.68 + up, 0.45], [X - 0.1, 0.8 + up, 0.45]);
      if ((clock += dt) < 0.1) return; clock = 0;
      lab.set(`${fmt(FRONT)} N`); lab2.set(lever ? `${fmt(F)} N${able ? '' : ' needed'}` : `about ${JACK} N`);
      s.read('a', lever ? `${fmt(FRONT)} N × ${SHORT} m = ${fmt(F)} N × ${fmt(p.arm, 1)} m` : `${JACK} N × ${CRANK} m = ${fmt(JACK * CRANK, 1)} N·m on the handle`);
      const hm = lever ? Math.max(0, able ? p.arm * (Math.sin(A0) - Math.sin(a)) : 0) : turns * 2 * Math.PI * CRANK; s.read('b', `Hand ${hm < 1 ? `${fmt(hm * 100)} cm` : `${fmt(hm, 1)} m`}, car ${fmt(lever && !able ? 0 : Math.max(0, up) * 100, 1)} cm`);
      s.read('c', lever ? (able ? `A push of ${fmt(F)} N lifts the car` : `Too heavy: more than the ${fmt(SELF)} N a 70 kg person weighs`) : `${fmt(turns)} turns so far, 4 mm each`);
    },
  };
}
