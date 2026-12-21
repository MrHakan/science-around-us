// Waves that travel, add up and get squeezed. Three scenes: a ripple tank with two dippers and floating corks,
// a cut-open noise-cancelling headphone, and an ambulance that drives past and changes its pitch.
import { fmt, clamp, lerp, TAU, plot, label } from '../kit.js';
import { person } from '../sim/props.js';

export default {
  id: 'waves',
  label: 'Two dippers tap the water of a tank; their rings run through each other and leave calm lines, while a cork only bobs up and down',
  shadow: 7,
  views: {
    home: { from: [1.4, 6.6, 8.8], at: [0, 0.2, 0.2] },
    tank: { from: [1.4, 6.6, 8.8], at: [0, 0.2, 0.2] },
    cork: { from: [1.1, 2.4, 6.6], at: [0.2, 0.55, 0.9] },
    cancel: { from: [0.3, 2.6, 10.2], at: [0.1, 1.55, 0] },
    cup: { from: [0.9, 2.3, 6.8], at: [0.95, 1.5, 0] },
    siren: { from: [0.6, 7.2, 9.4], at: [0, 0, 0.1] },
    beside: { from: [3.4, 3.4, 7.2], at: [0.2, 0.5, 0.5] },
  },
  params: {
    mode: { label: 'Show', value: 'tank', options: [{ value: 'tank', label: 'Ripple tank' }, { value: 'cancel', label: 'Headphones' }, { value: 'siren', label: 'Ambulance' }] },
    freq: { label: 'Frequency', min: 3, max: 10, step: 0.5, value: 6, unit: 'Hz', digits: 1, when: (p) => p.mode === 'tank' },
    two: { label: 'Second dipper', value: true, when: (p) => p.mode === 'tank' },
    gap: { label: 'Distance between the dippers', min: 4, max: 24, step: 1, value: 12, unit: 'cm', when: (p) => p.mode === 'tank' && p.two },
    flip: { label: 'Flip one dipper (half a cycle)', value: false, when: (p) => p.mode === 'tank' && p.two },
    anc: { label: 'Noise cancelling', value: true, when: (p) => p.mode === 'cancel' },
    noise: { label: 'Pitch of the noise', min: 100, max: 2000, step: 50, value: 150, unit: 'Hz', when: (p) => p.mode === 'cancel' },
    delay: { label: 'Delay of the electronics', min: 0, max: 1000, step: 50, value: 50, unit: 'µs', when: (p) => p.mode === 'cancel' },
    speed: { label: 'Speed of the ambulance', min: 0, max: 150, step: 5, value: 60, unit: 'km/h', when: (p) => p.mode === 'siren' },
    who: { label: 'Where do you listen?', value: 'road', options: [{ value: 'road', label: 'At the roadside' }, { value: 'inside', label: 'In the ambulance' }], when: (p) => p.mode === 'siren' },
  },
  actions: { again: 'Start again', come: 'Ambulance comes', go: 'Ambulance leaves' },
  readouts: { a: 'Now', b: 'Wavelength', c: 'Strength or pitch', d: 'In short' },
  notes: {
    cork: { title: 'A cork on the ripples', text: 'It bobs up and down beside its post. The crests run on without it.' },
    chip: { title: 'Microphone', text: 'It hears the noise a moment before your ear does. That is the time the electronics have.' },
    siren: { title: 'The siren', text: 'It always sings the same note. Only the spacing of the waves differs from place to place.' },
  },
  anchors: ['dipper', 'calm', 'loud', 'mic', 'speaker', 'ear', 'outside', 'front', 'behind', 'listener'],
  chart: { height: 130, label: 'Chart for the scene: strength of the ripples along the edge, what reaches the ear, or the pitch you hear' },

  build(s) {
    const { p } = s;
    const scenes = { tank: tank(s), cancel: cancel(s), siren: siren(s) };
    const drive = (x) => { if (p.mode !== 'siren') s.set('mode', 'siren'); scenes.siren.from(x); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); } },
      act: { again() { scenes[p.mode].start(); }, come() { drive(-5.6); }, go() { drive(1.6); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** A coloured height field. draw((x, z, i) → height, ground colour of each point, strength of the colours). */
function sheet(s, W, D, NX, NZ, { lift = 1, opacity = 1 } = {}) {
  const { THREE } = s, geo = new THREE.PlaneGeometry(W, D, NX - 1, NZ - 1); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position.array, M = geo.attributes.normal.array, C = new Float32Array(P.length), H = new Float32Array(NX * NZ); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); const dx = W / (NX - 1);
  const m = s.mesh(geo, '#ffffff', { vertexColors: true, rough: 0.4, cast: false, opacity }); m.frustumCulled = false; const up = s.tone('orange'), low = s.tone('blue');
  m.draw = (fn, base, gain) => { for (let i = 0; i < H.length; i++) H[i] = fn(P[i * 3], P[i * 3 + 2], i); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i, h = H[q], gx = ((H[i < NX - 1 ? q + 1 : q] - H[i ? q - 1 : q]) / (2 * dx)) * lift, gz = ((H[j < NZ - 1 ? q + NX : q] - H[j ? q - NX : q]) / (2 * dx)) * lift, l = 1 / Math.hypot(gx, 1, gz), k = Math.min(1, Math.abs(h) * gain), T = h > 0 ? up : low, B = base(q); P[q * 3 + 1] = h * lift; M[q * 3] = -gx * l; M[q * 3 + 1] = l; M[q * 3 + 2] = -gz * l; C[q * 3] = lerp(B.r, T.r, k); C[q * 3 + 1] = lerp(B.g, T.g, k); C[q * 3 + 2] = lerp(B.b, T.b, k); } geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.color.needsUpdate = true; };
  m.P = P; m.n = H.length; return m;
}

// ---------- 1. ripple tank ----------

// 1 unit = 5 cm. Ripples run at 24 cm/s and are shown five times slower.
function tank(s) {
  const { p } = s, root = s.add(s.group()), CM = 0.2, V = (24 * CM) / 5, W = 8, D = 5.2, Y = 0.7, SZ = -1.9; root.add(s.ground(-0.1));
  const water = sheet(s, W, D, s.low ? 126 : 170, s.low ? 82 : 112, { opacity: 0.96 }); water.position.y = Y; root.add(water); root.add(s.box(W, 0.06, D, 'white', { at: [0, 0.05, 0] })); for (const k of [-1, 1]) root.add(s.box(W + 0.24, 1, 0.1, 'glass', { opacity: 0.35, at: [0, 0.45, k * (D / 2 + 0.05)] }), s.box(0.1, 1, D + 0.2, 'glass', { opacity: 0.35, at: [k * (W / 2 + 0.05), 0.45, 0] }));
  root.add(s.box(W + 0.8, 0.14, 0.2, 'wood', { at: [0, 2.05, SZ - 0.35] })); for (const k of [-1, 1]) root.add(s.box(0.16, 2.1, 0.2, 'wood', { at: [k * (W / 2 + 0.3), 1, SZ - 0.35] })); const dips = [0, 1].map(() => { const g = s.group(s.cyl(0.035, 1.25, 'steel', { at: [0, 0.65, 0] }), s.ball(0.13, 'black'), s.box(0.09, 0.09, 0.4, 'steel', { at: [0, 1.25, -0.17] })); root.add(g); return g; });
  const corks = [0, 1].map((i) => { const g = s.group(s.cyl(0.17, 0.34, i ? 'green' : 'red', { top: 0.21 }), s.cyl(0.182, 0.06, 'white', { top: 0.19, at: [0, 0.04, 0] })), post = s.group(s.cyl(0.022, 1.7, 'steel', { at: [0, 0.85, 0] }), s.ball(0.045, 'steel', { at: [0, 1.7, 0] })); root.add(g, post); return { g, post, x: 0, z: 1.2 }; });
  const foam = s.tone('ice'); let time = 0, clock = 0, trail = []; const wave = () => TAU / ((24 / p.freq) * CM);
  const amp = (r) => 0.2 / Math.sqrt(r + 0.5), one = (x, z, sx, sign, k, w) => { const r = Math.hypot(x - sx, z - SZ), e = clamp((V * time - r) / 0.5, 0, 1); return e ? sign * e * amp(r) * Math.sin(k * r - w) : 0; }, strength = (x, z) => { const k = wave(), r1 = Math.hypot(x + sep(), z - SZ), r2 = Math.hypot(x - sep(), z - SZ), a = amp(r1), b = p.two ? amp(r2) * (p.flip ? -1 : 1) : 0; return Math.sqrt(Math.max(0, a * a + b * b + 2 * a * b * Math.cos(k * (r1 - r2)))); }, sep = () => (p.two ? (p.gap * CM) / 2 : 0);
  const quiet = () => { if (!p.two) return 1.6; const f = (x) => Math.hypot(x + sep(), 1.2 - SZ) - Math.hypot(x - sep(), 1.2 - SZ); let half = Math.PI / wave(), a = 0, b = 3.5; while (f(0.55) > half) half += TAU / wave(); if (f(b) < half) return b; // first calm line that leaves room for both corks
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m) < half) a = m; else b = m; } return a; };
  s.anchor('cork', () => root.visible && [corks[0].g.position.x, corks[0].g.position.y + 0.08, corks[0].z + 0.12]); s.anchor('calm', () => root.visible && p.two && (p.flip ? [corks[0].x, Y + 0.12, 1.3] : [corks[1].x, Y + 0.12, 1.3])); s.anchor('loud', () => root.visible && p.two && (p.flip ? [corks[1].x, Y + 0.12, 1.3] : [corks[0].x, Y + 0.12, 1.3])); s.anchor('dipper', () => root.visible && [-sep(), Y + 0.25, SZ + 0.1]);
  return {
    root, start() { time = 0; clock = 1; trail = []; corks[1].x = quiet(); },
    update(dt) {
      time += dt; const k = wave(), w = k * V * time, a = sep(), s2 = p.flip ? -1 : 1, h = (x, z) => one(x, z, -a, 1, k, w) + (p.two ? one(x, z, a, s2, k, w) : 0); water.draw(h, () => foam, 5);
      dips.forEach((g, i) => { g.visible = !i || p.two; g.position.set(i ? a : -a, Y + 0.02 - 0.14 * Math.sin(w) * (i ? s2 : 1) * Math.min(1, time), SZ); }); corks[1].x += (quiet() - corks[1].x) * Math.min(1, dt * 3);
      corks.forEach((c) => { const y = h(c.x, c.z), tilt = (h(c.x, c.z + 0.08) - y) / 0.08; c.g.position.set(c.x, Y + y + 0.02, c.z); c.g.rotation.x = clamp(tilt * 0.6, -0.4, 0.4); c.post.position.set(c.x + 0.3, 0.05, c.z); });
      if ((clock += dt) < 0.1) return; clock = 0; trail.push([time, corks[0].g.position.y - Y]); if (trail.length > 200) trail.shift(); const q = strength(corks[1].x, 1.2) / strength(corks[0].x, 1.2);
      s.read('a', p.two ? (p.flip ? 'The dippers tap in turn' : 'Both dippers tap in step') : 'Rings from one dipper'); s.read('b', `${fmt(24 / p.freq, 1)} cm`); s.read('c', !p.two ? 'The same all along a ring' : p.flip ? 'Red cork calm, green cork rocking' : q < 0.5 ? 'Red cork rocking, green cork calm' : 'No calm line in the tank'); s.read('d', p.two ? 'Crest on crest adds, crest on trough cancels' : 'The crests travel, the cork stays');
    },
    chart(ctx, w, h, c) {
      const d = []; for (let x = -W / 2; x <= W / 2; x += 0.05) d.push([x / CM, strength(x, D / 2)]); const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: -20, xmax: 20, ymin: 0, ymax: 0.24, c, xlabel: '', series: [{ data: d, color: c.accent, width: 3 }] }); label(ctx, 'strength of the ripples along the front edge', mx(20) - 4, 22, { color: c.muted, size: 11, align: 'right' }); for (const x of [-20, 0, 20]) label(ctx, `${String(x).replace('-', '−')} cm`, mx(x), my(0) + 13, { color: c.muted, size: 11, align: x < 0 ? 'left' : x ? 'right' : 'center' });
    },
  };
}

// ---------- 2. noise-cancelling headphones ----------

// The foam and the shell stop high tones, the electronics cancel low ones. The opposite wave arrives a little late
// (delay), and the circuit gives up above about 1000 Hz on purpose.
const DB = [[100, 1.5], [250, 5], [500, 12], [1000, 20], [2000, 28]], foamGain = (f) => { let i = 0; while (i < DB.length - 2 && f > DB[i + 1][0]) i++; const [a, b] = [DB[i], DB[i + 1]], u = clamp(Math.log(f / a[0]) / Math.log(b[0] / a[0]), 0, 1); return 10 ** (-lerp(a[1], b[1], u) / 20); }, effort = (f) => 0.97 / (1 + (f / 1100) ** 4), rest = (f, us) => { const g = effort(f), a = TAU * f * us * 1e-6; return Math.hypot(1 - g * Math.cos(a), g * Math.sin(a)); };

function cancel(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(6), Y = 1.6, NO = s.low ? 700 : 1100, NI = s.low ? 260 : 420; root.add(s.ground(-0.35));
  const bow = (pts) => new THREE.SplineCurve(pts.map((q) => new THREE.Vector2(...q))).getPoints(24).map((q) => [Math.max(0, q.x), q.y]);
  const shell = s.lathe([...bow([[0, 0], [0.75, 0.04], [1.28, 0.3], [1.5, 0.9], [1.5, 2.35]]), ...bow([[1.38, 2.35], [1.38, 0.95], [1.18, 0.43], [0.72, 0.18], [0, 0.14]])], 'black', { from: Math.PI / 2, arc: Math.PI, rough: 0.5, side: 'double' }), hold = s.group(shell); hold.rotation.z = -Math.PI / 2; hold.position.set(-0.55, Y, 0); root.add(hold);
  root.add(s.mesh(new THREE.TorusGeometry(1.44, 0.2, 18, 50, Math.PI), 'grey', { rot: [0, Math.PI / 2, Math.PI], at: [1.95, Y, 0] }).rotateZ(-Math.PI / 2)); const speaker = s.group(s.cyl(0.62, 0.1, 'steel', { rot: [0, 0, Math.PI / 2], at: [-0.08, 0, 0] }), s.cyl(0.55, 0.16, 'accent', { top: 0.2, rot: [0, 0, Math.PI / 2], at: [0.04, 0, 0] })); root.add(speaker);
  const mic = s.group(s.cyl(0.13, 0.22, 'gold', { rot: [0, 0, Math.PI / 2] }), s.ball(0.12, 'black', { at: [-0.12, 0, 0] })); mic.position.set(-0.62, Y + 0.9, 0.15); root.add(mic, s.box(0.34, 0.5, 0.08, 'green', { at: [0.05, Y + 0.92, 0.12] }), s.tube([[-0.5, Y + 0.9, 0.16], [-0.3, Y + 0.95, 0.18], [-0.12, Y + 0.92, 0.17]], 0.022, 'gold'), s.tube([[0.05, Y + 0.68, 0.16], [0.04, Y + 0.5, 0.2], [0, Y + 0.3, 0.15]], 0.022, 'gold'));
  root.add(s.ball(1.75, 'skin', { at: [3.75, Y + 0.05, -0.1] }), s.mesh(new THREE.SphereGeometry(1.82, 40, 20, 0, TAU, 0, 1.1), 'brown', { at: [3.75, Y + 0.08, -0.1], rot: [-0.25, 0, 0.12] }), s.ring(0.36, 0.11, 'skin', { rot: [0, Math.PI / 2 - 0.2, 0], at: [2.05, Y, 0.05] }), s.ball(0.15, 'black', { at: [2.08, Y, 0.08] }), s.ball(0.15, 'black', { at: [3.3, Y + 0.25, 1.55] }), s.ball(0.15, 'black', { at: [4.3, Y + 0.25, 1.5] }), s.ball(0.22, 'skin', { at: [3.8, Y - 0.1, 1.68] }));
  root.add(s.tube([[0.9, Y + 1.5, -0.1], [1.25, Y + 2.3, -0.1], [2.4, Y + 2.85, -0.1], [3.75, Y + 2.95, -0.1], [5.2, Y + 2.7, -0.1]], 0.12, 'black', { rough: 0.5 }));
  const dots = s.many('ball', NO + NI, 'accent', { r: 0.042, seg: 8, cast: false }); root.add(dots.mesh); const Q = Array.from({ length: NO + NI }, (_, i) => { if (i < NO) return [rand.range(-4.7, -0.75), Y + rand.range(-1.35, 1.35), rand.range(-0.9, 0.6), 0]; const a = rand() * TAU, r = Math.sqrt(rand()) * 1.25; return [rand.range(0.25, 1.95), Y + r * Math.sin(a), -Math.abs(r * Math.cos(a)) * 0.9 + 0.1, 1]; });
  const ropes = ['orange', 'accent', 'good'].map((c, i) => { const r = s.rope(70, c, { r: i === 2 ? 0.055 : 0.035, cast: false }); root.add(r.bodies.mesh, r.joints.mesh); return r; }), out = s.rope(110, 'orange', { r: 0.035, cast: false }); root.add(out.bodies.mesh, out.joints.mesh);
  const pale = s.tone('sky'), full = s.tone('deep'), mix = new THREE.Color(); let phase = 0, on = 1, clock = 0, G = 1; const tags = [s.label('noise', () => root.visible && [-2.7, Y + 1.75, 0.6], { tone: 'warn', side: 'top' })]; void tags;
  s.anchor('chip', () => root.visible && [-0.68, Y + 0.95, 0.25]); s.anchor('mic', () => root.visible && [-0.68, Y + 0.95, 0.25]); s.anchor('speaker', () => root.visible && [0.1, Y - 0.35, 0.35]); s.anchor('ear', () => root.visible && [1.9, Y - 0.02, 0.35]); s.anchor('outside', () => root.visible && [-2.4, Y - 0.3, 0.7]);
  return {
    root, start() { clock = 1; },
    update(dt) {
      on += ((p.anc ? 1 : 0) - on) * Math.min(1, dt * 3); const f = p.noise, lam = 1.75 * Math.sqrt(150 / f), k = TAU / lam, a = TAU * f * p.delay * 1e-6, g = effort(f) * on; G += (foamGain(f) - G) * Math.min(1, dt * 4); phase += dt * 3.2;
      const N = (x) => Math.sin(k * x - phase), inside = (x) => G * N(x), anti = (x) => -G * g * Math.sin(k * x - phase - a), xi = (x) => (0.42 / k) * Math.cos(k * x - phase), xiIn = (x) => ((0.42 * G) / k) * (Math.cos(k * x - phase) - g * Math.cos(k * x - phase - a));
      Q.forEach(([x, y, z, q], i) => { const v = q ? inside(x) + anti(x) : N(x); dots.at(i, x + (q ? xiIn(x) : xi(x)), y, z, 1); dots.tint(i, mix.lerpColors(pale, full, clamp(0.38 + 0.6 * v, 0, 1))); }); dots.done();
      const line = (fn, x0, x1, n, z) => Array.from({ length: n }, (_, i) => { const x = lerp(x0, x1, i / (n - 1)); return [x, Y + 0.62 * fn(x), z]; }); out.set(line(N, -4.7, -0.75, 100, 0.8)); ropes[0].set(line(inside, 0.3, 1.95, 60, 0.75)); ropes[1].set(line(anti, 0.3, 1.95, 60, 0.8)); ropes[1].show(on > 0.05); ropes[2].set(line((x) => inside(x) + anti(x), 0.3, 1.95, 60, 0.95)); speaker.position.set(0.12 + 0.09 * anti(0.2), Y - 0.2, 0);
      if ((clock += dt) < 0.1) return; clock = 0; const r = p.anc ? rest(f, p.delay) : 1, dB = -20 * Math.log10(foamGain(f) * r), extra = -20 * Math.log10(r); s.read('a', p.anc ? 'The headphones play the opposite wave' : 'Only foam and plastic protect the ear'); s.read('b', `${fmt(343 / f, 2)} m (drawn much shorter)`); s.read('c', `${fmt(dB)} dB quieter than outside`); s.read('d', !p.anc ? 'Low hum passes easily' : extra > 8 ? 'Crest meets trough: near silence' : extra < -0.5 ? 'Too late: noise is added!' : 'Here the foam does the work');
    },
    chart(ctx, w, h, c) {
      const X = (f) => Math.log2(f / 100), A = [], B = []; for (let f = 100; f <= 2000; f *= 1.03) { A.push([X(f), 100 * foamGain(f)]); B.push([X(f), 100 * foamGain(f) * rest(f, p.delay)]); } const { mx, my } = plot(ctx, { x: 48, y: 12, w: w - 66, h: h - 36, xmin: 0, xmax: X(2000), ymax: 110, c, series: [{ data: A, color: c.muted, width: 2, dash: [5, 4] }, ...(p.anc ? [{ data: B, color: c.good, width: 3 }] : [])] }); for (const f of [100, 200, 500, 1000, 2000]) label(ctx, String(f), mx(X(f)), my(0) + 13, { color: c.muted, size: 11, align: 'center' }); for (const v of [0, 50, 100]) label(ctx, `${v} %`, 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'sound pressure that reaches the ear, by pitch (Hz)', w - 22, 22, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'foam only', mx(X(700)), my(38), { color: c.muted, size: 11 }); const y = 100 * foamGain(p.noise) * (p.anc ? rest(p.noise, p.delay) : 1); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(X(p.noise)), my(Math.min(110, y)), 6, 0, 7); ctx.fill();
    },
  };
}

// ---------- 3. ambulance ----------

// The field of a steady tone from a source that moves evenly. The squeeze of the waves is drawn five times stronger
// than it is; the pitches in the readouts are the true ones.
function siren(s) {
  const { p } = s, root = s.add(s.group()), W = 11, D = 6.4, C = 2.6, LAM = 0.72, F0 = 700, LX = 0.4, LZ = 1.75; root.add(s.ground(-0.4), s.box(W + 0.1, 0.25, D + 0.1, 'stone', { at: [0, -0.32, 0] }));
  const field = sheet(s, W, D, s.low ? 150 : 190, s.low ? 87 : 110, { lift: 0.16 }); root.add(field); const paper = s.tone('grass').lerp(s.tone('white'), 0.72), road = s.tone('grey').lerp(s.tone('white'), 0.45), dash = s.tone('white'), base = Array.from({ length: field.n }, (_, i) => { const x = field.P[i * 3], z = field.P[i * 3 + 2]; return Math.abs(z) > 0.72 ? paper : Math.abs(z) < 0.045 && ((x + 60) % 1) < 0.5 ? dash : road; });
  const van = s.group(s.box(1.25, 0.72, 0.72, 'white', { r: 0.07, at: [-0.18, 0.56, 0] }), s.box(0.5, 0.46, 0.7, 'white', { r: 0.09, at: [0.64, 0.42, 0] }), s.extrude([[0.42, 0.62], [0.82, 0.62], [0.62, 0.9], [0.42, 0.92]], 0.64, 'glass', { at: [0, 0, -0.32] }), s.box(1.27, 0.12, 0.74, 'red', { at: [-0.18, 0.46, 0] }), s.box(0.08, 0.26, 0.74, 'red', { at: [-0.35, 0.72, 0.004] }), s.box(0.26, 0.08, 0.74, 'red', { at: [-0.35, 0.72, 0.004] })), lamp = s.box(0.24, 0.12, 0.42, 'blue', { r: 0.04, at: [0.3, 0.98, 0], glow: 0.7 }), halo = s.glow('blue', 0.9, { opacity: 0.6 }); van.add(lamp, halo); halo.position.set(0.3, 1.02, 0); const wheels = [[0.55, 0.34], [0.55, -0.34], [-0.5, 0.34], [-0.5, -0.34]].map(([x, z]) => { const w = s.group(s.cyl(0.17, 0.12, 'black', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.08, 0.13, 'steel', { rot: [Math.PI / 2, 0, 0], seg: 6 })); w.position.set(x, 0.17, z); van.add(w); return w; }); root.add(van);
  const you = person(s, { h: 1.15, shirt: 'teal' }); you.position.set(LX, 0, LZ + 0.25); you.rotation.y = Math.PI; you.pose({ rArm: [-2.4, 0, -0.5], rFore: [-1.2, 0, 0] }); root.add(you); const tag = s.label('', () => root.visible && (p.who === 'road' ? [LX, 1.32, LZ + 0.25] : [xs, 1.25, 0]), { side: 'top' });
  let xs = -6, phase = 0, clock = 0, time = 0, hist = [], heard = F0; const mach = () => (p.speed / 3.6 / 343) * 5;
  const back = (X, z, M) => (M * X + Math.sqrt(X * X + (1 - M * M) * z * z)) / (1 - M * M);
  s.anchor('siren', () => root.visible && [xs + 0.3, 1.02, 0.2]); s.anchor('front', () => root.visible && xs < 3.2 && [Math.min(4.9, xs + 1.75), 0.08, 0]); s.anchor('behind', () => root.visible && xs > -3.4 && [Math.max(-5, xs - 1.9), 0.08, 0]); s.anchor('listener', () => root.visible && [LX, 1.02, LZ + 0.25]);
  const from = (x) => { xs = x; time = 0; hist = []; clock = 1; };
  return {
    root, from, start() { from(-5.6); },
    update(dt, t) {
      const M = mach(); time += dt; phase += ((TAU * C) / LAM) * dt; xs += M * C * dt; if (xs > 7.5) from(-7); van.position.set(xs, 0.03, 0); wheels.forEach((w) => { w.rotation.z -= (M * C * dt) / 0.17; }); halo.material.opacity = 0.35 + 0.3 * Math.sin(t * 5);
      const sx = xs + 0.3, K = TAU / LAM; field.draw((x, z) => { const X = x - sx, r = back(X, z, M); return Math.sin(K * r - phase) / Math.sqrt(1 + r * 0.9); }, (i) => base[i], 1.25);
      const X = LX - sx, r = back(X, LZ, M), cos = (X + M * r) / r; heard = p.who === 'inside' ? F0 : F0 / (1 - ((p.speed / 3.6) * cos) / 343); you.visible = p.who === 'road';
      if ((clock += dt) < 0.1) return; clock = 0; hist.push([time, heard]); if (hist.length > 900) hist.shift(); tag.set(`you hear ${fmt(heard)} Hz`); const d = heard - F0; s.read('a', !p.speed ? 'The ambulance stands still' : p.who === 'inside' ? 'You ride along' : d > 3 ? 'The ambulance comes closer' : d < -3 ? 'The ambulance drives away' : 'It is just passing you'); s.read('b', `${fmt((343 / heard) * 100, 1)} cm at your ear`); s.read('c', `Siren ${F0} Hz, you hear ${fmt(heard)} Hz`); s.read('d', p.who === 'inside' || !p.speed ? 'No change of distance, no change of pitch' : d > 3 ? 'Squeezed waves: higher' : d < -3 ? 'Stretched waves: lower' : 'The pitch is dropping now');
    },
    chart(ctx, w, h, c) {
      const e = Math.max(16, time), { mx, my } = plot(ctx, { x: 58, y: 12, w: w - 76, h: h - 36, xmin: 0, xmax: e, ymin: 600, ymax: 810, c, xlabel: 'time', series: [{ data: [[0, F0], [e, F0]], color: c.muted, width: 1.5, dash: [5, 4] }, { data: hist, color: c.accent, width: 3 }] }); for (const v of [600, 700, 800]) label(ctx, `${v} Hz`, 52, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'the pitch you hear', mx(e) - 4, 22, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
