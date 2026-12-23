// Electric circuits: a battery with two bulbs (in one loop or on two branches), a house cut open, and a
// bird on a power line. All currents follow from Ohm's law. Power line: 10,000 V between two wires,
// 5,800 V to the ground, 0.3 Ω per kilometre of wire; bird about 10,000 Ω from wing to foot.
import { fmt, clamp } from '../kit.js';
import { battery, bed, bird as robin, bulb, chair, fridge, switchKey, table, washingMachine } from '../sim/props.js';

const RA = 10, ROOMS = ['Bedroom', 'Bathroom', 'Living room', 'Kitchen'];

export default {
  id: 'circuits',
  label: 'A battery, a switch and two glowing bulbs joined by copper wire; blue electrons move round the loop',
  shadow: 7,
  views: {
    home: { from: [0.6, 5, 7.9], at: [0, 0.5, 0] },
    lampB: { from: [1.6, 2.6, 3.4], at: [0.95, 0.7, -1.4] },
    house: { from: [1.2, 3.8, 11.8], at: [0, 2.6, 0] },
    bird: { from: [-0.6, 3.3, 9], at: [0.3, 2.5, 0] },
    feet: { from: [-0.3, 2.95, 4.4], at: [0, 2.5, 0] },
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
  readouts: { a: 'Now', b: { loop: 'Power', house: 'Voltage', bird: 'Voltage' }, c: { loop: 'Result', house: 'Result', bird: 'Current' } },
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
  const { p, THREE } = s, root = s.add(s.group()), Y = 0.34, X = 3, Z = 1.55, N = 30; root.add(table(s, { w: 7.6, d: 4.7, h: 0.16, y: 0.16 }));
  const cell = battery(s, { h: 1.7, r: 0.3 }); cell.rotation.z = -Math.PI / 2; cell.position.set(-0.85, 0.47, Z); root.add(cell);
  // Tray with two spring clips for the battery.
  root.add(s.box(2.1, 0.06, 0.74, 'black', { at: [0, 0.19, Z], r: 0.02 }), ...[-1, 1].flatMap((k) => [s.box(2.1, 0.2, 0.05, 'black', { at: [0, 0.27, Z + k * 0.35], r: 0.02 }), s.box(0.035, 0.42, 0.34, 'copper', { at: [k * 0.9, 0.42, Z] }), s.box(0.16, 0.035, 0.24, 'copper', { at: [k * 0.98, 0.33, Z] })]));
  const mk = () => { const g = s.group(s.lathe([[0, 0], [0.33, 0], [0.35, 0.02], [0.35, 0.07], [0.31, 0.1], [0.22, 0.12], [0.2, 0.2], [0.185, 0.2], [0.185, 0.12], [0, 0.12]], 'black', { rough: 0.35, seg: 64 }), s.cyl(0.178, 0.08, 'gold', { at: [0, 0.19, 0], open: true, side: 'double' }), ...[-1, 1].map((k) => s.group(s.cyl(0.05, 0.12, 'gold', { at: [k * 0.27, 0.13, 0] }), s.cyl(0.07, 0.05, 'gold', { at: [k * 0.27, 0.2, 0] })))), b = bulb(s, { size: 0.95 }); b.position.y = 0.08; g.add(b); g.lamp = b; g.position.y = 0.16; root.add(g); return g; }, A = mk(), B = mk(), lever = switchKey(s, { l: 1.32, angle: 0.95 }); lever.rotation.y = Math.PI / 2; lever.position.set(-X, 0.17, 0.62); root.add(lever); // its two screws are at z = 1.17 and 0.07
 
  const wires = Array.from({ length: 4 }, () => { const r = s.rope(8, 'copper', { r: 0.045 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), el = s.many('ball', N * 2, 'accent', { r: 0.078, cast: false }); root.add(el.mesh); let T = [], I = [0, 0], F = [0, 0], open = 0, clock = 0; const zA = -0.15; s.onClick(lever, () => s.set('cut', p.cut === 'switch' ? 'none' : 'switch'));
  const tag = (get, tone) => s.label('', () => root.visible && get(), { side: 'top', tone }), par = () => p.wiring === 'parallel', L0 = tag(() => [2.45, Y + 0.05, Z]), L1 = tag(() => (par() ? [-1.9, Y + 0.05, zA] : [0, Y + 0.05, -Z])), L2 = tag(() => (par() ? [1.9, Y + 0.05, -Z] : [2.5, Y + 0.05, -Z]));
  const nameA = s.label('A', () => root.visible && [A.position.x, 1.42, A.position.z], { side: 'top', plain: true }), nameB = s.label('B', () => root.visible && [B.position.x, 1.42, B.position.z], { side: 'top', plain: true });
  s.anchor('cell', () => root.visible && [0.3, 0.72, Z]); s.anchor('bulbB', () => root.visible && [B.position.x + 0.2, 0.75, B.position.z + 0.2]); s.anchor('bulbA', () => root.visible && [A.position.x - 0.2, 0.9, A.position.z + 0.2]); s.anchor('before', () => root.visible && [par() ? -1 : 0, Y, -Z]); s.anchor('after', () => root.visible && [par() ? 1.2 : 2.3, Y, -Z]); s.anchor('gap', () => root.visible && (p.cut === 'switch' ? [-X, Y + 0.4, 0.4] : [B.position.x, 0.85, B.position.z])); s.anchor('branch', () => root.visible && [-X, Y, zA]);
  return {
    root,
    refresh() {
      const P = par(), dead = p.cut === 'bulb', off = p.cut === 'switch'; if (P) { A.position.set(-0.75, 0.16, zA); B.position.set(0.75, 0.16, -Z); } else { A.position.set(-1.35, 0.16, -Z); B.position.set(1.35, 0.16, -Z); }
      const base = [[-0.85, Y, Z], [-X, Y, Z], [-X, Y, -Z], [X, Y, -Z], [X, Y, Z], [0.85, Y, Z]], inner = [[-0.85, Y, Z], [-X, Y, Z], [-X, Y, zA], [X, Y, zA], [X, Y, Z], [0.85, Y, Z]]; wires[0].set([[-0.85, Y, Z], [-X, Y, Z], [-X, Y, 1.17]]); wires[1].set([[-X, Y, 0.07], [-X, Y, -Z], [X, Y, -Z], [X, Y, Z], [0.85, Y, Z]]); wires[2].show(P); if (P) wires[2].set([[-X, Y, zA], [X, Y, zA]]); wires[3].show(false); const close = [[0.85, Y, Z], [-0.85, Y, Z]]; T = P ? [track(THREE, [...inner, ...close.slice(1)]), track(THREE, [...base, ...close.slice(1)])] : [track(THREE, [...base, ...close.slice(1)])];
      if (P) I = off ? [0, 0] : [p.volts / RA, dead ? 0 : p.volts / p.rb]; else { const i = off || dead ? 0 : p.volts / (RA + p.rb); I = [i, i]; } const VA = I[0] * RA, VB = I[1] * p.rb, show = (w) => clamp((w / 7) ** 0.75, 0, 1.15); A.lamp.light(show(I[0] * VA)); B.lamp.light(show(I[1] * VB)); const amp = (i) => `${fmt(i, 2)} A`; L0.set(`${P ? 'together ' : ''}${amp(P ? I[0] + I[1] : I[0])}`); L1.set(amp(I[0])); L2.set(amp(I[1])); nameA.set(`A · ${fmt(VA, 1)} V`); nameB.set(dead ? 'B · burnt out' : `B · ${fmt(VB, 1)} V`);
      s.read('a', I[0] + I[1] === 0 ? 'The loop is broken: nothing flows' : P ? 'Two branches, each with its own current' : 'One loop, the same current everywhere'); s.read('b', `Bulb A ${fmt(I[0] * VA, 1)} W, bulb B ${fmt(I[1] * VB, 1)} W`); s.read('c', dead ? (P ? 'B is dark, A shines on' : 'B is dead, and A goes dark too') : off ? 'Both bulbs are dark' : 'Both bulbs glow');
    },
    update(dt) {
      const goal = p.cut === 'switch' ? 1 : 0; open += (goal - open) * Math.min(1, dt * 8); lever.close(1 - open); for (const k of [0, 1]) { F[k] += I[k] * 1.5 * dt; const q = T[k]; for (let i = 0; i < N; i++) { if (!q) { el.hide(k * N + i); continue; } const v = q.at(F[k] + (i * q.len) / N); if (v.z > Z - 0.01 && Math.abs(v.x) < 0.8) el.hide(k * N + i); else el.at(k * N + i, v.x, v.y + 0.035, v.z + (T[1] && (v.x < -X + 0.01 || v.z > Z - 0.01) ? (k ? 0.03 : -0.03) : 0)); } } el.done();
    },
  };
}

// ---------- 2. a house cut open ----------

function homes(s) {
  const { p, THREE } = s, root = s.add(s.group()), W = 5.6, H = 1.85, D = 1.9; root.visible = false; const C = [[-1.4, 1], [1.4, 1], [-1.4, 0], [1.4, 0]], lit = new THREE.Color('#fdf0cb'), dark = new THREE.Color('#7d828c');
  // A doll's house: brick outer walls, plastered inside, boards on the floors, a tiled roof on rafters, a chimney, a lawn.
  root.add(s.box(W + 1.9, 0.1, D + 1.6, 'grass', { at: [0, -0.05, 0.15], texSize: 1.2 }), s.box(W + 0.4, 0.14, D + 0.12, 'concrete', { at: [0, 0.03, 0] }), ...[0, 1, 2].map((i) => s.box(W, 0.12, D, i === 2 ? 'plaster' : 'planks', { at: [0, 0.06 + i * H, 0] })), s.box(0.09, H * 2, D, 'plaster', { at: [0, H + 0.06, 0] }), ...[-1, 1].flatMap((k) => [s.box(0.05, H * 2, D, 'plaster', { at: [k * (W / 2 - 0.02), H + 0.06, 0] }), s.box(0.15, H * 2 + 0.06, D, 'bricks', { at: [k * (W / 2 + 0.08), H + 0.06, 0], texSize: 0.8, r: 0 })]));
  const RY = 2 * H + 0.12, RW = W / 2 + 0.55, RH = 1.35, tilt = Math.atan2(RH, RW), SL = Math.hypot(RW, RH); root.add(s.extrude([[-W / 2 - 0.1, 0], [W / 2 + 0.1, 0], [0, RH * ((W / 2 + 0.1) / RW)]], 0.1, 'bricks', { at: [0, RY, -D / 2 + 0.05], texSize: 0.8 }), ...[-1, 1].flatMap((k) => [s.box(SL, 0.07, D + 0.2, 'tiles', { at: [(k * RW) / 2, RY + RH / 2 + 0.05, 0], rot: [0, 0, -k * tilt], texSize: 0.75, r: 0 }), s.box(SL - 0.1, 0.09, 0.09, 'darkwood', { at: [(k * RW) / 2, RY + RH / 2 - 0.04, D / 2 - 0.12], rot: [0, 0, -k * tilt] }), s.box(0.06, 0.9, 0.08, 'darkwood', { at: [k * 0.9, RY + 0.42, D / 2 - 0.12] })]), s.box(1.86, 0.07, 0.08, 'darkwood', { at: [0, RY + 0.8, D / 2 - 0.12] }), s.cyl(0.07, D + 0.22, 'tiles', { at: [0, RY + RH + 0.08, 0], rot: [Math.PI / 2, 0, 0], tex: false }), s.box(0.36, 0.95, 0.4, 'bricks', { at: [1.5, RY + 1.05, -0.3], texSize: 0.7, r: 0 }), s.box(0.44, 0.08, 0.48, 'concrete', { at: [1.5, RY + 1.55, -0.3] }));
  const rooms = C.map(([x, f]) => { const w = s.box(W / 2, H, 0.08, '#ffffff', { at: [x, H * f + H / 2 + 0.06, -D / 2 + 0.03], tex: 'plaster', texSize: 0.8, r: 0 }); w.material = w.material.clone(); root.add(w); const g = s.group(), b = bulb(s, { size: 0.72 }); b.rotation.z = Math.PI; g.add(b, s.cyl(0.14, 0.12, 'white', { at: [0, -0.08, 0], top: 0.09, rough: 0.35 }), s.cyl(0.013, 0.2, 'black', { at: [0, 0.06, 0] }), s.cyl(0.08, 0.035, 'white', { at: [0, 0.14, 0] })); g.position.set(x, H * (f + 1) - 0.2, 0.05); root.add(g); g.lamp = b; g.wall = w; return g; });
  // Furniture at 0.7 units to the metre.
  const F0 = 0.12, F1 = H + 0.12, M = 0.7, put = (o, x, y, z, turn = 0) => { o.position.set(x, y, z); o.rotation.y = turn; root.add(o); return o; }, small = (o, k = M) => { o.scale.multiplyScalar(k); return o; }, soft = { r: 0.05, tex: 'fabric', texSize: 0.3 };
  put(small(bed(s, { l: 2, cover: 'accent' })), -1.75, F1, -0.45); put(s.group(s.box(0.34, 0.34, 0.3, 'wood', { at: [0, 0.17, 0] }), s.box(0.28, 0.12, 0.02, 'darkwood', { at: [0, 0.22, 0.155] }), s.ball(0.015, 'gold', { at: [0, 0.22, 0.17] })), -2.55, F1, 0.15); put(s.box(0.66, 1.2, 0.34, 'darkwood', { at: [0, 0.6, 0] }), -0.45, F1, -0.72); for (const k of [-1, 1]) put(s.box(0.29, 1.08, 0.02, 'wood'), -0.45 + k * 0.155, F1 + 0.61, -0.545); root.add(s.box(0.7, 0.55, 0.03, 'white', { at: [-1.75, F1 + 0.98, -D / 2 + 0.085] }), s.box(0.6, 0.45, 0.02, 'sky', { at: [-1.75, F1 + 0.98, -D / 2 + 0.1] }));
  // Bathroom: tub with a tap, basin with a mirror, tiles on the wall, washing machine.
  root.add(s.box(W / 2 - 0.12, 0.95, 0.03, 'ice', { at: [1.4, F1 + 0.47, -D / 2 + 0.085], rough: 0.25 }), ...[0.24, 0.48, 0.72, 0.95].map((y) => s.box(W / 2 - 0.12, 0.012, 0.012, 'white', { at: [1.4, F1 + y, -D / 2 + 0.103], r: 0, cast: false })), ...Array.from({ length: 11 }, (_, i) => s.box(0.012, 0.95, 0.012, 'white', { at: [0.22 + i * 0.236, F1 + 0.47, -D / 2 + 0.103], r: 0, cast: false })));
  put(s.group(s.sculpt([{ ball: [0, 0.3, 0], r: [0.66, 0.3, 0.3] }, { ball: [0, 0.42, 0], r: [0.58, 0.34, 0.235], cut: true, melt: 0.01 }, { ball: [0, 8.4, 0], r: 8, cut: true, melt: 0.01 }], 'white', { cell: 0.026, melt: 0.02, rough: 0.2 }), s.ring(0.29, 0.022, 'white', { at: [0, 0.4, 0], rot: [Math.PI / 2, 0, 0], rough: 0.2 }), ...[-0.42, 0.42].flatMap((x) => [-0.16, 0.16].map((z) => s.ball(0.045, 'gold', { at: [x, 0.04, z] }))), s.tube([[0.5, 0.42, -0.24], [0.5, 0.62, -0.24], [0.5, 0.64, -0.14], [0.5, 0.58, -0.1]], 0.02, 'steel')), 0.95, F1, -0.3).children[1].scale.set(2.16, 0.92, 1);
  put(s.group(s.box(0.5, 0.08, 0.34, 'white', { at: [0, 0.56, 0], r: 0.03, rough: 0.2 }), s.cyl(0.05, 0.52, 'white', { at: [0, 0.26, -0.03] }), s.tube([[0, 0.6, -0.12], [0, 0.72, -0.12], [0, 0.7, -0.02]], 0.014, 'steel'), s.cyl(0.21, 0.02, 'glass', { at: [0, 1.12, -0.16], rot: [Math.PI / 2, 0, 0], rough: 0.1 }), s.ring(0.21, 0.02, 'steel', { at: [0, 1.12, -0.15] })), 1.95, F1, -0.65); put(small(washingMachine(s)), 2.5, F1, -0.55);
  // Living room: sofa, rug, a low table and the television. Kitchen: units with hob and sink, fridge, a table for two.
  put(s.group(s.box(1.25, 0.2, 0.56, 'leaf', { at: [0, 0.2, 0], ...soft }), s.box(1.25, 0.4, 0.17, 'leaf', { at: [0, 0.4, -0.23], ...soft }), ...[-1, 1].flatMap((k) => [s.box(0.15, 0.32, 0.56, 'leaf', { at: [k * 0.61, 0.28, 0], ...soft }), s.box(0.5, 0.1, 0.42, 'green', { at: [k * 0.27, 0.34, 0.05], ...soft })])), -1.95, F0, -0.5); put(s.cyl(0.62, 0.015, 'sand', { tex: 'fabric' }), -1.6, F0 + 0.005, 0.38); put(small(table(s, { w: 0.9, d: 0.5, y: 0.4, legs: 0.36, h: 0.05 })), -1.6, F0, 0.38);
  put(s.group(s.box(0.8, 0.26, 0.3, 'wood', { at: [0, 0.13, 0] }), s.box(0.72, 0.43, 0.03, 'black', { at: [0, 0.54, 0], r: 0.01 }), s.box(0.68, 0.39, 0.01, 'deep', { at: [0, 0.54, 0.018], glow: 0.25 }), s.box(0.2, 0.06, 0.12, 'black', { at: [0, 0.29, 0] })), -0.55, F0, -0.68);
  put(s.group(s.box(1.35, 0.6, 0.42, 'white', { at: [0, 0.3, 0] }), s.box(1.39, 0.045, 0.45, 'darkwood', { at: [0, 0.62, 0] }), ...[-0.45, 0, 0.45].map((x) => s.box(0.41, 0.5, 0.015, 'bone', { at: [x, 0.31, 0.215] })), ...[-0.45, 0, 0.45].map((x) => s.box(0.1, 0.015, 0.02, 'steel', { at: [x, 0.51, 0.23] })), s.box(0.4, 0.015, 0.32, 'black', { at: [-0.42, 0.65, 0], rough: 0.1 }), ...[-0.52, -0.32].map((x) => s.ring(0.065, 0.006, 'red', { at: [x, 0.66, 0], rot: [Math.PI / 2, 0, 0], cast: false })), s.box(0.36, 0.012, 0.26, 'steel', { at: [0.3, 0.645, 0] }), s.tube([[0.3, 0.64, -0.16], [0.3, 0.84, -0.16], [0.3, 0.84, -0.02]], 0.014, 'steel'), ...[-0.45, 0.1].map((x) => s.box(0.52, 0.42, 0.24, 'white', { at: [x, 1.25, -0.08] }))), 0.98, F0, -0.66); put(small(fridge(s)), 2.4, F0, -0.62); put(small(table(s, { w: 0.9, d: 0.7, y: 0.72, legs: 0.68, h: 0.05 })), 1.75, F0, 0.35); put(small(chair(s, { seat: 'red' })), 1.2, F0, 0.35, Math.PI / 2); put(small(chair(s, { seat: 'red' })), 2.3, F0, 0.35, -Math.PI / 2);
  root.add(s.box(0.24, 0.72, 0.72, 'zinc', { at: [-W / 2 - 0.27, 1.12, 0.3], r: 0.03 }), s.box(0.03, 0.62, 0.62, 'white', { at: [-W / 2 - 0.4, 1.12, 0.3] }), ...[0, 1, 2, 3, 4].map((i) => s.group(s.box(0.1, 0.2, 0.026, 'black', { at: [-W / 2 - 0.34 + i * 0.045, 1.2, 0.665] }), s.box(0.018, 0.05, 0.02, 'orange', { at: [-W / 2 - 0.36 + i * 0.045, 1.22, 0.69] }))), s.tube([[-W / 2 - 0.27, 0.8, 0.3], [-W / 2 - 0.27, 0, 0.3]], 0.05, 'zinc', { seg: 1 })); // fuse box with its breakers, and the cable from the street
  const ropes = Array.from({ length: 10 }, (_, i) => { const r = s.rope(10, i < 5 ? 'brown' : 'blue', { r: 0.03 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), N = 90, el = s.many('ball', N, 'accent', { r: 0.055, cast: false }); root.add(el.mesh); let T = [], on = [];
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
  // Pole with a steel arm at each wire, a brown porcelain insulator below it, and the earth wire that runs down to the ground.
  const insulator = (y) => s.group(s.box(0.1, 0.1, 0.86, 'zinc', { at: [PX, y + 0.52, -0.24] }), s.tube([[PX, y + 0.47, -0.05], [PX, y + 0.2, -0.56]], 0.03, 'zinc', { seg: 1 }), s.cyl(0.03, 0.16, 'steel', { at: [PX, y + 0.46, 0] }), s.lathe([[0, 0.08], [0.05, 0.08], [0.06, 0.12], [0.13, 0.115], [0.135, 0.13], [0.06, 0.17], [0.06, 0.2], [0.155, 0.195], [0.16, 0.21], [0.06, 0.25], [0.06, 0.28], [0.13, 0.275], [0.135, 0.29], [0.07, 0.34], [0.05, 0.39], [0, 0.39]], '#7a3b26', { at: [PX, y, 0], rough: 0.18 }), s.box(0.2, 0.05, 0.1, 'zinc', { at: [PX, y + 0.055, 0] }));
  root.add(...[Y, Y2].map((y) => s.cyl(0.055, 13, 'steel', { at: [0, y, 0], rot: [0, 0, Math.PI / 2] })), s.cyl(0.19, 5.3, 'concrete', { at: [PX, 2.65, -0.62], top: 0.13 }), s.cone(0.14, 0.14, 'zinc', { at: [PX, 5.36, -0.62] }), insulator(Y), insulator(Y2), s.box(0.045, 4.9, 0.045, 'copper', { at: [PX - 0.19, 2.45, -0.5] }), ...[0.6, 1.8, 3.1, 4.4].map((y) => s.ring(0.185 - y * 0.011, 0.016, 'zinc', { at: [PX, y, -0.62], rot: [Math.PI / 2, 0, 0] })), s.cyl(3.4, 0.08, 'grass', { at: [0.4, 0.0, -0.4], texSize: 1.3 }), ...[[-1.6, -1.6, 0.26, 2], [-1.1, -1.9, 0.2, 5], [2.9, -1.3, 0.22, 3]].map(([x, z, r, seed]) => s.blob(r, 'leaf', { seed, bump: 0.22, at: [x, r * 0.7, z] })));
  // The bird of the shared models, sitting upright, on two legs of its own that hold the wire. When it touches something it spreads its wings.
  const SIZE = 3.5, sit = robin(s, { size: SIZE, name: 'blue' }), b = s.group(sit); sit.rotation.set(0, -Math.PI / 2, 0.24, 'YXZ'); sit.position.set(0, 0.05, -0.06); const breast = s.ball(1, 'bone', { at: [0, 0.07, 0.27], rough: 0.85 }); breast.scale.set(0.235, 0.33, 0.27); b.add(breast); b.position.set(0, Y + 0.62, 0); root.add(b); const wingOf = sit.children.filter((c) => c.isGroup)[1], claw = (x) => s.group(s.loft([{ at: [x * 0.8, Y + 0.5, 0.0], r: 0.075 }, { at: [x * 0.95, Y + 0.34, 0.02], r: 0.035 }, { at: [x, Y + 0.2, 0.0], r: 0.022 }, { at: [x, Y + 0.075, 0.0], r: 0.024 }], 'orange', { seg: 12 }), ...[-0.06, 0, 0.06].map((d) => s.ring(0.078, 0.021, 'orange', { at: [x + d, Y, 0], rot: [0, Math.PI / 2 - d * 4, -0.5], arc: 3.6, seg: 24 })), s.ring(0.078, 0.02, 'orange', { at: [x, Y, 0], rot: [0, Math.PI / 2, 2], arc: 2.2, seg: 20 })); root.add(claw(-0.17), claw(0.17));
  // Tip of the wing in its own frame: the corner farthest from the shoulder.
  const tipAt = new THREE.Vector3(), rest = wingOf.quaternion.clone(); sit.fold(false); sit.flap(0); { const v = new THREE.Vector3(); wingOf.updateMatrixWorld(true); wingOf.traverse((m) => { const q = m.isMesh && m.geometry.attributes.position; if (q) for (let i = 0; i < q.count; i++) { wingOf.worldToLocal(m.localToWorld(v.fromBufferAttribute(q, i))); if (v.length() > tipAt.length()) tipAt.copy(v); } }); }
  const reach = (to) => { wingOf.quaternion.copy(rest); wingOf.scale.setScalar(1); sit.updateMatrixWorld(true); const goal = sit.worldToLocal(to.clone()).sub(wingOf.position); wingOf.quaternion.setFromUnitVectors(tipAt.clone().normalize(), goal.clone().normalize()); wingOf.scale.setScalar(goal.length() / tipAt.length()); };
  const N = 60, el = s.many('ball', N * 2, 'accent', { r: 0.06, cast: false }), path = s.rope(12, 'hot', { r: 0.045, cast: false, plain: true }), run = s.many('ball', 14, 'yellow', { r: 0.075, cast: false, plain: true }), glow = s.glow('hot', 2, { opacity: 0.4 }); root.add(el.mesh, path.bodies.mesh, path.joints.mesh, run.mesh, glow); let q = null, R = 0;
  const L = s.label('', () => root.visible && [-0.22, Y - 0.1, 0.1], { side: 'left' }), Rr = s.label('', () => root.visible && [0.22, Y - 0.1, 0.1], { side: 'right' }); s.label('other wire: 10,000 volts away', () => root.visible && [-2.1, Y2 + 0.08, 0], { side: 'top', plain: true }); s.label('pole: joined to the ground, 0 volts', () => root.visible && [PX, 0.7, -0.3], { side: 'bottom', plain: true });
  s.anchor('perch', () => root.visible && [0.17, Y + 0.12, 0.1]); s.anchor('left', () => root.visible && [-0.17, Y + 0.06, 0.1]); s.anchor('right', () => root.visible && [0.17, Y + 0.06, 0.1]); s.anchor('insulator', () => root.visible && [PX, Y + 0.2, 0.13]); s.anchor('wing', () => root.visible && q && q.end); s.anchor('wirebit', () => root.visible && [0, Y, 0.06]);
  return {
    root,
    refresh() {
      R = p.load * 0.3e-3 * 0.05; let U = R; const on = p.touch !== 'one'; if (on) U = p.touch === 'two' ? 10000 : 5800; b.position.y = Y + 0.62; b.rotation.y = 0; sit.fold(!on); sit.children[3].visible = false; sit.flap(0.35); const tip = p.touch === 'two' ? new THREE.Vector3(0.95, Y2 - 0.05, 0.03) : new THREE.Vector3(PX - 0.19, Y + 0.95, -0.47); if (on) { root.updateWorldMatrix(true, true); reach(tip); } path.show(on); glow.visible = on; if (on) { const body = new THREE.Vector3(0, Y + 0.62, 0.3), pts = [[0.17, Y, 0.08], [0.17, Y + 0.36, 0.1], [body.x + 0.1, body.y, body.z], [(body.x + tip.x) / 2, (body.y + tip.y) / 2 + 0.08, (tip.z + 0.2) / 2], [tip.x, tip.y, tip.z + 0.05]]; if (p.touch === 'pole') pts.push([PX - 0.19, tip.y, -0.44], [PX - 0.19, 0.05, -0.44]); else pts.push([tip.x, Y2, 0.05]); path.set(pts); q = track(THREE, pts); q.end = tip.clone(); glow.position.copy(tip); } else q = null;
      const I = U / 10000; L.set(p.touch === 'one' ? '5,800 V' : ''); Rr.set(p.touch === 'one' ? `${fmt(R * 1000, 1)} thousandths less` : ''); L.show(p.touch === 'one'); Rr.show(p.touch === 'one'); s.read('a', on ? 'The bird joins two different voltages' : 'Both feet at the same voltage'); s.read('b', on ? `${fmt(U, 0)} volts across the bird` : `${fmt(R, 4)} volts from foot to foot`); s.read('c', on ? `About ${fmt(I, 1)} amperes through the body: deadly` : 'Next to nothing flows through the bird');
    },
    update(dt, t) {
      const a = (0.02 + p.load / 900) * Math.sin(t * 5); for (let i = 0; i < N; i++) { const x = -6.4 + (i / N) * 12.8; el.at(i, x + a, Y, 0.045); el.at(N + i, x - a, Y2, 0.045); } el.done(); for (let i = 0; i < 14; i++) { if (!q) { run.hide(i); continue; } const v = q.at((i / 14) * q.len + 0.25 * q.len * Math.sin(t * 2.5) + q.len); run.at(i, v.x, v.y, v.z + 0.03); } run.done(); if (q) glow.material.opacity = 0.35 + 0.1 * Math.sin(t * 4); b.position.y = Y + 0.62 + (q ? 0 : 0.012 * Math.sin(t * 2)); b.rotation.y = q ? 0 : 0.16 * Math.sin(t * 0.8);
    },
  };
}
