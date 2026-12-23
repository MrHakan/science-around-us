// Gene editing in four scenes: a protein that searches a DNA strand for twenty letters and cuts it,
// the bacterial defence it was borrowed from, sickle cells in a blood vessel, and a real treatment step by step.
import { clamp, lerp } from '../kit.js';
import { bloodCell, petriDish } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const ramp = (x, a, b) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const TONE = { A: 'green', T: 'red', G: 'yellow', C: 'blue', U: 'orange' }, PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
const LAST = { cut: ['stage', 5], defence: ['tale', 4], cure: ['step', 4] };

export default {
  id: 'gene-editing',
  label: 'A protein with a guide strand searches a DNA ladder, opens it where twenty letters match and cuts it',
  shadow: 7,
  views: {
    home: { from: [0.6, 3, 8.2], at: [0.1, 2.1, 0] },
    site: { from: [1.3, 2.4, 5.2], at: [0.35, 1.85, 0] },
    ends: { from: [1.0, 2.6, 4.6], at: [0.45, 1.7, 0] },
    defence: { from: [0.6, 3, 8], at: [0, 1.85, 0] },
    archive: { from: [1.1, 1.9, 4.6], at: [0.7, 1.15, 0] },
    blood: { from: [0.3, 3, 8.3], at: [0, 2.0, 0] },
    letter: { from: [1.7, 3.3, 5], at: [1.6, 3.2, 0] },
    neck: { from: [0.9, 1.7, 4.4], at: [0.5, 0.95, 0] },
    cure: { from: [0.2, 3.1, 8.3], at: [0.05, 1.5, 0] },
    bone: { from: [-1.9, 2.2, 4.8], at: [-2.2, 1.6, 0] },
    dish: { from: [0.2, 3.3, 4.2], at: [0.15, 1.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cut', options: [{ value: 'cut', label: 'Find and cut', view: 'home' }, { value: 'defence', label: 'Where it comes from', view: 'defence' }, { value: 'blood', label: 'Sickle cells', view: 'blood' }, { value: 'cure', label: 'A treatment', view: 'cure' }] },
    stage: { label: 'Step of the cut', min: 0, max: 5, step: 0.01, value: 0, digits: 1, when: (p) => p.mode === 'cut' },
    fit: { label: 'Guide letters that match', min: 0, max: 20, step: 1, value: 20, digits: 0, when: (p) => p.mode === 'cut' },
    fix: { label: 'How the cell mends it', value: 'glue', options: [{ value: 'glue', label: 'Glue the ends' }, { value: 'copy', label: 'Copy a template' }], when: (p) => p.mode === 'cut' },
    tale: { label: 'Step of the defence', min: 0, max: 4, step: 0.01, value: 0, digits: 1, when: (p) => p.mode === 'defence' },
    fetal: { label: 'Fetal haemoglobin', min: 0, max: 50, step: 1, value: 3, unit: '%', when: (p) => p.mode === 'blood' },
    step: { label: 'Step of the treatment', min: 0, max: 4, step: 0.01, value: 0, digits: 1, when: (p) => p.mode === 'cure' },
  },
  actions: { play: { label: 'Play', primary: true }, next: 'Next step', start: 'Start again' },
  readouts: { a: 'Now', b: 'Detail', c: 'Result' },
  notes: {
    cas: { title: 'Cas9', text: 'A protein from bacteria that can cut DNA. It is only 10 to 14 millionths of a millimetre long.' },
    pam: { title: 'Two G in a row', text: 'Cas9 only grips where it finds this short sign. Then it opens the ladder next to it and compares.' },
    archive: { title: 'A list of old enemies', text: 'Each coloured piece was copied from a virus that attacked this family of bacteria before.' },
    rods: { title: 'Haemoglobin', text: 'It carries oxygen. In sickle cell disease it can stick together in stiff rods that bend the whole cell.' },
    stems: { title: 'Blood stem cells', text: 'They live in the marrow and make all your blood cells, about two million red ones every second.' },
  },
  anchors: ['guide', 'peek', 'paired', 'gap', 'mended', 'virus', 'scout', 'wrong', 'jam', 'free', 'dish', 'edited', 'empty', 'flow'],

  build(s) {
    const { p } = s; s.ground(-0.02); s.stick = sticks(s);
    const scenes = { cut: cut(s), defence: defence(s), blood: blood(s), cure: cure(s) }; let tick = 1, playing = false, mine = false, goal = 0;
    const go = (to) => { const m = LAST[p.mode]; if (!m) { s.set('fetal', p.fetal > 25 ? 3 : 40); return; } if (p[m[0]] >= m[1] - 0.01) { mine = true; s.set(m[0], 0); mine = false; goal = to === 'end' ? m[1] : 1; } else goal = to === 'end' ? m[1] : Math.floor(p[m[0]] + 1.001); playing = true; }, moved = () => { if (!mine) playing = false; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; tick = 1; playing = false; }, stage: moved, tale: moved, step: moved },
      act: { play: () => go('end'), next: () => go('one'), start() { playing = false; const m = LAST[p.mode]; if (m) s.set(m[0], 0); else s.set('fetal', 3); } },
      update(dt, t) {
        if (playing) { const m = LAST[p.mode], v = Math.min(goal, p[m[0]] + dt * 0.42); mine = true; s.set(m[0], v); mine = false; if (v >= goal - 1e-6) playing = false; }
        const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); }
      },
    };
  },
};

/** Many thin rods whose ends can be moved: .link(i, a, b, radius). */
function sticks(s) {
  const T = s.THREE, up = new T.Vector3(0, 1, 0), d = new T.Vector3(), q = new T.Quaternion();
  return (root, n, name, opts = {}) => { const m = s.many(new T.CylinderGeometry(1, 1, 1, 12), n, name, opts); root.add(m.mesh); m.link = (i, a, b, r) => { d.subVectors(b, a); const len = d.length() || 1e-6; m.turn(i, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, [r, len, r], q.setFromUnitVectors(up, d.divideScalar(len))); return m; }; return m; };
}

/** Cas9 from afar: two lobes with a groove between them. */
const SCOUT = [{ ball: [-0.09, 0.02, 0], r: [0.15, 0.16, 0.12] }, { ball: [0.12, 0.03, 0], r: [0.12, 0.14, 0.11] }, { ball: [-0.05, 0.13, 0.02], r: 0.075 }, { ball: [0.2, -0.04, 0.05], r: 0.06 }, { ball: [-0.2, -0.03, 0.03], r: 0.075 }, { ball: [0.05, -0.1, 0], r: 0.08 }];

// ---------- 1. find and cut ----------

function cut(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, V = (x, y, z = 0) => new T.Vector3(x, y, z), Y = 1.85, RISE = 0.165, TURN = 0.6, R = 0.42;
  const top = 'ATTGACATACTCTAACAGTTGCTTTTATCACAGGCTCCAGGA', N = top.length, SITE = 11, WRONG = 18, CUT = 28, tones = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, s.tone(v)])), guide = top.slice(SITE, SITE + 20).replaceAll('T', 'U'), fresh = 'GCA';
  const rungs = s.stick(root, 2 * (N + 3) + 20, 'white', { rough: 0.5 }), rails = s.stick(root, 2 * (N + 4), 'stone', { rough: 0.5 }), rail2 = s.stick(root, 21, 'orange', { rough: 0.5 }), beads = s.many('ball', 2 * (N + 3) + 20, 'white', { r: 1, seg: 2 }); root.add(beads.mesh);
  // Cas9: two lobes behind the strand, a thumb over the sign, and two blades.
  const body = s.sculpt([
    { ball: [-0.95, 0.12, -0.95], r: [1.05, 1.0, 0.55] }, { ball: [-1.75, 0.35, -0.8], r: [0.55, 0.6, 0.45], melt: 0.2 }, { ball: [-0.55, 0.8, -0.75], r: [0.75, 0.42, 0.45], melt: 0.15 }, { ball: [-1.4, -0.7, -0.8], r: [0.65, 0.42, 0.4], melt: 0.15 }, { ball: [-0.35, -0.75, -0.8], r: [0.55, 0.45, 0.42], melt: 0.15 }, { ball: [-1.1, 0.2, -0.5], r: [0.4, 0.45, 0.24], melt: 0.12 },
    { ball: [1.0, 0.1, -0.9], r: [0.92, 1.0, 0.55], melt: 0.14 }, { ball: [0.75, 0.95, -0.75], r: [0.6, 0.38, 0.42], melt: 0.12 }, { ball: [1.55, 0.45, -0.62], r: [0.55, 0.55, 0.42] }, { ball: [0.85, -0.85, -0.72], r: [0.62, 0.4, 0.4], melt: 0.12 }, { ball: [1.0, 0.0, -0.48], r: [0.42, 0.5, 0.2], melt: 0.12 },
    { limb: [[1.6, 0.6, -0.55], [1.95, 0.74, -0.25], [2.15, 0.72, 0.02]], r: [0.4, 0.36, 0.26] }, { ball: [1.72, 0.78, 0.06], r: [0.26, 0.2, 0.22] }, { limb: [[1.5, -0.6, -0.6], [1.9, -0.86, -0.25], [2.2, -0.85, 0]], r: [0.38, 0.32, 0.24] }, { limb: [[-2.6, 0.02, -0.12], [2.4, 0.02, -0.12]], r: 0.22, cut: true, melt: 0.12 },
  ], 'teal', { cell: 0.105, melt: 0.13 }).geometry;
  // Three tones for its three parts: the lobe that holds the guide, the lobe that cuts, and the grip.
  { const at = body.attributes.position, C = [], c = new T.Color(), sea = s.tone('teal').lerp(s.tone('deep'), 0.4), sky = s.tone('teal').lerp(s.tone('white'), 0.3); for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), z = at.getZ(i); c.copy(s.tone('teal')).lerp(sea, ramp(x, 0.05, 0.4)).lerp(sky, ramp(x + 0.9 * z, 1.05, 1.5) * ramp(Math.abs(y), 0.2, 0.5)).multiplyScalar(1 + 0.05 * wobble(x * 6, y * 6, z * 6)); c.toArray(C, i * 3); } body.setAttribute('color', new T.Float32BufferAttribute(C, 3)); }
  const cas = s.group(s.mesh(body, '#ffffff', { vertexColors: true, rough: 0.5 })), blades = [1, -1].map((k) => { const b = s.group(s.extrude([[0, 0], [0.05, 0.13], [0.11, 0.42], [-0.11, 0.42], [-0.05, 0.13]].map(([x, y]) => [x, y * k]), 0.03, 'steel', { bevel: 0.015 }), s.sculpt([{ ball: [0, k * 0.5, 0], r: [0.2, 0.15, 0.15] }, { ball: [0.13, k * 0.6, 0.02], r: 0.12 }, { ball: [-0.12, k * 0.61, -0.02], r: 0.11 }], 'yellow', { cell: 0.035, melt: 0.06, rough: 0.5 })); cas.add(b); return b; }); cas.add(s.tube([[1.72, -0.95, 0.2], [2.1, -1.15, 0.1], [2.35, -0.8, -0.1], [2.1, -0.5, -0.3], [1.7, -0.6, -0.5]], 0.05, 'orange')); root.add(cas, s.box(8.4, 0.12, 2.8, 'wood', { at: [0, -0.07, 0] }));
  const template = s.group(...Array.from({ length: 13 }, (_, i) => { const c = i > 4 && i < 8 ? fresh[i - 5] : (top + 'AAAA')[CUT - 5 + i - (i > 7 ? 3 : 0)], x = (i - 6) * RISE; return s.group(s.cyl(0.045, 0.3, TONE[c], { at: [x, 0.15, 0] }), s.cyl(0.045, 0.3, TONE[PAIR[c]], { at: [x, -0.15, 0] })); }), s.cyl(0.05, 13 * RISE, 'violet', { rot: [0, 0, Math.PI / 2], at: [0, 0.32, 0] }), s.cyl(0.05, 13 * RISE, 'violet', { rot: [0, 0, Math.PI / 2], at: [0, -0.32, 0] })); root.add(template); const halo = s.ring(0.42, 0.028, 'violet', { rot: [0, 0, 0] }); halo.scale.set(1.0, 1.25, 1); root.add(halo);
  const at = { cas: V(0, 3), pam: V(0, 2), peek: V(0, 2), paired: V(0, 1.5), gap: V(0, 1.8), guide: V(0, 1.3) }; let paired = 0, status = '', result = '', detail = '';
  s.label('Cas9', () => root.visible && cas.visible && V(-1.1, 1.25, -0.6).add(cas.position), { side: 'top', plain: true }); s.label('guide', () => root.visible && cas.visible && V(-1.75, -1.02, 0.3).add(cas.position), { side: 'left', plain: true }); s.label('template', () => root.visible && template.visible && [template.position.x + 1.15, template.position.y, 0.1], { side: 'right', plain: true });
  s.anchor('cas', () => root.visible && cas.visible && V(-1.35, 0.7, -0.1).add(cas.position)); s.anchor('pam', () => root.visible && at.pam); s.anchor('guide', () => root.visible && cas.visible && at.guide); s.anchor('peek', () => root.visible && at.peek); s.anchor('paired', () => root.visible && at.paired); s.anchor('gap', () => root.visible && at.gap); s.anchor('mended', () => root.visible && at.gap);
  return {
    root,
    update(dt, t) {
      const g = p.stage, fit = Math.round(p.fit), cuts = fit >= 17, land = ramp(g, 0.05, 0.7), slide = ramp(g, 1.4, 2), away = ramp(g, 4.05, 4.6) + (cuts ? 0 : 0) , leave = cuts ? away : ramp(g, 3.5, 4.2), site = lerp(WRONG, SITE, slide), peek = ramp(g, 0.7, 0.95) * (1 - ramp(g, 1.2, 1.4)) * 3.4, n = Math.max(peek, ramp(g, 2.1, 2.95) * fit * (1 - (cuts ? ramp(g, 4.05, 4.4) : ramp(g, 3.2, 3.6)))), apart = cuts ? 0.2 * ramp(g, 3.45, 3.9) + 0.45 * ramp(g, 4.1, 4.4) : 0, mend = cuts ? ramp(g, 4.55, 4.95) : 0, glue = p.fix === 'glue'; paired = g > 2 ? Math.round(n) : Math.min(1, Math.round(peek));
      const float = 0.06 * Math.sin(t * 1.1) * (1 - land) + 0.05 * Math.sin(t) * leave; cas.position.set((site + 9.5 - N / 2) * RISE - 0.9 * (1 - land), Y + 1.85 * (1 - land) + 2.6 * leave + float + 0.1 * Math.sin(Math.PI * slide), 0.35 * (1 - land)); cas.visible = leave < 0.97; cas.scale.setScalar(1 - 0.35 * leave);
      const wide = apart * (1 - mend), lost = glue ? mend : 0, add = glue ? 0 : mend, X = (i) => { const right = i >= CUT, u = i + (right ? 1 : -1) * (1.5 * add - (right ? 0 : 0)) - (right ? 1 : -1) * lost; return { x: (u - (N - 1) / 2) * RISE + (right ? 1 : -1) * wide * 0.5, u }; };
      const open = (i) => { const j = site + 19 - i; return g > 0.6 && i <= site + 19.6 ? clamp(n - j, 0, 1) * ramp(n, 0, 1) : 0; }, bend = (i) => (wide > 0 ? wide * 0.25 * Math.max(0, 1 - Math.abs(i + 0.5 - CUT) / 7) : 0);
      const A = V(0, 0), B = V(0, 0), M = V(0, 0), MA = V(0, 0), MB = V(0, 0), a0 = V(0, 0), b0 = V(0, 0); let q = 0, l = 0, prev = null; const list = []; for (let i = 0; i < N; i++) { if (i === CUT && add > 0.02) for (let k = 0; k < 3; k++) list.push(['new', k]); list.push(['old', i]); }
      for (const [kind, i] of list) {
        const isNew = kind === 'new', gone = !isNew && (i === CUT - 1 || i === CUT) ? 1 - lost : 1, { x, u } = isNew ? { x: (CUT - 0.5 + (i - 1) * add - (N - 1) / 2) * RISE, u: CUT - 0.5 + (i - 1) } : X(i), size = isNew ? add : gone, o = isNew ? 0 : open(i), th = u * TURN + 0.4, c = isNew ? fresh[i] : top[i], drop = isNew ? 0 : bend(i);
        A.set(x, Y + R * Math.cos(th) - drop, R * Math.sin(th)); B.set(x, Y - R * Math.cos(th) - drop, -R * Math.sin(th)); M.set(x, Y - drop, 0); const oA = V(x, Y + 0.92 - 0.12 * Math.cos((i - site - 10) * 0.3), 0.15), oB = V(x, Y + 0.12, 0.3); MA.copy(M).lerp(V(x, oA.y - 0.33, 0.15), o); MB.copy(M).lerp(V(x, Y - 0.24, 0.3), o); A.lerp(oA, o); B.lerp(oB, o);
        rungs.link(q, A, MA, 0.048 * size).tint(q, tones[c]); beads.at(q, A.x, A.y, A.z, 0.062 * Math.max(size, 0.2)).tint(q, s.tone(isNew ? 'violet' : 'stone')); q++; rungs.link(q, B, MB, 0.048 * size).tint(q, tones[PAIR[c]]); beads.at(q, B.x, B.y, B.z, 0.062 * Math.max(size, 0.2)).tint(q, s.tone(isNew ? 'violet' : 'stone')); q++;
        const right = !isNew && i >= CUT, broken = right && prev === 'left' && wide > 0.012; if (prev && !broken) { rails.link(l++, a0, A, 0.045); rails.link(l++, b0, B, 0.045); } prev = right ? 'right' : 'left'; a0.copy(A); b0.copy(B);
        if (!isNew) { if (i === (g < 1.4 ? 39 : 32)) at.pam.copy(A).lerp(MA, 0.5).add(V(0.08, 0, 0.1)); if (i === (g < 1.4 ? WRONG : SITE) + 17) at.peek.copy(B).lerp(MB, 0.9).add(V(0, 0, 0.08)); if (i === SITE + 8) at.paired.copy(MB).add(V(0, 0, 0.08)); if (i === CUT) at.gap.set((x + (a0.x * 0 + X(CUT - 1).x)) / 2, Y - drop + 0.05, 0.2); }
      }
      for (let k = q; k < 2 * (N + 3); k++) { rungs.hide(k); beads.hide(k); } for (let k = l; k < 2 * (N + 4); k++) rails.hide(k); rails.done();
      const base = 2 * (N + 3); let was = null; for (let j = 0; j < 20; j++) { const o = g > 0.6 ? clamp(n - (19 - j), 0, 1) : 0, wrong = 19 - j >= fit, P = V(cas.position.x + (j - 9.5) * RISE, cas.position.y + lerp(-1.0, -0.6, o * (1 - leave)), 0.3), E = P.clone().add(V(0, 0.34, 0)), c = wrong ? 'UCGA'[(j * 3) % 4] === guide[j] ? 'A' : 'UCGA'[(j * 3) % 4] : guide[j]; if (!cas.visible) { rungs.hide(base + j); beads.hide(base + j); if (j) rail2.hide(j - 1); } else { rungs.link(base + j, P, E, 0.048).tint(base + j, tones[c]); beads.at(base + j, P.x, P.y, P.z, 0.062).tint(base + j, s.tone('orange')); if (was) rail2.link(j - 1, was, P, 0.045); } if (j === 6) at.guide.copy(P).add(V(0, 0.1, 0.08)); was = P; } rungs.done(); beads.done(); rail2.done();
      const snip = cuts ? ramp(g, 3.15, 3.45) * (1 - ramp(g, 3.6, 3.9)) : 0; blades.forEach((b, k) => { b.visible = g > 2.6 && g < 4.02; b.position.set((CUT - 0.5 - SITE - 9.5) * RISE, k ? lerp(-0.85, 0.04, snip) - 0.42 : lerp(1.12, 0.72, snip), k ? 0.5 : 0.22); }); template.visible = !glue && cuts && g > 4.1; template.position.set(at.gap.x, Y - 1.15 + 0.15 * (1 - ramp(g, 4.1, 4.5)), 0.1); template.scale.setScalar(Math.max(0.01, ramp(g, 4.1, 4.4))); halo.visible = mend > 0.6; halo.position.set(glue ? at.gap.x : ((CUT - 0.5) - (N - 1) / 2) * RISE, Y, 0.1); halo.scale.set(glue ? 0.6 : 0.9, 1.3, 1);
      status = g < 0.4 ? 'Cas9 drifts about with its guide' : g < 1.4 ? 'It checks a double G at the wrong place' : g < 2.1 ? 'It tries the next double G' : g < 3 ? 'It opens the ladder and compares' : !cuts ? (g < 3.6 ? 'Too few letters fit' : 'It lets go again') : g < 3.45 ? 'All letters fit: the blades close' : g < 4.4 ? 'Both strands are cut' : g < 4.9 ? 'The cell mends the break' : 'Mended'; detail = g > 4.05 ? (cuts ? 'Cut four letters before the double G' : 'No cut') : `${paired} of 20 letters paired`; result = !cuts ? 'No cut: nothing changes' : g < 3.45 ? (fit < 20 ? 'A near miss can still be cut' : 'Not cut yet') : g < 4.9 ? 'The strand has a gap' : glue ? 'Letters are missing: the gene is switched off' : 'Three new letters are written in';
    },
    read() { s.read('a', status); s.read('b', detail); s.read('c', result); },
  };
}

// ---------- 2. where it comes from ----------

function defence(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, V = (x, y, z = 0) => new T.Vector3(x, y, z), Y = 1.35, R = 1.2;
  // The bacterium is a half shell, open to the front: coat, wall and soft inner skin, with hairs all round.
  const oval = (r) => Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a), k = Math.min(1, Math.abs(c) * 8); return [c * r + Math.sign(c) * 1.55 * k, Y + d * r, 0]; });
  const nu = s.low ? 48 : 120, nv = s.low ? 10 : 26, P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i / nu) * 2 * Math.PI, f = (j / nv) * Math.PI / 2, c = Math.cos(a), k = R * (1 + 0.018 * Math.sin(2 * f) * wobble(c * 4, f * 6, Math.sin(a) * 4)); P.push(k * Math.cos(f) * c + Math.sign(c) * 1.55 * Math.min(1, Math.abs(c) * 8), Y + k * Math.cos(f) * Math.sin(a), -k * 0.8 * Math.sin(f)); if (i < nu && j < nv) { const q = j * (nu + 1) + i; I.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
  const hull = new T.BufferGeometry(); hull.setAttribute('position', new T.Float32BufferAttribute(P, 3)); hull.setIndex(I); hull.computeVertexNormals(); const inside = s.tone('leaf').lerp(s.tone('white'), 0.5);
  root.add(s.mesh(hull, 'leaf', { side: 'front', rough: 0.5 }), s.mesh(hull, inside, { side: 'back', rough: 0.7, tex: 'bone', texSize: 1.1 }), ...[[R + 0.02, 0.055, 'leaf'], [R - 0.075, 0.034, s.tone('leaf').lerp(s.tone('white'), 0.45)], [R - 0.135, 0.03, 'orange']].map(([r, w, n]) => s.tube(oval(r), w, n, { closed: true, seg: 220, rough: 0.45 })));
  for (let i = 0; i < 44; i++) { const a = (i / 44) * 2 * Math.PI + 0.05 * Math.sin(i * 5), z = -0.45 * ((i * 0.618) % 1), k = Math.sqrt(1 - (z / R) ** 2), x = Math.cos(a) * R * k + Math.sign(Math.cos(a)) * 1.55; if (Math.abs(x) < 1.75 && Math.sin(a) > 0) continue; const l = 0.26 + 0.1 * Math.sin(i * 3), d = [Math.cos(a), Math.sin(a)]; root.add(s.loft([{ at: [x, Y + d[1] * R * k, z], r: 0.016 }, { at: [x + d[0] * l * 0.55, Y + d[1] * (R * k + l * 0.55), z + 0.04 * Math.sin(i)], r: 0.013 }, { at: [x + d[0] * l + 0.07 * Math.sin(i * 2), Y + d[1] * (R * k + l), z], r: 0.006 }], 'leaf', { seg: 7, steps: 3 })); }
  const grains = s.many('ball', 130, s.tone('violet').lerp(s.tone('white'), 0.25), { r: 0.034, seg: 1, cast: false }); for (let i = 0; i < 130; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / 130) * 0.88, c = Math.cos(a), x = q * R * c + Math.sign(c) * 1.5 * ((i * 0.37) % 1); grains.at(i, x, Y + q * R * Math.sin(a), -0.76 * R * Math.sqrt(Math.max(0, 1 - q * q)) + 0.04); } grains.done(); root.add(grains.mesh);
  root.add(s.box(6.4, 0.1, 2.4, 'wood', { at: [0, -0.06, 0] }));
  // A phage: a head like a cut gem, a collar, a ringed sheath, a base plate and six jointed legs.
  const gem = new T.IcosahedronGeometry(0.36, 0), corner = gem.attributes.position, seen = [], ribs = []; for (let i = 0; i < corner.count; i++) { const v = new T.Vector3().fromBufferAttribute(corner, i); if (!seen.some((q) => q.distanceTo(v) < 0.01)) seen.push(v); }
  seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => { if (a.distanceTo(b) < 0.4) ribs.push([a, b]); })); const sheath = [[0, 0.13]]; for (let i = 0; i < 11; i++) sheath.push([0.078, 0.14 + i * 0.047], [0.092, 0.155 + i * 0.047], [0.078, 0.175 + i * 0.047]); sheath.push([0.04, 0.66], [0, 0.67]);
  const phage = (x) => { const g = s.group(s.mesh(gem, 'red', { at: [0, 0.98, 0], rough: 0.45, flat: true }), s.group(...ribs.map(([a, b]) => s.tube([a, b], 0.017, s.tone('red').lerp(s.tone('white'), 0.25), { seg: 1 })), ...seen.map((v) => s.ball(0.034, s.tone('red').lerp(s.tone('white'), 0.3), { at: v.toArray(), seg: 12 }))), s.lathe(sheath, 'pink', { seg: 24, side: undefined, rough: 0.45 }), s.cyl(0.13, 0.03, 'pink', { at: [0, 0.665, 0], seg: 6, r: 0 }), s.cyl(0.17, 0.055, 'pink', { at: [0, 0.11, 0], seg: 6, r: 0 }), ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 2 * Math.PI + 0.3, c = Math.cos(a), d = Math.sin(a); return s.sculpt([{ limb: [[0.12, 0.12, 0], [0.36, 0.45, 0], [0.5, 0.01, 0]], r: [0.022, 0.021, 0.016] }, { ball: [0.36, 0.45, 0], r: 0.033 }, { ball: [0.51, 0, 0], r: 0.03 }], 'pink', { cell: 0.018, melt: 0.012, rot: [0, -a, 0] }); })); g.children[1].position.y = 0.98; g.home = x; root.add(g); return g; }, one = phage(-1.45), two = phage(1.35);
  // The list of old enemies: dark spacers of equal length, and between them one coloured piece per virus.
  const LX = -0.35, slot = (i) => LX + i * 0.62, repeats = [0, 1, 2, 3, 4].map((i) => s.box(0.2, 0.17, 0.17, 'black', { r: 0.03, at: [slot(i) - 0.31, 0.62, 0.3] })), pieces = ['red', 'blue', 'yellow', 'violet'].map((c, i) => s.box(0.36, 0.15, 0.15, c, { r: 0.04, at: [slot(i), 0.62, 0.3] })); root.add(...repeats, ...pieces, s.tube([[slot(4) - 0.2, 0.62, 0.3], [2.5, 0.68, 0.2], [2.45, 0.95, -0.1], [1.9, 0.9, -0.35], [0.6, 0.72, -0.4], [-0.8, 0.8, -0.4], [-2.1, 0.8, -0.3], [-2.5, 0.95, 0], [-2.1, 0.62, 0.25], [slot(0) - 0.4, 0.62, 0.3]], 0.035, 'grey')); const carried = s.box(0.36, 0.15, 0.15, 'red', { r: 0.04 }); root.add(carried);
  const path = (x0, dir) => (u) => [x0 + dir * (0.15 * u + 1.5 * Math.max(0, u - 0.2)) + 0.2 * Math.sin(u * 17) * Math.min(1, u * 3), 2.55 - 0.95 * Math.min(1, u * 2.6) + 0.17 * Math.cos(u * 17) * Math.min(1, u * 3), 0.25 + 0.25 * Math.cos(u * 17 + 1)], strand = () => { const r = s.rope(16, 'red', { r: 0.045 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }, first = [strand(), strand(), strand()], later = [0, 1, 2, 3].map(strand);
  const scouts = Array.from({ length: 4 }, (_, i) => { const g = s.group(s.sculpt(SCOUT, 'teal', { cell: 0.03, melt: 0.04, rough: 0.5, at: [0, 0, -0.06] }), s.tube([[-0.22, -0.1, 0.14], [-0.08, -0.04, 0.18], [0.08, -0.1, 0.18], [0.22, -0.04, 0.14]], 0.03, i === 3 ? 'blue' : 'red')); g.w = i * 1.9; root.add(g); return g; }), hot = V(0, 2); let msg = '', extra = '';
  s.label('virus', () => { const g = p.tale < 2.2 ? one : two; return root.visible && g.visible && [g.position.x, g.position.y + 1.35, 0]; }, { side: 'top', plain: true }); s.label('bacterium', () => root.visible && [-2.5, 0.5, 0.5], { side: 'bottom', plain: true });
  s.anchor('archive', () => root.visible && [slot(1) + 0.02, 0.72, 0.4]); s.anchor('virus', () => { const g = p.tale < 2.2 ? one : two; return root.visible && g.visible && [g.position.x + 0.2, g.position.y + 1.0, 0.25]; }); s.anchor('scout', () => root.visible && hot);
  const put = (r, f, a, b, off, k) => { const on = b - a > 0.02 && k > 0.03; r.show(on); if (on) r.set(Array.from({ length: 17 }, (_, i) => { const q = f(lerp(a, b, i / 16)); return [q[0] + off[0], q[1] + off[1], q[2] + off[2]]; }), 0.045 * k); };
  return {
    root,
    update(dt, t) {
      const g = p.tale, down = ramp(g, 0, 0.4), in1 = ramp(g, 0.35, 0.95), snip = ramp(g, 1.0, 1.25), carry = ramp(g, 1.3, 1.95), gone = ramp(g, 1.35, 2), f = path(-1.45, 1), h = path(1.35, -1); one.position.set(-1.45, 2.32 + 0.9 * (1 - down), 0); one.visible = g < 2.45; one.scale.setScalar(1 - 0.95 * ramp(g, 2.1, 2.45)); put(first[0], f, 0, Math.min(in1, 0.55), [0, 0, 0], 1 - gone); put(first[1], f, 0.55, snip > 0 ? 0.55 : Math.max(0.55, Math.min(in1, 0.7)), [0, 0, 0], 1); put(first[2], f, 0.7, Math.max(0.7, in1), [0.15 * snip, 0, 0], 1 - gone);
      const from = V(...f(0.62)), to = V(slot(0), 0.62, 0.3); carried.visible = snip > 0.01 && carry < 0.99; carried.position.copy(from).lerp(to, carry); carried.position.y += 0.25 * Math.sin(Math.PI * carry); carried.rotation.z = (1 - carry) * 0.7; pieces[0].visible = carry >= 0.99; repeats[0].visible = true;
      const ready = ramp(g, 2.05, 2.6), in2 = ramp(g, 2.95, 3.4), chop = ramp(g, 3.5, 3.75), fade = ramp(g, 3.75, 4); two.position.set(1.35, 2.32 + 1.1 * (1 - ramp(g, 2.5, 2.95)), 0); two.visible = g > 2.3; two.scale.setScalar(ramp(g, 2.3, 2.6) || 0.01); const E = [0, 0.3, 0.55, 0.78, 1]; later.forEach((r, k) => put(r, h, Math.min(E[k], in2), Math.min(E[k + 1], in2), [(k - 1.5) * -0.24 * chop, -0.2 * (k % 2) * chop, 0.1 * chop * (k % 2 ? 1 : -1)], in2 > E[k] ? 1 - 0.75 * fade : 0));
      scouts.forEach((c, i) => { c.visible = ready > 0.02; const a = t * 0.5 + c.w, roam = V(-1.3 + i * 0.75 + 0.3 * Math.sin(a), 1.35 + 0.3 * Math.cos(a * 1.3), 0.45 + 0.15 * Math.sin(a * 0.8)), goal = i < 3 ? V(...h(E[i + 1] - 0.02)).add(V((i - 1) * -0.2, 0.1 + 0.28 * ramp(g, 3.5, 3.9), 0.16)) : roam; c.position.copy(roam).lerp(goal, ramp(g, 3.15, 3.5) * (1 - 0.0 * fade)); c.scale.setScalar(Math.max(0.01, ready)); if (i === 1) hot.copy(c.position).add(V(0, 0.05, 0.2)); });
      msg = g < 0.35 ? 'A virus lands on the bacterium' : g < 1 ? 'It injects its DNA' : g < 1.3 ? 'A piece is cut out' : g < 2 ? 'The piece is stored in the bacterium’s own DNA' : g < 2.7 ? 'Cas9 proteins carry copies of it' : g < 3.45 ? 'The same virus comes back' : 'Its DNA is recognised and cut'; extra = g < 1.95 ? '3 old enemies on the list' : '4 enemies on the list, newest first';
    },
    read() { s.read('a', msg); s.read('b', extra); s.read('c', p.tale < 1.95 ? 'Many bacteria die in a first attack' : p.tale < 3.5 ? 'This one is prepared' : 'Defended: the virus cannot multiply'); },
  };
}

// ---------- red blood cells, healthy and bent ----------

function cells(s) {
  // Healthy: the measured shape of a red cell, one unit in radius. Bent: a stiff crescent with two pointed ends.
  const disc = bloodCell(s, { r: 1 }).geometry, bent = s.loft(Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * 2 - 1, k = Math.max(0.03, (1 - u * u) ** 0.7); return { at: [u * 1.38, 0, -0.72 * u * u + 0.28], r: [0.4 * k, 0.21 * k ** 0.8] }; }), 'blood', { seg: s.low ? 12 : 22, steps: s.low ? 1 : 2 }).geometry; return { disc, bent };
}

// ---------- 3. sickle cells in a vessel ----------

function blood(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, rand = s.rng(12), { disc, bent } = cells(s), Y = 0.98, L = 3.5, rad = (x) => lerp(0.78, 0.36, ramp(x, -0.4, 0.8));
  const xs = Array.from({ length: 41 }, (_, i) => -L + (i / 40) * 2 * L), ring = [...xs.map((x) => new T.Vector2(rad(x), x)), ...[...xs].reverse().map((x) => new T.Vector2(rad(x) + 0.13, x))]; ring.push(ring[0].clone()); const wall = s.mesh(new T.LatheGeometry(ring, 40, Math.PI / 2, Math.PI), 'pink', { side: 'double', rough: 0.55, tex: 'bone', texSize: 0.8 }); wall.rotation.z = -Math.PI / 2; wall.position.set(0, Y, 0); wall.rotation.order = 'ZXY'; root.add(wall);
  for (const k of [1, -1]) { const sh = new T.Shape(); xs.forEach((x, i) => (i ? sh.lineTo(x, k * rad(x)) : sh.moveTo(x, k * rad(x)))); [...xs].reverse().forEach((x) => sh.lineTo(x, k * (rad(x) + 0.13))); root.add(s.mesh(new T.ShapeGeometry(sh), 'muscle', { side: 'double', at: [0, Y, 0.002], rough: 0.6, tex: 'fabric', texSize: 0.5 }), s.tube(xs.map((x) => [x, Y + k * rad(x), 0]), 0.026, s.tone('pink').lerp(s.tone('white'), 0.35), { seg: 80 }), s.tube(xs.map((x) => [x, Y + k * (rad(x) + 0.13), 0]), 0.026, s.tone('muscle').lerp(s.tone('fat'), 0.5), { seg: 80 })); }
  // The lining is a pavement of flat cells, each with its nucleus.
  const bricks = s.many(new T.SphereGeometry(1, 14, 10), 90, s.tone('pink').lerp(s.tone('violet'), 0.35), { rough: 0.5, cast: false }), bq = new T.Quaternion(), be = new T.Euler(); for (let i = 0; i < 90; i++) { const x = -L + 0.12 + (Math.floor(i / 6) + ((i % 2) * 0.5)) * 0.46, a = 0.25 + (i % 6) * 0.53; bricks.turn(i, x, Y + Math.cos(a) * (rad(x) - 0.004), -Math.sin(a) * (rad(x) - 0.004), [0.085, 0.045, 0.014], bq.setFromEuler(be.set(a + Math.PI / 2, 0, 0))); } bricks.done(); root.add(bricks.mesh);
  root.add(s.box(7.6, 0.1, 2, 'wood', { at: [0, -0.06, 0] }), ...[-2.6, 2.2].map((x) => s.box(0.12, Y - rad(x) - 0.1, 0.9, 'darkwood', { at: [x, (Y - rad(x) - 0.12) / 2, -0.25] })));
  const N = 64, round = s.many(disc, N, 'red', { rough: 0.45 }), sick = s.many(bent, N + 16, 'blood', { rough: 0.45 }); root.add(round.mesh, sick.mesh); const C = Array.from({ length: N }, (_, i) => ({ x: rand.range(-L, L), a: rand() * 6.28, r: Math.sqrt(rand()) * 0.78, h: (i * 0.618) % 1, q: new T.Quaternion().setFromEuler(new T.Euler(rand() * 6, rand() * 6, rand() * 6)), spin: new T.Quaternion().setFromAxisAngle(new T.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), 0.008) })), J = Array.from({ length: 16 }, (_, i) => { const x = 0.15 + (i % 8) * 0.09, a = (i * 2.4) % 6.28, r = (i % 3) * 0.17; return [x, Y + Math.sin(a) * r, -0.12 + 0.2 * Math.cos(a), new T.Quaternion().setFromEuler(new T.Euler(rand() * 3, rand() * 3, rand() * 3))]; });
  // One cell, enlarged and see-through, with its haemoglobin.
  const BX = -1.75, BY = 3.05, K = 0.98, soft = disc.clone(), big = s.mesh(new T.SphereGeometry(1, 48, 32), 'red', { opacity: 0.3, cast: false, rough: 0.4 }), base = big.geometry.attributes.position.array.slice(); big.position.set(BX, BY, 0); big.renderOrder = 5; root.add(big); soft.dispose(); const H = 132, blobs = s.many('ball', H, 'orange', { r: 0.07, seg: 2, cast: false }); root.add(blobs.mesh); const loose = Array.from({ length: H }, () => { const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.86, z = rand.range(-0.2, 0.2); return [Math.cos(a) * r, Math.sin(a) * r, z]; }), rod = Array.from({ length: H }, (_, i) => { const row = i % 6, u = (Math.floor(i / 6) / 21) * 2 - 1, x = u * (1.28 - Math.abs(row - 2.5) * 0.09); return [x, (row - 2.5) * 0.1 * (1 - 0.5 * u * u) - 0.62 * u * u + 0.25, (row % 2) * 0.14 - 0.07]; }); let shape = -1, now = 0, sickShare = 0.7;
  const WORD = 'CCTGTGGAG', GX = 0.42, tile = (c, x, y, k = 1) => { const m = s.textured(new T.PlaneGeometry(0.34 * k, 0.34 * k), s.paint(128, 128, (ctx) => { ctx.fillStyle = `#${s.tone(TONE[c]).getHexString()}`; ctx.fillRect(0, 0, 128, 128); ctx.fillStyle = c === 'G' ? '#222' : '#fff'; ctx.font = 'bold 92px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c, 64, 70); })); m.position.set(x, y, 0.09); root.add(m); return m; }; [...WORD].forEach((c, i) => { root.add(s.box(0.35, 0.36, 0.16, TONE[c], { r: 0.03, at: [GX + i * 0.37, 3.05, 0] })); tile(c, GX + i * 0.37, 3.05); }); const bad = GX + 4 * 0.37; root.add(s.box(0.35, 0.36, 0.16, TONE.A, { r: 0.03, at: [bad, 3.72, 0] }), s.ring(0.29, 0.03, 'bad', { at: [bad, 3.05, 0.12] })); tile('A', bad, 3.72);
  s.label('healthy letter', () => root.visible && [bad + 0.25, 3.72, 0.1], { side: 'right', plain: true }); s.label('a piece of the haemoglobin gene', () => root.visible && [bad, 2.8, 0.1], { side: 'bottom', plain: true }); s.label('one red cell, enlarged', () => root.visible && [BX, BY + 1.02, 0], { side: 'top', plain: true });
  s.anchor('rods', () => root.visible && [BX + 0.35, BY + 0.2, 0.25]); s.anchor('wrong', () => root.visible && [bad + 0.1, 2.98, 0.2]); s.anchor('jam', () => root.visible && [0.42, Y + 0.12, 0.25]); s.anchor('free', () => root.visible && [1.4, Y, 0.2]);
  return {
    root,
    update(dt, t) {
      const want = 0.72 * (1 - ramp(p.fetal, 6, 34)); sickShare += clamp(want - sickShare, -dt * 0.7, dt * 0.7); now = sickShare; const bendK = ramp(now, 0.12, 0.6), jam = ramp(now, 0.25, 0.6), flow = 1 - 0.8 * jam;
      if (Math.abs(bendK - shape) > 0.004) { shape = bendK; const a = big.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = base[i], y = base[i + 1], z = base[i + 2], r = Math.hypot(x, y); a[i] = lerp(x, x * 1.42, shape) * K; a[i + 1] = lerp(y, y * 0.44 * (1 - 0.3 * x * x) - 0.62 * x * x * 1.0 + 0.25, shape) * K; a[i + 2] = lerp(z * (0.26 + 0.16 * r * r), z * 0.27, shape) * K; } big.geometry.attributes.position.needsUpdate = true; big.geometry.computeVertexNormals(); }
      for (let i = 0; i < H; i++) { const a = loose[i], b = rod[i], w = 0.03 * (1 - bendK); blobs.at(i, BX + lerp(a[0], b[0], bendK) * K + w * Math.sin(t * 2 + i), BY + lerp(a[1], b[1], bendK) * K + w * Math.cos(t * 1.7 + i * 2), lerp(a[2], b[2], bendK) * K, 1); if (i < H * clamp(p.fetal / 100, 0, 1)) blobs.tint(i * 2 < H ? i * 2 : i, s.tone('yellow')); } for (let i = 0; i < H; i++) blobs.tint(i, s.tone((i * 0.618) % 1 < p.fetal / 100 ? 'yellow' : 'orange')); blobs.done();
      C.forEach((c, i) => { const r = rad(c.x), v = 0.55 * (0.78 / r) ** 2 * (1 - 0.6 * (c.r / 0.78) ** 2) * flow; c.x += dt * Math.min(v, 1.9); if (c.x > L - 0.1) c.x = -L + 0.1; if (jam > 0.5 && c.x > 0.15 && c.x < 1 && c.h < now) c.x -= dt * v * 0.5; c.q.multiply(c.spin); const k = 0.21, room = Math.max(0.02, r - 0.2), y = Y + Math.sin(c.a) * c.r * room, z = -0.12 - Math.abs(Math.cos(c.a)) * c.r * room * 0.75, isSick = c.h < now; (isSick ? sick : round).turn(i, c.x, y, z, k, c.q); (isSick ? round : sick).hide(i); }); J.forEach(([x, y, z, q], i) => { const on = clamp(jam * 16 - i, 0, 1); if (on < 0.05) sick.hide(N + i); else sick.turn(N + i, x, y, z, 0.21 * on, q); }); round.done(); sick.done();
    },
    read() { s.read('a', now > 0.45 ? 'The haemoglobin sticks together in rods' : now > 0.1 ? 'Only few rods can form' : 'The haemoglobin stays loose'); s.read('b', `About ${Math.round(now * 100)} % of the cells bend here`); s.read('c', now > 0.45 ? 'Bent, stiff cells block the narrow vessel' : now > 0.1 ? 'The blood flows better' : 'The cells slip through easily'); },
  };
}

// ---------- 4. a treatment ----------

function cure(s) {
  const { p } = s, root = s.add(s.group()), T = s.THREE, rand = s.rng(31), V = (x, y, z = 0) => new T.Vector3(x, y, z), { disc, bent } = cells(s), BX = -2.35;
  // A thigh bone, cut open lengthwise, with the marrow showing.
  const outline = [[0.02, 0.1], [0.5, 0.12], [0.62, 0.35], [0.52, 0.62], [0.4, 0.95], [0.37, 1.6], [0.4, 2.3], [0.55, 2.62], [0.66, 2.9], [0.5, 3.14], [0.02, 3.2]], half = s.sculpt([{ limb: [[0, 0.5, 0], [0.03, 1.6, 0], [0, 2.5, 0]], r: [0.4, 0.34, 0.4] }, ...[-1, 1].map((k) => ({ ball: [k * 0.3, 0.32, 0], r: [0.34, 0.3, 0.42], melt: 0.12 })), { limb: [[0, 2.5, 0], [-0.3, 2.86, 0]], r: [0.32, 0.26], melt: 0.15 }, { ball: [-0.42, 2.94, 0], r: 0.33, melt: 0.05 }, { ball: [0.36, 2.72, 0], r: [0.26, 0.32, 0.3], melt: 0.12 }, { ball: [0, 1.6, 20], r: 20, cut: true, melt: 0.01 }], 'bone', { cell: 0.075, melt: 0.1, tex: 'bone', texSize: 0.6 }), flat = (pts, name, z) => { const sh = new T.Shape(); pts.forEach(([r, y], i) => (i ? sh.lineTo(r, y) : sh.moveTo(r, y))); [...pts].reverse().forEach(([r, y]) => sh.lineTo(-r, y)); return s.mesh(new T.ShapeGeometry(sh), name, { at: [0, 0, z], rough: 0.7, tex: 'rock', texSize: 0.9 }); }, bone = s.group(half, flat([[0.02, 0.3], [0.36, 0.34], [0.42, 0.45], [0.3, 0.8], [0.25, 1.2], [0.24, 2.0], [0.29, 2.4], [0.36, 2.6], [0.24, 2.72], [0.02, 2.74]], s.tone('red').lerp(s.tone('pink'), 0.45), 0.03), ...[-1, 1].map((k) => s.tube([[k * 0.05, 0.29, 0.02], [k * 0.36, 0.34, 0.02], [k * 0.42, 0.45, 0.02], [k * 0.3, 0.8, 0.02], [k * 0.25, 1.2, 0.02], [k * 0.24, 2.0, 0.02], [k * 0.29, 2.4, 0.02], [k * 0.36, 2.6, 0.02], [k * 0.24, 2.72, 0.02], [0, 2.74, 0.02]], 0.02, s.tone('bone').lerp(s.tone('sand'), 0.5), { seg: 50 }))); bone.position.set(BX, 0, 0); root.add(bone);
  const DY = 1.12, dish = petriDish(s, { r: 0.88, h: 0.26, agar: 'pink', fill: 0.3 }); dish.position.set(0.15, 1.02, 0); root.add(s.box(8, 0.1, 3, 'planks', { at: [0, -0.06, 0] }), s.box(2.15, 0.08, 1.6, s.tone('white').lerp(s.tone('steel'), 0.18), { r: 0.03, at: [0.15, 0.98, 0], rough: 0.3 }), s.box(2.0, 0.1, 1.45, 'steel', { at: [0.15, 0.9, 0] }), ...[[-0.8, -0.65], [1.1, -0.65], [-0.8, 0.65], [1.1, 0.65]].map(([x, z]) => s.cyl(0.045, 0.92, 'steel', { at: [x, 0.45, z] })), dish);
  const N = 12, stem = s.many(s.sculpt([{ ball: [0, 0, 0], r: 0.108 }, ...Array.from({ length: 9 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 9, a = i * 2.4, k = Math.sqrt(1 - y * y); return { ball: [0.07 * k * Math.cos(a), 0.07 * y, 0.07 * k * Math.sin(a)], r: 0.056 }; })], 'violet', { cell: 0.02, melt: 0.02 }).geometry, 26, 'violet', { rough: 0.45 }), home = Array.from({ length: 26 }, (_, i) => { const y = 0.45 + (i / 25) * 2.15, w = y < 0.75 || y > 2.5 ? 0.26 : 0.13; return V(BX + (i % 2 ? 1 : -1) * w * (0.6 + 0.4 * rand()), y, 0.1); }), spot = Array.from({ length: N }, (_, i) => { const a = i * 2.4, r = 0.21 * Math.sqrt(i + 0.3); return V(0.15 + Math.cos(a) * r, DY + 0.1, Math.sin(a) * r); }); root.add(stem.mesh); const picks = Array.from({ length: N }, (_, i) => i * 2 + 1);
  const scissors = [0, 1, 2].map((i) => { const g = s.group(s.sculpt(SCOUT, 'teal', { cell: 0.03, melt: 0.04, rough: 0.5 }), s.tube([[-0.2, -0.09, 0.12], [-0.07, -0.04, 0.16], [0.07, -0.09, 0.16], [0.2, -0.04, 0.12]], 0.026, 'orange')); root.add(g); return g; });
  // The blood vessel on the right: a half pipe with cells flowing down.
  const VX = 2.35, VR = 0.5; const pipe = s.mesh(new T.CylinderGeometry(VR, VR, 3.1, 40, 1, true, Math.PI / 2, Math.PI), 'pink', { side: 'double', rough: 0.55, tex: 'bone', texSize: 0.8, at: [VX, 1.65, 0] }), pipe2 = s.mesh(new T.CylinderGeometry(VR + 0.1, VR + 0.1, 3.1, 40, 1, true, Math.PI / 2, Math.PI), 'muscle', { side: 'double', rough: 0.8, at: [VX, 1.65, 0] }); root.add(pipe, pipe2, ...[-1, 1].map((k) => s.box(0.1, 3.1, 0.03, 'muscle', { r: 0, tex: 'fabric', texSize: 0.5, at: [VX + k * (VR + 0.05), 1.65, 0] })), ...[-1, 1].flatMap((k) => [[VR, s.tone('pink').lerp(s.tone('white'), 0.35)], [VR + 0.1, s.tone('muscle').lerp(s.tone('fat'), 0.5)]].map(([r, n]) => s.cyl(0.024, 3.1, n, { at: [VX + k * r, 1.65, 0.01] }))));
  const M = 40, round = s.many(disc, M, 'red', { rough: 0.45 }), sick = s.many(bent, M, 'blood', { rough: 0.45 }); root.add(round.mesh, sick.mesh); const C = Array.from({ length: M }, (_, i) => ({ y: rand.range(0.15, 3.15), x: rand.range(-0.32, 0.32), z: rand.range(-0.3, 0.02), h: (i * 0.618) % 1, q: new T.Quaternion().setFromEuler(new T.Euler(rand() * 6, rand() * 6, rand() * 6)), spin: new T.Quaternion().setFromAxisAngle(new T.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), 0.01) }));
  const there = s.arrow('accent', { r: 0.03 }).set([-1.5, 2.85, 0.1], [-0.5, 2.3, 0.1]), back = s.arrow('accent', { r: 0.03 }).set([-0.5, 2.3, 0.1], [-1.5, 2.85, 0.1]); root.add(there, back); const purple = s.tone('violet'), green = s.tone('green'); let share = 0.7, msg = '';
  s.label('bone marrow', () => root.visible && [BX, 3.25, 0], { side: 'top', plain: true }); s.label('in the laboratory', () => root.visible && [0.15, 0.86, 0.82], { side: 'bottom', plain: true }); s.label('blood vessel', () => root.visible && [VX, 3.25, 0], { side: 'top', plain: true });
  s.anchor('stems', () => root.visible && home[14].clone().add(V(0.02, 0.04, 0.12))); s.anchor('dish', () => root.visible && spot[1].clone().add(V(0, 0.1, 0.05))); s.anchor('edited', () => root.visible && spot[3].clone().add(V(0, 0.1, 0.05))); s.anchor('empty', () => root.visible && [BX + 0.08, 1.5, 0.06]); s.anchor('flow', () => root.visible && [VX + 0.05, 1.7, 0.12]);
  return {
    root,
    update(dt, t) {
      const g = p.step, out = (i) => ramp(g, 0.1 + i * 0.04, 0.5 + i * 0.04), ret = (i) => ramp(g, 2.55 + i * 0.025, 2.75 + i * 0.025), clear = ramp(g, 2.05, 2.45), grow = ramp(g, 3.1, 3.8), done = (i) => ramp(g, 1.15 + i * 0.06, 1.3 + i * 0.06), wob = (i) => 0.012 * Math.sin(t * 1.6 + i);
      for (let i = 0; i < 26; i++) { const k = picks.indexOf(i); if (k >= 0) { const a = out(k), b = ret(k), v = a * (1 - b), q = home[i].clone().lerp(spot[k], v); q.y += 0.75 * Math.sin(Math.PI * v) * (v < 1 ? 1 : 0); stem.at(i, q.x, q.y + wob(i), q.z, 0.95 + 0.35 * v).tint(i, purple.clone().lerp(green, done(k))); } else { const k2 = Math.max(1 - clear, grow); if (k2 < 0.03) stem.hide(i); else stem.at(i, home[i].x, home[i].y + wob(i), home[i].z, 0.95 * k2).tint(i, clear > 0.9 ? green : purple); } } stem.done();
      scissors.forEach((c, i) => { const on = ramp(g, 0.95, 1.1) * (1 - ramp(g, 2.0, 2.2)); c.visible = on > 0.03; const j = Math.floor((t * 0.6 + i * 1.3) % 12), a = spot[j]; c.at ??= V(0.15, 1.9, 0); c.at.lerp(a.clone().add(V(0.02, 0.26, 0.05)), Math.min(1, dt * 3)); c.position.copy(c.at); c.scale.setScalar(Math.max(0.01, on)); }); there.visible = g > 0.02 && g < 1.05; back.visible = g > 2.45 && g < 3.15;
      const want = 0.72 * (1 - ramp(g, 3.2, 4)) + 0.03; share += clamp(want - share, -dt, dt); C.forEach((c, i) => { c.y -= dt * lerp(0.75, 0.3, share / 0.75); if (c.y < 0.15) c.y = 3.15; c.q.multiply(c.spin); const isSick = c.h < share; (isSick ? sick : round).turn(i, VX + c.x, c.y, c.z, 0.16, c.q); (isSick ? round : sick).hide(i); }); round.done(); sick.done();
      msg = g < 0.1 ? 'The marrow makes red cells that bend' : g < 1.05 ? 'Stem cells are collected' : g < 2.02 ? 'Cas9 cuts one switch in each cell' : g < 2.5 ? 'Strong medicine empties the marrow' : g < 3.1 ? 'The edited cells go back into the blood' : g < 3.8 ? 'They settle and multiply' : 'The marrow makes better red cells';
    },
    read() { s.read('a', msg); s.read('b', p.step < 3.1 ? 'Fetal haemoglobin: a few per cent' : p.step < 3.8 ? 'Fetal haemoglobin is rising' : 'Fetal haemoglobin: about 40 %'); s.read('c', p.step < 3.1 ? 'Months in and out of hospital' : p.step < 3.8 ? 'New blood cells after some weeks' : 'Hardly any cells bend'); },
  };
}
