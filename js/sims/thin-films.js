// Colour without dye. A soap bubble whose every point gets the colour its film thickness makes, one patch of
// film with the two reflected waves, a Morpho butterfly, and the shelves on its wing scales. Colours are computed
// from the interference formula for white sunlight; 1 unit = 260 nm in the film and 430 nm on the wing.
import { fmt, clamp } from '../kit.js';
import { person, leaf } from '../sim/props.js';

const NM = Array.from({ length: 37 }, (_, i) => 380 + i * 10), NW = 1.33, CHITIN = 1.56, PAIRS = 8, SHELF = 62, GAP = 133;
const SUN = NM.map((l) => ((500 / l) ** 5 * (Math.exp(2490 / 500) - 1)) / (Math.exp(2490 / l) - 1));
const bump = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2);
const EYE = NM.map((l) => [1.056 * bump(l, 599.8, 0.0264, 0.0323) + 0.362 * bump(l, 442, 0.0624, 0.0374) - 0.065 * bump(l, 501.1, 0.049, 0.0382), 0.821 * bump(l, 568.8, 0.0213, 0.0247) + 0.286 * bump(l, 530.9, 0.0613, 0.0322), 1.217 * bump(l, 437, 0.0845, 0.0278) + 0.681 * bump(l, 459, 0.0385, 0.0725)]);
const WHITE = [0, 1, 2].map((k) => SUN.reduce((n, v, i) => n + v * EYE[i][k], 0));
/** Linear RGB of sunlight after a surface that sends back the share f(nm) of each colour. */
const rgb = (f) => { const F = NM.map(f), [X, Y, Z] = [0.9505, 1, 1.089].map((w, k) => (w * SUN.reduce((n, v, i) => n + v * F[i] * EYE[i][k], 0)) / WHITE[k]); return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((v) => clamp(v, 0, 1)); };
/** Share of light a water film sends back; way = 2·n·t·cos: the extra way of the second wave, in nm. */
const film = (l, way) => { const r = 0.0201, q = 4 * r * Math.sin((Math.PI * way) / l) ** 2; return q / ((1 - r) ** 2 + q); };
/** Share sent back by eight shelves of chitin with something (index n0) between them: transfer matrices. */
function shelves(l, n0) {
  let [a, b, c, d] = [1, 0, 0, 1]; const layers = [[0.6 * CHITIN + 0.4 * n0, SHELF], [0.15 * CHITIN + 0.85 * n0, GAP]]; // the shelves are narrow: averaged with what is between the ridges
  for (let i = 0; i < PAIRS * 2; i++) { const [n, t] = layers[i % 2], p = (2 * Math.PI * n * t) / l, C = Math.cos(p), S = Math.sin(p); [a, b, c, d] = [a * C - (b * n) * S, (a / n) * S + b * C, c * C + d * n * S, d * C - (c / n) * S]; }
  // a, d real; b, c stand for i·b and i·c
  const ns = CHITIN, re1 = a, im1 = b * ns, re2 = d * ns, im2 = c, nr = n0 * re1 - re2, ni = n0 * im1 - im2, dr = n0 * re1 + re2, di = n0 * im1 + im2; return (nr * nr + ni * ni) / (dr * dr + di * di);
}
const HUE = { blue: 460, green: 550, red: 650 }, PAINT = { blue: '#3266d6', green: '#2f9a4b', red: '#cf3d2e' };

export default {
  id: 'thin-films',
  label: 'A child blowing a large soap bubble, with bands of colour flowing over its thin skin of water',
  shadow: 6,
  views: {
    home: { from: [0.6, 2.5, 9.8], at: [0, 2.05, 0] },
    skin: { from: [2.2, 2.9, 5.2], at: [0.85, 2.25, 0] },
    crown: { from: [1.7, 3.5, 4.2], at: [0.9, 3, 0] },
    film: { from: [1.4, 2.7, 12.4], at: [0.35, 0.95, 0] },
    surfaces: { from: [0.1, 1.8, 7.4], at: [-0.7, 0.3, 0] },
    butterfly: { from: [1.5, 6.2, 6.2], at: [0, 1.15, 0] },
    low: { from: [5.4, 1.5, 6], at: [0.1, 1.2, 0] },
    ridges: { from: [2.4, 5, 14.4], at: [0, 3, 0] },
    shelf: { from: [4.4, 3.2, 6.8], at: [1.5, 1.95, 0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'bubble', options: [{ value: 'bubble', label: 'Soap bubble', view: 'home' }, { value: 'film', label: 'Inside the film' }, { value: 'butterfly', label: 'Butterfly' }, { value: 'ridges', label: 'Shelves on the wing' }] },
    thick: { label: 'Thickness of the film', min: 0, max: 1000, step: 5, value: 420, unit: 'nm', when: (p) => p.mode === 'bubble' || p.mode === 'film' },
    hue: { label: 'Colour of the light', value: 'green', options: [{ value: 'red', label: 'Red' }, { value: 'green', label: 'Green' }, { value: 'blue', label: 'Blue' }], when: (p) => p.mode === 'film' || p.mode === 'ridges' },
    liquid: { label: 'Between the shelves', value: 'air', options: [{ value: 'air', label: 'Air' }, { value: 'alcohol', label: 'Alcohol' }], when: (p) => p.mode === 'butterfly' || p.mode === 'ridges' },
    flap: { label: 'Flap the wings', value: true, when: (p) => p.mode === 'butterfly' },
  },
  actions: { drain: { label: 'Let it drain and burst', primary: true }, last: 'About to burst', fresh: 'Blow a new bubble' },
  readouts: { a: 'Now', b: 'Waves', c: 'Sent back' },
  chart: { height: 120, label: 'How much of each colour is sent back' },
  notes: {
    skin: { title: 'A skin of water', text: 'Soapy water, about a hundred times thinner than a hair. Its thickness decides the colour.' },
    front: { title: 'First reflection', text: 'About 2 % of the light bounces off the front of the film. The wave is turned upside down here.' },
    wing: { title: 'No blue dye', text: 'The scales on this wing are made of clear chitin with a dark layer below. The blue comes from their shape.' },
    ridge: { title: 'Ridge with shelves', text: 'Shelves about 200 nanometres apart. Each sends back a little light.' },
  },
  anchors: ['crown', 'band', 'back', 'sum', 'total', 'under', 'border', 'gap', 'dark', 'instep'],

  build(s) {
    const { p } = s, ground = s.ground(0), scenes = { bubble: bubble(s), film: slab(s), butterfly: butterfly(s), ridges: ridges(s) };
    const redo = (...m) => () => { if (m.includes(p.mode)) scenes[p.mode].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.position.y = { bubble: 0, film: -4.4, butterfly: 0, ridges: -0.4 }[v]; scenes[v].refresh(); }, thick: redo('bubble', 'film'), hue: redo('film', 'ridges'), liquid: redo('butterfly', 'ridges') },
      act: { drain() { s.set('mode', 'bubble'); scenes.bubble.drain(); }, last() { s.set('mode', 'bubble'); scenes.bubble.drain(11.8); }, fresh() { s.set('mode', 'bubble'); scenes.bubble.fresh(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) {
        const X = (l) => 52 + ((l - 380) / 360) * (w - 72), { f, top, note } = scenes[p.mode].spectrum(), Y = (v) => h - 30 - (v / top) * (h - 52);
        ctx.font = '12px Inter, system-ui, sans-serif'; const g = ctx.createLinearGradient(X(380), 0, X(740), 0); [['#4b2a86', 0], ['#3a56c8', 0.2], ['#2a9fb0', 0.32], ['#3c9d46', 0.47], ['#d8c22c', 0.58], ['#e07a24', 0.68], ['#c33327', 0.8], ['#6d1b18', 1]].forEach(([k, a]) => g.addColorStop(a, k));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(380), Y(0)); for (let l = 380; l <= 740; l += 4) ctx.lineTo(X(l), Y(f(l))); ctx.lineTo(X(740), Y(0)); ctx.fill(); ctx.fillRect(X(380), h - 26, X(740) - X(380), 5);
        ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText(`${fmt(top * 100, 0)} %`, 44, Y(top) + 4); ctx.fillText('0', 44, Y(0) + 4); ctx.textAlign = 'left'; ctx.fillText(note, X(380), 14); ctx.fillText('violet', X(385), h - 6); ctx.textAlign = 'center'; ctx.fillText('green', X(530), h - 6); ctx.textAlign = 'right'; ctx.fillText('red', X(735), h - 6); ctx.textAlign = 'left';
      },
    };
  },
};

// ---------- 1. the bubble ----------

function bubble(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), R = 1.6, C = new THREE.Vector3(0.95, 2.25, 0), WAY = 8;
  const table = new Float32Array(480 * 3); for (let i = 0; i < 480; i++) table.set(rgb((l) => film(l, i * WAY) / 0.079), i * 3);
  root.add(s.box(8.6, 5, 0.12, '#1c222b', { r: 0.05, at: [0.2, 2.5, -2.1], cast: false }));
  const kid = person(s, { h: 2.1, shirt: 'yellow' }); kid.position.set(-2.6, 0, 0); kid.rotation.y = Math.PI / 2; kid.pose({ rArm: [-1.25, 0, 0.1], rFore: [-0.75, 0, 0] }); root.add(kid);
  const wand = s.group(s.ring(0.17, 0.02, 'red', { rot: [0, Math.PI / 2, 0], at: [0, 0.2, 0] }), s.cyl(0.02, 0.42, 'red', { at: [0, -0.2, 0] })); wand.position.set(-1.66, 1.5, 0.22); wand.rotation.z = -0.15; root.add(wand);
  const skin = (r, nx, ny) => { const g = new THREE.SphereGeometry(r, nx, ny); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); const m = s.mesh(g, '#ffffff', { plain: true, opacity: 0.94, vertexColors: true }); root.add(m); return m; };
  const big = skin(R, 72, 54), kids = [[-0.9, 3.7, 0.4, 0.3], [2.9, 3.9, -0.6, 0.36], [3.2, 1.3, 0.5, 0.24], [-0.7, 2.6, 0.7, 0.17], [2.7, 2.7, 0.9, 0.15]].map(([x, y, z, r]) => { const m = skin(r, 20, 14); m.home = new THREE.Vector3(x, y, z); m.t = rand.range(260, 700); return m; });
  const drops = s.many('ball', 60, 'water', { r: 0.035 }), D = Array.from({ length: 60 }, () => ({ q: new THREE.Vector3(), v: new THREE.Vector3() })); root.add(drops.mesh);
  const view = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3(); let age = 0, end = 17, run = false, burst = 0, tick = 1, clock = 0, centre = 420;
  // Water sinks: thin at the crown, thick at the bottom, and the crown thins much faster than the rest.
  const mean = () => p.thick * Math.exp(-Math.min(12, age) / 7), lean = () => 0.42 + 0.55 * Math.min(1, age / 10);
  const colour = (m, T, slope, swirl) => {
    const pos = m.geometry.attributes.position, col = m.geometry.attributes.color, r = m.geometry.parameters.radius; view.subVectors(s.camera.position, m.position).normalize();
    for (let i = 0; i < pos.count; i++) {
      n.fromBufferAttribute(pos, i).divideScalar(r); const u = n.y + 0.13 * Math.sin(3.1 * n.x + 2 * n.z + clock * 0.5) * (1 - n.y * n.y) + 0.07 * Math.sin(7 * n.z - 5 * n.x + 4 * n.y - clock * 0.7), t = Math.max(0, T * (1 - slope * clamp(u, -1, 1)) + swirl * T * 0.05 * Math.sin(9 * n.x + 6 * n.y + clock));
      const c = Math.max(0, n.dot(view)), way = 2 * NW * t * Math.sqrt(1 - (1 - c * c) / (NW * NW)), k = Math.min(478, way / WAY), a = Math.floor(k), f = k - a; for (let j = 0; j < 3; j++) col.array[i * 3 + j] = table[a * 3 + j] * (1 - f) + table[a * 3 + 3 + j] * f + 0.012;
    }
    col.needsUpdate = true;
  };
  const words = () => { centre = mean(); const top = centre * (1 - lean()); if (age > 12) centre = p.thick * Math.exp(-12 / 7); s.read('a', burst ? 'Burst: only droplets are left' : `${fmt(centre, 0)} nm thick in the middle, ${fmt(Math.max(0, top), 0)} at the top`); s.read('b', top < 25 && !burst ? 'At the top all colours cancel: black' : 'Different thickness, different colour'); s.read('c', 'At most 8 % of the light'); };
  const back = () => { age = 0; run = false; burst = 0; big.visible = true; for (let i = 0; i < 60; i++) drops.hide(i); drops.done(); tick = 1; words(); };
  s.anchor('skin', () => root.visible && !burst && v.copy(C).add(view.set(0.55, 0.35, 1.45).setLength(R)).toArray()); s.anchor('crown', () => root.visible && !burst && [C.x + 0.1, C.y + R * 0.93, C.z + R * 0.36]); s.anchor('band', () => root.visible && !burst && [C.x - 0.55, C.y - 0.5, C.z + R * 0.86]); s.anchor('under', () => root.visible && !burst && [C.x + 0.3, C.y - R * 0.86, C.z + R * 0.48]);
  return {
    root, fresh: back, drain(from = 0) { back(); run = true; age = from; end = from ? 28 : 17; },
    refresh: back, spectrum: () => ({ f: (l) => film(l, 2 * NW * centre), top: 0.08, note: 'sent back from the middle of the bubble' }),
    update(dt, t) {
      clock += dt; if (run) { age += dt; if (age > end) { run = false; burst = 3; big.visible = false; D.forEach((d) => { d.q.set(rand.gauss(), rand.gauss(), rand.gauss()).setLength(R).add(C); d.v.set(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.5); }); } }
      if (burst) { D.forEach((d, i) => { d.v.y -= 5 * dt; d.q.addScaledVector(d.v, dt); if (d.q.y < 0.03) { d.q.y = 0.03; d.v.set(0, 0, 0); } drops.at(i, d.q.x, d.q.y, d.q.z); }); drops.done(); if ((burst -= dt) <= 0) back(); }
      big.position.set(C.x, C.y + 0.05 * Math.sin(t), C.z); big.scale.set(1 + 0.012 * Math.sin(2.3 * t), 1 - 0.012 * Math.sin(2.3 * t), 1);
      kids.forEach((m, i) => { m.position.set(m.home.x + 0.12 * Math.sin(t * 0.5 + i), m.home.y + 0.14 * Math.sin(t * 0.7 + 2 * i), m.home.z); });
      if ((tick += dt) > 0.06) { tick = 0; if (!burst) colour(big, mean(), lean(), run ? 0.4 : 1); kids.forEach((m) => colour(m, m.t, 0.4, 0.5)); words(); }
    },
  };
}

// ---------- 2. two reflections ----------

const wavy = (s, root, count, r = 0.05) => { const q = s.rope(count, '#ffffff', { r, cast: false }); root.add(q.bodies.mesh, q.joints.mesh); q.bodies.mesh.material = q.joints.mesh.material = q.bodies.mesh.material.clone(); q.tint = (c) => q.bodies.mesh.material.color.copy(c); return q; };

function slab(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 260, I = 0.62, cr = Math.sqrt(1 - (Math.sin(I) / NW) ** 2); root.visible = false;
  const body = s.box(8.4, 1, 2.6, 'water', { opacity: 0.42, cast: false }), faces = [0, 1].map(() => s.box(8.4, 0.03, 2.6, 'deep', { opacity: 0.55, cast: false })); root.add(body, ...faces);
  const inn = wavy(s, root, 70), one = wavy(s, root, 70), two = wavy(s, root, 70), mid = wavy(s, root, 120), sum = wavy(s, root, 70, 0.075), on = s.arrow('muted', { r: 0.03 }); root.add(on);
  const X = -2.3, L = 2.9, dir = new THREE.Vector3(Math.sin(I), Math.cos(I), 0), side = new THREE.Vector3(Math.cos(I), -Math.sin(I), 0), v = new THREE.Vector3(); let d = 1, lam = 2, both = 1, late = 0, B = [0, 0, 0], E = [0, 0, 0];
  s.anchor('front', () => root.visible && [X, 0, 0.45]); s.anchor('back', () => root.visible && B); s.anchor('sum', () => root.visible && E);
  s.label('1', () => root.visible && [X + dir.x * 1.8 - 0.35, dir.y * 1.8 + 0.3, 0.45], { side: 'left', tone: 'accent' }); s.label('2', () => root.visible && [B[0] + d * Math.tan(Math.asin(Math.sin(I) / NW)) + dir.x * 1.3 + 0.3, dir.y * 1.3 - 0.2, -0.45], { side: 'right', tone: 'accent' }); s.label('soapy water', () => root.visible && d > 0.5 && [3.1, -d / 2, 1.3], { side: 'center' });
  const strand = (rope, a, u, n, len, phase, k, amp, w) => { const out = []; for (let i = 0; i <= n; i++) { const q = (len * i) / n, y = amp * Math.sin(k * q + phase - w); v.copy(a).addScaledVector(u, q); out.push([v.x + (-u.y) * y, v.y + u.x * y, v.z]); } rope.set(out); };
  const A1 = new THREE.Vector3(), A2 = new THREE.Vector3(), A3 = new THREE.Vector3(), down = new THREE.Vector3(Math.sin(I) / NW, -cr, 0), up = new THREE.Vector3(Math.sin(I) / NW, cr, 0), into = new THREE.Vector3(Math.sin(I), -Math.cos(I), 0);
  return {
    root, spectrum: () => ({ f: (l) => film(l, 2 * NW * p.thick * cr), top: 0.08, note: 'sent back by this film' }),
    refresh() {
      const l = HUE[p.hue], tone = new THREE.Color(PAINT[p.hue]); d = p.thick / U; lam = l / U; body.scale.y = Math.max(0.01, d); body.position.y = -d / 2; faces[1].position.y = -d; [inn, one, two, mid, sum].forEach((q) => q.tint(tone));
      late = (2 * NW * p.thick * cr) / l; both = Math.abs(Math.sin(Math.PI * late)); const step = (late + 0.5) % 1, off = Math.min(step, 1 - step);
      s.read('a', `${fmt(p.thick, 0)} nm of water; one ${p.hue} wave is ${l} nm`); s.read('b', off < 0.12 ? 'In step: they add up' : off > 0.38 ? 'Out of step: they cancel' : 'Partly in step'); s.read('c', `${fmt(film(l, 2 * NW * p.thick * cr) * 100, 1)} % of the ${p.hue} light`);
    },
    update(dt, t) {
      const k = (2 * Math.PI) / lam, w = t * 2.6, amp = 0.24, tr = Math.sin(I) / NW / cr, run = d / cr; A1.set(X, 0, 0.45); A2.set(X + 2 * d * tr, 0, -0.45);
      v.copy(A1).addScaledVector(into, -3.4); strand(inn, v.clone().setZ(0), into, 70, 3.4, -k * 3.4, k, 0.3, w);
      // Wave 1 is turned upside down at the front (+π). Wave 2 crosses the film twice, where waves are shorter. Both end on one wave front.
      const gone = 2 * d * tr * Math.sin(I); strand(one, A1, dir, 70, L, Math.PI, k, amp, w); strand(two, A2, dir, 70, Math.max(0.2, L - gone), 2 * k * NW * run, k, amp, w);
      const inside = []; for (let i = 0; i <= 118; i++) { const q = (2 * run * i) / 118, first = q < run, u = first ? down : up, z = 0.45 - 0.9 * (i / 118), y = 0.16 * Math.sin(k * NW * q - w), x0 = first ? X + down.x * q : X + d * tr + up.x * (q - run), y0 = first ? down.y * q : -d + up.y * (q - run); inside.push([x0 - u.y * y, y0 + u.x * y, z]); } mid.set(inside); mid.show(d > 0.05);
      B = [X + d * tr, -d, 0]; on.set([X + d * tr, -d - 0.05, 0], [X + d * tr + 0.7, -d - 1.05, 0]);
      A3.set(X, 0, 0).addScaledVector(dir, L + 0.25).addScaledVector(side, d * tr * Math.cos(I)); const g = Math.PI * late, cs = Math.sin(g), ph = Math.atan2(-Math.sin(0) + Math.sin(2 * g), -1 + Math.cos(2 * g)); strand(sum, A3, dir, 60, 2.1, ph + k * (L + 0.25), k, 2 * amp * Math.abs(cs), w); v.copy(A3).addScaledVector(dir, 1.1); E = v.toArray();
    },
  };
}

// ---------- 3. the butterfly ----------

function butterfly(s) {
  const { p, THREE } = s, root = s.add(s.group()), G = s.group(); root.visible = false;
  const perch = leaf(s, { size: 3.2 }); perch.rotation.set(0, 2.5, 0); perch.position.set(1.7, 0.25, -1); root.add(perch, G); G.position.y = 1;
  const smooth = (pts) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.6).getPoints(60).map((q) => [q.x, q.y]);
  const FORE = smooth([[0.05, 0.12], [0.6, 0.85], [1.5, 1.62], [2.3, 1.78], [2.42, 1.4], [2.02, 0.7], [1.72, 0.05], [0.9, -0.12], [0.05, -0.1]]), HIND = smooth([[0.05, 0.05], [0.9, 0.02], [1.7, -0.12], [2.0, -0.72], [1.75, -1.4], [1.1, -1.75], [0.5, -1.45], [0.12, -0.6]]);
  const inner = (o, [cx, cy], k) => o.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  const shine = s.mat('#ffffff', { rough: 0.5, key: 1 }).clone(), wings = [1, -1].map((m) => {
    const h = s.group(), w = s.group(), add = (o, y, name, dep = 0.012) => { const q = s.extrude(o, dep, name, { rot: [-Math.PI / 2, 0, 0], side: 'double' }); q.position.y = y; w.add(q); return q; };
    for (const [o, c, lift] of [[HIND, [0.85, -0.75], 0], [FORE, [1.05, 0.62], 0.03]]) { add(o, lift, 'ink', 0.02); add(inner(o, c, 0.8), lift + 0.016, shine); add(inner(o, c, 0.97), lift - 0.016, 'brown'); }
    for (const [x, y] of [[2.12, 1.52], [2.2, 1.25], [2.02, 0.95], [1.86, 0.62]]) w.add(s.cyl(0.045, 0.02, 'white', { at: [x, 0.045, -y], cast: false }));
    for (const [x, y] of [[0.95, -0.85], [1.35, -1.0], [1.2, 0.45]]) w.add(s.cyl(0.13, 0.012, 'yellow', { at: [x, -0.03, -y], cast: false }), s.cyl(0.07, 0.014, 'black', { at: [x, -0.034, -y], cast: false }));
    for (const [x, y, x2, y2] of [[0.2, 0.15, 1.95, 1.4], [0.2, 0.1, 1.85, 0.8], [0.2, 0.02, 1.6, 0.18], [0.2, -0.15, 1.65, -0.6], [0.2, -0.2, 1.45, -1.25], [0.18, -0.25, 0.85, -1.4]]) { const L = Math.hypot(x2 - x, y2 - y); w.add(s.box(L, 0.012, 0.022, 'ink', { at: [(x + x2) / 2, 0.036 + (y > 0 ? 0.016 : -0.012), -(y + y2) / 2], rot: [0, Math.atan2(y2 - y, x2 - x), 0], cast: false })); }
    w.scale.x = m; h.add(w); G.add(h); h.side = m; return h;
  });
  G.add(s.capsule(0.1, 0.5, 'ink', { rot: [Math.PI / 2, 0, 0], at: [0, 0.03, 0] }), s.capsule(0.08, 0.9, 'ink', { rot: [Math.PI / 2, 0, 0], at: [0, 0.02, 0.75] }), s.ball(0.12, 'ink', { at: [0, 0.05, -0.45] }), ...[-1, 1].map((m) => s.tube([[0.04 * m, 0.1, -0.5], [0.2 * m, 0.3, -0.9], [0.42 * m, 0.42, -1.3]], 0.012, 'ink')), ...[-1, 1].flatMap((m) => [-0.2, 0, 0.2].map((z) => s.cyl(0.015, 0.72, 'ink', { at: [m * 0.2, -0.3, z], rot: [0, 0, m * 0.5] }))));
  G.rotation.y = 0.35; const n0 = () => (p.liquid === 'air' ? 1 : 1.36), table = {}, hue = (o) => (table[o] ??= rgb((l) => shelves(l, o === 'air' ? 1 : 1.36) * 1.12 + 0.012)), base = new THREE.Color(), nrm = new THREE.Vector3(), look = new THREE.Vector3(), sunny = new THREE.Vector3(0.25, 1, 0.35).normalize(), q = new THREE.Quaternion();
  let a = 0.3; const tip = new THREE.Vector3();
  s.anchor('wing', () => root.visible && wings[0].localToWorld(tip.set(1.25, 0.05, -0.55)).toArray()); s.anchor('border', () => root.visible && wings[0].localToWorld(tip.set(1.35, -0.05, 0.75)).toArray());
  return {
    root, spectrum: () => ({ f: (l) => shelves(l, n0()), top: 1, note: 'sent back by the wing scales' }),
    refresh() { shine.color.setRGB(...hue(p.liquid)); s.read('a', p.liquid === 'air' ? 'Dry wing: blue' : 'Wet with alcohol: green'); s.read('b', p.liquid === 'air' ? 'In step for blue light' : 'In step for green light'); s.read('c', p.liquid === 'air' ? 'Most of the blue, little else' : 'A little green'); },
    update(dt, t) {
      const goal = p.flap ? 0.38 + 0.52 * Math.sin(t * 2.2) : 0.12; a += (goal - a) * Math.min(1, dt * 8); wings.forEach((h) => { h.rotation.z = h.side * a; });
      // The wing works like a soft mirror: brightest when it sends the light from above towards the camera.
      wings[0].getWorldQuaternion(q); nrm.set(0, 1, 0).applyQuaternion(q); look.copy(s.camera.position).sub(G.position).normalize().add(sunny).normalize(); const g = 0.6 + 0.9 * Math.max(0, nrm.dot(look)) ** 6; base.setRGB(...hue(p.liquid)); shine.color.copy(base).multiplyScalar(p.liquid === 'air' ? g : g * 1.9);
    },
  };
}

// ---------- 4. the shelves ----------

function ridges(s) {
  const { p, THREE } = s, root = s.add(s.group()), U = 430, P = (SHELF + GAP) / U, D = 3, X = [-3, -1, 1, 3], TOP = 0.35 + PAIRS * P; root.visible = false;
  root.add(s.box(9, 0.35, D, 'darkwood', { at: [0, 0.02, 0] }));
  const slabs = s.many(new THREE.BoxGeometry(1, SHELF / U, D), X.length * PAIRS, 'fat', { opacity: 0.96 }); root.add(slabs.mesh);
  const flat = new THREE.Quaternion(), yOf = (k) => TOP - (k + 0.5) * P; X.forEach((x, j) => { root.add(s.box(0.16, PAIRS * P, D, 'fat', { at: [x, 0.2 + (PAIRS * P) / 2, 0] })); for (let k = 0; k < PAIRS; k++) slabs.turn(j * PAIRS + k, x, yOf(k), 0, [0.55 + 0.075 * k, 1, 1], flat); }); slabs.done();
  const pool = s.box(9, PAIRS * P + 0.35, D + 0.1, 'water', { at: [0, 0.2 + (PAIRS * P + 0.35) / 2, 0], opacity: 0.35, cast: false }); root.add(pool);
  const come = [-2.2, -1.2].map((x) => { const a = s.arrow('sun', { r: 0.06 }); a.set([x - 1.7, 6, 0.6], [x - 1.7, TOP + 0.4, 0.6]); root.add(a); return a; });
  // One reflected wave from each of six shelves, side by side; crests at the same height mean "in step".
  const K = [0, 1, 2, 3, 4, 5], ropes = K.map(() => wavy(s, root, 60, 0.035)), dots = s.many('ball', 40, 'ink', { r: 0.075, cast: false }), sum = wavy(s, root, 60, 0.075); root.add(dots.mesh); const xOf = (k) => -1.9 + k * 0.62, zf = D / 2 + 0.12, END = 6.2;
  let lam = 1, ph = 0, total = 1, colour = '';
  s.anchor('ridge', () => root.visible && [X[3], yOf(1), D / 2]); s.anchor('gap', () => root.visible && [X[3] - 0.6, yOf(3) - P / 2, D / 2]); s.anchor('dark', () => root.visible && [2.2, 0.1, D / 2]); s.anchor('instep', () => root.visible && [xOf(5) + 0.17, 5, zf]); s.anchor('total', () => root.visible && [3, 5, zf]);
  s.label('sunlight', () => root.visible && [-3.4, 6.1, 0.6], { side: 'top' }); s.label('all together', () => root.visible && [3, 6.3, zf], { side: 'top', tone: 'accent' });
  return {
    root, spectrum: () => ({ f: (l) => shelves(l, p.liquid === 'air' ? 1 : 1.36), top: 1, note: 'sent back by all the shelves' }),
    refresh() {
      const n0 = p.liquid === 'air' ? 1 : 1.36, l = HUE[p.hue]; pool.visible = p.liquid !== 'air'; lam = l / U; ph = (4 * Math.PI * ((0.6 * CHITIN + 0.4 * n0) * SHELF + (0.15 * CHITIN + 0.85 * n0) * GAP)) / l; const c = new THREE.Color(PAINT[p.hue]); ropes.forEach((r) => r.tint(c)); sum.tint(c);
      let a = 0, b = 0; for (const k of K) { a += Math.cos(k * ph); b += Math.sin(k * ph); } total = Math.hypot(a, b) / K.length; colour = p.hue;
      s.read('a', `One ${p.hue} wave is ${l} nm long; shelves are ${SHELF + GAP} nm apart`); s.read('b', total > 0.7 ? 'In step: they add up' : total < 0.35 ? 'Out of step: they cancel' : 'Partly in step'); s.read('c', `${fmt(shelves(l, n0) * 100, 0)} % of the ${p.hue} light`);
    },
    update(dt, t) {
      const k0 = (2 * Math.PI) / lam, w = t * 2.4; let m = 0;
      K.forEach((k, j) => { const y0 = yOf(k), pts = [], n = 60; for (let i = 0; i <= n; i++) { const y = y0 + ((END - y0) * i) / n; pts.push([xOf(j) + 0.17 * Math.sin(k0 * (y - TOP) + k * ph - w), y, zf]); } ropes[j].set(pts);
        const first = Math.ceil((k0 * (TOP + 0.35 - TOP) + k * ph - w - Math.PI / 2) / (2 * Math.PI)); for (let q = first; q < first + 6 && m < 40; q++) { const y = TOP + (Math.PI / 2 + 2 * Math.PI * q - k * ph + w) / k0; if (y > TOP + 0.35 && y < END) dots.at(m++, xOf(j) + 0.17, y, zf); } });
      for (; m < 40; m++) dots.hide(m); dots.done();
      let a = 0, b = 0; for (const k of K) { a += Math.cos(k * ph) / K.length; b += Math.sin(k * ph) / K.length; } const g = Math.atan2(b, a), pts = []; for (let i = 0; i <= 60; i++) { const y = TOP + 0.3 + ((END - TOP - 0.3) * i) / 60; pts.push([3 + 0.62 * total * Math.sin(k0 * (y - TOP) + g - w), y, zf]); } sum.set(pts);
    },
  };
}
