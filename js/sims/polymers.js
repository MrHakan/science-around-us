// What long chains can do. Rubber band: strands between cross-links wriggle like random walks and the
// stretch follows rubber theory (stiffer when warm). Plastic waste: how fast apple, paper and plastic go,
// and why enzymes find no grip on polyethylene. Nappy: a charged net swells until its cross-links stop it.
import { fmt, clamp, plot, label } from '../kit.js';
import { bacterium, vessel, weight, sun, ATOM } from '../sim/props.js';

const smooth = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
// Rubber: two strands of band, 6 mm² together; G = 0.5 MPa at 20 °C and in step with absolute temperature.
const pullAt = (l, T) => 0.5 * 6 * ((T + 273) / 293) * (l - 1 / (l * l)) + 3 * (l / 5) ** 10; // newtons
const stretch = (F, T) => { let lo = 1, hi = 8; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (pullAt(m, T) < F) lo = m; else hi = m; } return lo; };
const shapes = (l) => Math.exp((l * l + 2 / l - 3) / 2); // how many times fewer shapes a strand has left
// Gel: grams of liquid per gram of dry gel, from swelling theory fitted to 47 for body-like salt water and 300 for pure water.
const SALT = { pure: 0, urine: 0.154, sea: 0.6 }, soak = (salt) => (101 / (salt + 0.00751) - 13.5) ** 0.6;
// Time in years on a slider from 0 to 100: a day up to 500 years.
const yearsAt = (v) => (v <= 0 ? 0 : (1 / 365) * 182500 ** (v / 100)), many = (n, w) => `${fmt(n)} ${w}${Math.round(n) === 1 ? '' : 's'}`, say = (y) => (y <= 0 ? 'today' : y < 0.08 ? many(y * 365, 'day') : y < 1 ? many(y * 12, 'month') : many(y, 'year'));

export default {
  id: 'polymers',
  label: 'A rubber band stretched by a weight, and below it a small piece of its tangled, wriggling chains',
  shadow: 7,
  views: {
    home: { from: [0.3, 3.4, 12.4], at: [0, 2.15, 0] },
    net: { from: [-0.4, 2.6, 7.2], at: [-0.6, 1.5, 0] },
    waste: { from: [0.2, 4.2, 11.6], at: [0, 1.75, 0] },
    beach: { from: [-2.4, 3.3, 7], at: [-2.4, 0.9, 0.2] },
    chains: { from: [2.6, 2.4, 7.4], at: [2.45, 1.85, 0] },
    nappy: { from: [0.4, 4.2, 12], at: [0.1, 1.9, 0] },
    pad: { from: [-2.1, 2.5, 6.2], at: [-2.2, 0.8, 0] },
    grain: { from: [2.7, 2.6, 6.6], at: [2.6, 2.1, 0] },
    speck: { from: [2.7, 2.3, 3], at: [2.65, 2.1, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'rubber', options: [{ value: 'rubber', label: 'Rubber band', view: 'home' }, { value: 'waste', label: 'Plastic waste', view: 'waste' }, { value: 'nappy', label: 'Nappy', view: 'nappy' }] },
    load: { label: 'Weight', min: 0, max: 1200, step: 10, value: 600, unit: 'g', when: (p) => p.mode === 'rubber' },
    temp: { label: 'Temperature of the band', min: 0, max: 100, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'rubber' },
    links: { label: 'Bridges between the chains', value: true, when: (p) => p.mode === 'rubber' },
    time: { label: 'Time that passes', min: 0, max: 100, step: 0.5, value: 0, format: (v) => say(yearsAt(v)), when: (p) => p.mode === 'waste' },
    place: { label: 'Where it lies', value: 'beach', options: [{ value: 'beach', label: 'Sunny beach' }, { value: 'deep', label: 'Deep sea floor' }], when: (p) => p.mode === 'waste' },
    poured: { label: 'Liquid poured in', min: 0, max: 500, step: 5, value: 200, unit: 'mL', when: (p) => p.mode === 'nappy' },
    fill: { label: 'Filled with', value: 'gel', options: [{ value: 'gel', label: 'Fluff and gel grains' }, { value: 'fluff', label: 'Only fluff' }], when: (p) => p.mode === 'nappy' },
    salt: { label: 'Kind of liquid', value: 'urine', options: [{ value: 'pure', label: 'Pure water' }, { value: 'urine', label: 'Urine' }, { value: 'sea', label: 'Sea water' }], when: (p) => p.mode === 'nappy' },
    press: { label: 'Sit on it', value: false, when: (p) => p.mode === 'nappy' },
  },
  actions: { go: { label: 'Run the experiment', primary: true }, again: 'Start again' },
  readouts: { a: { rubber: 'State', waste: 'Time', nappy: 'State' }, b: { rubber: 'Length', waste: 'What is left', nappy: 'The nappy' }, c: { rubber: 'One strand', waste: 'Plastic chains', nappy: 'One grain' }, d: { rubber: 'Compare', waste: 'Half gone after', nappy: 'Its limit' } },
  notes: {
    band: { title: 'A rubber band', text: 'It pulls on the big wheel. The weight hangs from the small one, so it moves only a third as far.' },
    strand: { title: 'One strand', text: 'A chain of a few hundred carbon atoms between two bridges. It never lies still.' },
    bottle: { title: 'Polyethylene bottle', text: 'Its wall is half a millimetre thick. Milk and shampoo come in bottles like this.' },
    smoothchain: { title: 'Polyethylene', text: 'Carbon atoms in a row, dressed in hydrogen. The same all the way along.' },
    layers: { title: 'A nappy, cut open', text: 'A sheet that lets liquid through, a soft core with grains of gel, and a waterproof back.' },
    net: { title: 'Inside one grain', text: 'Orange lines are chains, tied into one net. Drawn far coarser than it is.' },
  },
  anchors: ['bridge', 'weight', 'apple', 'bits', 'enzyme', 'slips', 'cut', 'grains', 'runoff', 'charge', 'ion', 'knot'],
  chart: { height: 140, label: 'Weight against stretch, share left against time, or liquid held for three kinds of liquid' },

  build(s) {
    const { p } = s, scenes = { rubber: rubber(s), waste: waste(s), nappy: nappy(s) }; s.ground(-0.02); let run = null;
    const clear = () => { if (p.mode === 'rubber') s.set('load', 0); else if (p.mode === 'waste') s.set('time', 0); else { s.set('press', false); s.set('poured', 0); } scenes[p.mode].start(); };
    return {
      on: { mode(v) { run = null; for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, links: () => scenes.rubber.start(), fill: () => scenes.nappy.start(), salt: () => scenes.nappy.start(true) },
      act: { go() { clear(); run = { m: p.mode, t: 0 }; if (p.mode === 'rubber') s.set('load', 1000); }, again() { run = null; clear(); } },
      update(dt, t) {
        if (run && run.m === p.mode) { const b = run.t; run.t += dt; if (run.m === 'rubber' && b < 3.5 && run.t >= 3.5) s.set('load', 0); if (run.m === 'waste') s.set('time', Math.min(100, run.t * 9)); if (run.m === 'nappy') { if (b < 3.5) s.set('poured', Math.min(300, run.t * 90)); if (b < 6 && run.t >= 6) s.set('press', true); } if (run.t > 11.2) run = null; }
        scenes[p.mode].update(dt, t);
      },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, { x: 46, y: 12, w: w - 66, h: h - 40, c, grid: 2 }, c); },
    };
  },
};
const dot = (ctx, { mx, my }, x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx(x), my(y), 5, 0, 7); ctx.fill(); };

// ---------- the rubber band ----------

function rubber(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(8), Y = 4.05, X0 = -4.2, L0 = 1.35, WX = 3.75, R = 0.6, r0 = 0.2;
  // A wooden test stand: two posts with braces on a base board, a peg and an axle of steel.
  root.add(s.box(9.4, 0.16, 1.7, 'wood', { at: [-0.2, 0.06, -0.3], r: 0.04 }), s.box(0.24, 4.3, 0.3, 'wood', { at: [X0 - 0.2, 2.25, -0.25], r: 0.03 }), s.box(0.24, 3.6, 0.3, 'wood', { at: [WX, 1.9, -0.55], r: 0.03 }), ...[[X0 - 0.2, 1, -0.25], [WX, -1, -0.55]].map(([x, e, z]) => s.extrude([[0, 0.14], [e * 0.95, 0.14], [e * 0.95, 0.24], [e * 0.1, 1.15], [0, 1.15]], 0.12, 'wood', { bevel: 0.01, at: [x + e * 0.11, 0, z] })), s.cyl(0.05, 0.6, 'steel', { rot: [Math.PI / 2, 0, 0], at: [X0, Y, 0] }), s.cyl(0.085, 0.03, 'steel', { rot: [Math.PI / 2, 0, 0], at: [X0, Y, 0.3] }));
  const wheel = s.group(s.lathe([[0.05, -0.08], [R + 0.05, -0.08], [R + 0.06, -0.06], [R, -0.015], [R, 0.015], [R + 0.06, 0.06], [R + 0.05, 0.08], [R - 0.07, 0.08], [R - 0.09, 0.055], [0.28, 0.055], [0.26, 0.09], [0.05, 0.09]], 'wood', { rot: [Math.PI / 2, 0, 0], side: undefined, seg: 72 }), s.lathe([[0.05, 0.06], [r0 + 0.05, 0.06], [r0 + 0.05, 0.1], [r0, 0.13], [r0, 0.27], [r0 + 0.05, 0.3], [r0 + 0.05, 0.34], [0.05, 0.34]], 'darkwood', { rot: [Math.PI / 2, 0, 0], side: undefined }), ...[0, 1, 2, 3, 4].map((i) => s.cyl(0.075, 0.02, 'darkwood', { rot: [Math.PI / 2, 0, 0], at: [Math.cos(i * 1.2566 + 0.5) * 0.4, Math.sin(i * 1.2566 + 0.5) * 0.4, 0.056] })), s.cyl(0.05, 0.9, 'steel', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.08, 0.05, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0.4], seg: 6, r: 0 })); wheel.position.set(WX, Y - R, 0); root.add(wheel);
  const sides = [-1, 1].map(() => { const m = s.box(1, 0.09, 0.16, 'brown', { r: 0.02 }); m.material = m.material.clone(); root.add(m); return m; }), ends = [0, 1].map(() => { const m = s.ring(0.14, 0.05, 'brown'); root.add(m); return m; }), string = s.box(1, 0.026, 0.026, 'brown', { r: 0 }), cord = s.box(0.026, 1, 0.026, 'brown', { r: 0 }), hook = s.ring(0.07, 0.02, 'steel'); root.add(string, cord, hook);
  const mass = s.group(weight(s, { h: 1.16, hook: true }).translateY(-0.96)); root.add(mass);
  const dryer = s.group(s.lathe([[0.001, 0.46], [0.16, 0.45], [0.27, 0.36], [0.3, 0.2], [0.29, 0], [0.24, -0.2], [0.19, -0.38]], 'red', { rot: [0, 0, -Math.PI / 2], side: undefined, rough: 0.3 }), s.lathe([[0.17, 0], [0.2, 0], [0.2, 0.12], [0.17, 0.22], [0.15, 0.22]], 'black', { rot: [0, 0, Math.PI / 2], at: [-0.36, 0, 0], rough: 0.5 }), ...[0.07, 0.13, 0.19].map((r) => s.ring(r, 0.012, 'black', { rot: [0, Math.PI / 2, 0], at: [0.455 - r * 0.25, 0, 0] })), s.loft([{ at: [0.14, -0.2, 0], r: [0.13, 0.11] }, { at: [0.19, -0.5, 0], r: [0.11, 0.1] }, { at: [0.25, -0.86, 0], r: [0.12, 0.1] }, { at: [0.26, -0.94, 0], r: [0.09, 0.07] }], 'red', { rough: 0.3 }), s.box(0.03, 0.18, 0.07, 'black', { at: [0.075, -0.42, 0], rot: [0, 0, 0.12] })); dryer.rotation.z = Math.PI / 2; dryer.position.set(-1.9, 5.5, 0.3); root.add(dryer); const warm = s.many('ball', 26, 'hot', { r: 0.045, seg: 1, cast: false }); root.add(warm.mesh);
  // The net: 11 chains of 4 strands. Strand ends sit on bridges; between them each strand is a random walk
  // of N steps, drawn as its straight line plus wriggling waves (Rouse modes).
  const C = [-0.5, 1.55, 0], S = 1.8, colours = ['brown', 'orange', 'teal', 'blue', 'violet', 'gold', 'red', 'green', 'pink', 'grey', 'leaf'], N = 24, b = 0.155, LC = N * b, MODES = 5, SEG = 9;
  const chains = colours.map((c) => {
    const q = [0, 1, 2].map(() => rand.range(-0.5, 0.5) * S), nodes = [[...q]];
    for (let i = 0; i < 4; i++) { for (let a = 0; a < 3; a++) { q[a] += rand.gauss() * 0.44; if (Math.abs(q[a]) > S * 0.52) q[a] = Math.sign(q[a]) * S - q[a]; } nodes.push([...q]); }
    const r = s.rope(4 * SEG + 1, c, { r: 0.048 }); root.add(r.bodies.mesh, r.joints.mesh);
    return { r, nodes, waves: Array.from({ length: 4 }, () => Array.from({ length: MODES }, (_, k) => [0, 1, 2].map(() => ({ a: (rand.gauss() * 0.9 * Math.sqrt((2 * N * b * b) / 3)) / (Math.PI * (k + 1)), w: rand.range(0.7, 1.4) * (k + 1), f: rand.range(0, 7) })))) };
  });
  const all = chains.flatMap((c, k) => c.nodes.map((n) => ({ k, n }))), pairs = [], far = (x, y) => Math.hypot(...x.n.map((v, i) => v - y.n[i]));
  for (const a of all) { if (a.done || pairs.length >= 22) continue; const near = all.filter((q) => q.k !== a.k && !q.done).sort((x, y) => far(x, a) - far(y, a))[0]; if (!near) continue; const mid = a.n.map((v, i) => (v + near.n[i]) / 2); a.n.splice(0, 3, ...mid); near.n.splice(0, 3, ...mid); a.done = near.done = true; pairs.push(a.n); }
  chains.forEach((c) => { c.mid = c.nodes.reduce((m, n) => m.map((v, i) => v + n[i] / 5), [0, 0, 0]); }); const knots = s.many('ball', pairs.length, 'ink', { r: 0.085, seg: 2 }); root.add(knots.mesh); const frame = [0, 1].map(() => { const r = s.rope(2, 'faint', { r: 0.01 }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  let l = 1, v = 0, flow = 1, clock = 0, longest = 1, phase = 0; const at = [[0, 0, 0], [0, 0, 0]];
  s.anchor('band', () => root.visible && [X0 + 0.55 * L0 * l * flow, Y + 0.14, 0.1]); s.anchor('weight', () => root.visible && [mass.position.x + 0.2, mass.position.y - 0.4, 0.35]); s.anchor('strand', () => root.visible && at[0]); s.anchor('bridge', () => root.visible && p.links && at[1]);
  const place = (c, n) => [C[0] + (p.links ? n[0] * l : c.mid[0] * l * flow * 1.1 + (n[0] - c.mid[0]) * l), C[1] + n[1] / Math.sqrt(l * (p.links ? 1 : flow ** 0.7)), n[2] / Math.sqrt(l)];
  return {
    root, start() { flow = 1; l = 1; v = 0; longest = 1; },
    update(dt, t) {
      const off = p.load < 5, goal = stretch((p.load / 1000) * 9.81, p.temp), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let k = 0; k < n; k++) { v += ((goal - l) * (off ? 900 : 60) - v * (off ? 42 : 13)) * h; l = Math.max(0.93, l + v * h); }
      if (!p.links) flow = clamp(flow * Math.exp(dt * 0.055 * (l - 1 / (l * l))), 1, Math.max(1, 4.3 / Math.max(1, l))); longest = Math.max(longest, l * flow); const len = L0 * l * flow, x1 = X0 + len, thin = 1 / Math.sqrt(l * flow);
      sides.forEach((m, i) => { m.scale.set(Math.max(0.1, len - 0.28), thin, thin); m.position.set(X0 + len / 2, Y + (i ? 0.14 : -0.14), 0); m.material.color.copy(s.tone('brown').clone().lerp(s.tone('hot'), clamp((p.temp - 25) / 110, 0, 0.6))); }); ends.forEach((m, i) => { m.position.set(i ? x1 - 0.14 : X0 + 0.14, Y, 0); m.scale.set(1, 1, thin + 0.2); });
      hook.position.set(x1 + 0.07, Y, 0); string.scale.x = Math.max(0.05, WX - x1 - 0.14); string.position.set((x1 + 0.14 + WX) / 2, Y, 0); wheel.rotation.z = -(len - L0) / R; mass.position.set(WX + r0, 2.35 - ((len - L0) * r0) / R, 0.2); mass.scale.setScalar(0.35 + 0.65 * Math.cbrt(p.load / 1200)); mass.visible = cord.visible = !off; const y0 = Y - R, y1 = mass.position.y + 0.05; cord.scale.y = y0 - y1; cord.position.set(WX + r0, (y0 + y1) / 2, 0.2);
      dryer.visible = p.temp > 25; for (let i = 0; i < 26; i++) { const u = (t * 0.7 + i / 26) % 1; if (dryer.visible && i / 26 < (p.temp - 15) / 85) warm.at(i, -1.9 + Math.sin(i * 7) * (0.12 + u * 0.8), 4.95 - u * 0.75, 0.3 + Math.cos(i * 5) * 0.2, 1 - u * 0.6); else warm.hide(i); } warm.done();
      phase += dt * 0.9 * (1 + (p.temp - 20) / 60);
      chains.forEach((c, ci) => {
        const pts = [];
        for (let j = 0; j < 4; j++) {
          const A = place(c, c.nodes[j]), B = place(c, c.nodes[j + 1]), D = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]), room = Math.sqrt(Math.max(0.004, 1 - (D / LC) ** 2));
          for (let i = j ? 1 : 0; i <= SEG; i++) { const u = i / SEG, q = [0, 1, 2].map((a) => A[a] + (B[a] - A[a]) * u); c.waves[j].forEach((w, m) => { const g = Math.sin((m + 1) * Math.PI * u) * room * Math.SQRT2; for (let a = 0; a < 3; a++) q[a] += g * w[a].a * Math.sin(phase * w[a].w + w[a].f); }); q[1] = Math.max(0.06, q[1]); pts.push(q); }
        }
        c.r.set(pts); if (ci === 1) at[0] = pts[Math.round(SEG * 1.5)];
      });
      pairs.forEach((m, i) => { if (!p.links) { knots.hide(i); return; } const q = [C[0] + m[0] * l, C[1] + m[1] / Math.sqrt(l), m[2] / Math.sqrt(l)]; knots.at(i, ...q); if (i === 3) at[1] = q; }); knots.done(); const half = (S / 2) * l * flow; frame.forEach((r, i) => { const sg = i ? 1 : -1; r.set([[X0 + len * (0.5 + sg * 0.03), Y - 0.2, 0.05], [C[0] + sg * half * 1.05, C[1] + 1.25 / Math.sqrt(l), 0]]); });
      if ((clock += dt) < 0.1) return; clock = 0; const total = l * flow, back = longest > 1.05 ? clamp((longest - total) / (longest - 1), 0, 1) : 1;
      s.read('a', off ? (total > 1.08 ? `Let go: only ${fmt(back * 100)} % of the stretch is gone` : longest > 1.3 ? 'Let go: all of the stretch is gone' : 'Slack') : !p.links && flow > 1.1 ? 'The chains slip past each other' : 'The chains are pulled straight'); s.read('b', `${fmt(total * 10, 1)} cm (10 cm when new)`); s.read('c', l < 1.2 ? 'Lies in any shape it likes' : `Has 1 in ${fmt(shapes(l), shapes(l) < 3 ? 1 : 0)} of its shapes left`); s.read('d', `At 20 °C it would be ${fmt(stretch((p.load / 1000) * 9.81, 20) * flow * 10, 1)} cm long`);
    },
    chart(ctx, box, c) {
      const line = (T) => Array.from({ length: 45 }, (_, i) => 1 + i * 0.08).map((x) => [x * 10, (pullAt(x, T) / 9.81) * 1000]).filter((q) => q[1] <= 1350), f = plot(ctx, { ...box, xmin: 10, xmax: 46, ymin: 0, ymax: 1400, xlabel: 'length (cm)', ylabel: `weight (g)${p.temp === 20 ? '' : '; dashed: at 20 °C'}`, series: [...(p.temp === 20 ? [] : [{ data: line(20), color: c.muted, dash: [5, 4] }]), { data: line(p.temp), color: c.accent }] });
      if (flow < 1.03) dot(ctx, f, clamp(l, 1, 4.5) * 10, clamp((pullAt(Math.max(1, l), p.temp) / 9.81) * 1000, 0, 1350), c.hot || c.accent); else label(ctx, `slipped to ${fmt(l * flow * 10)} cm`, f.mx(45), f.my(150), { color: c.hot || c.accent, size: 11, align: 'right' });
    },
  };
}

// ---------- plastic waste ----------

function waste(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), X = -2.4, quat = new THREE.Quaternion(), e = new THREE.Euler(), Z = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0), [ex, ey, ez] = [0, 1, 2].map(() => new THREE.Vector3()), on = new THREE.Matrix4(), flat = new THREE.Quaternion();
  // A piece of beach: ripples of sand, a few stones and shells.
  const shore = s.sculpt([...Array.from({ length: 9 }, (_, i) => ({ limb: [[-1.9, 0.12, -1.25 + i * 0.31], [1.9, 0.12, -1.25 + i * 0.31]], r: 0.26, flat: [1, 0.96, 1] })), { ball: [1.55, 0.3, -1.0], r: [0.7, 0.2, 0.5] }, { ball: [-1.7, 0.28, -0.9], r: [0.6, 0.2, 0.5] }], 'sand', { cell: 0.07, melt: 0.16, tex: 'sand' }); shore.position.set(X, 0.03, 0); root.add(shore, ...[[1.7, 1.1, 0.12], [1.9, 0.75, 0.08], [-1.95, 0.2, 0.1], [0.2, 1.3, 0.06], [-0.7, 1.28, 0.08], [1.2, -1.15, 0.15]].map(([x, z, r], i) => s.blob(r, i % 2 ? 'stone' : 'rock', { tex: 'stone', bump: 0.16, seed: i + 2, squash: [1.3, 0.7, 1], at: [X + x, 0.42, z] })), ...[[1.35, 1.28, 0.4], [-1.0, 1.2, 2.2]].map(([x, z, a]) => { const g = s.lathe([[0.001, 0.06], [0.06, 0.055], [0.12, 0.03], [0.15, 0]], 'bone', { seg: 24 }); g.scale.z = 0.85; g.position.set(X + x, 0.41, z); g.rotation.y = a; return g; })); const sea = s.box(4.3, 2.5, 2.9, 'blue', { opacity: 0.42, cast: false, at: [X, 1.66, 0] }), light = sun(s, { r: 0.42 }); light.position.set(X - 1.5, 3.9, -0.8); root.add(sea, light); const rays = s.many('ball', 40, 'gold', { r: 0.035, seg: 1, cast: false }); root.add(rays.mesh);
  // Half-lives in years on a beach and in the cold deep sea; plastic loses its surface at a steady pace instead.
  const LIFE = { beach: { apple: 0.06, paper: 0.12, bottle: 58 }, deep: { apple: 0.4, paper: 0.9, bottle: 5800 } }, left = (k, y) => { const h = LIFE[p.place][k]; return k === 'bottle' ? Math.max(0, 1 - y / (2 * h)) : 0.5 ** (y / h); };
  const bite = (y, a) => ({ ball: [Math.cos(a) * 0.37, y, Math.sin(a) * 0.37], r: 0.2, cut: true, melt: 0.02 }), apple = s.sculpt([{ ball: [0, 0.34, 0], r: [0.33, 0.33, 0.33] }, { ball: [0, 0.7, 0], r: 0.1, cut: true, melt: 0.1 }, { ball: [0, -0.02, 0], r: 0.08, cut: true, melt: 0.08 }, ...Array.from({ length: 7 }, (_, i) => bite(0.33 + 0.05 * Math.sin(i * 2.1), i * 0.898))], 'foam', { cell: 0.022, melt: 0.05, rough: 0.6 }); apple.material = apple.material.clone();
  const peel = (low) => s.lathe(Array.from({ length: 9 }, (_, i) => { const a = (low ? -1.38 : 1.32) - (low ? -1 : 1) * i * 0.052; return [0.334 * Math.cos(a), 0.34 + 0.336 * Math.sin(a)]; }), 'red', { rough: 0.3 }), core = s.group(apple, peel(false), peel(true), s.tube([[0, 0.58, 0], [0.02, 0.72, 0.01], [0.07, 0.84, 0.02]], 0.016, 'darkwood'), ...[0.6, 2.4, 4.1].map((a) => { const g = s.ball(0.032, 'darkwood', { at: [Math.cos(a) * 0.175, 0.34, Math.sin(a) * 0.175], rough: 0.3, seg: 12 }); g.scale.set(0.7, 1.5, 0.7); return g; })); core.position.set(X - 1.45, 0.42, 0.75); core.rotation.z = 0.25; root.add(core);
  // Paper bag and bottle are made of small pieces, so that they can go to pieces.
  const cube = () => new THREE.BoxGeometry(1, 1, 1), P = []; for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const u = (i - 1.5) * 0.19, d = f < 2 ? 0.38 : -0.38, side = f % 2; P.push({ x: side ? d : u, y: 0.09 + j * 0.17, z: side ? u : d, s: side ? [0.02, 0.172, 0.192] : [0.192, 0.172, 0.02], u: rand() }); } const paper = s.many(cube(), P.length, 'wood', { rough: 0.9 }), bag = s.group(paper.mesh); bag.position.set(X - 0.5, 0.4, -0.75); bag.rotation.y = 0.45; root.add(bag);
  const NT = s.low ? 15 : 28, NL = s.low ? 15 : 22, tiles = s.many(cube(), NT * NL, 'teal', { rough: 0.35 }), Q = [], rad = (u) => (u < 0.62 ? 0.4 : u < 0.86 ? 0.4 - 0.27 * smooth((u - 0.62) / 0.24) : 0.13); for (let j = 0; j < NL; j++) for (let i = 0; i < NT; i++) { const u = (j + 0.5) / NL; Q.push({ a: (i / NT) * 2 * Math.PI, u, r: rad(u), u2: rand(), to: [rand.gauss() * 0.6, rand.gauss() * 0.42], turn: rand.range(0, 6) }); } const butt = s.lathe([[0.001, 0.05], [0.14, 0.04], [0.26, -0.03], [0.36, -0.02], [0.405, 0.04]], 'teal', { rot: [0, 0, -Math.PI / 2] }), cap = s.lathe([[0.001, 0.09], [0.15, 0.09], [0.165, 0.075], ...Array.from({ length: 41 }, (_, i) => [0.165, 0.06 - i * 0.0035]), [0.17, -0.09], [0.15, -0.09]], 'red', { rot: [0, 0, -Math.PI / 2], rough: 0.4 }), neck = s.ring(0.165, 0.022, 'teal', { rot: [0, Math.PI / 2, 0], at: [-0.13, 0, 0] }); cap.add(neck); neck.rotation.set(Math.PI / 2, 0, 0); neck.position.set(0, -0.13, 0); root.add(tiles.mesh, butt, cap); const B = [X + 0.35, 0.82, 0.55], LB = 1.75;
  // Right: two chains under an enzyme. Above cellulose, rings joined by oxygen; below polyethylene.
  const rings = s.many(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 6), 9, 'leaf', {}), oxy = s.many('ball', 9, ATOM.O[0], { r: 0.095, seg: 2 }), arms = s.many('ball', 18, 'grass', { r: 0.075, seg: 1 }); root.add(rings.mesh, oxy.mesh, arms.mesh);
  const NC = 28, carbon = s.many('ball', NC, ATOM.C[0], { r: 0.115, seg: 2 }), hyd = s.many('ball', NC * 2, 'white', { r: 0.075, seg: 1 }), bond = s.many(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), NC, 'grey', {}), caps = s.many('ball', 12, ATOM.O[0], { r: 0.1, seg: 2 }); root.add(carbon.mesh, hyd.mesh, bond.mesh, caps.mesh);
  const enzyme = () => { const jaw = (d) => s.group(s.blob(0.34, 'violet', { amount: 0.12, seed: 3 + d, at: [0, d * 0.32, 0] })), a = jaw(1), c = jaw(-1), g = s.group(a, c, s.blob(0.46, 'violet', { amount: 0.12, seed: 9, at: [0, 0, -0.4] })); g.bite = (k) => { a.position.y = (1 - k) * 0.17; c.position.y = -(1 - k) * 0.17; }; root.add(g); return g; }, scissors = enzyme(), helpless = enzyme(), germs = [bacterium(s, { l: 0.75 }), bacterium(s, { l: 0.75 })]; root.add(...germs);
  const YA = 3.05, YB = 1.05, XA = 0.55, ST = 0.5, link = (i) => XA + 0.25 + i * ST, BR = [14, 7, 21, 10, 17, 4], shown = () => (p.place === 'beach' ? clamp(Math.log2(Math.max(1, yearsAt(p.time) / 1.5)), 0, 6) : 0); let breaks = 0, clock = 0, cutAt = [XA, YB]; s.label('paper', () => root.visible && [XA, YA + 0.62, 0], { side: 'top', plain: true }); s.label('plastic', () => root.visible && [XA, YB + 0.5, 0], { side: 'top', plain: true });
  s.anchor('apple', () => root.visible && [core.position.x + 0.1, 0.7, 0.95]); s.anchor('bottle', () => root.visible && [B[0] + 0.1, B[1] + 0.3, 0.8]); s.anchor('bits', () => root.visible && [B[0] + 0.4, 0.44, 1.1]); s.anchor('enzyme', () => root.visible && [scissors.position.x + 0.1, YA + 0.45, 0.2]); s.anchor('slips', () => root.visible && [helpless.position.x + 0.1, YB - 0.4, 0.2]); s.anchor('smoothchain', () => root.visible && [XA + 0.42, YB, 0.15]); s.anchor('cut', () => root.visible && breaks >= 1 && [...cutAt, 0.12]);
  return {
    root, start() {},
    update(dt, t) {
      const y = yearsAt(p.time), deep = p.place === 'deep', a = left('apple', y), pa = left('paper', y), b = left('bottle', y); sea.visible = deep; light.visible = !deep; for (let i = 0; i < 40; i++) { const u = (t * 0.35 + i * 0.618) % 1; if (deep) rays.hide(i); else rays.at(i, X - 1.5 + u * (0.4 + (i % 8) * 0.38), 3.6 - u * 3, -0.8 + u * ((i % 5) - 0.5) * 0.45, 1 - u * 0.5); } rays.done();
      core.visible = a > 0.02; core.scale.set(Math.cbrt(a) * 0.9 + 0.1, a ** 0.6, Math.cbrt(a) * 0.9 + 0.1); apple.material.color.copy(s.tone('foam').clone().lerp(s.tone('darkwood'), clamp((1 - a) * 1.6 + (y > 0.002 ? 0.25 : 0), 0, 1)));
      P.forEach((q, i) => { const k = clamp((pa - q.u * 0.93) / 0.07, 0, 1), sag = 1 - (1 - pa) * 0.5 * (q.y / 1.1), w = 1 + (1 - pa) * 0.25; if (k <= 0) paper.hide(i); else paper.turn(i, q.x * w, q.y * sag, q.z * w, q.s.map((v) => v * (0.5 + 0.5 * k)), quat.identity()); paper.tint(i, s.tone('wood').clone().lerp(s.tone('darkwood'), (1 - pa) * 0.8)); }); paper.done();
      // The bottle turns brittle in the sun, breaks up and leaves bits that keep getting smaller.
      const gone = deep ? 0 : 1 - b, crack = deep ? 0 : clamp((y - 6) / 70, 0, 1), pale = deep ? 0.12 * Math.min(1, y / 100) : clamp(y / 45, 0, 0.7);
      Q.forEach((q, i) => {
        if (gone > 0.985) { tiles.hide(i); return; } const fall = smooth((crack - q.u2 * 0.86) / 0.14), size = fall > 0.02 ? (1 - gone * 0.75) * 0.8 : 1, y0 = B[1] - 0.02 + Math.cos(q.a) * q.r, z0 = B[2] + Math.sin(q.a) * q.r, th = Math.atan((rad(q.u - 0.02) - rad(q.u + 0.02)) / (0.04 * LB)), ca = Math.cos(q.a), sa = Math.sin(q.a);
        on.makeBasis(ex.set(Math.cos(th), -Math.sin(th) * ca, -Math.sin(th) * sa), ey.set(Math.sin(th), Math.cos(th) * ca, Math.cos(th) * sa), ez.set(0, -sa, ca)); quat.setFromRotationMatrix(on); if (fall > 0) quat.slerp(flat.setFromAxisAngle(UP, q.turn), fall); tiles.turn(i, clamp(B[0] + (q.u - 0.5) * LB + q.to[0] * fall, X - 2.1, X + 2.1), y0 + (0.415 - y0) * fall, clamp(z0 + (q.to[1] + 0.15) * fall, -1.4, 1.42), [((LB / NL) * 1.06 * size) / Math.cos(th), 0.024, ((2 * Math.PI * q.r) / NT) * 1.1 * size], quat); tiles.tint(i, s.tone('teal').clone().lerp(s.tone('bone'), pale));
      }); tiles.done(); butt.visible = crack < 0.4; butt.position.set(B[0] - LB / 2 + 0.02, B[1] - 0.02, B[2]); cap.position.set(B[0] + LB / 2 + 0.05, B[1] - 0.02 + (0.52 - B[1]) * smooth((crack - 0.5) / 0.2), B[2]);
      // Cellulose is cut at its oxygen joints, one after the other; then a fresh chain comes.
      const q = t % 11.2, joint = Math.min(7, Math.floor(q / 1.3)), f = (q / 1.3) % 1, over = q > 10.4, grow = smooth(q / 0.6 + 0.2);
      for (let i = 0; i < 9; i++) {
        const since = q - ((8 - i) * 1.3 + 0.85), k = i === 0 ? smooth((q - 10.4) / 0.6) : smooth(since / 1.4), x = link(i) - 0.25 + k * 0.5, yy = YA + Math.sin(t * 1.4 + i) * 0.03 + k * (0.75 + (i % 3) * 0.12), z = Math.cos(i * Math.PI) * 0.03 + k * 0.3, size = (1 - k) * grow;
        if (size <= 0.01) { rings.hide(i); arms.hide(i * 2); arms.hide(i * 2 + 1); } else { rings.turn(i, x, yy, z, size, quat.setFromEuler(e.set(Math.PI / 2, 0, 0))); arms.at(i * 2, x, yy + (i % 2 ? 0.27 : -0.27), z, size); arms.at(i * 2 + 1, x + 0.05, yy + (i % 2 ? -0.2 : 0.2), z + 0.13, size); }
        if (i < 7 - joint || (i === 7 - joint && f < 0.7 && !over)) oxy.at(i, link(i), YA + Math.sin(t * 1.4 + i + 0.5) * 0.03, 0, grow); else oxy.hide(i);
      } rings.done(); arms.done(); oxy.done();
      const tx = over ? link(7) + 0.7 : link(7 - joint); scissors.position.set(scissors.position.x + (tx - scissors.position.x) * Math.min(1, dt * 5), YA, 0.1); scissors.bite(over ? 0 : Math.max(0, 1 - Math.abs(f - 0.7) * 5)); germs[0].position.set(4.35, YA + 1.05 + Math.sin(t) * 0.05, 0.1); germs[0].rotation.z = 0.2; germs[0].swim(t * 0.6);
      // Polyethylene: the enzyme slides along. Only sunlight with oxygen breaks the chain now and then.
      breaks = shown(); const cuts = BR.slice(0, Math.floor(breaks)).sort((m, n) => m - n), pos = []; let piece = 0;
      for (let i = 0; i < NC; i++) { while (piece < cuts.length && i > cuts[piece]) piece++; const x = XA + i * 0.14 + (piece - cuts.length / 2) * 0.09, yy = YB + (i % 2 ? 0.075 : -0.075) + (cuts.length ? Math.sin(piece * 2.4 + 1) * 0.24 : 0) + Math.sin(t * 1.1 + i * 0.35 + piece) * 0.035; pos.push([x, yy, piece]); carbon.at(i, x, yy, 0); for (const d of [0, 1]) hyd.at(i * 2 + d, x, yy + (i % 2 ? 0.09 : -0.09), d ? 0.13 : -0.13); const A = pos[i - 1]; if (i && A[2] === piece) { const dx = x - A[0], dy = yy - A[1]; bond.turn(i, A[0] + dx / 2, A[1] + dy / 2, 0, [1, Math.hypot(dx, dy), 1], quat.setFromAxisAngle(Z, Math.atan2(dy, dx) - Math.PI / 2)); } else bond.hide(i); } carbon.done(); hyd.done(); bond.done();
      for (let i = 0; i < 6; i++) { if (i >= cuts.length) { caps.hide(i * 2); caps.hide(i * 2 + 1); continue; } const A = pos[cuts[i]], D = pos[cuts[i] + 1]; if (cuts[i] === BR[0]) cutAt = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2]; caps.at(i * 2, A[0] + 0.1, A[1] + 0.16, 0.02); caps.at(i * 2 + 1, D[0] - 0.02, D[1] - 0.18, 0.02); } caps.done();
      helpless.position.set(XA + 2.05 + Math.sin(t * 0.55) * 1.5, YB, 0.1); helpless.bite(0.35 + 0.35 * Math.sin(t * 2.6)); germs[1].position.set(4.35, YB - 0.72, 0.4); germs[1].rotation.z = -0.15; germs[1].swim(t * 0.25);
      if ((clock += dt) < 0.1) return; clock = 0; const pc = (v) => (v > 0.995 ? 'all' : v < 0.01 ? 'nothing' : `${fmt(v * 100)} %`), when = say(y); s.read('a', y === 0 ? 'Left behind today' : `${when} later`); s.read('b', `Bottle: ${pc(b)} left. Paper: ${pc(pa)} left`); s.read('c', deep ? 'Stay whole: there is no sunlight' : breaks < 1 ? 'Are still long' : 'Sunlight has cut them'); s.read('d', `Paper ${say(LIFE[p.place].paper)}, bottle ${deep ? 'thousands of years' : 'about 60 years'}`);
    },
    chart(ctx, box, c) {
      const xs = Array.from({ length: 81 }, (_, i) => i * 1.25), row = (k) => xs.map((x) => [x, left(k, yearsAt(x)) * 100]), f = plot(ctx, { ...box, xmin: 0, xmax: 102, ymin: 0, ymax: 130, ylabel: 'share left (%)', series: [{ data: row('apple'), color: c.bad, dash: [2, 3] }, { data: row('paper'), color: c.muted, dash: [6, 4] }, { data: row('bottle'), color: c.accent }] });
      for (const [txt, yr] of [['1 day', 1 / 365], ['1 month', 1 / 12], ['1 year', 1], ['10', 10], ['100 years', 100]]) label(ctx, txt, f.mx((Math.log(yr * 365) / Math.log(182500)) * 100), f.my(0) + 14, { color: c.muted, size: 11, align: yr < 0.01 ? 'left' : 'center' }); label(ctx, 'dotted: apple, dashed: paper, line: bottle', f.mx(102), f.my(118), { color: c.muted, size: 11, align: 'right' }); dot(ctx, f, p.time, left('bottle', yearsAt(p.time)) * 100, c.hot || c.accent);
    },
  };
}

// ---------- the nappy ----------

function nappy(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), X = -2.3, W = 4, D = 2.2, quat = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), vec = new THREE.Vector3(), GEL = 12, FLUFF = 10; // grams
  const top = s.box(W, 0.05, D * 0.55, 'sky', { r: 0.02 }); root.add(s.box(W, 0.06, D, 'blue', { r: 0.02, at: [X, 0.1, 0] }), top);
  const NF = s.low ? 300 : 520, fluff = s.many(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), NF, 'white', { cast: false }), F = Array.from({ length: NF }, () => ({ x: rand.range(-0.48, 0.48) * W, y: rand(), z: rand.range(-0.48, 0.48) * D, l: rand.range(0.25, 0.55), a: rand.range(0, 6.3), b: rand.range(-0.5, 0.5) })), NG = 150, grains = s.many(new THREE.IcosahedronGeometry(1, 2), NG, 'ice', { opacity: 0.9, rough: 0.2 }), G = Array.from({ length: NG }, () => ({ x: rand.range(-0.46, 0.46) * W, y: rand.range(0.08, 0.92), z: rand.range(-0.44, 0.47) * D, r: rand.range(0.8, 1.2) })); root.add(fluff.mesh, grains.mesh);
  const jug = vessel(s, { kind: 'beaker', r: 0.4, h: 0.95, liquid: 'gold', level: 0.7 }); jug.position.set(X + 0.75, 3.5, 0); jug.rotation.z = 0.9; root.add(jug); const drops = s.many('ball', 16, 'white', { r: 0.055, seg: 1 }), spill = s.many('ball', 60, 'white', { r: 0.06, seg: 1 }), pool = s.disc(1, 'gold', { rot: [-Math.PI / 2, 0, 0], at: [X, 0.012, D / 2 + 0.1], opacity: 0.75, cast: false }); pool.material = pool.material.clone(); root.add(drops.mesh, spill.mesh, pool);
  const seat = s.group(s.box(W * 0.8, 0.24, D * 0.85, 'wood', { r: 0.05 }), ...[-0.65, 0.65].map((x) => weight(s, { h: 1.5, name: 'iron' }).translateX(x).translateY(0.12))); root.add(seat);
  // The real thing: a nappy, laid open. Soft white inside, a printed cover, two tapes at the back.
  const cloth = (off, col, tex) => { const nu = s.low ? 30 : 72, nv = s.low ? 12 : 28, P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = (i / nu) * 2 - 1, b = (j / nv) * 2 - 1, wide = 0.36 + 0.34 * Math.abs(a) ** 2.6 - (Math.abs(a) > 0.94 ? (Math.abs(a) - 0.94) * 1.2 : 0), frill = Math.max(0, 1 - (Math.abs(a) / 0.62) ** 4) * Math.abs(b) ** 7; P.push(a * 1.15, 0.05 + off + 0.5 * a ** 4 + 0.2 * b * b * (0.4 + 0.6 * a * a) + frill * (0.16 + 0.014 * Math.sin(a * 44)) + (off > 0 ? 0.075 * Math.max(0, 1 - (b / 0.62) ** 4) * Math.max(0, 1 - (a / 0.86) ** 6) : 0), b * wide * (1 - (off > 0 ? 0.03 : 0))); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, r = q + nv + 1; I.push(q, q + 1, r, r, q + 1, r + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return s.mesh(g, col, { side: 'double', rough: 0.95, ...(tex ? { tex, texSize: 0.3 } : {}) }); };
  const real = s.group(cloth(0.02, 'white', 'fabric'), cloth(-0.012, 'sky'), ...[-1, 1].map((e) => s.box(0.16, 0.012, 0.26, 'yellow', { at: [1.04, 0.62, e * 0.74], rot: [e * 0.35, 0, 0.7], r: 0.004 }))); real.scale.setScalar(0.74); real.position.set(0.95, 0.3, 1.5); real.rotation.set(0.62, -0.22, 0); root.add(real);
  // One grain, magnified: a jittered cubic net of chains with charged groups; sodium between them, water around.
  const C = [2.65, 2.1, 0], R0 = 0.26, K = 4, nodes = [], strands = [], id = (x, y, z) => (x * K + y) * K + z, each = (f) => { for (let x = 0; x < K; x++) for (let y = 0; y < K; y++) for (let z = 0; z < K; z++) f(x, y, z); }, three = () => [rand.gauss(), rand.gauss(), rand.gauss()];
  each((x, y, z) => { const v = [x, y, z].map((q) => (q - 1.5) / 1.5), k = (0.72 * Math.max(...v.map(Math.abs))) / Math.hypot(...v); nodes.push(v.map((q) => q * k + rand.gauss() * 0.045)); }); each((x, y, z) => { for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) if (x + a < K && y + b < K && z + c < K && rand() < 0.9) strands.push({ a: id(x, y, z), b: id(x + a, y + b, z + c), w: three(), v: three() }); });
  const SEG = 5, sticks = s.many(new THREE.CylinderGeometry(0.022, 0.022, 1, 5), strands.length * SEG, 'orange', {}), knots = s.many('ball', nodes.length, 'ink', { r: 0.055, seg: 1 }), minus = s.many('ball', strands.length * 2, 'red', { r: 0.045, seg: 1 }), plus = s.many('ball', strands.length * 2, 'violet', { r: 0.04, seg: 1 }), NW = s.low ? 170 : 300, water = s.many('ball', NW, 'blue', { r: 0.042, seg: 1, cast: false }), skin = s.ball(1, 'sky', { opacity: 0.28, cast: false }); root.add(sticks.mesh, knots.mesh, minus.mesh, plus.mesh, water.mesh, skin);
  const WP = Array.from({ length: NW }, () => { const v = three(), l = Math.hypot(...v); return { d: v.map((q) => q / l), r: Math.cbrt(rand()), late: rand() }; }), IP = strands.flatMap(() => [0, 1].map(() => three().map((v) => v * 0.05)));
  const dry = new THREE.Color('#d8cfbd'); let q = 1, out = 0, sq = 0, clock = 0, lift = 0, height = 0.6; const A = { charge: [0, 0, 0], ion: [0, 0, 0], knot: [0, 0, 0] }, best = () => soak(SALT[p.salt]);
  s.anchor('layers', () => root.visible && [X - 1.7, 0.14 + height * 0.5, D / 2]); s.anchor('grains', () => root.visible && p.fill === 'gel' && [X + 0.55, 0.16 + height * 0.6, D / 2 - 0.05]); s.anchor('runoff', () => root.visible && [X + 0.3, 0.03, D / 2 + 0.55]); s.anchor('net', () => root.visible && [C[0] + skin.scale.x * 0.62, C[1] + skin.scale.x * 0.62, skin.scale.x * 0.45]); for (const k of ['charge', 'ion', 'knot']) s.anchor(k, () => root.visible && A[k]);
  // What the core can keep: the gel little less under pressure, wet fluff most of its liquid.
  const holds = (pr) => { const gel = p.fill === 'gel'; return { gel: gel ? GEL * best() * (pr ? 0.6 : 1) : 0, fluff: (gel ? FLUFF : FLUFF + GEL) * (pr ? 2 : 10) }; };
  return {
    root, start(keep) { if (!keep) { out = 0; q = 1; } },
    update(dt, t) {
      sq += clamp((p.press ? 1 : 0) - sq, -dt * 2.5, dt * 1.6); const cap = holds(sq > 0.5), inGel = Math.min(p.poured, cap.gel), inFluff = Math.min(p.poured - inGel, cap.fluff), lost = p.poured - inGel - inFluff; out += (lost - out) * Math.min(1, dt * 1.8); const r = 0.068 * Math.cbrt(1 + (p.fill === 'gel' ? (inGel / GEL) * 0.95 : 0));
      const want = (0.62 + inGel / 800 + inFluff / 1500) * (1 - sq * (p.fill === 'gel' ? 0.16 : 0.62)); height += (want - height) * Math.min(1, dt * 4); top.position.set(X, 0.17 + height, -D * 0.225); seat.visible = sq > 0.01 || p.press; seat.position.set(X, 0.32 + height + (1 - sq) * 1.4, 0);
      const wet = clamp(p.poured / 250, 0, 1), tone = s.tone(p.salt === 'urine' ? 'gold' : p.salt === 'sea' ? 'teal' : 'sky');
      F.forEach((f, i) => { const near = clamp(2 * wet - Math.abs(f.x) / W, 0, 1), damp = clamp((inFluff / cap.fluff) * near * 1.4, 0, 0.85); vec.set(Math.cos(f.a), f.b * (0.3 + height), Math.sin(f.a)).normalize(); fluff.turn(i, X + f.x * 0.97, 0.18 + f.y * (height - 0.05), f.z, [1, f.l, 1], quat.setFromUnitVectors(UP, vec)); fluff.tint(i, dry.clone().lerp(tone, damp)); }); fluff.done();
      G.forEach((g, i) => { if (p.fill !== 'gel') { grains.hide(i); return; } const here = p.poured > 0 ? smooth((wet * 1.5 + 0.12 - Math.abs(g.x) / W) * 3) : 0, rr = (0.068 + (r - 0.068) * here * (1.25 - 0.25 * wet)) * g.r; grains.at(i, X + g.x, 0.14 + rr * 0.8 + g.y * Math.max(0, height - rr * 1.6), g.z, rr); grains.tint(i, s.tone('ice').clone().lerp(tone, 0.7 * here)); }); grains.done();
      // Drops fall while the poured amount is rising; under pressure the loose liquid runs out in front.
      const pour = p.poured - lift > 0.5; lift += clamp(p.poured - lift, -dt * 900, dt * 130); jug.visible = !p.press && sq < 0.3; pool.material.color.copy(tone); jug.liquid?.material.color.copy(tone); for (let i = 0; i < 16; i++) { const u = (t * 1.6 + i / 16) % 1; if (pour && jug.visible) { drops.at(i, X + Math.sin(i * 4) * 0.05, 3.75 - u * (3.6 - height), Math.cos(i * 3) * 0.05); drops.tint(i, tone); } else drops.hide(i); } drops.done(); const flow = clamp((lost - out) / 60, 0, 1); for (let i = 0; i < 60; i++) { const u = (t * 0.8 + i * 0.618) % 1; if (i < Math.floor(flow * 60)) { spill.at(i, X + (i / 60 - 0.5) * W * 0.95, 0.12 * (1 - u) + 0.03, D / 2 + u * 0.5); spill.tint(i, tone); } else spill.hide(i); } spill.done(); pool.visible = out > 2; const pr = Math.sqrt(out / 300); pool.scale.set(0.3 + pr * 1.9, 0.12 + pr * 0.75, 1);
      // The grain on the right lies in plenty of the same liquid and takes what its net allows.
      const goal = p.poured > 0 ? best() : 1; q = Math.max(1, q + (goal - q) * Math.min(1, dt * (goal > q ? 0.55 : 1.1))); const lin = Math.cbrt(q), R = R0 * lin, room = clamp(1.25 - lin / 7.4, 0.12, 1) * lin ** 0.5 * 0.6; skin.position.set(...C); skin.scale.setScalar(R * 1.18);
      const N = nodes.map((n, i) => n.map((v, a) => C[a] + v * R * 1.35 + Math.sin(t * 1.3 + i * 2 + a * 2) * 0.012)), at = (st, u) => { const a = N[st.a], b = N[st.b], f = Math.sin(Math.PI * u) * 0.12 * room, g = Math.sin(2 * Math.PI * u) * 0.1 * room; return a.map((v, i) => v + (b[i] - v) * u + st.w[i] * f + st.v[i] * g); }; N.forEach((n, i) => knots.at(i, ...n, 0.55 + lin * 0.12)); knots.done(); let j = 0;
      strands.forEach((st, k) => {
        let was = N[st.a]; for (let i = 1; i <= SEG; i++, j++) { const now = at(st, i / SEG); vec.set(now[0] - was[0], now[1] - was[1], now[2] - was[2]); const l = vec.length(); sticks.turn(j, (now[0] + was[0]) / 2, (now[1] + was[1]) / 2, (now[2] + was[2]) / 2, [0.7 + lin * 0.08, l, 0.7 + lin * 0.08], quat.setFromUnitVectors(UP, vec.normalize())); was = now; }
        [0.32, 0.7].forEach((u, h) => { const c = at(st, u), i = k * 2 + h, o = IP[i], big = 0.6 + lin * 0.13, d = [0, 1, 2].map((a) => c[a] + o[a] * (0.6 + lin * 0.35) + Math.sin(t * 2.1 + i * 1.7 + a) * 0.012 * lin); minus.at(i, ...c, big); plus.at(i, ...d, big); if (k === 40 && h) A.charge = c; if (k === 52 && !h) A.ion = d; });
      }); A.knot = N[id(2, 2, 3)]; sticks.done(); minus.done(); plus.done();
      const share = clamp((q - 1) / 46, 0, 1) ** 0.6; WP.forEach((w, i) => { const inside = w.late < share; if (!inside && (p.poured <= 0 || w.late > share + 0.12)) { water.hide(i); return; } const d = inside ? w.r * R * 1.08 : R * 1.1 + clamp((w.late - share) / 0.12, 0, 1) * 0.7, m = inside ? 0.04 : 0; water.at(i, C[0] + w.d[0] * d + Math.sin(t * 1.9 + i) * m, C[1] + w.d[1] * d + Math.cos(t * 1.7 + i * 2) * m, w.d[2] * d); }); water.done();
      if ((clock += dt) < 0.1) return; clock = 0; s.read('a', p.poured === 0 ? 'Dry' : lost > 3 ? `${fmt(lost)} mL run out` : 'All of it stays inside'); s.read('b', `Holds ${fmt(inGel + inFluff)} mL${p.press ? ' under pressure' : ''}`); s.read('c', p.fill === 'fluff' ? 'Is missing: this nappy has only fluff' : q > 1.5 ? `Took up ${fmt(q)} times its own weight` : 'Is dry'); s.read('d', `${fmt(best())} times its own weight`);
    },
    chart(ctx, box, c) { const f = plot(ctx, { ...box, xmin: 0, xmax: 3, ymin: 0, ymax: 420, series: [] }); label(ctx, 'grams of liquid in 1 g of gel', f.mx(3), f.my(385), { color: c.muted, size: 11, align: 'right' }); [['pure', 'pure water'], ['urine', 'urine'], ['sea', 'sea water']].forEach(([k, name], i) => { const v = soak(SALT[k]), x = f.mx(i + 0.3), y = f.my(v); ctx.fillStyle = k === p.salt ? c.accent : c.rule; ctx.fillRect(x, y, f.mx(i + 0.7) - x, f.my(0) - y); label(ctx, name, f.mx(i + 0.5), f.my(0) + 14, { color: c.muted, size: 11, align: 'center' }); label(ctx, `${fmt(v)}`, f.mx(i + 0.5), y - 6, { color: c.muted, size: 11, align: 'center' }); }); },
  };
}
