// Electrons change hands. Two metals in salty water and a wire; the stern of a steel ship with zinc blocks;
// the Statue of Liberty with an enlarged piece of her copper skin.
import { fmt, clamp, lerp, label, plot } from '../kit.js';
import { meter, table, tree, vessel } from '../sim/props.js';

const METALS = { Mg: ['Magnesium', '#b9bcae', -2.37, 2], Zn: ['Zinc', '#8fa0ad', -0.76, 2], Fe: ['Iron', '#6d6a68', -0.44, 2], Cu: ['Copper', '#b8693f', 0.34, 2], Ag: ['Silver', '#dfe3e6', 0.8, 1] };
const LIQ = { Mg: 'ice', Zn: 'ice', Fe: 'leaf', Cu: 'blue', Ag: 'ice' }, sm = (u) => u * u * (3 - 2 * u);
const pick = Object.entries(METALS).map(([value, m]) => ({ value, label: m[0] }));

export default {
  id: 'redox',
  label: 'Two metal strips built of atoms stand in two beakers, joined by a wire along which electrons run',
  shadow: 8,
  camera: { under: true },
  views: {
    home: { from: [0.5, 3.3, 9.8], at: [0, 1.95, 0] },
    strip: { from: [-1.5, 2, 5], at: [-1.75, 1.25, 0] },
    stern: { from: [-1.6, 2.5, 10.6], at: [-0.4, 1.6, 0] },
    blocks: { from: [-3.4, 1.5, 6], at: [-2.1, 1.35, 0.6] },
    scratch: { from: [1.1, 2, 5], at: [0.85, 1.45, 1] },
    statue: { from: [1.6, 3.2, 12], at: [0.7, 2.75, 0] },
    lady: { from: [-1.5, 3.9, 9.4], at: [-1.45, 3.08, 0] },
    skin: { from: [3, 3.1, 6.2], at: [2.9, 1.9, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cell', options: [{ value: 'cell', label: 'Two metals', view: 'home' }, { value: 'ship', label: 'Ship', view: 'stern' }, { value: 'liberty', label: 'Statue of Liberty', view: 'statue' }] },
    left: { label: 'Left metal', value: 'Zn', options: pick, when: (p) => p.mode === 'cell' },
    right: { label: 'Right metal', value: 'Cu', options: pick, when: (p) => p.mode === 'cell' },
    wire: { label: 'Wire connected', value: true, when: (p) => p.mode === 'cell' },
    zinc: { label: 'Zinc blocks', value: true, when: (p) => p.mode === 'ship' },
    sea: { label: 'Time at sea', min: 0, max: 5, step: 0.25, value: 1, unit: 'years', digits: 2, when: (p) => p.mode === 'ship' },
    year: { label: 'Year', min: 1886, max: 2026, step: 1, value: 1905, format: (v) => String(Math.round(v)), when: (p) => p.mode === 'liberty' },
  },
  actions: { fresh: { label: 'Fresh strips', primary: true } },
  readouts: { a: 'Gives electrons', b: 'Takes electrons', c: { cell: 'Push', ship: 'Zinc blocks', liberty: 'The layer' }, d: { cell: 'So far', ship: 'The steel', liberty: 'Colour' } },
  chart: { height: 122, label: 'Metals in order of how tightly they hold their electrons, or the thickness of the layers on the copper' },
  notes: {
    left: { title: 'A strip of atoms', text: 'Every ball stands for a huge number of atoms. An atom that gives away its electrons goes into the water.' },
    bridge: { title: 'Salt bridge', text: 'A tube of salty jelly. Charged particles drift through it, so that neither beaker becomes charged.' },
    zinc: { title: 'Zinc block', text: 'Bolted to the steel, metal on metal. Electrons can walk straight across.' },
    scratch: { title: 'Bare steel', text: 'Here the paint is scratched off. Only here can water and oxygen reach the iron.' },
    skin: { title: 'A piece of her skin', text: 'Copper as thick as two pennies laid together. We enlarge the outermost layer about a thousand times.' },
    lady: { title: 'The statue', text: 'Sheets of copper, hung on a frame of iron and steel. Built in Paris, finished in New York in 1886.' },
  },
  anchors: ['electron', 'electron2', 'ion', 'plated', 'propeller', 'rust', 'oxygen', 'oxygen2', 'brown', 'green', 'rain', 'torch'],

  build(s) {
    const { p } = s;
    const scenes = { cell: cell(s), ship: ship(s), liberty: liberty(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, left: () => scenes.cell.reset(), right: () => scenes.cell.reset(), year: (v) => scenes.liberty.age(v), sea: () => scenes.ship.age(), zinc: () => scenes.ship.age() },
      act: { fresh() { if (p.mode !== 'cell') s.set('mode', 'cell'); scenes.cell.reset(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A row of metals on a volt scale. marks: [name, volts, colour, big]. */
function ladder(ctx, w, h, c, lo, hi, marks, gap) {
  const x = (v) => 34 + ((v - lo) / (hi - lo)) * (w - 68), y = 62; ctx.strokeStyle = c.rule; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(w - 24, y); ctx.stroke();
  if (gap) { ctx.fillStyle = c.accent; ctx.globalAlpha = 0.22; ctx.fillRect(x(gap[0]), y - 7, x(gap[1]) - x(gap[0]), 14); ctx.globalAlpha = 1; label(ctx, gap[2], (x(gap[0]) + x(gap[1])) / 2, y - 34, { color: c.accent, align: 'center', size: 13 }); }
  marks.forEach(([t, v, k, big], i) => { ctx.fillStyle = k; ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x(v), y, big ? 8 : 5, 0, 7); ctx.fill(); ctx.stroke(); label(ctx, t, x(v), y + (i % 2 && marks.length > 4 ? -14 : 24), { color: big ? c.ink : c.muted, align: 'center', size: 12 }); });
  label(ctx, '← gives electrons away easily', 24, h - 8, { color: c.muted, size: 11 }); label(ctx, 'holds on tightly →', w - 24, h - 8, { color: c.muted, size: 11, align: 'right' });
}

const floor = (s, root, y) => s.add(s.ground(y), undefined, undefined, undefined, root);

// ---------- 1. two metals ----------

function cell(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), X = 1.75, W = 6, H = 13, D = 2, R = 0.1, N = W * H * D;
  floor(s, root, -1.76); root.add(table(s, { w: 8, d: 4.6, h: 0.16, name: 'planks', legs: 1.6 }));
  const glass = [-1, 1].map((k) => { const v = vessel(s, { kind: 'beaker', r: 1.17, h: 2.02, level: 0.765, liquid: 'ice', ticks: false }); v.position.set(k * X, 0.005, 0); v.liquid.material = v.liquid.material.clone(); root.add(v); return v.liquid; });
  root.add(s.tube([[-0.95, 0.75, 0], [-0.95, 1.9, 0], [-0.6, 2.3, 0], [0.6, 2.3, 0], [0.95, 1.9, 0], [0.95, 0.75, 0]], 0.13, 'glass', { opacity: 0.45, seg: 60, cast: false })); for (const k of [-1, 1]) root.add(s.capsule(0.115, 0.1, 'white', { at: [k * 0.95, 0.78, 0], tex: 'fabric', rough: 0.95 }));
  // Strips of atoms; index 0 is the outermost place, so losing goes from the end and gaining goes on from there.
  const site = (k, i) => { const l = Math.floor(i / (W * H)), j = i % (W * H), a = j % W, b = Math.floor(j / W); return [k * X + (a - (W - 1) / 2) * R * 1.86, 0.5 + b * R * 1.86, (l - 0.5) * R * 1.86]; };
  const extra = Array.from({ length: 90 }, (_, i) => { const a = (i * 5) % W, b = (i * 7) % 7; return [(a - (W - 1) / 2) * R * 1.86, 0.5 + b * R * 1.86, (1.5 + Math.floor(i / 42)) * R * 1.86]; });
  const order = Array.from({ length: W * 7 * 2 }, (_, i) => i).map((i) => (i < W * 7 ? W * H + i : i - W * 7)); for (let l = 0; l < 2; l++) for (let i = W * 7 - 1; i > 0; i--) { const j = rand.int(0, i), o = l * W * 7; [order[o + i], order[o + j]] = [order[o + j], order[o + i]]; }
  const atoms = [-1, 1].map(() => { const m = s.many('ball', N + 90, 'white', { r: R, rough: 0.45, metal: 0.25, seg: 2 }); root.add(m.mesh); return m; });
  const ions = s.many('ball', 150, 'white', { r: 0.07, rough: 0.5, seg: 2 }); root.add(ions.mesh); const pool = [[], []];
  const wire = [[-X, 2.8, 0], [-X, 3.35, 0], [-0.75, 3.55, 0], [-0.52, 3.4, 0]], wire2 = wire.map(([x, y, z]) => [-x, y, z]).reverse(); const cable = [wire, wire2].map((q) => { const t = s.tube(q, 0.045, 'orange', { seg: 30 }); root.add(t); return t; });
  // The meter.
  // Its zero is in the middle: the needle leans to the side the electrons go to. It hangs on a steel rod behind the salt bridge.
  const dial = meter(s, { r: 0.5, red: null, stand: false, value: 0.5 }), hand = { rotation: { z: 0 } }; dial.position.set(0, 3.4, 0.02); root.add(dial, s.box(1.15, 0.34, 0.2, 'night', { r: 0.06, at: [0, 3.36, -0.1] }), s.cyl(0.045, 3.5, 'steel', { at: [0, 1.75, -0.45] }), s.cyl(0.06, 0.4, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 3.36, -0.28] }), s.box(1.1, 0.07, 0.75, 'iron', { r: 0.03, at: [0, 0.035, -0.6] }));
  for (const [x, name] of [[-0.54, 'red'], [0.54, 'black']]) root.add(s.cyl(0.055, 0.12, name, { at: [x, 3.42, 0.03], rot: [Math.PI / 2, 0, 0], rough: 0.4 }));
  // Clips that hold the wires on the strips.
  for (const k of [-1, 1]) root.add(s.extrude([[-0.05, -0.14], [0.05, -0.14], [0.09, 0.02], [0.045, 0.2], [-0.045, 0.2], [-0.09, 0.02]], 0.16, 'steel', { bevel: 0.015, at: [k * X, 2.98, 0] }), s.cyl(0.03, 0.26, 'iron', { at: [k * X, 3.0, 0], rot: [Math.PI / 2, 0, 0] }));
  const path = new THREE.CatmullRomCurve3([[-X, 1, 0.2], [-X, 2.7, 0.12], [-X, 3.35, 0.06], [-0.75, 3.55, 0.06], [-0.4, 3.3, 0.22], [0.4, 3.3, 0.22], [0.75, 3.55, 0.06], [X, 3.35, 0.06], [X, 2.7, 0.12], [X, 1, 0.2]].map((q) => new THREE.Vector3(...q))), E = s.many('ball', 60, 'yellow', { r: 0.062, seg: 2, glow: 0.35 }); root.add(E.mesh);
  const salt = s.many('ball', 24, 'white', { r: 0.045, seg: 1 }); root.add(salt.mesh); for (let i = 0; i < 24; i++) salt.tint(i, s.tone(i % 2 ? 'violet' : 'green'));
  const names = [-1, 1].map((k) => s.label('', () => root.visible && [k * X, 0, 1.2], { side: 'bottom' })), volt = s.label('', () => root.visible && [0, 3.92, 0.1], { side: 'top' });
  let ev = [], used = 0, gained = 0, next = 0.3, clock = 1, last = [-X, 1, 0.2], lastIon = [-X, 1, 0.5], tick = 0;
  const L = () => METALS[p.left], Rr = () => METALS[p.right], gap = () => Rr()[2] - L()[2], from = () => (gap() >= 0 ? 0 : 1), ratio = () => { const a = METALS[from() ? p.right : p.left][3], b = METALS[from() ? p.left : p.right][3]; return Math.round((2 * a) / b / 2); };
  const spot = (k) => { const a = rand() * 6.283, r = rand.range(0.72, 0.95); return [k * X + Math.cos(a) * r, rand.range(0.3, 1.4), Math.abs(Math.sin(a)) * r * 0.85 + 0.1, rand() * 6]; };
  const api = {
    root,
    reset() {
      ev = []; used = gained = 0; next = 0.3; [p.left, p.right].forEach((m, k) => { const col = s.tone(METALS[m][1]); for (let i = 0; i < N + 90; i++) atoms[k].tint(i, col); for (let i = 0; i < N; i++) atoms[k].at(i, ...site(k ? 1 : -1, i), 1); for (let i = N; i < N + 90; i++) atoms[k].hide(i); atoms[k].done(); glass[k].material.color.copy(s.tone(LIQ[m])); glass[k].material.opacity = m === 'Cu' ? 0.45 : 0.32; pool[k] = Array.from({ length: 26 }, () => ({ q: spot(k ? 1 : -1), m })); names[k].set(METALS[m][0]); }); volt.set(`${fmt(Math.abs(gap()), 2)} volts`);
    },
    update(dt, t) {
      tick += dt; const f = from(), g = f ? 0 : 1, kF = f ? 1 : -1, kG = -kF, U = Math.abs(gap()), on = p.wire && U > 0.01, give = f ? p.right : p.left, take = f ? p.left : p.right, tone = [s.tone(METALS[give][1]), s.tone(METALS[take][1])]; cable[1].visible = p.wire; hand.rotation.z = lerp(hand.rotation.z, p.wire || U < 0.01 ? -(f ? -1 : 1) * clamp(U / 3.2, 0, 1) * 1.15 : 0, Math.min(1, dt * 5)); dial.set(0.5 - hand.rotation.z / 2.3);
      if (on && (next -= dt) < 0 && used < order.length) { next = 1.15 / (0.35 + U); const i = order[used++], n = ratio(), goal = spot(kF), src = Array.from({ length: n }, () => pool[g].shift()?.q || spot(kG)), dst = src.map(() => { const e = extra[Math.min(gained++, 89)]; return [e[0] + kG * X, e[1], e[2], Math.min(gained, 90) - 1]; }); src.forEach(() => { if (pool[g].length < 14) pool[g].push({ q: spot(kG), m: take }); }); ev.push({ t: 0, i, goal, src, dst }); atoms[f].hide(i); atoms[f].done(); }
      let k = 0, e = 0; for (const o of pool[0].map((q) => [q, 0]).concat(pool[1].map((q) => [q, 1]))) { const [x, y, z, a] = o[0].q; ions.tint(k, s.tone(METALS[o[0].m][1])).at(k++, x + Math.sin(t * 0.8 + a) * 0.06, y + Math.cos(t * 0.7 + a) * 0.07, z, 1); }
      for (const v of ev) { v.t += dt; const a = site(kF, v.i), u = sm(clamp(v.t / 1.7, 0, 1)); if (!v.home) { const q = [lerp(a[0], v.goal[0], u), lerp(a[1], v.goal[1], u) + Math.sin(u * 3.14) * 0.1, lerp(a[2], v.goal[2], u) + Math.sin(u * 3.14) * 0.35]; ions.tint(k, tone[0]).at(k++, ...q, lerp(R / 0.07, 1, u)); if (v.t > 0.2) lastIon = q; if (v.t > 1.7) { v.home = 1; pool[f].push({ q: v.goal, m: give }); if (pool[f].length > 34) pool[f].shift(); } }
        for (let j = 0; j < 2; j++) { const w = clamp((v.t - 0.15 - j * 0.16) / 3.1, 0, 1); if (w > 0 && w < 1) { const c = path.getPoint(f ? 1 - w : w); E.at(e++, c.x, c.y, c.z, 1); if (Math.abs(w - 0.32) < 0.2) last = c.toArray(); } }
        v.src.forEach((q, j) => { const w = sm(clamp((v.t - 1.7) / 1.7, 0, 1)), d = v.dst[j]; if (v.t < 3.4) ions.tint(k, tone[1]).at(k++, lerp(q[0], d[0], w), lerp(q[1], d[1], w), lerp(q[2], d[2], w), lerp(1, R / 0.07, w)); else if (!v['done' + j]) { v['done' + j] = 1; atoms[g].at(N + d[3], d[0], d[1], d[2], 1); atoms[g].done(); } }); }
      ev = ev.filter((v) => v.t < 3.5); for (let i = e; i < 60; i++) E.hide(i); E.done(); for (let i = k; i < 150; i++) ions.hide(i); ions.done();
      for (let i = 0; i < 24; i++) { const dir = (i % 2 ? 1 : -1) * kG, u = ((on ? tick * 0.06 * dir : 0) + i / 24 + 100) % 1, a = u * 4.4; const [x, y] = a < 1.3 ? [-0.95, 0.75 + a] : a < 1.75 ? [-0.95 + (a - 1.3) * 0.8, 2.05 + (a - 1.3) * 0.55] : a < 2.65 ? [lerp(-0.6, 0.6, (a - 1.75) / 0.9), 2.3] : a < 3.1 ? [0.6 + (a - 2.65) * 0.78, 2.3 - (a - 2.65) * 0.55] : [0.95, 2.05 - (a - 3.1)]; salt.at(i, x, y + Math.sin(i * 5) * 0.04, Math.cos(i * 3) * 0.05, 1); } salt.done();
      if ((clock += dt) < 0.12) return; clock = 0; const same = U < 0.01; s.read('a', same ? 'Neither' : METALS[give][0]); s.read('b', same ? 'Neither' : METALS[take][0]); s.read('c', `${fmt(U, 2)} V`); s.read('d', same ? 'Both hold on equally tightly' : !p.wire ? 'No way across' : used >= order.length ? 'Used up: take fresh strips' : `${used} atoms have given two electrons each`);
    },
    chart(ctx, w, h, c) { const a = L()[2], b = Rr()[2]; ladder(ctx, w, h, c, -2.6, 1, Object.entries(METALS).map(([k, m]) => [m[0], m[2], m[1], k === p.left || k === p.right]), a === b ? null : [Math.min(a, b), Math.max(a, b), `${fmt(Math.abs(a - b), 2)} volts`]); },
  };
  s.anchor('left', () => root.visible && [-X + 0.2, 1.9, 0.25]); s.anchor('bridge', () => root.visible && [0, 2.3, 0.15]); s.anchor('electron', () => root.visible && last); s.anchor('ion', () => root.visible && lastIon); s.anchor('plated', () => root.visible && [X, 0.9, 0.42]);
  return api;
}

// ---------- 2. the ship ----------

function ship(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), WL = 2.35;
  // The stern of a hull, cut off at the right. One unit is about two metres; blocks are drawn three times too large.
  const beam = (x) => 1.25 * (1 - Math.exp(-(x + 3.35) * 0.85)), keel = (x) => (x > -0.6 ? 0.55 : 0.55 + ((-0.6 - x) / 2.7) ** 1.7 * 1.5);
  const skin = (x, a) => { const b = beam(x), k = keel(x); return [x, WL - (WL - k) * Math.sin(a) ** 0.62, b * Math.max(0, Math.cos(a)) ** 0.42]; }; // a: 0 at the water line, π/2 at the keel
  const grid = (nx, na, f) => { const v = [], ix = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) v.push(...f(i / nx, j / na)); for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const q = i * (na + 1) + j; ix.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const xs = (u) => lerp(-3.3, 2.9, u);
  for (const k of [1, -1]) root.add(s.mesh(grid(60, 26, (u, v) => { const q = skin(xs(u), v * Math.PI / 2); return [q[0], q[1], q[2] * k]; }), 'brick', { side: 'double', rough: 0.62, tex: 'plaster', texSize: 2.4 }), s.tube(Array.from({ length: 30 }, (_, i) => { const x = xs(i / 29); return [x, WL + 0.03, (beam(x) + 0.012) * k]; }), 0.028, 'white', { seg: 60 }), s.mesh(grid(40, 4, (u, v) => { const x = xs(u); return [x - v * 0.25 * (1 - u), WL + v * 1.05, (beam(x) + v * 0.12) * k]; }), '#2b5794', { side: 'double', rough: 0.5, tex: 'plaster', texSize: 2.4 }));
  const cut = Array.from({ length: 41 }, (_, i) => skin(2.9, (i / 40) * Math.PI / 2)), face = [[1.36, WL + 1.05], ...cut.map((q) => [q[2], q[1]]), ...[...cut].reverse().slice(1).map((q) => [-q[2], q[1]]), [-1.36, WL + 1.05]]; root.add(s.extrude(face, 0.02, '#4a5158', { rot: [0, Math.PI / 2, 0], at: [2.88, 0, 0], bevel: 0, rough: 0.8 }), s.tube(face.map(([z, y]) => [2.9, y, z]), 0.045, 'steel', { seg: 160, tension: 0.2 }));
  // The cut shows ribs and two decks.
  for (const [y, w] of [[1.15, 1.02], [1.95, 1.2], [WL + 0.55, 1.26]]) root.add(s.box(0.06, 0.06, w * 2, 'steel', { at: [2.91, y, 0] })); for (const z of [-0.8, 0, 0.8]) root.add(s.box(0.05, z ? 2.3 : 2.75, 0.05, 'steel', { at: [2.91, z ? 2.18 : 1.98, z] }));
  root.add(s.mesh(grid(40, 2, (u, v) => { const x = xs(u); return [x - 0.25 * (1 - u), WL + 1.03, (beam(x) + 0.12) * (1 - 2 * v)]; }), 'planks', { side: 'double' })); upperworks(s, root, WL, beam);
  const prop = s.group(s.lathe([[0.001, 0.34], [0.05, 0.31], [0.11, 0.18], [0.145, 0.02], [0.145, -0.16], [0.11, -0.2], [0.001, -0.2]], 'gold', { rot: [0, 0, Math.PI / 2], side: undefined })), blade = grid(14, 10, (u, v) => { const r = 0.1 + 0.64 * u, w = 0.42 * Math.sin(Math.PI * (u * 0.82 + 0.13)) ** 0.75, a = 1.02 - 0.42 * u, q = (v - 0.5) * w; return [q * Math.cos(a) - 0.05 * u, r, q * Math.sin(a) + 0.1 * u * u - 0.03]; }); for (let i = 0; i < 4; i++) prop.add(s.mesh(blade, 'gold', { side: 'double', rough: 0.24, rot: [(i * Math.PI) / 2, 0, 0] })); prop.position.set(-3.45, 1.12, 0); root.add(prop, s.cyl(0.09, 1.6, 'steel', { rot: [0, 0, Math.PI / 2], at: [-2.7, 1.12, 0] }), s.extrude(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2, u = (1 - Math.cos(a)) / 2; return [0.3 - u * 0.68, Math.sign(Math.sin(a)) * 0.17 * (Math.sqrt(u) - u)]; }), 1.44, 'brick', { rot: [-Math.PI / 2, 0, 0], at: [-4.22, 1.25, 0], bevel: 0.02, tex: 'plaster' }), s.cyl(0.07, 1.1, 'steel', { at: [-4.08, 2.4, 0] }), s.loft([{ at: [-4.2, 2.62, 0], r: [0.13, 0.05] }, { at: [-3.7, 2.62, 0], r: [0.16, 0.07] }, { at: [-3.1, 2.62, 0], r: [0.1, 0.09] }], '#2b5794'), s.loft([{ at: [-4.25, 0.4, 0], r: [0.07, 0.05] }, { at: [-3.4, 0.29, 0], r: [0.08, 0.06] }, { at: [-2.4, 0.33, 0], r: [0.09, 0.08] }, { at: [-1.5, 0.62, 0], r: [0.08, 0.12] }], 'brick'), s.lathe([[0.1, 0.35], [0.17, 0.3], [0.19, -0.3], [0.13, -0.45]], 'brick', { rot: [0, 0, Math.PI / 2], at: [-2.85, 1.12, 0] }));
  const water = s.box(9, WL, 4.2, 'water', { opacity: 0.2, at: [-0.6, WL / 2, 0], cast: false }); water.renderOrder = 5; root.add(water, s.box(9, 0.02, 4.2, 'water', { opacity: 0.35, at: [-0.6, WL, 0], cast: false }), s.box(9, 0.14, 4.2, 'sand', { at: [-0.6, -0.08, 0], tex: 'sand' })); floor(s, root, -0.16);
  // Zinc blocks sit on the hull.
  const N = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), place = (x, a) => { const q = skin(x, a), u = skin(x + 0.02, a), v = skin(x, a + 0.02); N.set(...[0, 1, 2].map((i) => v[i] - q[i])).cross(new THREE.Vector3(...[0, 1, 2].map((i) => u[i] - q[i]))).normalize(); if (N.z < 0) N.negate(); return { q, n: N.clone(), r: new THREE.Quaternion().setFromUnitVectors(Z, N) }; };
  const blocks = [[-2.35, 0.55], [-1.75, 0.4], [-1.75, 0.85], [-1.1, 0.62], [0, 1.0]].map(([x, a]) => { const o = place(x, a), b = s.box(0.42, 0.17, 0.13, 'zinc', { r: 0.045, rough: 0.6 }), g = s.group(b, s.box(0.6, 0.05, 0.03, 'steel')); g.position.set(...o.q).addScaledVector(o.n, 0.05); g.quaternion.copy(o.r); g.block = b; g.o = o; root.add(g); return g; }), rud = s.box(0.4, 0.15, 0.1, 'zinc', { r: 0.04, at: [-4.25, 1.5, 0.1] }); root.add(rud);
  // The scratch: bare steel, and rust that grows on it.
  const S = place(0.95, 0.4), hurt = s.group(s.blob(0.5, 'steel', { bump: 0.25, seed: 4, seg: 12 })); hurt.children[0].scale.set(1.15, 0.72, 0.09); hurt.position.set(...S.q); hurt.quaternion.copy(S.r); root.add(hurt);
  const rust = s.many('ball', 90, 'rock', { r: 0.075, rough: 0.95, seg: 1 }), RU = Array.from({ length: 90 }, (_, i) => { const a = rand() * 6.283, r = Math.sqrt(rand()) * 0.95; return [Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.34, rand.range(0.02, 0.09), rand.range(0.7, 1.5), i / 90]; }), tones = ['#8f4a22', '#b0602c', '#74391c']; root.add(rust.mesh); RU.forEach((_, i) => rust.tint(i, s.tone(tones[i % 3])));
  const at = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(S.r).add(hurt.position).toArray();
  const el = s.many('ball', 40, 'yellow', { r: 0.05, seg: 2, glow: 0.35 }), out = s.many('ball', 60, 'white', { r: 0.055, seg: 2 }), ox = s.many('ball', 24, 'red', { r: 0.058, seg: 2 }); root.add(el.mesh, out.mesh, ox.mesh); const O = Array.from({ length: 9 }, (_, i) => ({ u: (i * 0.37) % 1, a: i * 2.4 + rand(), d: rand.range(0.8, 1.5), x: rand.range(-0.4, 0.4), y: rand.range(-0.22, 0.22) }));
  let show = 1, z = 1, clock = 1, left = 1, eat = 0, lastE = null, lastO = null; const zn = s.tone('zinc'), fe = s.tone('lava');
  s.anchor('zinc', () => root.visible && blocks[1].visible && [blocks[1].position.x, blocks[1].position.y, blocks[1].position.z + 0.1]); s.anchor('scratch', () => root.visible && at(0.2, 0.12, 0.05)); s.anchor('propeller', () => root.visible && [-3.45, 1.5, 0.15]); s.anchor('rust', () => root.visible && at(-0.1, -0.05, 0.12)); s.anchor('oxygen', () => root.visible && lastO); s.anchor('electron2', () => root.visible && lastE);
  return {
    root, age() {},
    update(dt, t) {
      show += (p.sea - show) * Math.min(1, dt * 6); z += ((p.zinc ? 1 : 0) - z) * Math.min(1, dt * 6); left = clamp(1 - show * 0.17, 0, 1); eat = p.zinc ? 0 : show * 0.1; prop.rotation.x = t * 0.7;
      blocks.concat([rud]).forEach((g) => { const b = g.block || g, k = Math.cbrt(left); g.visible = z > 0.05; b.scale.set(0.55 + 0.45 * k, k * k + 0.02, k * z); });
      const cover = clamp(eat / 0.35, 0, 1); RU.forEach((r, i) => { if (r[4] >= cover) { rust.hide(i); return; } const q = at(r[0], r[1], r[2] * (0.5 + eat)); rust.at(i, ...q, r[3] * clamp((cover - r[4]) * 8, 0.3, 1)); }); rust.done();
      for (let i = 0; i < 40; i++) { const u = (t * 0.17 + i / 40) % 1; if (p.zinc) { const b = blocks[i % 5].o, x = lerp(b.q[0], 0.95 + Math.sin(i * 3) * 0.25, u), a = lerp([0.55, 0.4, 0.85, 0.62, 1][i % 5], 0.4 + Math.cos(i * 5) * 0.12, u), q = skin(x, a); el.at(i, q[0], q[1] - 0.01, q[2] + 0.05, clamp(u * 8, 0, 1) * clamp((1 - u) * 8, 0, 1)); if (i === 11) lastE = q; } else if (i < 14) { const a = i * 2.4, v = (t * 0.5 + i / 14) % 1, q = at(Math.cos(a) * 0.42 * v, Math.sin(a) * 0.26 * v, 0.16); el.at(i, ...q, clamp(v * 6, 0, 1) * clamp((1 - v) * 6, 0, 1)); if (i === 2) lastE = q; } else el.hide(i); } el.done();
      for (let i = 0; i < 60; i++) { const u = (t * 0.13 + i / 60 + Math.sin(i * 9) * 0.05 + 1) % 1; if (p.zinc) { const b = blocks[i % 5].o; out.tint(i, zn).at(i, b.q[0] + b.n.x * u * 1.1 + Math.sin(i * 7 + t * 0.5) * 0.3 * u, b.q[1] + b.n.y * u * 0.7 + Math.cos(i * 5) * 0.35 * u, b.q[2] + 0.1 + b.n.z * u * 0.75, clamp(u * 9, 0, 1) * clamp((1 - u) * 5, 0, 1)); } else if (i < 18) { const v = (t * 0.2 + i / 18) % 1, q = at(Math.sin(i * 7) * 0.25 * (1 + v), Math.cos(i * 5) * 0.16 * (1 + v) - v * 0.1, 0.1 + v * 0.65); out.tint(i, fe).at(i, ...q, clamp(v * 9, 0, 1) * clamp((1 - v) * 5, 0, 1)); } else out.hide(i); } out.done();
      O.forEach((o, i) => { o.u += dt * 0.22; if (o.u > 1) o.u -= 1; const k = clamp(1 - o.u * 1.15, 0, 1), q = at(o.x + Math.cos(o.a) * o.d * k * 0.95, o.y + Math.sin(o.a) * o.d * k * 0.45, 0.14 + k * 0.75), c = clamp(o.u * 8, 0, 1) * clamp((1 - o.u) * 9, 0, 1), a = o.a + t; ox.at(i * 2, q[0] + Math.cos(a) * 0.055, q[1] + Math.sin(a) * 0.055, q[2], c).at(i * 2 + 1, q[0] - Math.cos(a) * 0.055, q[1] - Math.sin(a) * 0.055, q[2], c); if (i === 3) lastO = q; }); ox.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', p.zinc ? 'Zinc' : 'Iron, at the scratch'); s.read('b', 'Oxygen from the water'); s.read('c', p.zinc ? `${fmt(left * 100, 0)} % is left` : 'None on the hull'); s.read('d', p.zinc ? 'Stays whole' : `About ${fmt(eat, 1)} mm gone at the scratch`);
    },
    chart(ctx, w, h, c) { const v = p.zinc ? -1 : -0.65; ladder(ctx, w, h, c, -1.75, 0, [['magnesium', -1.6, METALS.Mg[1], 0], ['zinc', -1.05, METALS.Zn[1], p.zinc], ['bare steel', -0.65, METALS.Fe[1], !p.zinc], ['bronze propeller', -0.3, '#c9a13b', 0]]); const x = (q) => 34 + ((q + 1.75) / 1.75) * (w - 68); ctx.strokeStyle = c.muted; ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x(-0.8), 18); ctx.lineTo(x(-0.8), 80); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'steel is safe', x(-0.8) - 6, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'steel rusts', x(-0.8) + 6, 22, { color: c.muted, size: 11 }); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.moveTo(x(v), 52); ctx.lineTo(x(v) - 6, 40); ctx.lineTo(x(v) + 6, 40); ctx.fill(); label(ctx, 'the hull', x(v), 36, { color: c.accent, align: 'center' }); },
  };
}

/** Deckhouse with its bridge, funnel, mast, boats and rails. */
function upperworks(s, root, WL, beam) {
  const y = WL + 1.03, X = -1.1, box = (w, h, d, name, at, o) => root.add(s.box(w, h, d, name, { at, ...o })), white = { r: 0.04, rough: 0.45 };
  box(1.7, 0.72, 1.7, 'white', [X, y + 0.36, 0], white); box(1.86, 0.05, 1.86, '#dfe3e2', [X, y + 0.74, 0]); box(1.15, 0.6, 1.5, 'white', [X + 0.1, y + 1.06, 0], white); box(1.32, 0.06, 1.68, '#dfe3e2', [X + 0.1, y + 1.39, 0]);
  const panes = s.many(new s.THREE.BoxGeometry(0.17, 0.2, 0.02), 40, '#26323d', { rough: 0.12, cast: false }), q = new s.THREE.Quaternion().setFromAxisAngle(new s.THREE.Vector3(0, 1, 0), Math.PI / 2); root.add(panes.mesh); let n = 0;
  for (const z of [-1, 1]) { for (let i = 0; i < 6; i++) panes.at(n++, X - 0.65 + i * 0.26, y + 0.42, z * 0.852); for (let i = 0; i < 5; i++) panes.at(n++, X - 0.34 + i * 0.22, y + 1.14, z * 0.752); } for (const [x, w, h] of [[X - 0.852, 0.6, 0.42], [X + 0.852, 0.6, 0.42], [X + 0.677, 0.55, 1.14]]) for (let i = 0; i < 5; i++) panes.turn(n++, x, y + h, (i / 4 - 0.5) * w * 2, 1, q); panes.show(n).done();
  root.add(s.loft([{ at: [X - 0.75, y + 0.75, 0], r: [0.24, 0.2] }, { at: [X - 0.82, y + 1.35, 0], r: [0.22, 0.18] }, { at: [X - 0.88, y + 1.85, 0], r: [0.2, 0.17] }], '#c8472f', { rough: 0.45 }), s.loft([{ at: [X - 0.86, y + 1.62, 0], r: [0.217, 0.182] }, { at: [X - 0.885, y + 1.88, 0], r: [0.207, 0.176] }], 'black'), s.cyl(0.025, 1.0, 'white', { at: [X + 0.2, y + 1.9, 0] }), s.cyl(0.014, 0.7, 'white', { at: [X + 0.2, y + 2.05, 0], rot: [Math.PI / 2, 0, 0] }), s.box(0.06, 0.05, 0.5, 'grey', { at: [X + 0.2, y + 1.75, 0] }));
  for (const z of [-1, 1]) { root.add(s.ring(0.1, 0.03, '#e2622e', { at: [X + 0.45, y + 0.35, z * 0.87], seg: 24 }));
    const line = (h) => s.tube(Array.from({ length: 24 }, (_, i) => { const x = -3.2 + (i / 23) * 6; return [x - 0.25 * (1 - (x + 3.3) / 6.2), y + h, (beam(x) + 0.1) * z]; }), 0.012, 'white', { seg: 60, cast: false }); root.add(line(0.16), line(0.32));
    const posts = s.many(new s.THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), 16, 'white'); root.add(posts.mesh); for (let i = 0; i < 16; i++) { const x = -3.2 + (i / 15) * 6; posts.at(i, x - 0.25 * (1 - (x + 3.3) / 6.2), y + 0.16, (beam(x) + 0.1) * z); } posts.done(); }
  for (const x of [0.6, 1.9]) root.add(s.box(0.8, 0.18, 1.1, '#d9d4c6', { at: [x, y + 0.09, 0], r: 0.02 }), s.box(0.84, 0.05, 1.14, '#8a5a3a', { at: [x, y + 0.2, 0] }));
}

// ---------- 3. the Statue of Liberty ----------

/** Star-shaped fort, granite pedestal with its open gallery, a few trees. */
function pedestal(s, lady) {
  const { THREE } = s, stone = { tex: 'stone', texSize: 1.1, rough: 0.9 }, taper = (w0, w1, h, y, name) => { const g = new THREE.BoxGeometry(w0, h, w0), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { P.setX(i, P.getX(i) * (w1 / w0)); P.setZ(i, P.getZ(i) * (w1 / w0)); } g.computeVertexNormals(); lady.add(s.mesh(g, name, { ...stone, at: [0, y + h / 2, 0] })); };
  const star = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.2832 + 0.14, r = i % 2 ? 1.06 : 1.42; return [Math.cos(a) * r, Math.sin(a) * r]; }); lady.add(s.extrude(star, 0.2, '#b9b0a0', { ...stone, bevel: 0.02, rot: [-Math.PI / 2, 0, 0], at: [0, 0.18, 0] }), s.extrude(star.map(([x, y]) => [x * 0.93, y * 0.93]), 0.02, 'grass', { rot: [-Math.PI / 2, 0, 0], at: [0, 0.31, 0] }));
  taper(1.62, 1.42, 0.12, 0.31, '#c9beab'); taper(1.3, 1.16, 0.68, 0.42, '#cfc3ad'); taper(1.3, 1.36, 0.06, 1.08, '#bfb4a0'); taper(1.2, 1.18, 0.05, 1.14, '#c9beab'); taper(1.04, 0.92, 0.85, 1.18, '#cfc3ad'); taper(1.0, 1.14, 0.05, 2.0, '#bfb4a0'); taper(1.14, 1.1, 0.05, 2.05, '#c9beab');
  // The gallery: three dark openings between pillars on every side; a door below.
  for (let k = 0; k < 4; k++) { const g = s.group(s.box(0.6, 0.42, 0.02, '#3d372e', { r: 0, at: [0, 1.6, 0.488], rot: [-0.07, 0, 0] })); for (const x of [-0.31, -0.105, 0.105, 0.31]) g.add(s.box(0.06, 0.46, 0.07, '#c9beab', { ...stone, at: [x, 1.6, 0.495], rot: [-0.07, 0, 0] })); g.add(s.box(0.78, 0.05, 0.08, '#bfb4a0', { ...stone, at: [0, 1.36, 0.51] }), s.box(0.74, 0.05, 0.08, '#bfb4a0', { ...stone, at: [0, 1.845, 0.485] }), s.box(0.16, 0.3, 0.02, '#3d372e', { r: 0, at: [0, 0.6, 0.632], rot: [-0.1, 0, 0] })); g.rotation.y = (k * Math.PI) / 2; lady.add(g); }
  for (const [x, z, h] of [[-1.62, 0.35, 0.42], [-1.45, 0.8, 0.36], [1.55, 0.62, 0.4], [1.6, -0.5, 0.45], [-1.6, -0.6, 0.45]]) { const t = tree(s, { h }); t.position.set(x, 0.07, z); lady.add(t); }
}

function liberty(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(30), X = -1.7;
  // Layers in micrometres (µm): the brown oxide forms in about a year, the green one closes after thirty.
  const brown = (y) => 8 * (1 - Math.exp(-y / 9)), green = (y) => (y < 4 ? 0 : 2.05 * (y - 4) ** 0.62), cover = (y) => clamp((y - 5) / 25, 0, 1);
  const lady = s.group(), parts = []; lady.position.set(X, 0, 0); root.add(lady);
  floor(s, root, -0.04); lady.add(s.lathe([[1.92, -0.02], [1.9, 0.04], [1.8, 0.075], [0.001, 0.09]], 'grass', { side: undefined }), s.cyl(2.25, 0.05, 'water', { at: [0, -0.01, 0], opacity: 0.8 }), s.ring(1.92, 0.035, 'stone', { at: [0, 0.02, 0], rot: [Math.PI / 2, 0, 0], tex: 'stone' })); pedestal(s, lady);
  const part = (mesh, bend) => { const g = mesh.geometry = mesh.geometry.clone(), q = g.attributes.position; if (bend) { for (let i = 0; i < q.count; i++) { const v = bend(q.getX(i), q.getY(i), q.getZ(i)); q.setXYZ(i, ...v); } g.computeVertexNormals(); } g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.count * 3), 3)); mesh.material = mesh.material.clone(); mesh.material.color.set('#ffffff'); mesh.material.vertexColors = true; parts.push(mesh); return mesh; };
  const B = 2.1, fig = s.group(); fig.position.y = B; lady.add(fig);
  // Folds of the robe: deep at the hem, gone at the shoulders.
  const fold = (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z), deep = clamp((1.62 - y) / 1.1, 0, 1), k = 1 + (0.075 * Math.sin(a * 9 + y * 1.6) + 0.04 * Math.sin(a * 15 - y * 2.2 + 1) + 0.03 * Math.sin(a * 4 - y * 3.2)) * deep; return [Math.cos(a) * r * k, y, Math.sin(a) * r * k]; };
  const robe = { flat: [1, 1, 0.82] };
  fig.add(part(s.sculpt([
    { ball: [0, 0.03, 0], r: [0.52, 0.09, 0.43] }, { limb: [[0, 0.12, 0], [0, 0.55, 0], [0, 1.0, 0], [0, 1.5, 0]], r: [0.47, 0.42, 0.36, 0.3], ...robe }, { limb: [[-0.26, 1.67, 0], [0.26, 1.67, 0]], r: 0.135 }, { ball: [0, 1.52, 0.09], r: [0.28, 0.25, 0.17] }, { limb: [[0, 1.72, 0], [0, 2.1, 0.02]], r: [0.11, 0.075] },
    { limb: [[-0.34, 1.7, 0.06], [-0.12, 1.42, 0.27], [0.18, 1.04, 0.32], [0.42, 0.68, 0.22]], r: [0.075, 0.1, 0.105, 0.07], melt: 0.04 }, { limb: [[-0.28, 1.6, 0.14], [0.0, 1.2, 0.33], [0.3, 0.8, 0.3]], r: [0.05, 0.07, 0.05], melt: 0.03 }, { limb: [[0.43, 1.2, 0.2], [0.47, 0.8, 0.2], [0.45, 0.34, 0.16]], r: [0.1, 0.09, 0.05], melt: 0.06 },
    { limb: [[-0.3, 1.68, 0], [-0.46, 2.0, 0.02], [-0.5, 2.4, 0.05], [-0.48, 2.76, 0.07]], r: [0.14, 0.125, 0.085, 0.055] }, { limb: [[-0.29, 1.64, 0], [-0.45, 1.93, 0.02], [-0.5, 2.18, 0.03]], r: [0.18, 0.165, 0.125], melt: 0.03 }, { limb: [[-0.46, 1.98, -0.04], [-0.43, 1.6, -0.07], [-0.4, 1.36, -0.07]], r: [0.11, 0.085, 0.03] }, { ball: [-0.48, 2.82, 0.07], r: [0.08, 0.095, 0.08], melt: 0.03 },
    { limb: [[0.31, 1.68, 0.02], [0.5, 1.38, 0.1], [0.44, 1.16, 0.33], [0.33, 1.2, 0.45]], r: [0.14, 0.125, 0.085, 0.06] },
  ], 'copper', { cell: 0.05, melt: 0.08 }), fold));
  // Head: straight nose, deep-set eyes, hair rolled back under the diadem.
  const both = (f) => [-1, 1].flatMap(f);
  fig.add(part(s.sculpt([
    { ball: [0, 2.27, 0.02], r: [0.145, 0.185, 0.16] }, { ball: [0, 2.165, 0.065], r: [0.098, 0.09, 0.098] }, { limb: [[0, 2.305, 0.172], [0, 2.225, 0.203]], r: [0.017, 0.026], melt: 0.02 }, { limb: [[-0.085, 2.312, 0.14], [0, 2.316, 0.17], [0.085, 2.312, 0.14]], r: 0.017, melt: 0.02 },
    ...both((k) => [{ ball: [k * 0.054, 2.277, 0.19], r: 0.027, cut: true, melt: 0.02 }, { ball: [k * 0.052, 2.276, 0.15], r: 0.021, melt: 0.008 }]), { limb: [[-0.036, 2.172, 0.158], [0, 2.176, 0.166], [0.036, 2.172, 0.158]], r: 0.012, melt: 0.01 }, { limb: [[-0.028, 2.153, 0.156], [0.028, 2.153, 0.156]], r: 0.012, melt: 0.01 }, { ball: [0, 2.108, 0.135], r: 0.034, melt: 0.03 },
    { ball: [0, 2.33, -0.05], r: [0.168, 0.155, 0.165], melt: 0.02 }, ...both((k) => [{ limb: [[k * 0.09, 2.4, 0.13], [k * 0.155, 2.32, 0.06], [k * 0.16, 2.2, -0.03], [k * 0.08, 2.1, -0.12]], r: [0.03, 0.045, 0.05, 0.045], melt: 0.015 }]), { ball: [0, 2.16, -0.15], r: [0.09, 0.075, 0.07], melt: 0.03 }, { limb: [[0, 1.96, 0.02], [0, 2.12, 0.02]], r: 0.076 },
  ], 'copper', { cell: 0.018, melt: 0.04 })));
  fig.add(part(s.lathe([[0.168, -0.035], [0.2, -0.04], [0.205, 0.03], [0.222, 0.045], [0.215, 0.06], [0.165, 0.055]], 'copper', { at: [0, 2.39, 0.005], rot: [-0.2, 0, 0], seg: 60 })));
  for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; fig.add(part(s.cone(0.026, 0.34, 'copper', { seg: 6, at: [Math.sin(a) * 0.35, 2.44 + Math.cos(a) * 0.18, 0.05 + Math.cos(a) * 0.05], rot: [0.15, 0, -a * 0.95] }))); }
  // Torch: handle, gallery with its rail, gilded flame. Then the tablet on her arm.
  fig.add(part(s.lathe([[0.001, 2.5], [0.03, 2.52], [0.045, 2.7], [0.05, 2.9], [0.075, 3.0], [0.13, 3.06], [0.17, 3.08], [0.17, 3.12], [0.001, 3.12]], 'copper', { at: [-0.48, 0, 0.07] })), part(s.ring(0.165, 0.009, 'copper', { at: [-0.48, 3.19, 0.07], rot: [Math.PI / 2, 0, 0] })), part(s.lathe([[0.1, 3.12], [0.1, 3.2], [0.075, 3.22]], 'copper', { at: [-0.48, 0, 0.07] })), s.loft([{ at: [-0.48, 3.17, 0.07], r: 0.075 }, { at: [-0.49, 3.25, 0.07], r: [0.125, 0.115], turn: 0.4 }, { at: [-0.47, 3.36, 0.075], r: [0.1, 0.075], turn: 1.1 }, { at: [-0.495, 3.47, 0.07], r: [0.05, 0.035], turn: 1.8 }, { at: [-0.485, 3.56, 0.07], r: 0.008, turn: 2.4 }], 'gold', { glow: 0.12, rough: 0.25 }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; fig.add(part(s.cyl(0.006, 0.08, 'copper', { seg: 5, r: 0, at: [-0.48 + Math.cos(a) * 0.163, 3.15, 0.07 + Math.sin(a) * 0.163] }))); }
  fig.add(part(s.box(0.3, 0.48, 0.055, 'copper', { r: 0.012, at: [0.44, 1.4, 0.42], rot: [-0.25, 0.5, 0.18] })), part(s.box(0.24, 0.42, 0.055, 'copper', { r: 0.006, at: [0.447, 1.4, 0.432], rot: [-0.25, 0.5, 0.18] })));
  const noise = (x, y, z) => 0.5 + 0.22 * Math.sin(x * 9 + y * 5) + 0.16 * Math.sin(z * 11 - y * 8 + 2) + 0.12 * Math.sin(y * 17 + x * 6); const shiny = s.tone('#c9774a'), dull = s.tone('#6b4430'), pat = s.tone('#7fb3a0'), pat2 = s.tone('#6aa28f'), col = new THREE.Color();
  const tint = (y, n) => col.lerpColors(shiny, dull, clamp(brown(y) / 5, 0, 1)).lerp(n > 0.6 ? pat2 : pat, clamp((cover(y) ** 1.5 * 1.4 - n) * 5, 0, 1));
  // The enlarged skin: one unit is 30 µm. Its surface stays at the same height; the copper below gives way.
  const T = [2.75, 2.3, 0], w = 2.3, d = 1.3, slab = s.box(w, 1.35, d, 'copper', { r: 0.02, rough: 0.4, metal: 0.25 }), ox = s.box(w, 1, d, '#5b3826', { rough: 0.8 }), gr = s.surface(36, 22, w, d, 'white', { paint: true, rough: 0.95 }), side = s.box(w, 1, d, '#7fb3a0', { rough: 0.9 }); root.add(slab, ox, gr, side); for (const m of [slab, ox, side]) m.position.x = T[0];
  root.add(s.tube([[X + 0.38, B + 1, 0.42], [T[0] - w / 2, 1.9, d / 2]], 0.012, 'muted', { cast: false }), s.tube([[X + 0.38, B + 0.95, 0.42], [T[0] - w / 2, 0.1, d / 2]], 0.012, 'muted', { cast: false }));
  s.label('copper', () => root.visible && [T[0] + w / 2, 0.55, d / 2], { side: 'right', plain: true }); s.label('brown layer', () => root.visible && p.year > 1888 && [T[0] + w / 2, ox.position.y, d / 2], { side: 'right', plain: true }); s.label('green layer', () => root.visible && p.year > 1905 && [T[0] + w / 2, side.position.y, d / 2], { side: 'right', plain: true });
  // What the air brings: oxygen, water, and sulphate from smoke and sea spray.
  const M = [[['#c8402f', 0, 0, 0.09], ['#c8402f', 0.13, 0, 0.09]], [['#c8402f', 0, 0, 0.09], ['#f4f1ea', 0.08, 0.06, 0.055], ['#f4f1ea', -0.08, 0.06, 0.055]], [['#dcc540', 0, 0, 0.11], ['#c8402f', 0.13, 0.05, 0.085], ['#c8402f', -0.13, 0.05, 0.085], ['#c8402f', 0, -0.13, 0.085], ['#c8402f', 0, 0.05, 0.085]]];
  const air = s.many('ball', 26 * 5, 'white', { r: 1, seg: 2, rough: 0.5 }), A = Array.from({ length: 26 }, (_, i) => ({ u: rand(), x: rand.range(-1.05, 1.05), z: rand.range(-0.55, 0.6), k: i % 13 === 0 ? 2 : i % 3 === 0 ? 0 : 1, v: rand.range(0.16, 0.26), a: rand() * 6 })); root.add(air.mesh);
  let clock = 1, yr = 0, topY = T[1]; const watch = [null, null];
  const age = (v) => { yr = v - 1886; for (const m of parts) { m.updateMatrix(); const q = m.geometry.attributes.position, c = m.geometry.attributes.color, P = new THREE.Vector3(); for (let i = 0; i < q.count; i++) { P.fromBufferAttribute(q, i).applyMatrix4(m.matrix); tint(yr, noise(P.x, P.y, P.z)).toArray(c.array, i * 3); } c.needsUpdate = true; }
    const b = Math.max(0.02, brown(yr) / 30), g = green(yr) / 30, base = 1.2; slab.scale.y = (base - 0.05) / 1.35; slab.position.y = base / 2; ox.scale.y = b; ox.position.y = base + b / 2; const gc = Math.max(0.001, g * cover(yr)); side.scale.y = gc; side.position.y = base + b + gc / 2; side.visible = cover(yr) > 0.93; topY = base + b;
    gr.set((x, z) => topY + 0.012 + Math.max(0, g * clamp((cover(yr) ** 1.5 * 1.5 - noise(x * 0.9, z * 0.7, z)) * 2.6, 0, 1) * 1.02 + Math.sin(x * 14 + z * 9) * 0.008 * cover(yr)), (x, z) => col.lerpColors(shiny, dull, clamp(brown(yr) / 5, 0, 1)).lerp(pat, clamp((cover(yr) ** 1.5 * 1.5 - noise(x * 0.9, z * 0.7, z)) * 7, 0, 1))); gr.position.x = T[0]; };
  s.anchor('lady', () => root.visible && [X + 0.25, B + 0.75, 0.45]); s.anchor('skin', () => root.visible && [T[0] - 0.7, 0.9, d / 2]); s.anchor('torch', () => root.visible && [X - 0.48, B + 3.3, 0.15]); s.anchor('brown', () => root.visible && [T[0] + 0.2, ox.position.y, d / 2]); s.anchor('green', () => root.visible && [T[0] + 0.5, topY + (green(yr) / 30) * 0.6 + 0.02, d / 2 - 0.05]); s.anchor('rain', () => root.visible && watch[1]); s.anchor('oxygen2', () => root.visible && watch[0]);
  return {
    root, age,
    update(dt, t) {
      A.forEach((o, i) => { o.u += dt * o.v; const o0 = i === 13 || i === 3 ? 0.34 : 0; if (o.u > 1 || o.u < o0) o.u = o0; const y = lerp(4.1, topY + (green(yr) / 30) * cover(yr), o.u), c = clamp((o.u - o0) * 8, 0, 1) * clamp((1 - o.u) * 10, 0, 1), ca = Math.cos(o.a + t * 0.6), sa = Math.sin(o.a + t * 0.6), x = T[0] + o.x + Math.sin(t + i) * 0.05; for (let j = 0; j < 5; j++) { const q = M[o.k][j]; if (q) air.tint(i * 5 + j, s.tone(q[0])).at(i * 5 + j, x + q[1] * ca - q[2] * sa, y + q[1] * sa + q[2] * ca, o.z, q[3] * c); else air.hide(i * 5 + j); } if (i === 13) watch[1] = [x, y, o.z + 0.1]; if (i === 3) watch[0] = [x, y, o.z + 0.1]; }); air.done();
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', 'Copper'); s.read('b', 'Oxygen from the air'); s.read('c', yr < 1 ? 'None yet' : `${fmt(brown(yr) + green(yr) * cover(yr), 0)} thousandths of a millimetre`); s.read('d', cover(yr) > 0.98 ? 'Green all over' : cover(yr) > 0.12 ? 'Brown, with more and more green' : yr < 2 ? 'Bright, like a new penny' : 'Brown, like an old penny');
    },
    chart(ctx, W, h, c) { const L = Array.from({ length: 71 }, (_, i) => i * 2), { mx, my } = plot(ctx, { x: 44, y: 12, w: W - 150, h: h - 36, xmin: 1886, xmax: 2026, ymin: 0, ymax: 60, grid: 3, c, xlabel: '1886 to 2026', series: [{ data: L.map((y) => [1886 + y, brown(y)]), color: '#9a6242', width: 2.5 }, { data: L.map((y) => [1886 + y, brown(y) + green(y) * cover(y)]), color: '#4f9c86', width: 2.5 }, { data: [[p.year, 0], [p.year, 60]], color: c.muted, dash: [3, 4], width: 1 }] }); label(ctx, '60 µm', 38, my(60) + 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 38, my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'with green layer', mx(2026) + 6, my(50), { color: '#4f9c86', size: 11 }); label(ctx, 'brown layer', mx(2026) + 6, my(8), { color: '#9a6242', size: 11 }); },
  };
}
