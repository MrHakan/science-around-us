// Shuffling the genes, in four scenes: three pairs of chromosomes that trade pieces and are dealt into four cells,
// the 22 pairs of two children laid side by side, sperm with an X or a Y on their way to an egg, and the switch
// on the Y that turns a gland into a testis. Every "chance" here is really drawn.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// Human chromosomes 1–22: length and place of the waist, in millions of letters (GRCh38, rounded).
const MB = [249, 242, 198, 190, 182, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51], WAIST = [123, 94, 91, 50, 49, 60, 60, 45, 43, 40, 53, 36, 18, 17, 19, 37, 25, 19, 26, 28, 12, 15], ALL = MB.reduce((a, b) => a + b);
// Crossings that reach one egg or sperm, on average: at least half a crossing per chromosome, more on long ones. In all 42.8 (egg) and 25.9 (sperm).
const TIMES = [(mb) => 0.5 + (31.8 * mb) / ALL, (mb) => 0.5 + (14.9 * mb) / ALL];

export default {
  id: 'meiosis',
  label: 'A see-through cell with three pairs of red and blue chromosomes that trade pieces and are dealt into four cells',
  shadow: 7,
  views: {
    home: { from: [0.7, 3.1, 9.7], at: [0, 2.45, 0] },
    cross: { from: [-0.5, 2.8, 4.1], at: [-0.75, 2.45, 0] },
    kids: { from: [0.4, 3.3, 13.4], at: [0, 2.6, 0] },
    match: { from: [-1.6, 3.1, 6.6], at: [-2.25, 2.75, 0] },
    race: { from: [0.3, 3.3, 11.2], at: [-0.1, 2.3, 0] },
    egg: { from: [0.9, 2.9, 6.2], at: [1.9, 2.05, 0] },
    switch: { from: [0.3, 3.1, 9.4], at: [0, 2.15, 0] },
    gene: { from: [-1.9, 3, 5], at: [-2.45, 2.55, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'swap', options: [{ value: 'swap', label: 'Swap and deal', view: 'home' }, { value: 'kids', label: 'Two children' }, { value: 'race', label: 'X or Y' }, { value: 'switch', label: 'The switch' }] },
    stage: { label: 'Stage', min: 0, max: 4, step: 0.05, value: 1.2, digits: 1, hint: '1 paired up · 2 swapped · 3 first split · 4 second split', when: (p) => p.mode === 'swap' },
    who: { label: 'The two are', value: 'sibs', options: [{ value: 'sibs', label: 'Brothers or sisters' }, { value: 'half', label: 'Same mother only' }, { value: 'twins', label: 'Identical twins' }], when: (p) => p.mode === 'kids' },
    trade: { label: 'Partners swap pieces', value: true, when: (p) => p.mode === 'kids' },
    only: { label: 'Fade what they do not share', value: false, when: (p) => p.mode === 'kids' },
    week: { label: 'Weeks after fertilisation', min: 4, max: 14, step: 0.1, value: 5, digits: 1, when: (p) => p.mode === 'switch' },
    sperm: { label: 'The sperm brought', value: 'y', options: [{ value: 'y', label: 'a Y' }, { value: 'x', label: 'an X' }], when: (p) => p.mode === 'switch' },
    sry: { label: 'The SRY gene', value: 'on', options: [{ value: 'on', label: 'In its place on the Y' }, { value: 'off', label: 'Broken' }, { value: 'moved', label: 'Slipped onto the X' }], when: (p) => p.mode === 'switch' },
  },
  actions: { deal: { label: 'Deal again', primary: true }, births: '1,000 births' },
  readouts: { a: 'Now', b: { swap: 'This deal', kids: 'Counted', race: 'Births', switch: 'Chromosomes' }, c: 'Result' },
  notes: {
    mum: { title: 'Two of each', text: 'You have every chromosome twice: one copy from your mother (red) and one from your father (blue).' },
    child: { title: 'First child', text: 'Her chromosomes stand above the line. Those of the second child hang below it, like a mirror image.' },
    eggAt: { title: 'The egg', text: 'About a tenth of a millimetre wide. The sperm are drawn to the same scale: their heads are twenty times smaller.' },
    gland: { title: 'A gland that can go either way', text: 'Until about week six it looks the same in every embryo. It can still become testis or ovary.' },
  },
  anchors: ['dad', 'crossing', 'plate', 'cell', 'half', 'shared', 'grand', 'xy', 'winner', 'crowd', 'sryAt', 'cords', 'nests'],
  chart: { height: 140, label: 'Share of the genome that two children have in common, share of boys among births, or activity of two switch genes by week' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { swap: dealing(s), kids: children(s), race: race(s), switch: gland(s) };
    const again = (k) => () => scenes[k].renew?.();
    let auto = false, mine = false, first = true; // the cell divides by itself until the reader takes the slider
    const stop = () => { if (!mine) auto = false; };
    return {
      on: { stage: stop, mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, who: again('kids'), trade: again('kids'), only: again('kids'), sperm: again('switch'), sry: again('switch') },
      act: { deal() { if (p.mode === 'switch') s.set('mode', 'race'); if (p.mode === 'swap') { mine = true; s.set('stage', 1.2); mine = false; auto = true; } scenes[p.mode].deal(); }, births() { s.set('mode', 'race'); scenes.race.births(); } },
      update(dt, t) {
        if (first) { first = false; auto = p.mode === 'swap' && p.stage === 1.2; }
        if (auto && p.mode === 'swap') { mine = true; s.set('stage', Math.min(4, p.stage + dt * (p.stage > 1.45 && p.stage < 2.1 ? 0.2 : 0.42))); mine = false; if (p.stage >= 4) auto = false; }
        scenes[p.mode].update(dt, t);
      },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/**
 * One chromosome thread, wound into a rod. .set((u, out) => …) lays its middle line (u: 0 … 1) into the scene,
 * .tint((u) => colour) paints every stretch. waist: where the two copies are held together.
 */
function rod(s, { waist, r = 0.1, seed = 1, fine = 1 }) {
  const NU = Math.round((s.low ? 40 : 120) * fine), NV = s.low ? 8 : 18, n = (NU + 1) * NV, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), R = new Float32Array((NU + 1) * NV), S = new Float32Array((NU + 1) * NV), band = new Float32Array(n), I = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j < NV; j++) {
    const u = i / NU, a = (j / NV) * TAU, end = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - Math.min(u, 1 - u) / 0.06) ** 2)), wind = s.low ? 0 : Math.sin(u * 105 * fine - a + 1.5 * Math.sin(a * 2 + u * 19)) * 0.75 + 0.25 * Math.sin(u * 190 + a * 5);
    R[i * NV + j] = r * end * (1 - 0.36 * Math.exp(-(((u - waist) / 0.045) ** 2))) * (1 + 0.1 * wind);
    band[i * NV + j] = (0.74 + 0.34 * (0.5 + 0.5 * Math.sin(u * 47 + seed + Math.sin(u * 15 + seed) * 2.1))) * (1 + 0.18 * wind);
    if (i < NU) { const q = i * NV + j, b = i * NV + ((j + 1) % NV); I.push(q, b, q + NV, b, b + NV, q + NV); }
  }
  const g = new s.THREE.BufferGeometry(); for (const [k, A] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new s.THREE.BufferAttribute(A, 3).setUsage(s.THREE.DynamicDrawUsage)); g.setIndex(I);
  const mesh = s.mesh(g, '#ffffff', { vertexColors: true, rough: 0.55 }); mesh.frustumCulled = false;
  const L = Array.from({ length: NU + 1 }, () => [0, 0, 0]), COS = Float64Array.from({ length: NV }, (_, j) => Math.cos((j / NV) * TAU)), SIN = Float64Array.from({ length: NV }, (_, j) => Math.sin((j / NV) * TAU));
  return {
    mesh,
    set(line) {
      for (let i = 0; i <= NU; i++) line(i / NU, L[i]);
      for (let i = 0; i <= NU; i++) {
        const a = L[Math.max(0, i - 1)], b = L[Math.min(NU, i + 1)], o = L[i]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1e-6; tx /= l; ty /= l; tz /= l;
        let xx = -ty, xy = tx; const k = Math.sqrt(xx * xx + xy * xy) || 1e-6; xx /= k; xy /= k; const zx = -tz * xy, zy = tz * xx, zz = tx * xy - ty * xx; // two directions across the thread
        for (let j = 0; j < NV; j++) {
          const q = i * NV + j, ca = COS[j], sa = SIN[j], nx = xx * ca + zx * sa, ny = xy * ca + zy * sa, nz = zz * sa, rr = R[q], slope = i && i < NU ? (R[q + NV] - R[q - NV]) / l : i ? -3 : 3;
          P[q * 3] = o[0] + nx * rr; P[q * 3 + 1] = o[1] + ny * rr; P[q * 3 + 2] = o[2] + nz * rr;
          const mx = nx - tx * slope, my = ny - ty * slope, mz = nz - tz * slope, m = Math.sqrt(mx * mx + my * my + mz * mz); N[q * 3] = mx / m; N[q * 3 + 1] = my / m; N[q * 3 + 2] = mz / m;
        }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    },
    tint(fn) { for (let i = 0; i <= NU; i++) { const c = fn(i / NU); for (let j = 0; j < NV; j++) { const q = i * NV + j, v = band[q]; C[q * 3] = c.r * v; C[q * 3 + 1] = c.g * v; C[q * 3 + 2] = c.b * v; } } g.attributes.color.needsUpdate = true; },
  };
}

// ---------- 1. swapped, then dealt ----------

function dealing(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(12), T = s.THREE, Y = 2.45, CY = 1.27, tones = [s.tone('red'), s.tone('blue')];
  // Three pairs stand for 23. K: length, waist, left end when they are lined up, and where a loose one floats at first.
  const K = [{ len: 1.5, cen: 0.49, x: -1.98, loose: [[-0.95, 0.75, 1.1], [0.75, -0.85, 0.5]] }, { len: 1.14, cen: 0.31, x: -0.24, loose: [[0.65, 0.95, -0.5], [-0.5, -0.35, 2.2]] }, { len: 0.82, cen: 0.4, x: 1.14, loose: [[1.35, 0.1, 1.9], [-1.25, -0.45, 0.2]] }];
  const Q = []; for (let k = 0; k < 3; k++) for (const h of [0, 1]) for (const inner of [0, 1]) { const m = rod(s, { waist: K[k].cen, r: 0.118, seed: k * 3, fine: K[k].len / 1.3 }); root.add(m.mesh); Q.push({ k, h, inner, m, at: [0, 0, 0] }); }
  const knots = s.many('ball', 12, 'ink', { r: 0.085, seg: 3 }), hooks = s.many('ball', 6, 'gold', { r: 0.075, seg: 3 }), hubs = s.many('ball', 6, 'gold', { r: 0.07, seg: 3 }), threads = s.many(new T.CylinderGeometry(0.011, 0.011, 1, 6), 60, 'gold', { cast: false }); for (const m of [knots, hooks, hubs, threads]) root.add(m.mesh);
  const halo = Array.from({ length: 4 }, () => { const m = s.ring(0.27, 0.018, 'warn', { cast: false, plain: true }); root.add(m); return m; });
  // Three skins: the first cell, and the two that come out of it. Each is a Cassini oval, which pinches in two by itself.
  const NU = 40, NV = 40, ROUND = Array.from({ length: NV + 1 }, (_, b) => [Math.cos((b / NV) * TAU), Math.sin((b / NV) * TAU)]), skins = [0, 1, 2].map((i) => { const g = new T.BufferGeometry(), I = []; for (const side of [0, 1]) for (let a = 0; a < NU; a++) for (let b = 0; b < NV; b++) { const q = (side * (NU + 1) + a) * (NV + 1) + b; I.push(q, q + 1, q + NV + 1, q + 1, q + NV + 2, q + NV + 1); } g.setAttribute('position', new T.BufferAttribute(new Float32Array(2 * (NU + 1) * (NV + 1) * 3), 3)); g.setIndex(I); const m = s.mesh(g, 'teal', { opacity: 0.16, cast: false, receive: false, side: 'double', rough: 0.3 }); m.renderOrder = 6; m.key = ''; if (i) { m.rotation.z = Math.PI / 2; } root.add(m); return m; });
  const pinch = (m, q, E, M) => { const key = `${q.toFixed(3)}${E.toFixed(2)}`; if (m.key === key) return; m.key = key; const A = m.geometry.attributes.position.array, e = Math.sqrt(1 + q * q), top = q * q >= 0.5 ? 1 / (2 * q) : Math.sqrt(1 - q * q), x0 = q > 1 ? Math.sqrt(q * q - 1) : 0; let i = 0;
    for (const side of [1, -1]) for (let a = 0; a <= NU; a++) { const x = q > 1 ? x0 + (e - x0) * (0.5 - 0.5 * Math.cos((a / NU) * Math.PI)) : e * Math.sin((a / NU) * Math.PI / 2), r = Math.sqrt(Math.max(0, -(x * x + q * q) + Math.sqrt(4 * q * q * x * x + 1))) * (M / top); for (let b = 0; b <= NV; b++) { A[i++] = ROUND[b][0] * r; A[i++] = side * x * (E / e); A[i++] = ROUND[b][1] * r; } }
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); };
  const nucleus = s.ball(1.62, 'violet', { opacity: 0.1, cast: false, receive: false, at: [0, Y, 0], seg: 48 }); nucleus.material = nucleus.material.clone(); nucleus.renderOrder = 5; root.add(nucleus);

  let cuts, side, flip, mixed = null, hands = 0;
  const deal = () => {
    cuts = K.map(({ cen, len }) => { const on = (up) => cen + (up ? rand.range(0.3, 0.82) * (1 - cen) : -rand.range(0.3, 0.82) * cen), up = rand() < 0.5; return len > 1.2 || (len > 1 && rand() < 0.4) ? [on(true), on(false)] : [on(len < 1.2 ? true : up)]; });
    side = K.map(() => (rand() < 0.5 ? 1 : -1)); flip = K.map(() => [rand() < 0.5 ? 1 : -1, rand() < 0.5 ? 1 : -1]); mixed = null; hands++;
  };
  // Has the thread changed sides between its waist and the place u?
  const across = (k, u) => { let f = 1; for (const c of cuts[k]) if (c - K[k].cen > 0 === u - K[k].cen > 0) f *= -Math.tanh(((Math.abs(u - K[k].cen) - Math.abs(c - K[k].cen)) * K[k].len) / 0.075); return f; };
  const paint = (on) => { if (mixed === on) return; mixed = on; const c = new T.Color(); for (const q of Q) q.m.tint((u) => c.copy(tones[on && q.inner && across(q.k, u) < 0 ? 1 - q.h : q.h])); };
  deal();

  const up = new T.Vector3(0, 1, 0), v = new T.Vector3(), turn = new T.Quaternion(); let nT = 0, last = '';
  const thread = (a, b) => { v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = v.length(); if (l < 0.02 || nT >= 60) return; turn.setFromUnitVectors(up, v.divideScalar(l)); threads.turn(nT++, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, [1, l, 1], turn); };
  function lay(t) {
    const g = p.stage, grow = ramp(g, 0.1, 0.55), meet = ramp(g, 0.6, 1.1), done = g > 1.5, gap = lerp(0.3, 0.56, ramp(g, 1.5, 2)), rot = ramp(g, 3.05, 3.35), part = ramp(g, 3.4, 3.95), row = ramp(g, 3.6, 4); paint(done);
    nT = 0; const poles = g > 2.05 && g < 3.06 ? ramp(g, 2.05, 2.25) * (1 - ramp(g, 2.9, 3.05)) : 0, poles2 = g > 3.2 && g < 4 ? ramp(g, 3.2, 3.4) * (1 - ramp(g, 3.85, 4)) : 0;
    Q.forEach((q, i) => {
      const { k, h, inner } = q, { len, cen, x, loose } = K[k], up2 = side[k] * (h ? 1 : -1), twin = (inner ? 1 : -1) * flip[k][h], [lx, ly, lr] = loose[h], fade = g < 0.1 && inner ? 0 : 1, wob = (1 - meet) * 0.05 * Math.sin(t * 1.1 + i);
      q.m.mesh.visible = !(inner && grow < 0.02); let out;
      if (g < 3.05) {
        const cx = lerp(lx, x + cen * len, meet), cy = ly * (1 - meet) + wob, phi = lr * (1 - meet), c = Math.cos(phi), n = Math.sin(phi), dz = (h ? -1 : 1) * 0.12;
        out = (u, o) => {
          const d = u - cen, far = Math.abs(d), f = done && inner ? across(k, u) : 1, own = up2 * (inner ? gap / 2 : gap / 2 + 0.215), track = done && inner ? up2 * f * (gap / 2) : own;
          const late = 0.75 * far, pull = ramp(g, 2.2 + 0.45 * late, 2.7 + 0.45 * late), end = up2 * (CY - 0.62 * Math.min(1, far * 1.7) ** 1.4 * (1 - ramp(g, 2.8, 3.05))) + twin * 0.108;
          const lat = lerp(lerp(twin * 0.108 * grow, track, meet), end, pull), along = d * len; o[0] = cx + c * along - n * lat; o[1] = Y + cy + n * along + c * lat; o[2] = done && inner ? dz * Math.max(0, 1 - f * f) * (1 - pull) : 0;
        };
      } else {
        const phi = rot * Math.PI / 2, c = Math.cos(phi), n = Math.sin(phi), to = -twin * 1.2 + (k - 1) * 0.42, cx = lerp(lerp(x + cen * len, [-0.34, 0.12, 0.42][k], rot), to, 0), mid = lerp(0, (cen - 0.5) * len + [0, -0.05, -0.1][k], rot);
        out = (u, o) => {
          const d = u - cen, far = Math.abs(d), pull = ramp(g, 3.4 + 0.28 * far, 3.75 + 0.28 * far), lat = twin * (0.108 + 0.5 * far ** 1.5 * rot * (1 - pull)), along = d * len, sx = cx + c * along - n * lat, sy = n * along + c * lat; o[0] = lerp(sx, to, pull); o[1] = Y + up2 * CY + sy + mid; o[2] = [0.32, -0.3, 0.05][k] * rot * (1 - row);
        };
      }
      const w = q.at; out(cen, w); q.m.set(out); knots.at(i, w[0], w[1], w[2], fade * (q.m.mesh.visible ? 1 : 0)); q.up = up2; q.right = -twin;
      if (poles) thread(w, [0, Y + up2 * 2.02, 0]); if (poles2) thread(w, [-twin * 2.0, Y + up2 * CY, 0]);
    });
    if (poles) for (const k of [1, -1]) for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.21; thread([Math.sin(a) * 1.6, Y + k * 0.35, Math.cos(i * 2.1) * 0.5], [0, Y + k * 2.02, 0]); }
    threads.show(nT).done(); knots.done();
    [[0, 2.02], [0, -2.02], [2, CY], [-2, CY], [2, -CY], [-2, -CY]].forEach(([x, y], i) => hubs.at(i, x, Y + y, 0, i < 2 ? poles : poles2)); hubs.done();
    let n = 0; for (let k = 0; k < 3; k++) for (const c of cuts[k]) { const x = K[k].x + c * K[k].len, on = g > 1.2 && g < 2.45; hooks.at(n, x, Y, 0.06, on && g > 1.35 && g < 1.62 ? 0.9 : 0); halo[n % 4].visible = on && n < 4; halo[n % 4].position.set(x, Y, 0.12); halo[n % 4].scale.setScalar(1 + 0.12 * Math.sin(t * 3 + n)); n++; } for (; n < 6; n++) { hooks.at(n, 0, -99, 0, 0); if (n < 4) halo[n].visible = false; } hooks.done();
    const one = ramp(g, 2.35, 3.05); skins[0].visible = g < 3.05; skins[1].visible = skins[2].visible = g >= 3.05; pinch(skins[0], one * 1.03, lerp(2.2, CY + 1.2, one), lerp(2.2, 1.22, one)); skins[0].position.set(0, Y, 0); const two = ramp(g, 3.45, 4); for (const k of [1, 2]) { pinch(skins[k], two * 1.03, lerp(1.24, 2.34, two), lerp(1.24, 1.13, two)); skins[k].position.set(0, Y + (k === 1 ? CY : -CY), 0); }
    nucleus.visible = g < 0.95; nucleus.material.opacity = 0.1 * (1 - ramp(g, 0.6, 0.95));
  }
  const inCell = (right, top) => K.map((_, k) => { const q = Q.find((x) => x.k === k && x.right === right && x.up === top); return q.inner ? 'mixed' : q.h ? 'blue' : 'red'; });
  const at = (f) => { const q = Q.find(f); return q.at; };
  s.label('from her mother', () => root.visible && p.stage < 0.75 && [K[0].loose[0][0] - 0.75, Y + 1.0, 0], { side: 'left', plain: true }); s.label('from her father', () => root.visible && p.stage < 0.75 && [K[0].loose[1][0] + 0.75, Y - 1.05, 0], { side: 'right', plain: true });
  s.anchor('mum', () => root.visible && at((q) => !q.k && !q.h && !q.inner)); s.anchor('dad', () => root.visible && at((q) => !q.k && q.h && !q.inner)); s.anchor('crossing', () => root.visible && p.stage > 1.2 && [K[0].x + cuts[0][0] * K[0].len, Y, 0.1]); s.anchor('plate', () => root.visible && at((q) => q.k === 1 && q.h && !q.inner)); s.anchor('cell', () => root.visible && p.stage > 3.3 && [-1.95, Y + CY + 0.4, 0.5]);
  let clock = 1;
  return {
    root, deal,
    update(dt, t) {
      const key = `${p.stage}|${hands}`; if (key !== last || p.stage < 1.1 || (p.stage > 1.2 && p.stage < 2.45)) lay(t); last = key;
      if ((clock += dt) < 0.15) return; clock = 0; const g = p.stage;
      s.read('a', g < 0.6 ? 'Every chromosome is copied' : g < 1.3 ? 'Partners lie side by side' : g < 2.2 ? 'Pieces have changed places' : g < 3.1 ? 'First split: partners part' : g < 3.95 ? 'Second split: copies part' : 'Four eggs or sperm to be');
      s.read('b', g < 3 ? `Number ${hands}` : `${side.map((x) => (x > 0 ? 'blue' : 'red')).join(', ')} went up`); s.read('c', g < 3.95 ? '3 pairs: 8 ways to deal. 23 pairs: 8,388,608' : `Four different sets. Top right: ${inCell(1, 1).join(', ')}`);
    },
    // How many ways there are to deal n pairs: a straight line on this scale.
    chart(ctx, w, h, c) {
      const D = Array.from({ length: 23 }, (_, i) => [i + 1, (i + 1) * Math.log10(2)]), { mx, my } = plot(ctx, { x: 74, y: 12, w: w - 200, h: h - 38, xmin: 1, xmax: 23, ymin: 0, ymax: 7.2, grid: 3, c, xlabel: 'pairs of chromosomes', series: [{ data: D, color: c.accent, width: 2.5 }] });
      [[0, '1'], [2.4, '250'], [4.8, '63,000'], [7.2, '16 million']].forEach(([v2, t]) => label(ctx, t, 68, my(v2) + 4, { color: c.muted, size: 10, align: 'right' }));
      for (const [n, t] of [[3, 'here: 8 ways'], [23, 'you: 8.4 million']]) { ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(n), my(n * Math.log10(2)), 4, 0, TAU); ctx.fill(); label(ctx, t, mx(n) + 8, my(n * Math.log10(2)) + (n < 5 ? 12 : 5), { color: c.ink, size: 11 }); }
    },
  };
}

// ---------- 2. two children side by side ----------

/** What one egg or sperm carries: for each chromosome the places (0–1) where it changes from one grandparent to the other. */
function gamete(rand, male, trade) {
  return MB.map((mb) => {
    const cuts = []; if (trade) { let n = 1, q = Math.exp(-(2 * TIMES[male](mb) - 1)), k = rand(); while (k > q) { n++; k *= rand(); } for (let i = 0; i < n; i++) if (rand() < 0.5) cuts.push(rand()); cuts.sort((a, b) => a - b); }
    return { first: rand() < 0.5 ? 1 : 0, cuts };
  });
}
const whose = (g, x) => { let k = g.first; for (const c of g.cuts) if (x > c) k = 1 - k; return k; };
/** Share of the genome (by length) that two eggs, or two sperm, have in common. */
function common(A, B) {
  let sum = 0;
  for (let c = 0; c < 22; c++) { const a = A[c].cuts, b = B[c].cuts; let i = 0, j = 0, x = 0, same = A[c].first === B[c].first, got = 0; while (x < 1) { const y = Math.min(a[i] ?? 1, b[j] ?? 1); if (same) got += y - x; x = y; if (y >= 1) break; if (a[i] === y) i++; else j++; same = !same; } sum += got * MB[c]; }
  return sum / ALL;
}

function children(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(5), T = s.THREE, MID = 2.62, K = 1.78 / 249, STEP = 0.056, X0 = -3.92, DX = 0.372;
  // A board on the wall: the first child's chromosomes stand on the line, the second child's hang below it.
  root.add(s.box(8.7, 4.35, 0.12, 'plaster', { at: [0, MID, -0.3] })); for (const y of [-1, 1]) root.add(s.box(8.94, 0.14, 0.22, 'wood', { at: [0, MID + y * 2.22, -0.26] })); for (const x of [-1, 1]) root.add(s.box(0.14, 4.3, 0.22, 'wood', { at: [x * 4.4, MID, -0.26] })); root.add(s.box(8.5, 0.05, 0.14, 'wood', { at: [0, MID, -0.18] }));
  const ring = s.low ? new T.CylinderGeometry(0.07, 0.07, STEP, 8) : new T.LatheGeometry([[0, -0.5], [0.8, -0.5], [0.95, -0.34], [1, 0], [0.95, 0.34], [0.8, 0.5], [0, 0.5]].map(([x, y]) => new T.Vector2(x * 0.07, y * STEP)), 14);
  const disc = []; for (const kid of [0, 1]) MB.forEach((mb, c) => { const n = Math.round((mb * K) / STEP); for (const dad of [0, 1]) for (let i = 0; i < n; i++) disc.push({ kid, c, dad, u: (i + 0.5) / n, x: X0 + c * DX + (dad ? 0.082 : -0.082), y: MID + (kid ? -1 : 1) * (0.06 + (i + 0.5) * STEP), thin: 1 - 0.38 * Math.exp(-(((((i + 0.5) / n - WAIST[c] / mb) * n) / 1.3) ** 2)) }); });
  const many = s.many(ring, disc.length, 'white', { rough: 0.55 }), still = new T.Quaternion(); root.add(many.mesh);
  // The four grandparents, each in one colour, on a shelf where the chromosomes are short.
  const GRAND = ['red', 'orange', 'blue', 'teal'], tones = GRAND.map((n) => s.tone(n)), other = [s.tone('violet'), s.tone('grey')], pale = s.tone(s.c.dark ? '#5b5952' : '#b9b09c');
  root.add(s.box(2.5, 0.07, 0.5, 'wood', { at: [2.95, MID + 1.12, 0.0] })); GRAND.forEach((n, i) => { const g = person(s, { h: 0.84, shirt: n, trousers: n, hair: ['grey', 'white', 'white', 'grey'][i], hairstyle: i % 2 ? 'short' : 'bun', skirt: !(i % 2) }); g.position.set(2.1 + i * 0.56 + (i > 1 ? 0.12 : 0), MID + 1.155, 0.05); root.add(g); });
  const kids = [person(s, { h: 2.3, child: true, shirt: 'yellow', hair: 'brown', hairstyle: 'long', skirt: true }), person(s, { h: 2.05, child: true, shirt: 'green', hair: '#c79a55', hairstyle: 'short' }), person(s, { h: 2.3, child: true, shirt: 'green', hair: 'brown', hairstyle: 'long', skirt: true })];
  kids.forEach((g, i) => { g.position.set(i ? 5.2 : -5.2, 0, 0.35); g.rotation.y = i ? -0.35 : 0.35; root.add(g); });

  let A, B, share = 0.5, half = [0, 0], bins = new Float32Array(101), sum = 0, sq = 0, count = 0, best = 0;
  const pair = (who, trade) => { const a = [gamete(rand, 0, trade), gamete(rand, 1, trade)], b = who === 'twins' ? a : [gamete(rand, 0, trade), gamete(rand, 1, trade)]; return [a, b]; };
  const shareOf = (a, b, who) => { const m = common(a[0], b[0]), f = who === 'half' ? 0 : common(a[1], b[1]); return [m, f]; };
  function renew() { // keeps this pair, repaints it
    if (p.who === 'twins') B = A; else if (B === A || !B) B = pair('sibs', p.trade)[1];
    half = shareOf(A, B, p.who); share = (half[0] + half[1]) / 2; let k = 0; best = -1; let run = 0;
    for (const d of disc) {
      const a = whose(A[d.dad][d.c], d.u), b = whose(B[d.dad][d.c], d.u), mine = d.kid ? b : a, same = a === b && !(d.dad && p.who === 'half');
      many.turn(k, d.x, d.y, 0, [d.thin * (p.only && !same ? 0.62 : 1), 1, d.thin * (p.only && !same ? 0.62 : 1)], still); many.tint(k, p.only && !same ? pale : d.dad && d.kid && p.who === 'half' ? other[mine] : tones[d.dad * 2 + mine]);
      if (!d.kid && d.c < 7 && d.u > 0.3) { run = same ? run + 1 : 0; if (run > best) { best = run; mark = [d.x, d.y - (run / 2) * STEP, 0.1]; } } k++;
    }
    many.done(); kids[1].visible = p.who !== 'twins'; kids[2].visible = p.who === 'twins'; const now = `${p.who}${p.trade}`; if (now !== mode) { mode = now; bins.fill(0); count = sum = sq = 0; }
  }
  let mark = [0, 0, 0], mode = '', clock = 1; [A, B] = pair('sibs', true);
  const deal = () => { [A, B] = pair(p.who, p.trade); renew(); };
  s.label('first child', () => root.visible && [-5.2, 2.42, 0.35], { side: 'top' }); s.label(() => 'second child', () => root.visible && [5.2, 2.42, 0.35], { side: 'top' }).set('second child'); s.label('mother’s parents', () => root.visible && [1.55, MID + 2.42, 0.1], { side: 'top', plain: true }); s.label('father’s parents', () => root.visible && [4.15, MID + 2.42, 0.1], { side: 'top', plain: true });
  s.anchor('child', [-5.15, 1.75, 0.6]); s.anchor('shared', () => root.visible && mark); s.anchor('grand', () => root.visible && [3.35, MID + 1.55, 0.2]); s.anchor('half', () => root.visible && [X0 + 0.08, MID + 1.2, 0.1]);
  let traded = p.trade;
  return {
    root, deal, renew() { if (traded !== p.trade) { traded = p.trade; [A, B] = pair(p.who, p.trade); } renew(); },
    update(dt) {
      // Thousands of other pairs of children are dealt in the background and counted in the chart.
      if (dt > 0) for (let i = 0; i < 14 && count < 6000; i++) { const [a, b] = pair(p.who, p.trade), [m, f] = shareOf(a, b, p.who), q = (m + f) / 2; bins[Math.round(q * 100)]++; count++; sum += q; sq += q * q; }
      if ((clock += dt) < 0.2) return; clock = 0; const mean = sum / Math.max(1, count), sd = Math.sqrt(Math.max(0, sq / Math.max(1, count) - mean * mean));
      s.read('a', `${fmt(share * 100, 1)} % in common`); s.read('b', `${count.toLocaleString('en')} pairs: ${fmt(mean * 100, 0)} % on average, two thirds within ± ${fmt(sd * 100, 1)}`); s.read('c', p.who === 'twins' ? 'One fertilised egg that split: all in common' : p.who === 'half' ? 'Same mother, different fathers: about a quarter' : `From their mother ${fmt(half[0] * 100, 0)} %, from their father ${fmt(half[1] * 100, 0)} %`);
    },
    chart(ctx, w, h, c) {
      const top = Math.max(4, ...bins), { mx, my } = plot(ctx, { x: 20, y: 14, w: w - 40, h: h - 40, xmin: 0, xmax: 100, ymin: 0, ymax: top * 1.15, grid: 1, c }), wide = mx(1) - mx(0);
      ctx.fillStyle = c.accent; ctx.globalAlpha = 0.65; bins.forEach((n, i) => { if (n) ctx.fillRect(mx(i) - wide * 0.42, my(n), wide * 0.84, my(0) - my(n)); }); ctx.globalAlpha = 1; for (const q of [0, 25, 50, 75, 100]) label(ctx, `${q} %`, mx(q), my(0) + 14, { color: c.muted, size: 10, align: q === 100 ? 'right' : 'center' });
      label(ctx, 'part of the genome that', 28, 28, { color: c.muted, size: 11 }); label(ctx, 'two children share', 28, 42, { color: c.muted, size: 11 }); ctx.strokeStyle = c.hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx(share * 100), my(0)); ctx.lineTo(mx(share * 100), 12); ctx.stroke(); label(ctx, 'these two', mx(share * 100) + (share > 0.8 ? -6 : 6), 22, { color: c.hot, size: 11, align: share > 0.8 ? 'right' : 'left' });
    },
  };
}

// ---------- 3. X or Y ----------

/** Head and middle piece of a sperm along +x, 1 = 5 micrometres. */
const swimmer = (s) => s.sculpt([{ ball: [0, 0, 0], r: [0.52, 0.34, 0.2] }, { ball: [0.28, 0, 0], r: [0.24, 0.25, 0.13], melt: 0.1 }, { limb: [[-0.45, 0, 0], [-1.4, 0, 0]], r: [0.12, 0.075], melt: 0.14 }], 'white', { cell: 0.05, melt: 0.1 }).geometry;

function race(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(77), T = s.THREE, E = [2.35, 2.05, 0], R = 1.5, U = 0.125, N = s.low ? 30 : 46, SEG = 12; // 1 scene unit = 40 micrometres
  const red = s.tone('red'), blue = s.tone('blue');
  root.add(s.ball(R * 0.86, 'yellow', { opacity: 0.42, at: E, cast: false, receive: false, rough: 0.4, seg: 60 })); const shell = s.ball(R, 'ice', { opacity: 0.22, at: E, cast: false, receive: false, seg: 60 }); shell.renderOrder = 7; shell.material = shell.material.clone(); root.add(shell);
  // Yolk grains, the nucleus with its X, and the cells that still cling to the egg.
  const grain = s.many('ball', 170, 'yellow', { r: 0.045, cast: false }); root.add(grain.mesh); for (let i = 0; i < 170; i++) { const a = rand() * TAU, z = rand.range(-1, 1), q = Math.sqrt(1 - z * z), d = R * rand.range(0.45, 0.78); grain.at(i, E[0] + Math.cos(a) * q * d, E[1] + z * d, E[2] + Math.sin(a) * q * d, rand.range(0.6, 1.3)); } grain.done();
  const core = s.ball(0.5, 'violet', { opacity: 0.5, at: [E[0] + 0.35, E[1] + 0.1, 0.55], cast: false, rough: 0.4 }); root.add(core);
  const halo = s.many(s.sculpt([{ ball: [0, 0, 0], r: [0.15, 0.12, 0.14] }, { limb: [[0, 0, 0], [0, -0.17, 0]], r: [0.06, 0.02] }], 'sand', { cell: 0.03, melt: 0.05 }).geometry, 190, 'sand', { rough: 0.6 }); root.add(halo.mesh); const wool = [s.tone('sand'), s.tone('sand').lerp(s.tone('white'), 0.35), s.tone('sand').lerp(s.tone('orange'), 0.22)]; { const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); for (let i = 0, k = 0; i < 420 && k < 190; i++) { const y = 1 - (2 * (i + 0.5)) / 420, a = i * 2.39996, m = Math.sqrt(1 - y * y); d.set(Math.cos(a) * m, y, Math.sin(a) * m); if (d.x < -0.2 + rand() * 0.35 || d.z > 0.45 + rand() * 0.3 || (d.z < 0 && Math.hypot(d.x, d.y) < 0.86)) continue; q.setFromUnitVectors(up, d); const far = R + rand.pick([0.1, 0.14, 0.3]); halo.tint(k, wool[i % 3]); halo.turn(k++, E[0] + d.x * far, E[1] + d.y * far, d.z * far, rand.range(0.5, 1), q); } halo.done(); }
  // X and Y, enlarged, to scale with each other: 156 and 57 million letters.
  const X = rod(s, { waist: 0.39, r: 0.11, seed: 2 }), Yy = rod(s, { waist: 0.18, r: 0.11, seed: 5, fine: 0.45 }), stand = (m, x, y, len, bend) => m.set((u, o) => { const d = u - 0.5; o[0] = x + bend * d * d * 1.2 + 0.05 * Math.sin(u * 5); o[1] = y + u * len; o[2] = 0; });
  stand(X, -4.0, 2.75, 1.56, 0.5); stand(Yy, -3.35, 2.75, 0.57, 0.3); X.tint(() => red); Yy.tint(() => blue); root.add(X.mesh, Yy.mesh); const inner = s.capsule(0.07, 0.36, 'red', { at: [E[0] + 0.24, E[1] + 0.1, 1.38], rot: [0, 0, 0.3], glow: 0.15 }), given = s.capsule(0.07, 0.36, 'red', { at: [E[0] + 0.5, E[1] + 0.1, 1.38], rot: [0, 0, -0.3], glow: 0.15 }); given.material = given.material.clone(); root.add(inner, given);
  const heads = s.many(swimmer(s), N, 'white', { rough: 0.35 }), tails = s.many(new T.CylinderGeometry(0.018, 0.022, 1, 6).rotateZ(-Math.PI / 2), N * SEG, 'white', { cast: false }); root.add(heads.mesh, tails.mesh);
  let W = [], t0 = 0, tall = 1, win = -1, took = 0, boys = 0, girls = 0, todo = 0, trail = [], clock = 1;
  function deal() {
    // Chance decides twice: which chromosome each sperm got, and who arrives first.
    W = Array.from({ length: N }, (_, i) => { const a = rand.range(-1.15, 1.15), z = rand.range(-0.75, 0.75); return { y: i % 2, from: [-4.9 + rand.range(-3.4, 2), 1.35 + rand.range(-1.05, 1.0), rand.range(-1.2, 1.2)], to: [E[0] - Math.cos(a) * Math.cos(z) * (R + 0.08), E[1] + Math.sin(a) * (R + 0.08) * Math.cos(z), Math.sin(z) * (R + 0.08)], v: rand.range(0.62, 1.05), w: rand() * TAU, u: 0 }; });
    W.forEach((q, i) => { heads.tint(i, q.y ? blue : red); for (let k = 0; k < SEG; k++) tails.tint(i * SEG + k, q.y ? blue : red); }); win = -1; took = 0; t0 = 0; given.visible = false;
  }
  const count = (boy) => { if (boy) boys++; else girls++; const n = boys + girls; if (n < 60 || n % Math.ceil(n / 60) === 0) trail.push([n, (100 * boys) / n]); if (trail.length > 700) trail = trail.filter((_, i) => i % 2); };
  deal();
  const q4 = new T.Quaternion(), qk = new T.Quaternion(), x1 = new T.Vector3(1, 0, 0), dir = new T.Vector3(), d2 = new T.Vector3(), pt = new T.Vector3(), prev = new T.Vector3(), side = new T.Vector3();
  s.label('X', () => root.visible && [-3.98, 4.42, 0], { side: 'top' }); s.label('Y', () => root.visible && [-3.35, 3.44, 0], { side: 'top' });
  s.anchor('eggAt', () => root.visible && [E[0] + 0.55, E[1] + 0.95, 0.9]); s.anchor('xy', () => root.visible && [-3.3, 3.0, 0.1]); s.anchor('winner', () => root.visible && (win >= 0 ? [E[0] + 0.5, E[1] + 0.12, 1.42] : [E[0] - R * 0.9, E[1] + 0.3, 0.3])); s.anchor('crowd', () => root.visible && W[5].at || [-2, 1.5, 0]);
  return {
    root, deal, births() { todo = 1000; },
    update(dt, t) {
      t0 += dt; if (win >= 0) took = Math.min(1, took + dt * 0.55);
      W.forEach((q, i) => {
        q.u = Math.min(1, q.u + dt * 0.055 * q.v); const [a, b] = [q.from, q.to], u = q.u, wave = (1 - u) * 0.25, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u ** 1.3) + wave * Math.sin(t * 1.3 + q.w), z = lerp(a[2], b[2], u) + wave * Math.cos(t * 1.1 + q.w * 2);
        if (u >= 1 && win < 0) { win = i; given.visible = true; given.material.color.copy(q.y ? blue : red); given.material.emissive.copy(given.material.color); tall = q.y ? 0.5 : 1; given.scale.setScalar(0.01); count(q.y); s.announce(q.y ? 'A sperm with a Y got in: XY' : 'A sperm with an X got in: XX'); }
        const mine = i === win; dir.set(b[0] - a[0], (b[1] - a[1]) * 1.1, b[2] - a[2]); if (u > 0.8) dir.lerp(d2.set(E[0] - x, E[1] - y, -z), (u - 0.8) * 5); dir.normalize(); q4.setFromUnitVectors(x1, dir);
        const go = mine ? took : 0, px = lerp(x, E[0] + 0.5, go), py = lerp(y, E[1] + 0.12, go), pz = lerp(z, 1.38, go), k = mine ? 1 - ramp(took, 0.75, 1) : 1; q.at = [px, py, pz]; heads.turn(i, px, py, pz, U * Math.max(0.001, k), q4);
        // The tail: a wave that runs backwards; the winner leaves it outside.
        side.set(-dir.y, dir.x, 0).normalize(); prev.set(x, y, z).addScaledVector(dir, -0.17); for (let n = 0; n < SEG; n++) { const f = (n + 1) / SEG, amp = 0.17 * f ** 0.8; pt.set(x, y, z).addScaledVector(dir, -0.17 - f * 1.12).addScaledVector(side, amp * Math.sin(f * 9 - t * 11 * q.v + q.w)); d2.subVectors(prev, pt); const l = d2.length(); qk.setFromUnitVectors(x1, d2.divideScalar(l)); const m = (1 - 0.6 * f) * (mine ? 1 - ramp(took, 0.2, 0.6) : 1); tails.turn(i * SEG + n, (prev.x + pt.x) / 2, (prev.y + pt.y) / 2, (prev.z + pt.z) / 2, [l * 1.04, Math.max(0.001, m), Math.max(0.001, m)], qk); prev.copy(pt); }
      });
      heads.done(); tails.done(); { const k = Math.max(0.01, ramp(took, 0.7, 1)); given.scale.set(k, k * tall, k); } shell.material.opacity = lerp(0.22, 0.42, ramp(took, 0, 0.6));
      for (let i = 0; i < 12 && todo > 0 && dt > 0; i++, todo--) count(rand() < 0.512);
      if ((clock += dt) < 0.15) return; clock = 0; const n = boys + girls;
      s.read('a', win < 0 ? 'Half carry an X, half a Y' : W[win].y ? 'A Y got in: the child is XY' : 'An X got in: the child is XX'); s.read('b', n ? `${boys} ${boys === 1 ? 'boy' : 'boys'}, ${girls} ${girls === 1 ? 'girl' : 'girls'}` : 'No births counted yet'); s.read('c', n < 20 ? 'Too few to say anything' : `${fmt((100 * boys) / n, 1)} % boys`);
    },
    chart(ctx, w, h, c) {
      const X1 = Math.max(100, boys + girls), { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 190, h: h - 38, xmin: 0, xmax: X1, ymin: 30, ymax: 70, grid: 4, c, xlabel: `births counted, 0 to ${X1.toLocaleString('en')}`, series: [{ data: [[0, 51.2], [X1, 51.2]], color: c.muted, dash: [4, 4], width: 1.2 }, { data: trail.map(([n, v]) => [n, clamp(v, 30, 70)]), color: c.accent, width: 2.2 }] });
      for (const v of [30, 50, 70]) label(ctx, `${v} %`, 42, my(v) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'worldwide: 51.2 % boys', mx(X1) + 6, my(51.2) + 4, { color: c.muted, size: 11 }); label(ctx, 'boys among the births', 56, 24, { color: c.accent, size: 11 });
    },
  };
}

// ---------- 4. the switch ----------

function gland(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(31), T = s.THREE, C = [1.35, 2.1, 0], A = [1.75, 1.35], X = -3.1;
  // The gland is cut in half: a hollow half shell with a flat face on which its cells lie.
  const body = s.sculpt([{ ball: [0, 0, -0.1], r: [A[0] + 0.12, A[1] + 0.12, 0.72] }, { ball: [-1.3, -0.62, -0.1], r: [0.75, 0.55, 0.5] }, { limb: [[-1.6, -0.9, -0.15], [-2.35, -1.5, -0.2]], r: [0.3, 0.17] }, { ball: [0, 0, 1.0], r: [3.4, 3.4, 1.0], cut: true, melt: 0.02 }], 'pink', { cell: s.low ? 0.12 : 0.075, melt: 0.25, rough: 0.5 }); body.position.set(...C); root.add(body);
  // Undecided, the cells lie mixed. As a testis they line up into looping cords; as an ovary each egg cell gets its own ring of helpers.
  const N = s.low ? 210 : 330, EGGS = 30, mix = [], cord = [], nest = [], kind = []; const fits = (x, y, k = 1) => (x / (A[0] * k)) ** 2 + (y / (A[1] * k)) ** 2 < 1;
  const eggs = []; for (let r = 0; r < 3; r++) { const n = [15, 10, 5][r], k = [0.83, 0.54, 0.24][r]; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r * 0.3; eggs.push([Math.cos(a) * A[0] * k, Math.sin(a) * A[1] * k]); } }
  const loops = Array.from({ length: 5 }, (_, i) => { const x = -1.16 + i * 0.58, top = A[1] * 0.86 * Math.sqrt(1 - (x / (A[0] * 1.02)) ** 2); return [x, top]; });
  const onCord = (f) => { const q = f * 5, i = Math.min(4, Math.floor(q)), u = q - i, [x, top] = loops[i], v = u * 2, w = 0.115, across = v < 1 ? -w : w, y = v < 1 ? lerp(-top, top, v) : lerp(top, -top, v - 1); return [x + across * 1.25, y]; };
  for (let i = 0; i < N; i++) {
    const germ = i < EGGS; kind.push(germ); let x, y; do { x = rand.range(-A[0], A[0]); y = rand.range(-A[1], A[1]); } while (!fits(x, y, 0.93)); mix.push([x, y, rand.range(0.0, 0.05)]);
    if (germ) { const [cx, top] = loops[i % 5]; cord.push([cx, lerp(-top * 0.85, top * 0.85, (Math.floor(i / 5) + 0.5) / 6), 0.05]); nest.push([...eggs[i], 0.05]); }
    else { const k = i - EGGS, helpers = N - EGGS, out = k > helpers * 0.62; if (!out) { const [a, b] = onCord((k + 0.5) / (helpers * 0.62)); cord.push([a, b, 0.03]); } else { let a, b; do { a = rand.range(-A[0], A[0]); b = rand.range(-A[1], A[1]); } while (!fits(a, b, 0.95) || loops.some(([lx, top]) => Math.abs(a - lx) < 0.2 && Math.abs(b) < top + 0.05)); cord.push([a, b, 0]); } const e = eggs[k % EGGS], j = Math.floor(k / EGGS), a = (j / Math.floor(helpers / EGGS)) * TAU + (k % 7); nest.push([e[0] + Math.cos(a) * 0.17, e[1] + Math.sin(a) * 0.17, 0.02]); }
  }
  const cells = s.many('ball', N, 'white', { r: 0.075, rough: 0.5 }); root.add(cells.mesh);
  const plain = s.tone('sand'), sertoli = s.tone('blue'), granulosa = s.tone('orange'), germ = s.tone('yellow'), between = s.tone('muscle'), col = new T.Color();
  // The two sex chromosomes of this embryo, enlarged. SRY sits near the tip of the Y.
  const first = rod(s, { waist: 0.39, r: 0.13, seed: 2 }), second = rod(s, { waist: 0.39, r: 0.13, seed: 2 }), small = rod(s, { waist: 0.18, r: 0.13, seed: 5, fine: 0.45 }), stand = (m, x, len) => m.set((u, o) => { const d = u - 0.5; o[0] = x + (x < X ? -1 : 1) * 0.4 * d * d; o[1] = 1.45 + u * len; o[2] = 0; }); stand(first, X - 0.36, 2.1); stand(second, X + 0.36, 2.1); stand(small, X + 0.36, 0.77); for (const m of [first, second]) m.tint(() => s.tone('red')); small.tint(() => s.tone('blue')); root.add(first.mesh, second.mesh, small.mesh);
  const gene = s.cyl(0.155, 0.1, 'gold', { glow: 0.35 }), light = s.glow('gold', 1.5, { opacity: 0.6 }); root.add(gene, light); const beam = s.many('ball', 14, 'gold', { r: 0.045 }); root.add(beam.mesh);
  // The switch: two genes that hold each other down and hold themselves up. SRY only gives one of them a short push.
  let curve = [], share = 0, clock = 1; const active = () => (p.sperm === 'y' && p.sry === 'on') || p.sry === 'moved', push = (w) => (active() ? Math.exp(-(((w - 6.4) / 0.55) ** 2)) : 0), hill = (x) => x ** 4 / (0.04 + x ** 4);
  const renew = () => { let S = 0.05, W = 0.08; curve = []; for (let w = 4, i = 0; w <= 14.001; w += 0.02, i++) { if (i % 5 === 0) curve.push([w, S, W, push(w)]); const on = ramp(w, 5.2, 6.2); S += 0.02 * 2.4 * ((on * (0.02 + 0.8 * push(w) * (1 - S) + 0.96 * hill(S))) / (1 + (W / 0.55) ** 4) - 0.95 * S); W += 0.02 * 1.0 * ((on * 0.95 * ramp(w, 6, 7)) / (1 + (S / 0.3) ** 4) - 0.95 * W); }
    const y = p.sperm === 'y'; small.mesh.visible = y; second.mesh.visible = !y; gene.visible = p.sry !== 'off' ? y || p.sry === 'moved' : y; gene.material = s.mat(p.sry === 'off' ? 'grey' : 'gold', { glow: p.sry === 'off' ? 0 : 0.35 }); const onY = p.sry !== 'moved'; gene.position.set(onY ? X + 0.36 + 0.4 * 0.17 : X + (y ? -0.36 - 0.4 * 0.2 : 0.36 + 0.4 * 0.2), onY ? 1.45 + 0.77 * 0.9 : 1.45 + 2.1 * 0.95, 0); light.position.copy(gene.position).setZ(0.2); };
  const now = () => curve[clamp(Math.round((p.week - 4) * 10), 0, curve.length - 1)] || [p.week, 0, 0, 0];
  renew();
  s.label(() => '', [0, 0, 0]).show(false); const tag = s.label('SRY', () => root.visible && gene.visible && [gene.position.x + 0.16, gene.position.y, 0], { side: 'right', tone: 'warn' }), pairTag = s.label('XY', () => root.visible && [X, 1.25, 0], { side: 'bottom' }), what = s.label('undecided', () => root.visible && [C[0], C[1] + A[1] + 0.25, 0], { side: 'top' });
  s.anchor('gland', () => root.visible && [C[0] + 0.75, C[1] + 0.55, 0.1]); s.anchor('sryAt', () => root.visible && [gene.position.x, gene.position.y, 0.15]); s.anchor('cords', () => root.visible && [C[0] + loops[3][0] - 0.14, C[1] + 0.5, 0.1]); s.anchor('nests', () => root.visible && [C[0] + eggs[2][0], C[1] + eggs[2][1], 0.15]);
  return {
    root, renew, deal() {},
    update(dt, t) {
      const [w, S, W, R] = now(), toT = ramp(S, 0.35, 0.85) * ramp(w, 6.4, 8.5), toO = ramp(W, 0.35, 0.85) * ramp(w, 7.5, 12), stuck = p.sperm === 'y' && !active(), form = stuck ? 0 : toO, size = lerp(0.72, stuck ? 0.76 : 1, ramp(w, 4, 8)); // stuck: Y with a broken SRY; in people the gland then stays small and its egg cells are lost (set by hand)
      body.scale.setScalar(size);
      for (let i = 0; i < N; i++) { const m = mix[i], g = toT > form ? cord[i] : nest[i], k = Math.max(toT, form), jig = 0.012 * Math.sin(t * 2 + i); cells.at(i, C[0] + lerp(m[0], g[0], k) * size + jig, C[1] + lerp(m[1], g[1], k) * size, C[2] + 0.02 + lerp(m[2], g[2], k), kind[i] ? (1.35 + 0.35 * form) * (stuck ? 1 - toO : 1) : (toT > form && i - EGGS > (N - EGGS) * 0.62 ? 0.8 : 1)); const out = i - EGGS > (N - EGGS) * 0.62; cells.tint(i, kind[i] ? germ : col.copy(plain).lerp(toT > form ? (out ? between : sertoli) : granulosa, k)); }
      cells.done(); light.material.opacity = 0.75 * R; light.visible = R > 0.02;
      for (let i = 0; i < 14; i++) { const u = (t * 0.35 + i / 14) % 1, on = R > 0.08 ? 1 : 0; beam.at(i, lerp(gene.position.x + 0.15, C[0] - 1.1, u), lerp(gene.position.y, C[1] + 0.3, u) + 0.35 * Math.sin(u * Math.PI), 0.25, on * (0.5 + R * 0.8)); } beam.done();
      if ((clock += dt) < 0.12) return; clock = 0; const y = p.sperm === 'y', name = toT > 0.4 ? 'testis' : toO > 0.4 ? (stuck ? 'undeveloped' : 'ovary') : 'undecided'; tag.set(p.sry === 'off' ? 'SRY, broken' : 'SRY'); pairTag.set(y ? 'XY' : 'XX'); what.set(name);
      s.read('a', R > 0.1 ? 'SRY is on for a few days' : S > 0.35 ? 'SOX9 keeps itself on' : w < 6.2 ? 'Nothing decided yet' : stuck ? 'No push came: no testis' : 'No push came: the other path wins'); s.read('b', y ? 'XY' : 'XX'); s.read('c', name === 'undecided' ? 'Gland can still become either' : name === 'undeveloped' ? 'Gland usually stays small, without egg cells' : `Gland becomes ${name === 'testis' ? 'a testis' : 'an ovary'}`);
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 210, h: h - 38, xmin: 4, xmax: 14, ymin: 0, ymax: 1.1, grid: 2, c, xlabel: 'weeks after fertilisation, 4 to 14', series: [{ data: curve.map((q) => [q[0], q[3]]), color: c.warn, width: 2 }, { data: curve.map((q) => [q[0], q[1]]), color: c.cold, width: 2.5 }, { data: curve.map((q) => [q[0], q[2]]), color: c.hot, width: 2.5 }, { data: [[p.week, 0], [p.week, 1.1]], color: c.muted, dash: [3, 4], width: 1 }] }), end = curve.at(-1), apart = Math.abs(end[1] - end[2]) > 0.2;
      label(ctx, 'on', 42, my(1) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'off', 42, my(0) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'SOX9: testis', mx(14) + 6, my(end[1]) + (apart ? 4 : -4), { color: c.cold, size: 11 }); label(ctx, 'WNT4: ovary', mx(14) + 6, my(end[2]) + (apart ? 4 : 12), { color: c.hot, size: 11 }); if (active()) label(ctx, 'SRY', mx(6.4) - 8, my(0.95), { color: c.warn, size: 11, align: 'right' });
    },
  };
}
