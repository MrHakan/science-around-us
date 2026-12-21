// Electric circuits: a battery with two bulbs (in one loop or on two branches), a house cut open, and a
// bird on a power line. All currents follow from Ohm's law. Power line: 10,000 V between two wires,
// 5,800 V to the ground, 0.3 Ω per kilometre of wire; bird about 10,000 Ω from wing to foot.
import { fmt, clamp } from '../kit.js';
import { battery, bulb } from '../sim/props.js';

const RA = 10, ROOMS = ['Bedroom', 'Bathroom', 'Living room', 'Kitchen'];

export default {
  id: 'circuits',
  label: 'A battery, a switch and two glowing bulbs joined by copper wire; blue electrons move round the loop',
  shadow: 7,
  views: {
    home: { from: [0.6, 5, 7.9], at: [0, 0.5, 0] },
    lampB: { from: [1.6, 2.6, 3.4], at: [0.95, 0.7, -1.4] },
    house: { from: [1.2, 3.6, 10.4], at: [0, 2.35, 0] },
    bird: { from: [-0.6, 3.3, 9], at: [0.3, 2.5, 0] },
    feet: { from: [-0.3, 2.8, 3.7], at: [0, 2.3, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'loop', options: [{ value: 'loop', label: 'Battery and bulbs', view: 'home' }, { value: 'house', label: 'A house' }, { value: 'bird', label: 'Bird on a power line' }] },
    wiring: { label: 'Wiring', value: 'series', options: [{ value: 'series', label: 'Series: one loop' }, { value: 'parallel', label: 'Parallel: two branches' }], when: (p) => p.mode === 'loop' },
    volts: { label: 'Battery', min: 1.5, max: 12, step: 1.5, value: 9, digits: 1, unit: 'volts', when: (p) => p.mode === 'loop' },
    rb: { label: 'Resistance of bulb B', min: 5, max: 20, step: 1, value: 10, unit: 'Ω', when: (p) => p.mode === 'loop' },
    cut: { label: 'Break in the circuit', value: 'none', options: [{ value: 'none', label: 'None' }, { value: 'bulb', label: 'Bulb B burnt out' }, { value: 'switch', label: 'Switch open' }], when: (p) => p.mode === 'loop' },
    chain: { label: 'Wiring of the house', value: 'real', options: [{ value: 'real', label: 'A branch for each lamp' }, { value: 'row', label: 'All lamps in one loop' }], when: (p) => p.mode === 'house' },
    out: { label: 'Burnt-out lamp', value: 'none', options: [{ value: 'none', label: 'None' }, ...ROOMS.map((label, i) => ({ value: String(i), label }))], when: (p) => p.mode === 'house' },
    touch: { label: 'The bird touches', value: 'one', options: [{ value: 'one', label: 'One wire' }, { value: 'two', label: 'Two wires' }, { value: 'pole', label: 'Wire and metal pole' }], when: (p) => p.mode === 'bird' },
    load: { label: 'Current in the wire', min: 0, max: 400, step: 10, value: 100, unit: 'amperes', when: (p) => p.mode === 'bird' },
  },
  actions: { flip: 'Open or close the switch' },
  readouts: { a: 'Now', b: 'Numbers', c: 'Result' },
  notes: {
    cell: { title: 'Battery', text: 'It pushes electrons out at the minus end and takes them back at the plus end.' },
    bulbB: { title: 'Bulb B', text: 'As many electrons leave it as enter it. What stays here is energy.' },
    fusebox: { title: 'Fuse box', text: 'Here the supply of the house splits into its branches.' },
    perch: { title: 'Two feet, one wire', text: 'Both feet are at nearly the same voltage, so there is no push through the bird.' },
    insulator: { title: 'Insulator', text: 'Pottery or glass. It holds the wire but does not let current reach the pole.' },
  },
  anchors: ['before', 'after', 'gap', 'branch', 'bulbA', 'deadlamp', 'otherlamp', 'left', 'right', 'wing', 'wirebit'],

  build(s) {
    const { p } = s, scenes = { loop: loop(s), house: homes(s), bird: line(s) }, ground = s.ground(0); const redo = (m) => () => { if (p.mode === m) scenes[m].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.visible = true; scenes[v].refresh(); }, wiring: redo('loop'), volts: redo('loop'), rb: redo('loop'), cut: redo('loop'), chain: redo('house'), out: redo('house'), touch: redo('bird'), load: redo('bird') },
      act: { flip() { s.set('mode', 'loop'); s.set('cut', p.cut === 'switch' ? 'none' : 'switch'); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

/** Even walk along a line of corner points: at(distance) → point. */
function track(THREE, pts) { const v = pts.map((q) => new THREE.Vector3(...q)), d = [0]; for (let i = 1; i < v.length; i++) d.push(d[i - 1] + v[i].distanceTo(v[i - 1])); const len = d[d.length - 1], out = new THREE.Vector3(); return { len, at(x) { const q = ((x % len) + len) % len; let i = 1; while (d[i] < q) i++; return out.copy(v[i - 1]).lerp(v[i], (q - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1])); } }; }

// ---------- 1. battery, switch, two bulbs ----------

function loop(s) {
  const { p, THREE } = s, root = s.add(s.group()), Y = 0.34, X = 3, Z = 1.55, N = 30; root.add(s.box(7.4, 0.16, 4.5, 'wood', { at: [0, 0.08, 0], r: 0.05 }));
  const cell = battery(s, { h: 1.7, r: 0.3 }); cell.rotation.z = -Math.PI / 2; cell.position.set(-0.85, 0.46, Z); root.add(cell);
  const mk = () => { const g = s.group(s.cyl(0.3, 0.2, 'ink', { at: [0, 0.1, 0] })), b = bulb(s, { size: 0.95 }); b.position.y = 0.04; g.add(b); g.lamp = b; g.position.y = 0.16; root.add(g); return g; }, A = mk(), B = mk(), lever = s.group(s.box(0.07, 0.07, 0.85, 'copper', { at: [0, 0, -0.42] }), s.ball(0.09, 'warn', { at: [0, 0.03, -0.8] })); lever.position.set(-X, Y + 0.04, 1.02); root.add(lever, s.box(0.26, 0.2, 0.2, 'ink', { at: [-X, 0.22, 1.02] }), s.box(0.26, 0.2, 0.2, 'ink', { at: [-X, 0.22, 0.2] }));
  const wires = Array.from({ length: 4 }, () => { const r = s.rope(8, 'copper', { r: 0.045 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), el = s.many('ball', N * 2, 'accent', { r: 0.078, cast: false }); root.add(el.mesh); let T = [], I = [0, 0], F = [0, 0], open = 0, clock = 0; const zA = -0.15; s.onClick(lever, () => s.set('cut', p.cut === 'switch' ? 'none' : 'switch'));
  const tag = (get, tone) => s.label('', () => root.visible && get(), { side: 'top', tone }), par = () => p.wiring === 'parallel', L0 = tag(() => [2.45, Y + 0.05, Z]), L1 = tag(() => (par() ? [-1.9, Y + 0.05, zA] : [0, Y + 0.05, -Z])), L2 = tag(() => (par() ? [1.9, Y + 0.05, -Z] : [2.5, Y + 0.05, -Z]));
  const nameA = s.label('A', () => root.visible && [A.position.x, 1.42, A.position.z], { side: 'top', plain: true }), nameB = s.label('B', () => root.visible && [B.position.x, 1.42, B.position.z], { side: 'top', plain: true });
  s.anchor('cell', () => root.visible && [0.3, 0.72, Z]); s.anchor('bulbB', () => root.visible && [B.position.x + 0.2, 0.75, B.position.z + 0.2]); s.anchor('bulbA', () => root.visible && [A.position.x - 0.2, 0.9, A.position.z + 0.2]); s.anchor('before', () => root.visible && [par() ? -1 : 0, Y, -Z]); s.anchor('after', () => root.visible && [par() ? 1.2 : 2.3, Y, -Z]); s.anchor('gap', () => root.visible && (p.cut === 'switch' ? [-X, Y + 0.3, 0.5] : [B.position.x, 0.85, B.position.z])); s.anchor('branch', () => root.visible && [-X, Y, zA]);
  return {
    root,
    refresh() {
      const P = par(), dead = p.cut === 'bulb', off = p.cut === 'switch'; if (P) { A.position.set(-0.75, 0.16, zA); B.position.set(0.75, 0.16, -Z); } else { A.position.set(-1.35, 0.16, -Z); B.position.set(1.35, 0.16, -Z); }
      const base = [[-0.85, Y, Z], [-X, Y, Z], [-X, Y, -Z], [X, Y, -Z], [X, Y, Z], [0.85, Y, Z]], inner = [[-0.85, Y, Z], [-X, Y, Z], [-X, Y, zA], [X, Y, zA], [X, Y, Z], [0.85, Y, Z]]; wires[0].set([[-0.85, Y, Z], [-X, Y, Z], [-X, Y, 1.02]]); wires[1].set([[-X, Y, 0.2], [-X, Y, -Z], [X, Y, -Z], [X, Y, Z], [0.85, Y, Z]]); wires[2].show(P); if (P) wires[2].set([[-X, Y, zA], [X, Y, zA]]); wires[3].show(false); const close = [[0.85, Y, Z], [-0.85, Y, Z]]; T = P ? [track(THREE, [...inner, ...close.slice(1)]), track(THREE, [...base, ...close.slice(1)])] : [track(THREE, [...base, ...close.slice(1)])];
      if (P) I = off ? [0, 0] : [p.volts / RA, dead ? 0 : p.volts / p.rb]; else { const i = off || dead ? 0 : p.volts / (RA + p.rb); I = [i, i]; } const VA = I[0] * RA, VB = I[1] * p.rb, show = (w) => clamp((w / 7) ** 0.75, 0, 1.15); A.lamp.light(show(I[0] * VA)); B.lamp.light(show(I[1] * VB)); const amp = (i) => `${fmt(i, 2)} A`; L0.set(`${P ? 'together ' : ''}${amp(P ? I[0] + I[1] : I[0])}`); L1.set(amp(I[0])); L2.set(amp(I[1])); nameA.set(`A · ${fmt(VA, 1)} V`); nameB.set(dead ? 'B · burnt out' : `B · ${fmt(VB, 1)} V`);
      s.read('a', I[0] + I[1] === 0 ? 'The loop is broken: nothing flows' : P ? 'Two branches, each with its own current' : 'One loop, the same current everywhere'); s.read('b', `Bulb A ${fmt(I[0] * VA, 1)} W, bulb B ${fmt(I[1] * VB, 1)} W`); s.read('c', dead ? (P ? 'B is dark, A shines on' : 'B is dead, and A goes dark too') : off ? 'Both bulbs are dark' : 'Both bulbs glow');
    },
    update(dt) {
      const goal = p.cut === 'switch' ? 0.75 : 0; open += (goal - open) * Math.min(1, dt * 8); lever.rotation.x = open; for (const k of [0, 1]) { F[k] += I[k] * 1.5 * dt; const q = T[k]; for (let i = 0; i < N; i++) { if (!q) { el.hide(k * N + i); continue; } const v = q.at(F[k] + (i * q.len) / N); if (v.z > Z - 0.01 && Math.abs(v.x) < 0.8) el.hide(k * N + i); else el.at(k * N + i, v.x, v.y + 0.035, v.z + (T[1] && (v.x < -X + 0.01 || v.z > Z - 0.01) ? (k ? 0.03 : -0.03) : 0)); } } el.done();
    },
  };
}

// ---------- 2. a house cut open ----------

function homes(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 5.6, H = 1.85, D = 1.9; root.visible = false; const C = [[-1.4, 1], [1.4, 1], [-1.4, 0], [1.4, 0]], lit = new THREE.Color('#fdf0cb'), dark = new THREE.Color('#7d828c');
  root.add(...[0, 1, 2].map((i) => s.box(W + 0.24, 0.12, D, 'wood', { at: [0, 0.06 + i * H, 0] })), ...[-W / 2, 0, W / 2].map((x) => s.box(0.12, H * 2, D, 'bone', { at: [x, H + 0.06, 0] })), s.extrude([[-W / 2 - 0.4, 0], [W / 2 + 0.4, 0], [0, 1.15]], 0.14, 'brick', { at: [0, 2 * H + 0.12, -D / 2 + 0.1] }));
  const rooms = C.map(([x, f]) => { const w = s.box(W / 2, H, 0.08, '#ffffff', { at: [x, H * f + H / 2 + 0.06, -D / 2] }); w.material = w.material.clone(); root.add(w); const g = s.group(), b = bulb(s, { size: 0.72 }); b.rotation.z = Math.PI; g.add(b, s.cyl(0.02, 0.24, 'ink', { at: [0, 0.1, 0] })); g.position.set(x, H * (f + 1) - 0.2, 0.05); root.add(g); g.lamp = b; g.wall = w; return g; });
  root.add(s.box(1.5, 0.36, 0.9, 'blue', { at: [-1.6, H + 0.36, -0.2], r: 0.08 }), s.box(0.4, 0.14, 0.7, 'white', { at: [-2.1, H + 0.6, -0.2], r: 0.05 }), s.box(1.2, 0.42, 0.7, 'white', { at: [1.6, H + 0.34, -0.3], r: 0.15 }), s.box(1.4, 0.35, 0.7, 'green', { at: [-1.5, 0.3, -0.3], r: 0.1 }), s.box(1.4, 0.6, 0.22, 'green', { at: [-1.5, 0.5, -0.65], r: 0.08 }), s.box(0.6, 1.25, 0.55, 'steel', { at: [2.35, 0.75, -0.5], r: 0.04 }), s.box(1.2, 0.7, 0.55, 'wood', { at: [1.25, 0.47, -0.5] }));
  const box = s.box(0.24, 0.62, 0.62, 'steel', { at: [-W / 2 - 0.24, 1.15, 0.3], r: 0.03 }); root.add(box); const ropes = Array.from({ length: 10 }, (_, i) => { const r = s.rope(10, i < 5 ? 'brown' : 'blue', { r: 0.03 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), N = 90, el = s.many('ball', N, 'accent', { r: 0.055, cast: false }); root.add(el.mesh); let T = [], on = [];
  const tags = ROOMS.map((n, i) => s.label(n, () => root.visible && [C[i][0], H * C[i][1] + 0.32, D / 2], { side: 'center', plain: true })), deadAt = () => (p.out === 'none' ? 0 : Number(p.out));
  s.anchor('fusebox', () => root.visible && [-W / 2 - 0.3, 1.35, 0.6]); s.anchor('deadlamp', () => root.visible && [rooms[deadAt()].position.x, rooms[deadAt()].position.y - 0.45, 0.15]); s.anchor('otherlamp', () => { const i = deadAt() === 3 ? 0 : 3; return root.visible && [rooms[i].position.x, rooms[i].position.y - 0.45, 0.15]; });
  return {
    root,
    refresh() {
      const real = p.chain === 'real', dead = p.out === 'none' ? -1 : Number(p.out), ZW = 0.5, X0 = -W / 2 - 0.24, top = (f) => H * (f + 1) - 0.06; T = []; ropes.forEach((r) => r.show(false)); on = C.map((_, i) => (real ? i !== dead : dead < 0)); const V = real ? 230 : 57.5;
      if (real) C.forEach(([x, f], i) => { const y = top(f) - 0.02 - (i % 2) * 0.07, z = ZW + (i % 2) * 0.12, up = [X0 - 0.04 * i, 1.3, z], a = [up, [up[0], y, z], [x - 0.07, y, z], [x - 0.07, y - 0.08, 0.05]], b = [[x + 0.07, y - 0.08, 0.05], [x + 0.07, y, z + 0.3], [up[0], y, z + 0.3], [up[0], 1.3, z + 0.3]]; ropes[i].show(true); ropes[i].set(a); ropes[i + 5].show(true); ropes[i + 5].set(b); T.push({ q: track(THREE, a), i }, { q: track(THREE, b), i }); });
      else { const y1 = top(1) - 0.05, y0 = top(0) - 0.05, j = [[X0, 1.3, ZW], [X0, y1, ZW], [-1.47, y1, ZW], [-1.47, y1 - 0.08, 0.05], [-1.33, y1 - 0.08, 0.05], [-1.33, y1, ZW], [1.33, y1, ZW], [1.33, y1 - 0.08, 0.05], [1.47, y1 - 0.08, 0.05], [1.47, y1, ZW], [2.6, y1, ZW], [2.6, y0, ZW], [1.47, y0, ZW], [1.47, y0 - 0.08, 0.05], [1.33, y0 - 0.08, 0.05], [1.33, y0, ZW], [-1.33, y0, ZW], [-1.33, y0 - 0.08, 0.05], [-1.47, y0 - 0.08, 0.05], [-1.47, y0, ZW], [X0 + 0.1, y0, ZW], [X0 + 0.1, 1.3, ZW]]; for (let k = 0; k < 3; k++) { ropes[k].show(true); ropes[k].set(j.slice(k * 7, k * 7 + 8 + (k === 2 ? 1 : 0))); } T.push({ q: track(THREE, j), i: -1 }); }
      rooms.forEach((g, i) => { const k = on[i] ? (real ? 1 : 0.16) : 0; g.lamp.light(k); g.wall.material.color.copy(dark).lerp(lit, on[i] ? (real ? 1 : 0.28) : 0); tags[i].set(i === dead ? `${ROOMS[i]}: lamp burnt out` : ROOMS[i]); }); const n = on.filter(Boolean).length;
      s.read('a', n === 4 ? 'All four lamps are on' : n ? `${n} of 4 lamps are on` : 'The whole house is dark'); s.read('b', n ? `${fmt(V, real ? 0 : 1)} volts for each lamp` : 'No current anywhere'); s.read('c', real ? 'Every lamp has its own way to the fuse box' : n ? 'Four lamps share the voltage: very dim' : 'One gap stops the only loop');
    },
    update(dt, t) { const w = 0.16 * Math.sin(t * 5); let n = 0; const per = Math.floor(N / Math.max(1, T.length)); for (const { q, i } of T) for (let k = 0; k < per && n < N; k++) { const live = i < 0 ? on.every(Boolean) : on[i], x = (k + 0.5) * (q.len / per) + (live ? w * (i < 0 ? 0.4 : 1) : 0), v = q.at(clamp(x, 0.001, q.len - 0.001)); el.at(n++, v.x, v.y, v.z + 0.035); } for (; n < N; n++) el.hide(n); el.done(); },
  };
}

// ---------- 3. a bird on a power line ----------

function line(s) {
  const { p, THREE } = s, root = s.add(s.group()), Y = 2, Y2 = 4.05, PX = 1.98; root.visible = false;
  root.add(...[Y, Y2].map((y) => s.cyl(0.055, 13, 'steel', { at: [0, y, 0], rot: [0, 0, Math.PI / 2], metal: 0.4 })), s.cyl(0.17, 5.2, 'concrete', { at: [PX, 2.6, -0.62], top: 0.13 }), ...[Y, Y2].flatMap((y) => [s.box(0.1, 0.1, 0.5, 'steel', { at: [PX, y + 0.36, -0.28] }), ...[0, 1, 2].map((i) => s.cyl(0.13, 0.06, 'brick', { at: [PX, y + 0.27 - i * 0.09, 0] })), s.cyl(0.04, 0.4, 'brick', { at: [PX, y + 0.18, 0] })]), s.box(0.05, 4.9, 0.05, 'copper', { at: [PX - 0.18, 2.45, -0.5] }), s.cyl(3.4, 0.05, 'grass', { at: [0.4, 0.025, -0.4] }));
  const wingShape = [[0, -0.1], [0.02, 0.15], [0.5, 0.2], [1.1, 0.15], [1.55, 0], [1.3, -0.06], [1.28, -0.15], [1, -0.15], [0.97, -0.27], [0.68, -0.24], [0.6, -0.36], [0.15, -0.34]], b = s.group(s.ball(1, 'blue', { at: [0, 0.02, 0] }), s.ball(1, 'bone', { at: [0, -0.06, 0.1] }), s.box(0.2, 0.62, 0.05, 'blue', { at: [0, -0.5, -0.3], rot: [0.35, 0, 0], r: 0.02 })), head = s.group(s.ball(0.24, 'blue'), s.cone(0.07, 0.2, 'orange', { at: [0, -0.02, 0.3], rot: [Math.PI / 2, 0, 0] }), ...[-0.11, 0.11].map((x) => s.ball(0.035, 'black', { at: [x, 0.06, 0.2] })));
  b.children[0].scale.set(0.34, 0.44, 0.36); b.children[1].scale.set(0.27, 0.36, 0.3); head.position.set(0, 0.52, 0.06); const fold = (sg) => { const w = s.ball(1, 'ink', { at: [0.33 * sg, -0.02, -0.06], rot: [0.2, 0, 0.12 * sg] }); w.scale.set(0.07, 0.4, 0.24); return w; }, wing = s.group(s.extrude(wingShape, 0.05, 'ink')), folded = fold(1); wing.position.set(0.24, 0.16, -0.06); b.add(head, fold(-1), folded, wing); b.position.set(0, Y + 0.62, 0); root.add(b, ...[-0.17, 0.17].flatMap((x) => [s.cyl(0.028, 0.36, 'orange', { at: [x, Y + 0.2, 0] }), s.ring(0.075, 0.026, 'orange', { at: [x, Y, 0], rot: [0, Math.PI / 2, 0] }), s.box(0.05, 0.05, 0.2, 'orange', { at: [x, Y + 0.07, 0.06], r: 0.02 })]));
  const N = 60, el = s.many('ball', N * 2, 'accent', { r: 0.06, cast: false }), path = s.rope(12, 'hot', { r: 0.045, cast: false, plain: true }), run = s.many('ball', 14, 'yellow', { r: 0.075, cast: false, plain: true }), glow = s.glow('hot', 2, { opacity: 0.4 }); root.add(el.mesh, path.bodies.mesh, path.joints.mesh, run.mesh, glow); let q = null, R = 0;
  const L = s.label('', () => root.visible && [-0.22, Y - 0.1, 0.1], { side: 'left' }), Rr = s.label('', () => root.visible && [0.22, Y - 0.1, 0.1], { side: 'right' }); s.label('other wire: 10,000 volts away', () => root.visible && [-2.1, Y2 + 0.08, 0], { side: 'top', plain: true }); s.label('pole: joined to the ground, 0 volts', () => root.visible && [PX, 0.7, -0.3], { side: 'bottom', plain: true });
  s.anchor('perch', () => root.visible && [0.17, Y + 0.12, 0.1]); s.anchor('left', () => root.visible && [-0.17, Y + 0.06, 0.1]); s.anchor('right', () => root.visible && [0.17, Y + 0.06, 0.1]); s.anchor('insulator', () => root.visible && [PX, Y + 0.2, 0.13]); s.anchor('wing', () => root.visible && q && q.end); s.anchor('wirebit', () => root.visible && [0, Y, 0.06]);
  return {
    root,
    refresh() {
      R = p.load * 0.3e-3 * 0.05; let U = R; const on = p.touch !== 'one'; if (on) U = p.touch === 'two' ? 10000 : 5800; wing.visible = on; folded.visible = !on; wing.rotation.set(0, p.touch === 'two' ? 0 : 0.26, p.touch === 'two' ? 1.3 : 0.12); wing.scale.setScalar(p.touch === 'two' ? 0.87 : 1); b.position.y = Y + 0.62; root.updateWorldMatrix(true, true); const tip = wing.localToWorld(new THREE.Vector3(1.5, 0.02, 0)); path.show(on); glow.visible = on; if (on) { const body = new THREE.Vector3(0, Y + 0.62, 0.3), pts = [[0.17, Y, 0.08], [0.17, Y + 0.36, 0.1], [body.x + 0.1, body.y, body.z], [(body.x + tip.x) / 2, (body.y + tip.y) / 2 + 0.08, (tip.z + 0.2) / 2], [tip.x, tip.y, tip.z + 0.05]]; if (p.touch === 'pole') pts.push([PX - 0.18, tip.y, -0.44], [PX - 0.18, 0.05, -0.44]); else pts.push([tip.x, Y2, 0.05]); path.set(pts); q = track(THREE, pts); q.end = tip.clone(); glow.position.copy(tip); } else q = null;
      const I = U / 10000; L.set(p.touch === 'one' ? '10,000 V' : ''); Rr.set(p.touch === 'one' ? `${fmt(R * 1000, 1)} thousandths less` : ''); L.show(p.touch === 'one'); Rr.show(p.touch === 'one'); s.read('a', on ? 'The bird joins two different voltages' : 'Both feet at the same voltage'); s.read('b', on ? `${fmt(U, 0)} volts across the bird` : `${fmt(R, 4)} volts from foot to foot`); s.read('c', on ? `About ${fmt(I, 1)} amperes through the body: deadly` : 'Next to nothing flows through the bird');
    },
    update(dt, t) {
      const a = (0.02 + p.load / 900) * Math.sin(t * 5); for (let i = 0; i < N; i++) { const x = -6.4 + (i / N) * 12.8; el.at(i, x + a, Y, 0.045); el.at(N + i, x - a, Y2, 0.045); } el.done(); for (let i = 0; i < 14; i++) { if (!q) { run.hide(i); continue; } const v = q.at((i / 14) * q.len + 0.25 * q.len * Math.sin(t * 2.5) + q.len); run.at(i, v.x, v.y, v.z + 0.03); } run.done(); if (q) glow.material.opacity = 0.35 + 0.1 * Math.sin(t * 4); b.position.y = Y + 0.62 + (q ? 0 : 0.012 * Math.sin(t * 2)); head.rotation.y = q ? 0 : 0.5 * Math.sin(t * 0.8);
    },
  };
}
