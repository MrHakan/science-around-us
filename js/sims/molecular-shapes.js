// The shapes of molecules. Shape: two to six clouds of electrons on a ball push each other apart until the pushes
// cancel (Coulomb's law; lone pairs push a little harder), and the shape follows. Polar: bent and straight molecules
// between charged plates, turned by the field and shaken by heat. Pan: the same egg in two frying pans.
// Coat: 170 water molecules on a non-stick coating or on bare metal; whether they bead up or spread comes out of the forces.
import { fmt, clamp } from '../kit.js';
import { ATOM, balloon, table } from '../sim/props.js';

// How hard two clouds push: bond–bond, lone–bond, lone–lone. Two numbers, chosen so that ammonia and water come out
// right; the shapes and angles of all the other molecules then follow.
const PUSH = [1, 1.25, 1.7];
const MOST = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 2 }; // lone pairs that still leave two atoms
// [atoms] a real molecule of each kind: name, middle atom, outer atom, shape, measured angle, dipole moment (debye), order of the bonds
const REAL = {
  '2-0': ['Carbon dioxide, CO₂', 'C', 'O', 'Straight line', 180, 0, 2], '3-0': ['Boron trifluoride, BF₃', 'B', 'F', 'Flat triangle', 120, 0, 1], '3-1': ['Sulfur dioxide, SO₂', 'S', 'O', 'Bent', 119.3, 1.63, 2],
  '4-0': ['Methane, CH₄', 'C', 'H', 'Tetrahedron', 109.5, 0, 1], '4-1': ['Ammonia, NH₃', 'N', 'H', 'Low pyramid', 106.7, 1.47, 1], '4-2': ['Water, H₂O', 'O', 'H', 'Bent', 104.5, 1.85, 1],
  '5-0': ['Phosphorus pentachloride, PCl₅', 'P', 'Cl', 'Two pyramids, base to base', 90, 0, 1], '5-1': ['Sulfur tetrafluoride, SF₄', 'S', 'F', 'See-saw', 87.8, 0.63, 1], '5-2': ['Chlorine trifluoride, ClF₃', 'Cl', 'F', 'Letter T', 87.5, 0.6, 1], '5-3': ['Xenon difluoride, XeF₂', 'Xe', 'F', 'Straight line', 180, 0, 1],
  '6-0': ['Sulfur hexafluoride, SF₆', 'S', 'F', 'Octahedron', 90, 0, 1], '6-1': ['Bromine pentafluoride, BrF₅', 'Br', 'F', 'Square pyramid', 84.8, 1.51, 1], '6-2': ['Xenon tetrafluoride, XeF₄', 'Xe', 'F', 'Flat square', 90, 0, 1],
};
const MORE = { B: ['#e5a08a', 0.34], Xe: ['#5f9ab0', 0.46], Br: ['#9c4a35', 0.44] };
// How each kind is best seen: lone pairs first, then the bonds (x to the right, y up, z to the reader).
const q3 = Math.sqrt(3) / 2;
const POSE = {
  '2-0': [[-1, 0, 0], [1, 0, 0]], '3-0': [[0, 1, 0], [-q3, -0.5, 0], [q3, -0.5, 0]], '3-1': [[0, 1, 0], [-q3, -0.5, 0], [q3, -0.5, 0]],
  '4-0': [[0, 1, 0], [-0.82, -0.33, 0.47], [0.82, -0.33, 0.47], [0, -0.33, -0.94]], '4-1': [[0, 1, 0], [-0.82, -0.33, 0.47], [0.82, -0.33, 0.47], [0, -0.33, -0.94]], '4-2': [[0, 0.58, 0.82], [0, 0.58, -0.82], [-0.79, -0.61, 0], [0.79, -0.61, 0]],
  '5-0': [[0, 1, 0], [0, -1, 0], [-0.9, 0, 0.43], [0.82, 0, 0.57], [0.08, 0, -1]], '5-1': [[0, 1, 0], [-1, 0, 0], [1, 0, 0], [0, -0.5, 0.87], [0, -0.5, -0.87]], '5-2': [[0, 0.5, 0.87], [0, 0.5, -0.87], [-1, 0, 0], [1, 0, 0], [0, -1, 0]], '5-3': [[0, 0.87, 0.5], [0, -0.87, 0.5], [0, 0, -1], [-1, 0, 0], [1, 0, 0]],
  '6-0': [[0, 1, 0], [0, -1, 0], [-0.94, 0, 0.34], [0.94, 0, -0.34], [0.34, 0, 0.94], [-0.34, 0, -0.94]], '6-1': [[0, 1, 0], [0, -1, 0], [-0.94, 0, 0.34], [0.94, 0, -0.34], [0.34, 0, 0.94], [-0.34, 0, -0.94]], '6-2': [[0, 1, 0], [0, -1, 0], [-0.94, 0, 0.34], [0.94, 0, -0.34], [0.34, 0, 0.94], [-0.34, 0, -0.94]],
};

export default {
  id: 'molecular-shapes',
  label: 'A water molecule: an oxygen atom with four clouds of electrons, two of which hold hydrogen atoms',
  shadow: 5,
  camera: { under: true },
  views: {
    home: { from: [0.4, 2.7, 7.6], at: [0, 1.85, 0] },
    ends: { from: [0.6, 2.6, 8.4], at: [0.45, 1.9, 0] },
    field: { from: [1.4, 2.9, 9.6], at: [0, 1.8, 0] },
    one: { from: [0.5, 2.5, 6], at: [0, 2, 0.6] },
    pans: { from: [0, 5.4, 8.8], at: [0, 0.1, -0.1] },
    slope: { from: [0, 3.7, 8.6], at: [0, 0.45, -0.1] },
    layers: { from: [0.7, 2.5, 7.4], at: [0.15, 0.6, 2] },
    coat: { from: [0.4, 3.2, 9], at: [0, 1.15, 0] },
    chain: { from: [-1.7, 2.3, 6.2], at: [-0.7, 0.35, 1.2] },
  },
  params: {
    mode: { label: 'Show', value: 'shape', options: [{ value: 'shape', label: 'Build a shape', view: 'home' }, { value: 'field', label: 'Charged plates', view: 'field' }, { value: 'pans', label: 'Two frying pans', view: 'pans' }, { value: 'coat', label: 'Drop, close up', view: 'coat' }] },
    clouds: { label: 'Electron clouds', min: 2, max: 6, step: 1, value: 4, hint: 'One cloud is a pair of electrons, or a double bond', when: (p) => p.mode === 'shape' },
    lone: { label: 'Clouds without an atom (lone pairs)', min: 0, max: 3, step: 1, value: 2, when: (p) => p.mode === 'shape' },
    look: { label: 'Draw them as', value: 'clouds', options: [{ value: 'clouds', label: 'Clouds' }, { value: 'balloons', label: 'Balloons' }], when: (p) => p.mode === 'shape' },
    also: { label: 'Mark', value: 'angle', options: [{ value: 'angle', label: 'Angle' }, { value: 'push', label: 'The push' }, { value: 'charge', label: 'Charged ends' }], when: (p) => p.mode === 'shape' },
    kind: { label: 'Molecule', value: 'water', options: [{ value: 'water', label: 'Water' }, { value: 'straight', label: 'Water made straight' }, { value: 'co2', label: 'Carbon dioxide' }], when: (p) => p.mode === 'field' },
    volts: { label: 'Electric field', min: 0, max: 3, step: 0.1, value: 1.5, unit: 'V/nm', digits: 1, when: (p) => p.mode === 'field' },
    tilt: { label: 'Lift the handles', min: 0, max: 40, step: 1, value: 0, unit: '°', when: (p) => p.mode === 'pans' },
    cut: { label: 'Show a cut through the coat', value: false, when: (p) => p.mode === 'pans' },
    floor: { label: 'Drop lies on', value: 'ptfe', options: [{ value: 'ptfe', label: 'Non-stick coat' }, { value: 'metal', label: 'Bare metal' }], when: (p) => p.mode === 'coat' },
  },
  actions: { shake: { label: 'Shake the clouds', primary: true }, water: 'Water', ammonia: 'Ammonia', methane: 'Methane', co2: 'Carbon dioxide', splash: 'Splash the drop flat' },
  readouts: { a: { shape: 'Molecule', field: 'Molecules', pans: 'Egg', coat: 'Surface' }, b: { shape: 'Angle', field: 'Lined up', pans: 'Slope', coat: 'Edge of the drop' }, c: { shape: 'Shape', field: 'Result', pans: 'What happens', coat: 'The water' }, d: { shape: 'Ends', field: 'Expected', pans: 'On the coat', coat: 'To pull it off' } },
  notes: {
    lonely: { title: 'A lone pair', text: 'Two electrons that hold no atom. They sit closer to the middle atom, so their cloud is wider and pushes harder.' },
    bond: { title: 'A bond', text: 'Two electrons shared with the outer atom. Their cloud reaches from atom to atom.' },
    turned: { title: 'Lined up, more or less', text: 'The field turns the molecules, heat shakes them out of line again.' },
    egg: { title: 'Egg on the coat', text: 'Its proteins find nothing to hold on to. A slope of a few degrees is enough.' },
    stuck: { title: 'Egg on steel', text: 'Hot egg white grips the metal in thousands of places while it sets.' },
    skin: { title: 'Fluorine on the outside', text: 'Green fluorine atoms wrap the dark carbon chain on all sides.' },
  },
  anchors: ['middle', 'hydrogen', 'kink', 'minus', 'plus', 'plate', 'proof', 'pit', 'coating', 'drop', 'rim', 'metal', 'weak'],

  build(s) {
    const { p } = s;
    s.ground(-0.13);
    const scenes = { shape: shape(s), field: field(s), pans: pans(s), coat: coat(s) };
    const pick = (clouds, lone) => () => { s.set('mode', 'shape'); s.set('clouds', clouds); s.set('lone', lone); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); },
        clouds: () => scenes.shape.change(), lone: () => scenes.shape.change(), look: () => scenes.shape.dress(), kind: () => scenes.field.start(), floor: () => scenes.coat.floor(), cut: () => scenes.pans.cut(),
      },
      act: { shake() { s.set('mode', 'shape'); scenes.shape.shake(); }, water: pick(4, 2), ammonia: pick(4, 1), methane: pick(4, 0), co2: pick(2, 0), splash() { s.set('mode', 'coat'); scenes.coat.start(); } },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
    };
  },
};

// ---------- clouds that push each other apart on a ball ----------

const H = 1 / 120; // seconds per step of the motion

/** Adds up the pushes of all clouds on each other; returns the energy. P, F: [[x, y, z] …], L: is it a lone pair? */
function push(P, L, F) {
  let e = 0;
  const n = P.length;
  for (let i = 0; i < n; i++) F[i][0] = F[i][1] = F[i][2] = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = P[i], b = P[j], x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], r = Math.max(0.05, Math.hypot(x, y, z)), w = PUSH[(L[i] ? 1 : 0) + (L[j] ? 1 : 0)], f = w / (r * r * r);
    e += w / r;
    F[i][0] += f * x; F[i][1] += f * y; F[i][2] += f * z; F[j][0] -= f * x; F[j][1] -= f * y; F[j][2] -= f * z;
  }
  return e;
}
const blank = (n) => Array.from({ length: n }, () => [0, 0, 0]);
function move(P, V, L, F, steps) {
  let e = 0;
  for (let q = 0; q < steps; q++) {
    e = push(P, L, F);
    for (let i = 0; i < P.length; i++) {
      // Only the part of the push along the ball moves a cloud: the middle atom holds on to it.
      const a = P[i], v = V[i], f = F[i], d = a[0] * f[0] + a[1] * f[1] + a[2] * f[2];
      for (let k = 0; k < 3; k++) { v[k] += (11 * (f[k] - d * a[k]) - 4.6 * v[k]) * H; a[k] += v[k] * H; }
      const l = Math.hypot(a[0], a[1], a[2]); a[0] /= l; a[1] /= l; a[2] /= l;
    }
  }
  return e;
}
/** Where these clouds come to rest: { P, e }. */
export function settle(from, L) { const P = from.map((v) => [...v]), e = move(P, blank(P.length), L, blank(P.length), 1100); return { P, e }; }
const lowest = new Map();
/** The best rest position of all: the lowest energy of a dozen random starts. */
export function best(n, lone) {
  const key = `${n}-${lone}`;
  if (!lowest.has(key)) {
    let seed = 77, top = Infinity; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5, L = Array.from({ length: n }, (_, i) => i < lone);
    for (let k = 0; k < 12; k++) top = Math.min(top, settle(blank(n).map(() => { const v = [rand(), rand(), rand()], l = Math.hypot(...v); return v.map((x) => x / l); }), L).e);
    lowest.set(key, top);
  }
  return lowest.get(key);
}
export const angleOf = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) * 180 / Math.PI;

function shape(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), LONG = 1.62, Y = 2;
  const mol = s.group(), V3 = THREE.Vector3, up = new V3(0, 1, 0), v = new V3(), w = new V3(), q = new THREE.Quaternion(), back = new THREE.Quaternion();
  mol.position.set(0, Y, 0); root.add(mol);
  const cloned = (m) => { m.material = m.material.clone(); return m; };
  const core = cloned(s.ball(0.5, 'red', { rough: 0.45 })); mol.add(core);
  const profile = (len, wide, sharp) => Array.from({ length: 23 }, (_, i) => { const u = i / 22; return [Math.max(0.0001, wide * Math.sin(Math.PI * u ** sharp) ** 0.8), u * len]; });
  // Six arms that point along +y of their own group: a bond with an atom at its end, a lone pair, or a balloon.
  const arms = Array.from({ length: 6 }, () => {
    const g = s.group(), stick = s.group(), atom = cloned(s.ball(1, 'white', { rough: 0.45 }));
    const bars = [-1, 0, 1].map((x) => s.cyl(0.055, LONG, 'grey', { seg: 14, at: [x * 0.1, LONG / 2, 0] })); stick.add(...bars);
    const shared = s.lathe(profile(LONG, 0.34, 1), 'blue', { opacity: 0.28, cast: false, seg: 28 }), pair = s.group(s.lathe(Array.from({ length: 27 }, (_, i) => { const u = (i / 26) * Math.PI; return [Math.max(0.0001, 0.47 * Math.sin(u) * (1 - 0.32 * Math.cos(u))), 0.7 - 0.66 * Math.cos(u)]; }), 'orange', { opacity: 0.34, cast: false, seg: 32 }), s.ball(0.085, 'orange', { at: [-0.16, 0.86, 0.1] }), s.ball(0.085, 'orange', { at: [0.16, 0.86, -0.1] }));
    atom.position.y = LONG;
    const air = s.group(balloon(s, { r: 0.5, name: 'blue' }), balloon(s, { r: 0.58, name: 'orange' }));
    air.children.forEach((b) => { b.position.y = 0.1; });
    g.add(stick, atom, shared, pair, air); mol.add(g);
    return { g, stick, bars, atom, shared, pair, air, grow: 1 };
  });
  const knot = s.ball(0.13, 'white', { rough: 0.8 }); mol.add(knot);
  const string = s.cyl(0.014, 2.6, 'white', { at: [0, Y + 1.3, 0], cast: false }); root.add(string);
  const arc = s.rope(16, 'ink', { r: 0.022, cast: false }); mol.add(arc.bodies.mesh, arc.joints.mesh);
  const pushes = arms.map(() => { const a = s.arrow('hot', { r: 0.04 }); root.add(a); return a; });
  const dipole = s.arrow('violet', { r: 0.055 }); root.add(dipole);
  const tail = s.cyl(0.13, 0.05, 'violet', { cast: false }); root.add(tail); // the plus sign at the tail, as chemists draw it
  const tag = s.label('', () => root.visible && arcOn && mol.localToWorld(v.copy(mid).multiplyScalar(1.05)), { side: 'center', priority: 3 });
  s.label('slightly +', () => root.visible && dipole.visible && ends.a, { side: 'bottom', tone: 'hot' }); s.label('slightly −', () => root.visible && dipole.visible && ends.b, { side: 'top', tone: 'cold' });
  s.label('the charges cancel', () => root.visible && p.also === 'charge' && !dipole.visible && p.look === 'clouds' && [0, Y - 2.15, 0], { side: 'center', plain: true });

  let P = [[1, 0, 0]], V = blank(1), L = [false], F = blank(6), goal = new THREE.Quaternion(), pose = new THREE.Quaternion(), pairIds = [0, 0], arcOn = false, clock = 1, real = REAL['4-2'], polar = new V3();
  const mid = new V3(), ends = { a: new V3(), b: new V3() };
  const count = () => { const n = Math.round(p.clouds); return [n, Math.min(MOST[n], Math.round(p.lone))]; };
  const dir = () => { const x = [rand.gauss(), rand.gauss(), rand.gauss()], l = Math.hypot(...x) || 1; return x.map((k) => k / l); };
  const quatOf = (A, B) => { // the turn that brings the pair of directions A onto the pair B
    const basis = ([a, b]) => { const x = new V3(...a), z = new V3().crossVectors(x, new V3(...b)).normalize(), y = new V3().crossVectors(z, x); return new THREE.Matrix4().makeBasis(x, y, z); };
    return new THREE.Quaternion().setFromRotationMatrix(basis(B).multiply(basis(A).transpose()));
  };
  /** Turns the finished shape so that it is seen from its best side (the pushes do not care which way it points). */
  function face(end, key, lone) {
    const C = POSE[key], n = C.length, turned = new V3();
    if (n === 2) return new THREE.Quaternion().setFromUnitVectors(new V3(...end[0]), new V3(...C[0]));
    const b = [1, 2, 3].find((i) => Math.abs(angleOf(C[0], C[i]) - 90) < 60);
    let top = -Infinity, out = goal;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j || L[i] !== (0 < lone) || L[j] !== (b < lone) || Math.abs(angleOf(end[i], end[j]) - 90) > 60) continue;
      const turn = quatOf([end[i], end[j]], [C[0], C[b]]);
      let sum = 0;
      for (let k = 0; k < n; k++) { turned.set(...end[k]).applyQuaternion(turn); let near = -1; for (let m = 0; m < n; m++) if ((m < lone) === L[k]) near = Math.max(near, turned.x * C[m][0] + turned.y * C[m][1] + turned.z * C[m][2]); sum += near; }
      // Among equal fits take the one that needs the smallest turn from here.
      sum += Math.abs(turn.dot(pose)) * 0.02;
      if (sum > top) { top = sum; out = turn; }
    }
    return out;
  }
  /** New set of clouds from a start that ends in the best shape, not in a second-best one. */
  function begin(make) {
    const [n, lone] = count(), key = `${n}-${lone}`, low = best(n, lone);
    let from, end;
    for (let k = 0; k < 40; k++) { from = make(n, lone); end = settle(from, L); if (end.e < low + 0.004) break; }
    P = from; V = blank(n); goal = face(end.P, key, lone);
    real = REAL[key];
    // The angle that is marked: the smallest one between two bonds, on the side of the reader.
    const T = end.P.map((x) => new V3(...x).applyQuaternion(goal)); let small = 999, near = -9; pairIds = [0, 0];
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (!L[i] && !L[j]) small = Math.min(small, angleOf(end.P[i], end.P[j]));
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (!L[i] && !L[j] && angleOf(end.P[i], end.P[j]) < small + 1.5) { const z = T[i].z + T[j].z + (T[i].y + T[j].y) * 0.1; if (z > near) { near = z; pairIds = [j, i]; } }
    // Which way the charge is shifted: towards the outer atoms if they pull harder, otherwise towards the middle.
    polar.set(0, 0, 0); T.forEach((x, i) => { if (!L[i]) polar.add(x); });
    if (real[5] && ['H'].includes(real[2])) polar.negate();
    polar.normalize();
    dress();
  }
  function dress() {
    const n = P.length, air = p.look === 'balloons', [, a, b, , , , order] = real, look = (el) => ATOM[el] || MORE[el] || ATOM.X;
    mol.scale.setScalar(n > 4 ? 0.84 : 1);
    core.visible = !air; knot.visible = string.visible = air;
    core.material.color.set(look(a)[0]); core.scale.setScalar(look(a)[1] / 0.32 * 0.82);
    arms.forEach((m, i) => {
      m.g.visible = i < n; if (i >= n) return;
      m.stick.visible = !L[i] && !air; m.bars.forEach((x, k) => { x.visible = order === 2 ? k !== 1 : k === 1; });
      m.atom.visible = !L[i] && !air; m.atom.material.color.set(look(b)[0]); m.atom.scale.setScalar(look(b)[1] * (b === 'H' ? 1.25 : 1.05));
      m.shared.visible = !L[i] && !air; m.pair.visible = L[i] && !air; m.air.visible = air; m.air.children[0].visible = !L[i]; m.air.children[1].visible = L[i];
      m.shared.scale.set(order === 2 ? 1.35 : 1, 1, 1);
    });
  }
  // All clouds start bunched together on one side.
  const bunch = (n, lone) => { L = Array.from({ length: n }, (_, i) => i < lone); const c = dir(); return L.map(() => { const d = dir(), x = c.map((k, i) => k + d[i] * 0.55), l = Math.hypot(...x); return x.map((k) => k / l); }); };
  const at = (i, out, r) => mol.localToWorld(out.set(...P[i]).multiplyScalar(r));

  s.anchor('lonely', () => { const i = L.findIndex((x, k) => x && P[k]); return root.visible && i >= 0 && at(i, v, 1); });
  s.anchor('bond', () => root.visible && P[pairIds[1]] && at(pairIds[1], v, 0.95));
  s.anchor('hydrogen', () => root.visible && P[pairIds[0]] && at(pairIds[0], v, LONG * 1.02));
  s.anchor('middle', () => root.visible && [-0.25, Y + 0.25, 0.4]);
  s.anchor('kink', () => root.visible && mol.localToWorld(w.copy(mid)));
  s.anchor('minus', () => root.visible && dipole.visible && ends.b); s.anchor('plus', () => root.visible && dipole.visible && ends.a);

  return {
    root, dress,
    start() { begin(bunch); pose.copy(goal); },
    change() {
      const [n, lone] = count();
      if (n === P.length && lone === L.filter(Boolean).length) return;
      if (!root.visible) return;
      // Keep the clouds that are there; the new one squeezes in anywhere.
      const old = P.map((x) => [...x]), was = [...L];
      begin((m, l) => {
        const list = old.slice(0, m).map((x, i) => ({ x: [...x], lone: was[i] })); while (list.length < m) list.push({ x: dir(), lone: false });
        for (let have = list.filter((x) => x.lone).length; have !== l; have += have < l ? 1 : -1) rand.pick(list.filter((x) => x.lone === have > l)).lone = have < l;
        L = list.map((x) => x.lone); return list.map(({ x }) => { const d = dir(), y = x.map((k, i) => k + d[i] * 0.12), r = Math.hypot(...y); return y.map((k) => k / r); });
      });
    },
    shake() { begin(bunch); },
    update(dt, t) {
      move(P, V, L, F, Math.max(1, Math.round(dt / H)));
      pose.slerp(goal, Math.min(1, dt * 2.4));
      // A slow sway shows that the shape is solid, not flat.
      q.setFromAxisAngle(up, s.calm ? 0.62 : 0.62 + 0.26 * Math.sin(t * 0.5)); mol.quaternion.multiplyQuaternions(q, pose); mol.updateMatrixWorld(true);
      P.forEach((x, i) => { arms[i].g.quaternion.setFromUnitVectors(up, v.set(...x)); });
      const [i, j] = pairIds, ang = i === j ? 0 : angleOf(P[i], P[j]);
      arcOn = p.also === 'angle' && i !== j && p.look === 'clouds'; arc.show(arcOn);
      v.set(...P[i]); w.set(...P[j]); mid.copy(v).add(w); if (mid.lengthSq() < 1e-3) mid.set(0, 1, 0).applyQuaternion(back.copy(pose).invert()); mid.normalize().multiplyScalar(0.98);
      if (arcOn) { const pts = []; const m2 = mid.clone().normalize(); for (let k = 0; k <= 16; k++) { const u = k / 16; const x = u < 0.5 ? v.clone().lerp(m2, u * 2) : m2.clone().lerp(w, u * 2 - 1); pts.push(x.normalize().multiplyScalar(0.98)); } arc.set(pts); }
      pushes.forEach((a, k) => {
        a.visible = false; if (p.also !== 'push' || k >= P.length) return;
        const r = p.look === 'balloons' ? 1.25 : L[k] ? 1.4 : 2.05; at(k, v, r); w.set(...F[k]).applyQuaternion(mol.quaternion); const l = w.length() || 1; a.set(v.toArray(), w.multiplyScalar((1.5 * l) / (l + 0.9) / l).add(v).toArray());
      });
      const D = real[5]; dipole.visible = tail.visible = p.also === 'charge' && D > 0 && p.look === 'clouds';
      if (dipole.visible) { // beside the molecule; its length is the measured dipole moment
        v.copy(polar).applyQuaternion(q); const len = 0.7 + D * 0.75, side = Math.abs(v.y) > 0.6 ? [2.25, Y, 0.2] : [0, Y - 1.5, 0.6];
        w.set(...side); ends.a.copy(w).addScaledVector(v, -len / 2); ends.b.copy(w).addScaledVector(v, len / 2); dipole.set(ends.a, ends.b);
        tail.position.copy(ends.a).addScaledVector(v, 0.16); tail.quaternion.setFromUnitVectors(up, v);
      }
      if ((clock += dt) > 0.1) {
        clock = 0; tag.set(`${fmt(ang, ang > 179.5 ? 0 : 1)}°`);
        s.read('a', real[0]); s.read('b', `${fmt(ang, 1)}° between bonds (real molecule: ${real[4]}°)`); s.read('c', real[3]); s.read('d', real[5] ? `One +, one − (${real[5]} debye)` : 'Not charged');
      }
    },
  };
}

// ---------- molecules between charged plates ---------- (1 unit = 0.4 nm)

function field(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), V3 = THREE.Vector3;
  const X = 2.75, HI = 3.5, D = 2.3, N = 72;
  for (const k of [-1, 1]) {
    root.add(s.box(0.14, HI, D, 'zinc', { at: [k * X, HI / 2 + 0.1, 0] }), s.box(0.5, 0.22, D * 0.5, 'darkwood', { at: [k * X, -0.01, 0] }));
    // Plus and minus signs on the inner faces, and the wires that bring the charge.
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const y = 0.55 + i * 0.86, z = -0.75 + j * 0.75, x = k * (X - 0.09), m = k < 0 ? 'hot' : 'cold'; root.add(s.box(0.03, 0.06, 0.26, m, { r: 0, at: [x, y, z], cast: false })); if (k < 0) root.add(s.box(0.03, 0.26, 0.06, m, { r: 0, at: [x, y, z], cast: false })); }
    root.add(s.tube([[k * (X + 0.05), HI, 0], [k * (X + 0.45), HI + 0.15, 0], [k * (X + 0.6), HI - 0.9, -0.2], [k * (X + 0.62), 0.6, -0.4], [k * (X + 1), -0.09, -0.7]], 0.035, k < 0 ? 'hot' : 'cold'));
  }
  s.label('+', () => root.visible && [-X, HI + 0.12, 0], { side: 'top', tone: 'hot' }); s.label('−', () => root.visible && [X, HI + 0.12, 0], { side: 'top', tone: 'cold' });
  const mid = s.many('ball', N, 'red', { r: 0.2, rough: 0.45 }), out = s.many('ball', N * 2, 'white', { r: 0.13, rough: 0.45 }); root.add(mid.mesh, out.mesh);
  // Scattered at random, but never closer than molecules can be.
  const spots = []; for (let gap = 0.86; spots.length < N; gap *= 0.985) for (let k = 0; k < 60 && spots.length < N; k++) { const q = new V3(rand.range(-2.2, 2.2), rand.range(0.4, HI - 0.2), rand.range(-1, 1)); if (spots.every((o) => o.distanceTo(q) > gap)) spots.push(q); }
  const M = spots.map((q) => ({ at: q, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6.3, rand() * 6.3, rand() * 6.3)), f: rand() * 6.3 }));
  const front = M.reduce((a, m) => (m.at.z - m.at.distanceTo(new V3(0.2, 1.9, 1)) > a.at.z - a.at.distanceTo(new V3(0.2, 1.9, 1)) ? m : a)), other = M.reduce((a, m) => (m !== front && m.at.distanceTo(new V3(-1.2, 1.2, 1)) < a.at.distanceTo(new V3(-1.2, 1.2, 1)) ? m : a));
  const mark = s.arrow('violet', { r: 0.035 }); root.add(mark);
  s.label('field pushes + this way', () => root.visible && mark.visible && [0, HI + 0.3, 0], { side: 'top', plain: true });
  s.anchor('turned', () => root.visible && front.at); s.anchor('proof', () => root.visible && other.at); s.anchor('plate', () => root.visible && [X - 0.1, 2.3, 0.75]);
  const v = new V3(), u = new V3(), d = new THREE.Quaternion(), E = new V3(1, 0, 0);
  // Water: 1.85 debye. µE/kT at 300 K: 1.49 for one volt per nanometre.
  let clock = 1, mean = 0;
  return {
    root,
    start() {
      const [a, b] = p.kind === 'co2' ? ['#4a4a4c', '#cc3f33'] : ['#cc3f33', '#f4f1ea'], wide = p.kind === 'co2' ? 0.18 : 0.13;
      for (let i = 0; i < N; i++) { mid.tint(i, a); out.tint(i * 2, b); out.tint(i * 2 + 1, b); }
      this.size = wide / 0.13; mean = 0;
    },
    update(dt, t) {
      const polar = p.kind === 'water', x = polar ? 1.49 * p.volts : 0, DIFF = 1.5, h = dt / 2;
      mark.set([-0.9, HI + 0.3, 0], [0.9 * Math.min(1, p.volts) + (p.volts ? 0 : -0.9), HI + 0.3, 0]);
      const half = p.kind === 'water' ? 104.5 * Math.PI / 360 : Math.PI / 2, reach = p.kind === 'co2' ? 0.3 : 0.25;
      let sum = 0;
      for (let i = 0; i < N; i++) {
        const m = M[i];
        for (let k = 0; k < 2; k++) { // the field turns the molecule, the knocks of its neighbours turn it anywhere
          u.set(0, -1, 0).applyQuaternion(m.q); v.crossVectors(u, E).multiplyScalar(x * DIFF * h); const n = Math.sqrt(2 * DIFF * h);
          v.x += rand.gauss() * n; v.y += rand.gauss() * n; v.z += rand.gauss() * n;
          const l = v.length() || 1e-9; m.q.premultiply(d.setFromAxisAngle(v.divideScalar(l), l)).normalize();
        }
        sum += u.set(0, -1, 0).applyQuaternion(m.q).x;
        const px = m.at.x + Math.sin(t * 1.3 + m.f) * 0.03, py = m.at.y + Math.sin(t * 1.7 + m.f * 2) * 0.03, pz = m.at.z;
        mid.at(i, px, py, pz, p.kind === 'co2' ? 0.95 : 1);
        for (const k of [0, 1]) { v.set((k ? 1 : -1) * Math.sin(half) * reach, -Math.cos(half) * reach, 0).applyQuaternion(m.q); out.at(i * 2 + k, px + v.x, py + v.y, pz + v.z, this.size); }
      }
      mid.done(); out.done();
      mean += ((sum / N) - mean) * Math.min(1, dt * 0.8);
      if ((clock += dt) < 0.2) return; clock = 0;
      const want = x > 0.01 ? 1 / Math.tanh(x) - 1 / x : 0;
      s.read('a', { water: 'Water, bent, 1.85 debye', straight: 'Water with a straight back (does not exist)', co2: 'Carbon dioxide, straight, 0 debye' }[p.kind]);
      s.read('b', `${fmt(Math.max(0, mean) * 100, 0)} %`); s.read('c', polar ? (p.volts ? 'The field gets a grip on it' : 'No field: every way is as good as another') : 'The field finds nothing to turn'); s.read('d', `${fmt(want * 100, 0)} %, for very many molecules`);
    },
  };
}

// ---------- the same egg in two pans ---------- (1 unit = 10 cm)

function fryingPan(s, coated) {
  const g = s.group(), out = coated ? 'iron' : 'steel', inside = coated ? '#343539' : 'steel';
  g.add(s.lathe([[0.001, 0], [0.96, 0], [1.03, 0.03], [1.09, 0.1], [1.27, 0.42], [1.3, 0.44], [1.31, 0.455], [1.29, 0.465]], out, { seg: 72 }));
  g.add(s.lathe([[1.29, 0.465], [1.26, 0.45], [1.24, 0.41], [1.06, 0.1], [1, 0.055], [0.94, 0.045], [0.001, 0.045]], inside, { seg: 72, ...(coated ? { rough: 0.42 } : { rough: 0.24 }) }));
  if (!coated) for (const r of [0.3, 0.55, 0.8]) g.add(s.ring(r, 0.004, 'iron', { at: [0, 0.046, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // Bracket with three rivets, then the grip.
  g.add(s.loft([{ at: [-1.2, 0.3, 0], r: [0.05, 0.24] }, { at: [-1.34, 0.36, 0], r: [0.045, 0.2] }, { at: [-1.62, 0.47, 0], r: [0.05, 0.1] }], 'steel', { power: 3 }));
  g.add(s.loft([{ at: [-1.55, 0.45, 0], r: [0.06, 0.115] }, { at: [-1.75, 0.53, 0], r: [0.075, 0.135] }, { at: [-2.3, 0.68, 0], r: [0.07, 0.12] }, { at: [-2.85, 0.76, 0], r: [0.075, 0.14] }, { at: [-3, 0.77, 0], r: [0.04, 0.09] }], coated ? 'black' : 'darkwood', { power: 2.6, rough: 0.5 }));
  g.add(s.ring(0.05, 0.014, 'steel', { at: [-2.86, 0.835, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const [y, z] of [[0.33, 0], [0.24, 0.13], [0.24, -0.13]]) g.add(s.ball(0.028, 'steel', { at: [-1.17 + (0.33 - y) * 0.55, y, z], seg: 14 }));
  return g;
}

function egg(s, crust) {
  const g = s.group();
  const white = [{ ball: [0, 0.03, 0], r: [0.62, 0.055, 0.52] }, { ball: [0.42, 0.028, 0.2], r: [0.3, 0.045, 0.26] }, { ball: [-0.42, 0.028, -0.2], r: [0.28, 0.045, 0.24] }, { ball: [-0.24, 0.028, 0.36], r: [0.28, 0.045, 0.2] }, { ball: [0.2, 0.028, -0.4], r: [0.24, 0.04, 0.18] }, { ball: [0.02, 0.05, 0.02], r: [0.34, 0.075, 0.32] }];
  if (crust) g.add(s.sculpt(white.map((q) => ({ ...q, ball: [q.ball[0], 0.012, q.ball[2]], r: q.r.map((x, i) => (i === 1 ? 0.022 : x + 0.035)) })), 'brown', { cell: 0.028, melt: 0.06, rough: 0.8 }));
  g.add(s.sculpt(white, 'white', { cell: 0.026, melt: 0.07, rough: 0.35 }));
  g.add(s.sculpt([{ ball: [0.03, 0.1, 0.02], r: [0.2, 0.12, 0.2] }], '#f2a51f', { cell: 0.022, rough: 0.25 }));
  return g;
}

function pans(s) {
  const { p } = s, root = s.add(s.group()), G = 98.1; // cm/s² → units of 10 cm
  root.add(table(s, { w: 10.4, d: 6.4, h: 0.14, y: -0.14, name: 'wood' }));
  // Glass hob with a steel frame, four rings and a row of touch keys.
  root.add(s.box(8.2, 0.05, 3.5, 'steel', { at: [0, -0.115, -0.35] }), s.box(8.06, 0.06, 3.36, '#1e2023', { at: [0, -0.1, -0.35], rough: 0.12, tex: false }));
  for (const x of [-2, 2]) for (const r of [0.98, 1.02]) root.add(s.ring(r, 0.006, 'grey', { at: [x, -0.069, -0.35], rot: [Math.PI / 2, 0, 0], cast: false }));
  for (let i = 0; i < 6; i++) root.add(s.cyl(0.05, 0.004, i === 2 || i === 3 ? 'hot' : 'grey', { at: [-0.75 + i * 0.3, -0.068, 1.12], cast: false, seg: 20 }));
  const TOE = 0.98, sides = [-1, 1].map((k) => { // k: −1 coated pan on the left, 1 steel pan on the right; both handles point outwards
    const pivot = s.group(), pan = fryingPan(s, k < 0), food = egg(s, k > 0);
    pan.position.x = -TOE; pan.add(food); food.position.set(-0.08, 0.05, 0); pivot.add(pan);
    const turn = s.group(pivot); turn.rotation.y = k < 0 ? 0 : Math.PI; turn.position.set(k * 2 + (k < 0 ? TOE : -TOE), -0.068, -0.35); root.add(turn);
    return { pivot, pan, food, x: -0.08, v: 0 };
  });
  s.label('non-stick coat', () => root.visible && !p.cut && [-2, 0.75 + p.tilt * 0.012, -1.6], { side: 'top', plain: true }); s.label('bare steel', () => root.visible && !p.cut && [2, 0.75 + p.tilt * 0.012, -1.6], { side: 'top', plain: true });
  const world = new s.THREE.Vector3(), of = (o, x, y, z) => o.localToWorld(world.set(x, y, z));
  s.anchor('egg', () => root.visible && !p.cut && of(sides[0].food, 0.1, 0.12, 0.3)); s.anchor('stuck', () => root.visible && !p.cut && of(sides[1].food, 0.1, 0.1, -0.35));

  // A piece of the pan's floor, cut and enlarged about 3000 times: the coat runs into the pits of the roughened metal.
  const block = s.group(), W = 1.7, jag = [[-W, 0.42], [-1.5, 0.5], [-1.42, 0.3], [-1.3, 0.12], [-1.12, 0.1], [-1.02, 0.28], [-1.1, 0.47], [-0.88, 0.56], [-0.66, 0.46], [-0.6, 0.27], [-0.4, 0.2], [-0.24, 0.32], [-0.3, 0.5], [-0.08, 0.6], [0.12, 0.5], [0.08, 0.3], [0.2, 0.08], [0.46, 0.06], [0.58, 0.26], [0.5, 0.46], [0.74, 0.57], [0.95, 0.47], [1, 0.24], [1.18, 0.16], [1.36, 0.27], [1.32, 0.48], [1.54, 0.55], [W, 0.44]];
  const wall = new s.THREE.CatmullRomCurve3(jag.map(([x, y]) => new s.THREE.Vector3(x, y, 0))).getPoints(150).map((q) => [q.x, q.y]);
  block.add(s.extrude([[-W, -0.5], [W, -0.5], ...[...wall].reverse()], 0.95, 'zinc', { rough: 0.5 }), s.extrude([...wall, [W, 1.02], [-W, 1.02]], 0.95, '#454850', { rough: 0.4 }));
  block.add(s.box(W * 2 + 0.3, 0.1, 1.25, 'darkwood', { at: [0, -0.56, 0] }));
  block.position.set(0, 0.62, 2.1); block.scale.setScalar(0.86); root.add(block);
  s.label('coat', () => root.visible && p.cut && [1.6, 1.34, 2.5], { side: 'right', plain: true }); s.label('aluminium', () => root.visible && p.cut && [1.6, 0.42, 2.5], { side: 'right', plain: true });
  s.anchor('pit', () => root.visible && p.cut && [0.28, 0.76, 2.52]); s.anchor('coating', () => root.visible && p.cut && [-0.9, 1.35, 2.5]);
  let clock = 1;
  return {
    root,
    cut() { block.visible = p.cut; for (const q of sides) q.pivot.parent.visible = true; },
    start() { this.cut(); for (const q of sides) { q.x = -0.08; q.v = 0; } },
    update(dt) {
      const a = (p.tilt * Math.PI) / 180;
      sides.forEach((q, i) => {
        q.pivot.rotation.z = -a;
        // Coat: sliding friction 0.08 (a little oil), and the film of oil brakes fast motion. Steel: glued on.
        if (i === 0) {
          const grip = 0.1, slide = 0.08;
          for (let k = 0; k < 4; k++) { const h = dt / 4; if (q.v < 0.01 && Math.tan(a) < grip) { q.v = 0; if (p.tilt < 1) q.x += (-0.08 - q.x) * Math.min(1, h * 1.2); } else { q.v = Math.max(0, q.v + (G * (Math.sin(a) - slide * Math.cos(a)) - 9 * q.v) * h); q.x += q.v * h; } if (q.x > 0.3) { q.x = 0.3; q.v = 0; } }
        }
        q.food.position.x = q.x; q.food.rotation.y = i ? 2.4 : 0.3;
      });
      if ((clock += dt) < 0.15) return; clock = 0;
      s.read('a', 'Fried, 50 grams'); s.read('b', `${fmt(p.tilt, 0)}°`); s.read('c', p.tilt < 6 ? 'Both eggs stay' : 'Egg on the coat slides, egg on steel holds'); s.read('d', 'It lets go at about 6°');
    },
  };
}

// ---------- a drop on two kinds of floor ---------- (1 unit = 1 nm)

const DROP = 170, LX = 19, LZ = 15; // water molecules, size of the floor in molecule widths

function coat(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(9), A = 0.1, K = 0.33, TOP = 0.32; // 1 Å = 0.1 units; one water molecule is 0.33 wide
  root.add(s.box(LX * K + 0.5, 0.12, LZ * K + 0.5, 'plaster', { at: [0, -0.06, 0] }));
  const grain = s.low ? 1 : 2, ball = (r) => new THREE.IcosahedronGeometry(r, grain);
  // Teflon: carbon chains with a slow twist (13 links make 6 turns in 1.69 nm), two fluorine atoms on every carbon.
  // They run towards the reader, so that the cut ends show the dark carbon inside.
  const chains = 11, links = Math.floor((LZ * K) / (1.3 * A)), F = [], C = [];
  for (let c = 0; c < chains; c++) {
    const x = (c - (chains - 1) / 2) * 5.66 * A, y = 0.31, start = rand() * 6.3, end = 1 + (c * 2) % 3;
    for (let i = 0; i < links; i++) {
      const z = (i - (links - 1) / 2) * 1.3 * A, a = start + (i * 2 * Math.PI * 6) / 13, r = [Math.cos(a), Math.sin(a)];
      C.push([x + r[0] * 0.42 * A, y + r[1] * 0.42 * A, z]);
      if (i >= links - end) continue;
      for (const k of [-1, 1]) { const fx = (r[0] * 1.21 - k * r[1] * 1.08) * A, fy = (r[1] * 1.21 + k * r[0] * 1.08) * A; if (fy > -0.09 || c === 0 || c === chains - 1 || i > links - 6) F.push([x + fx, y + fy, z]); }
    }
  }
  const teflon = s.group(), fluor = s.many(ball(1.47 * A), F.length, ATOM.F[0], { rough: 0.5 }), carbon = s.many(ball(1.55 * A), C.length, ATOM.C[0], { rough: 0.5 });
  F.forEach((q, i) => fluor.at(i, ...q)); C.forEach((q, i) => carbon.at(i, ...q)); fluor.done(); carbon.done(); teflon.add(fluor.mesh, carbon.mesh); root.add(teflon);
  // Metal: iron atoms with the thin skin of oxygen that every steel has in air.
  const metal = s.group(), nx = 22, nz = 17, iron = s.many(ball(0.15), nx * nz, 'iron', { rough: 0.45 }), oxide = s.many(ball(0.15), nx * nz, ATOM.O[0], { rough: 0.5 });
  let ni = 0, no = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let l = 0; l < 2; l++) { const q = [(i - (nx - 1) / 2) * 0.292, 0.17 + l * 0.17, (j - (nz - 1) / 2) * 0.292]; if ((i + j + l) % 2) iron.at(ni++, ...q); else oxide.at(no++, ...q); }
  iron.show(ni).done(); oxide.show(no).done(); metal.add(iron.mesh, oxide.mesh); root.add(metal);

  // The drop: each ball is one water molecule. They attract each other and repel when squeezed (Lennard-Jones),
  // and the floor attracts them with a strength of its own.
  const N = DROP, x = new Float64Array(N * 3), v = new Float64Array(N * 3), a = new Float64Array(N * 3), T = 0.65, DT = 0.01, CUT = 6.25, L = [LX / 2 - 0.4, 0, LZ / 2 - 0.4];
  const balls = s.many('ball', N, 'water', { r: K * 0.52, rough: 0.3 }); root.add(balls.mesh);
  const floorPull = () => (p.floor === 'ptfe' ? 1.2 : 3.3);
  function forces() {
    a.fill(0); const e = floorPull();
    for (let i = 0; i < N; i++) {
      const X = x[i * 3], Y = x[i * 3 + 1], Z = x[i * 3 + 2];
      for (let j = i + 1; j < N; j++) {
        const dx = X - x[j * 3]; if (dx > 2.5 || dx < -2.5) continue;
        const dy = Y - x[j * 3 + 1], dz = Z - x[j * 3 + 2]; let r2 = dx * dx + dy * dy + dz * dz; if (r2 > CUT) continue;
        if (r2 < 0.7) r2 = 0.7; const i2 = 1 / r2, i6 = i2 * i2 * i2, f = 24 * i2 * i6 * (2 * i6 - 1);
        a[i * 3] += f * dx; a[i * 3 + 1] += f * dy; a[i * 3 + 2] += f * dz; a[j * 3] -= f * dx; a[j * 3 + 1] -= f * dy; a[j * 3 + 2] -= f * dz;
      }
      const w = 1 / Math.max(Y, 0.6), w3 = w * w * w; a[i * 3 + 1] += e * (1.2 * w3 * w3 * w3 * w - 3 * w3 * w);
    }
  }
  function step(n) {
    for (let q = 0; q < n; q++) {
      let ke = 0;
      for (let i = 0; i < N * 3; i++) { v[i] += 0.5 * DT * a[i]; x[i] += DT * v[i]; }
      for (let i = 0; i < N; i++) { for (const k of [0, 2]) if (Math.abs(x[i * 3 + k]) > L[k]) { x[i * 3 + k] = Math.sign(x[i * 3 + k]) * L[k]; v[i * 3 + k] *= -1; } if (x[i * 3 + 1] > 9) { x[i * 3 + 1] = 9; v[i * 3 + 1] = -Math.abs(v[i * 3 + 1]); } }
      forces();
      for (let i = 0; i < N * 3; i++) { v[i] += 0.5 * DT * a[i]; ke += v[i] * v[i]; }
      // The drop as a whole stays in the middle of the picture.
      for (const c of [0, 2]) { let mv = 0, mx = 0; for (let i = 0; i < N; i++) { mv += v[i * 3 + c]; mx += x[i * 3 + c]; } mv = mv / N + (mx / N) * 0.05; for (let i = 0; i < N; i++) v[i * 3 + c] -= mv; }
      const k = Math.sqrt(clamp(1 + (DT / 0.1) * ((T * 3 * N) / ke - 1), 0.8, 1.2)); for (let i = 0; i < N * 3; i++) v[i] *= k;
    }
  }
  // Middle, width and edge angle of the drop: the cap of a ball with the same volume and the same middle height.
  const M = { x: 0, z: 0, R: 1.5, th: 1.9 };
  function measure(k) {
    let n = 0, mx = 0, my = 0, mz = 0; for (let i = 0; i < N; i++) { mx += x[i * 3]; mz += x[i * 3 + 2]; my += x[i * 3 + 1] - 0.55; n++; } my /= n;
    const V = n / 0.8; let lo = 0.12, hi = 3; const cap = (t) => { const c = Math.cos(t), R = Math.cbrt((3 * V) / (Math.PI * (1 - c) ** 2 * (2 + c))), h = R * (1 - c); return [(3 * (2 * R - h) ** 2) / (4 * (3 * R - h)) - R * c, R * Math.sin(t), h]; };
    for (let q = 0; q < 24; q++) { const t = (lo + hi) / 2; if (cap(t)[0] < my) lo = t; else hi = t; }
    M.x += (mx / n - M.x) * k; M.z += (mz / n - M.z) * k; M.th += (lo - M.th) * k; const [, R, h] = cap(M.th); M.R = R * K; M.h = h * K;
  }
  const own = s.arrow('cold', { r: 0.055 }), down = s.arrow('hot', { r: 0.055 }), edge = s.rope(14, 'ink', { r: 0.022, cast: false }); root.add(own, down, edge.bodies.mesh, edge.joints.mesh);
  const AX = -2.75, AY = 1.75;
  s.label('water pulls on water', () => root.visible && own.visible && [AX, AY + 1.35, 0.6], { side: 'top', tone: 'cold' }); s.label('floor pulls on water', () => root.visible && down.visible && [AX + 0.1, AY - 0.3, 0.6], { side: 'right', tone: 'hot' });
  const tag = s.label('', () => root.visible && [M.x + M.R + 0.35, TOP + 0.75, M.z + 0.2], { side: 'right', priority: 2 });
  s.anchor('drop', () => root.visible && [M.x - M.R * 0.35, TOP + (M.h || 1) * 0.75, M.z + 0.3]); s.anchor('rim', () => root.visible && [M.x + M.R, TOP + 0.1, M.z + 0.1]);
  s.anchor('skin', () => root.visible && teflon.visible && [-1.7, 0.45, 2.42]); s.anchor('metal', () => root.visible && metal.visible && [-1.6, 0.45, 2.3]); s.anchor('weak', () => root.visible && [AX, AY - 0.45, 0.6]);
  let clock = 1, down2 = 0.7;
  const work = () => 72.8 * (1 + Math.cos(M.th));
  return {
    root,
    floor() { teflon.visible = p.floor === 'ptfe'; metal.visible = !teflon.visible; },
    start() { // two flat layers, as if the drop had just been splashed down
      this.floor(); let i = 0; const per = Math.ceil(Math.sqrt(N / 2)), d = 1.12;
      for (let k = 0; i < N; k++) for (let c = 0; c < per && i < N; c++) for (let r = 0; r < per && i < N; r++, i++) { x[i * 3] = (c - (per - 1) / 2 + (k % 2) * 0.5) * d; x[i * 3 + 2] = (r - (per - 1) / 2 + (k % 2) * 0.5) * d; x[i * 3 + 1] = 1 + k * d * 0.85; for (let q = 0; q < 3; q++) v[i * 3 + q] = rand.gauss() * Math.sqrt(T); }
      forces(); M.x = M.z = 0; measure(1);
    },
    update(dt) {
      step(Math.round(clamp(dt * 900, 0, 24)));
      measure(Math.min(1, dt * 1.6));
      for (let i = 0; i < N; i++) balls.at(i, x[i * 3] * K, TOP + (x[i * 3 + 1] - 0.35) * K, x[i * 3 + 2] * K); balls.done();
      down2 += (work() / 145.6 - down2) * Math.min(1, dt * 2);
      own.set([AX, AY, 0.6], [AX, AY + 1.25, 0.6]); down.set([AX, AY - 0.06, 0.6], [AX, AY - 0.06 - 1.25 * down2, 0.6]);
      // The edge angle is measured through the water.
      const ex = M.x * 1 + M.R, z = M.z + 0.25, th = M.th, pts = [[ex - 0.95, TOP + 0.02, z], [ex, TOP + 0.02, z], [ex - Math.cos(th) * 1.05, TOP + 0.02 + Math.sin(th) * 1.05, z]];
      edge.set(pts);
      if ((clock += dt) < 0.2) return; clock = 0;
      const deg = (M.th * 180) / Math.PI; tag.set(`${fmt(deg, 0)}°`);
      s.read('a', p.floor === 'ptfe' ? 'Teflon: chains of carbon and fluorine' : 'Steel with its skin of oxide'); s.read('b', `At about ${fmt(deg, 0)}°`); s.read('c', deg > 90 ? 'Pulls itself together' : 'Spreads and holds on'); s.read('d', `${fmt(work(), 0)} mJ per m² (water from water: 146)`);
    },
  };
}
