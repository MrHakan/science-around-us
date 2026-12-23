// Breathing in four scenes: a see-through chest whose diaphragm really changes volume and pressure, the
// bottle-and-balloon model of it, one air sac at any height up to Everest, and a breath that is held.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { person, organ, table, hand, bloodCell } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const K = 0.01, Y0 = 1000; // the chest: 1 unit = 10 cm; atlas millimetres, measured from the pelvis up
const at = (x, y, z) => [x * K, (y - Y0) * K, z * K];
const FRC = 2.4, ELAST = 10, RES = 2, ATM = 1033; // litres left after breathing out; cmH2O per litre; cmH2O·s per litre; cmH2O
// Air pressure on a climbing day near Everest (West 1996), in mmHg; h in metres.
const barometer = (h) => Math.exp(6.63268 - 0.1112 * (h / 1000) - 0.00149 * (h / 1000) ** 2);
/** Share of the blood's seats that hold oxygen (Severinghaus 1979); P in mmHg. */
const seats = (P) => (P <= 0 ? 0 : 1 / (1 + 23400 / (P ** 3 + 150 * P)));
const look = (T, x) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, u] = T[i - 1], [b, v] = T[i]; return lerp(u, v, clamp((x - a) / (b - a), 0, 1)); };
// Carbon dioxide left in the lungs: people new to a height breathe a little more, after weeks much more.
const CO2_NEW = [[0, 40], [2500, 37], [3640, 34], [4500, 31], [6000, 27], [8849, 22]], CO2_USED = [[0, 40], [3000, 34], [5400, 25], [6500, 19], [8000, 13], [8849, 7.5]];
const PLACES = [[0, 'sea'], [3640, 'La Paz'], [5364, 'base camp'], [8849, 'summit']];
const own = (s) => { const root = s.add(s.group()); return { root, take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };

export default {
  id: 'breathing',
  label: 'A see-through person: the diaphragm pulls down, the lungs widen and dots of air stream in through the nose',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [3.6, 3.4, 14.1], at: [0.35, 2.85, 0.9], tall: true },
    dome: { from: [3.2, 0.6, 9.4], at: [0, 1.25, 1], tall: true },
    jar: { from: [2.6, 4, 12], at: [0, 2.55, 0], tall: true },
    high: { from: [1.4, 4.2, 14], at: [0.1, 2.15, 0] },
    sac: { from: [3.6, 3, 7.6], at: [2.9, 2.1, 0] },
    hold: { from: [2.6, 4.4, 15], at: [1.7, 2.9, 0.8] },
    stem: { from: [4.3, 4.6, 8.6], at: [3.7, 3.7, 0.8] },
  },
  params: {
    mode: { label: 'Show', value: 'chest', options: [{ value: 'chest', label: 'Chest', view: 'home' }, { value: 'jar', label: 'Bottle model', view: 'jar' }, { value: 'high', label: 'Up a mountain', view: 'high' }, { value: 'hold', label: 'Hold your breath', view: 'hold' }] },
    depth: { label: 'Air per breath', min: 0.3, max: 3.5, step: 0.1, value: 1.2, unit: 'litres', digits: 1, when: (p) => p.mode === 'chest' },
    rate: { label: 'Breaths per minute', min: 6, max: 40, step: 1, value: 12, when: (p) => p.mode === 'chest' },
    pull: { label: 'Pull the rubber skin', min: 0, max: 100, step: 1, value: 60, unit: '%', when: (p) => p.mode === 'jar' },
    open: { label: 'Airway open', value: true, when: (p) => p.mode === 'chest' || p.mode === 'jar' },
    ribs: { label: 'Show the ribs', value: true, when: (p) => p.mode === 'chest' },
    height: { label: 'Height above the sea', min: 0, max: 8849, step: 1, value: 0, unit: 'm', when: (p) => p.mode === 'high' },
    used: { label: 'After weeks up there', value: false, when: (p) => p.mode === 'high' },
    bottle: { label: 'Extra oxygen from a bottle', value: false, when: (p) => p.mode === 'high' },
    over: { label: 'Pant for a minute first', value: false, when: (p) => p.mode === 'hold' },
  },
  actions: { hold: { label: 'Hold your breath', primary: true }, breathe: 'Breathe again', reset: 'Reset' },
  readouts: { a: { chest: 'Air', jar: 'Air', high: 'Outside', hold: 'Now' }, b: { chest: 'Pressure', jar: 'Pressure', high: 'In the air sacs', hold: 'In the air sacs' }, c: { chest: 'Flow', jar: 'Tube', high: 'Blood', hold: 'Blood' }, d: 'What it means' },
  notes: {
    dome: { title: 'Diaphragm', text: 'A thin dome of muscle under the lungs. When it tightens it flattens, and the room above it grows.' },
    lung: { title: 'Lung', text: 'It has no muscle to fill itself. It clings to the chest wall and is pulled wide with it.' },
    skinRubber: { title: 'Rubber skin', text: 'It plays the diaphragm. Pull it down and there is more room in the bottle.' },
    sacAir: { title: 'Air sac', text: 'Red dots are oxygen, grey ones carbon dioxide. Real ones are a fifth of a millimetre wide.' },
    climber: { title: 'You are here', text: 'The blue dots are the air. The higher you are, the thinner they are spread.' },
    stem: { title: 'Brain stem', text: 'Cells here taste the acid in the blood and set the pace of your breathing.' },
    acid: { title: 'Acid in the blood', text: 'Carbon dioxide and water make carbonic acid. Each orange dot stands for acid.' },
  },
  anchors: ['nose', 'pressure', 'balloon', 'gap', 'tube', 'summit', 'cells', 'seat', 'lungHold', 'faint'],
  chart: { height: 150, label: 'Chart of the scene: breath volume and pressure, the oxygen curve of blood, or gases while the breath is held' },

  build(s) {
    const { p } = s, scenes = { chest: chest(s), jar: jar(s), high: high(s), hold: hold(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start?.(); },
        ribs(v) { scenes.chest.cage.visible = v; },
        over() { scenes.hold.start(); },
        open() { scenes.chest.shut(); },
      },
      act: {
        hold() { if (p.mode === 'chest') { s.set('open', false); return; } go('hold'); scenes.hold.hold(); },
        breathe() { if (p.mode === 'hold') scenes.hold.breathe(); else s.set('open', true); },
        reset() { for (const [k, v] of Object.entries({ depth: 1.2, rate: 12, pull: 60, open: true, height: 0, used: false, bottle: false, over: false })) s.set(k, v); scenes[p.mode].start?.(); },
      },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a see-through body with real lungs ----------

const LOBES = ['rightUpper', 'rightMiddle', 'rightLower', 'leftUpper', 'leftLower'];
const ELLIPSE = [[-76, 1196, 104, 50, 100, 62], [90, 1190, 102, 46, 98, 62]]; // the room inside each lung

function glassBody(s, take, { bones = true } = {}) {
  const glass = s.mat('skin', { opacity: 0.17, rough: 0.75 });
  const who = take(person(s, { h: 17.06, shirt: glass, trousers: glass, skin: glass, hair: glass, shoes: glass }), 0, -10.7, 1.05);
  const put = (o, mid) => take(o, ...at(...mid));
  const lobes = put(organ(s, 'lungs', { size: 288.75 * K, opacity: 0.42, parts: { trachea: false, bronchi: false, cartilage: false } }), [4.4, 1185.28, 99.06]);
  put(organ(s, ['lungs', 'larynx'], { size: 272.42 * K, parts: Object.fromEntries(LOBES.map((k) => [`lungs.${k}`, false])) }), [8.14, 1262.24, 111.19]);
  const cage = bones ? put(organ(s, 'skeleton', { size: 576.3 * K, parts: Object.fromEntries(['skull', 'jaw', 'pelvis', ...['clavicle', 'scapula', 'humerus', 'radius', 'ulna', 'hand', 'femur', 'patella', 'tibia', 'fibula', 'foot'].flatMap((k) => [`${k}Left`, `${k}Right`])].map((k) => [k, false])) }), [0.15, 1192.95, 106.9]) : null;
  // Nose and throat down to the voice box.
  take(s.loft([[1478, 212, 9, 9], [1493, 190, 11, 15], [1496, 160, 12, 19], [1482, 136, 14, 15], [1450, 130, 14, 11], [1412, 138, 14, 11], [1386, 152, 13, 10]].map(([y, z, a, b]) => ({ at: at(0, y, z), r: [a * K, b * K] })), '#dcb7a2', { opacity: 0.5, cast: false }));
  // The dome of the diaphragm: rings from the middle to the rim, bent anew for every breath.
  const R = 12, N = 48, g = new s.THREE.PlaneGeometry(1, 1, N, R), pos = g.attributes.position, tint = new Float32Array(pos.count * 3), red = s.tone('#a63d36'), pale = s.tone('#ecd3bf'), mix = new s.THREE.Color();
  for (let i = 0; i < pos.count; i++) { const q = Math.floor(i / (N + 1)) / R; mix.lerpColors(pale, red, clamp((q - 0.3) * 6, 0, 1)); if (q > 0.34) mix.multiplyScalar(0.94 + 0.1 * Math.sin((i % (N + 1)) * Math.PI)); mix.toArray(tint, i * 3); }
  g.setAttribute('color', new s.THREE.BufferAttribute(tint, 3));
  const dome = take(s.mesh(g, '#ffffff', { vertexColors: true, side: 'double', rough: 0.45 }));
  const domeY = (x, z, down) => { const u = x / 128, v = (z - 100) / 86, q = Math.min(1, Math.hypot(u, v)), rim = 1062 + 42 * v, top = 1146 + 8 * Math.exp(-((u + 0.45) ** 2) * 9) + 2 * Math.exp(-((u - 0.45) ** 2) * 9) - down; return rim + (top - rim) * (1 - q ** 2.6); };
  const breathe = (litres) => {
    const down = 38 * litres * 1; // the dome sinks 2.6 cm per litre; drawn one and a half times that
    for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, q = j / R, x = 4 + Math.cos(a) * 128 * q * (1 + 0.02 * litres), z = 100 + Math.sin(a) * 86 * q * (1 + 0.03 * litres); pos.setXYZ(j * (N + 1) + i, x * K, (domeY(x - 4, z, down) - Y0) * K, z * K); }
    pos.needsUpdate = true; g.computeVertexNormals();
    const wide = 1 + 0.03 * litres, deep = 1 + 0.045 * litres, tall = 1 + down / 205;
    for (const m of lobes.children) { m.scale.set(wide, tall, deep); m.position.set(0, (1 - tall) * 1.2, (1 - deep) * -0.85); }
    if (cage) for (const k of ['ribs', 'ribCartilage', 'sternum']) { const m = cage.parts[k]; m.scale.set(wide, 1, deep); m.position.set(0, 0.05 * litres * (k === 'sternum' ? 1 : 0.6), (1 - deep) * -0.7); }
    return { down, wide, deep, tall };
  };
  return { who, lobes, cage, dome, domeY, breathe };
}

// ---------- 1. the chest ----------

function chest(s) {
  const { p } = s, { root, take } = own(s), rand = s.rng(4), body = glassBody(s, take);
  const PATH = [[0, 1480, 232], [0, 1493, 180], [0, 1470, 136], [0, 1400, 146], [0, 1330, 150], [4, 1252, 104]].map((q) => at(...q));
  const N = 330, dots = take(s.many('ball', N, 'cold', { r: 0.055, cast: false })), D = Array.from({ length: N }, () => ({ on: 0 }));
  const PER = 36; // dots per litre of air
  const seat = (d) => { const e = ELLIPSE[rand() < 0.53 ? 0 : 1]; let a, b, c; do { a = rand.range(-1, 1); b = rand.range(-1, 1); c = rand.range(-1, 1); } while (a * a + b * b + c * c > 0.92); if (b > 0) { a *= 1 - 0.35 * b; } d.e = e; d.u = [a, b, c]; };
  const pull = s.arrow('hot', { r: 0.075 }), inn = s.arrow('cold', { r: 0.075 }), out = s.arrow('muted', { r: 0.075 }); [pull, inn, out].forEach((a) => root.add(a));
  const cork = take(s.ball(0.13, 'warn', { at: at(0, 1478, 222) }));
  const drift = Array.from({ length: 46 }, (_, i) => [(i % 2 ? 1 : -1) * rand.range(75, 280), rand.range(1330, 1640), rand.range(120, 290), rand() * 6]);
  const tag = s.label('', () => root.visible && at(175, 1235, 150), { side: 'right' });
  s.label('diaphragm', () => root.visible && at(-130, 1075, 150), { side: 'left', plain: true });
  let x = 0, amount = FRC, Palv = 0, flow = 0, phase = 0, clock = 0, shape = body.breathe(0), hist = [], time = 0, effort = 0;
  s.anchor('dome', () => root.visible && at(20, body.domeY(20, 150, shape.down) + 4, 160));
  s.anchor('lung', () => root.visible && at(105, 1215, 165)); s.anchor('nose', () => root.visible && at(0, 1480, 240)); s.anchor('pressure', () => root.visible && at(75, 1170, 170));
  const v3 = [0, 0, 0];
  const inLung = (d) => { const [ex, ey, ez, a, b, c] = d.e, y = ey + d.u[1] * b; v3[0] = (4.4 + (ex + d.u[0] * a - 4.4) * shape.wide) * K; v3[1] = (1314 - (1314 - y) * shape.tall - Y0) * K; v3[2] = (ez + d.u[2] * c * shape.deep) * K; return v3; };
  const start = () => { x = 0; phase = 0; amount = FRC; hist = []; time = 0; D.forEach((d, i) => { d.on = i < FRC * PER ? 1 : 0; seat(d); }); };
  return {
    root, start, cage: body.cage,
    /** The way in closes after breathing out: the muscles then pull on a fixed amount of air. */
    shut() { x = 0; amount = FRC; phase = 0.02; effort = 0; },
    update(dt, t) {
      // The muscles pull for two fifths of a breath and then let go. Volume follows the balance of the pull,
      // the springy chest and the air that has to squeeze through the pipes.
      const T = 60 / p.rate; phase = (phase + dt / T) % 1; time += dt;
      const want = phase < 0.4 ? Math.sin((phase / 0.4) * Math.PI * 0.5) ** 1.5 : 0;
      effort += (want - effort) * Math.min(1, dt * (want < effort ? 3.4 : 20)); const Pm = p.depth * ELAST * effort;
      if (p.open) { flow = 0; for (let i = 0; i < 4; i++) { const v = (Pm - ELAST * x) / RES; x += (v * dt) / 4; flow += v / 4; } Palv = -RES * flow; amount = (FRC + x) * (1 + Palv / ATM); } else {
        // No way in: the same air has to fill more room (Boyle), so the pressure drops until it holds the muscles.
        const E = ELAST, b = E * FRC - Pm + ATM - 0, q = -(Pm * FRC) + ATM * (FRC - amount); x = (-b + Math.sqrt(b * b - 4 * E * q)) / (2 * E); Palv = ATM * (amount / (FRC + x) - 1); flow = 0;
      }
      shape = body.breathe(x);
      cork.visible = !p.open;
      const top = body.domeY(0, 165, shape.down); if (effort > 0.06) pull.set(at(0, top - 4, 176), at(0, top - 14 - 62 * effort * clamp(p.depth / 1.6, 0.45, 1.3), 176)); else pull.visible = false;
      const f = clamp(Math.abs(flow) / 1.6, 0, 1.3); if (f > 0.05) { inn.set(at(0, 1478, 345), at(0, 1478, 345 - 95 * f)); out.set(at(0, 1470, 245), at(0, 1462, 245 + 95 * f)); inn.visible &&= flow > 0; out.visible &&= flow < 0; } else inn.visible = out.visible = false;
      // Dots: one for every 28 millilitres. They travel in and out one by one.
      let have = 0; for (const d of D) if (d.on === 1 || d.on === 2) have++;
      let more = Math.round(amount * PER) - have;
      D.forEach((d, i) => {
        if (more > 0 && !d.on) { more--; d.on = 2; d.t = -rand() * 0.12; seat(d); } else if (more < 0 && d.on === 1 && rand() < 0.3) { more++; d.on = 3; d.t = 1; } else if (more < 0 && d.on === 2) { more++; d.on = 3; }
        if (!d.on) { dots.hide(i); return; }
        d.u[0] += Math.sin(t * 2 + i) * dt * 0.05;
        if (d.on === 1) { const q = inLung(d); dots.at(i, q[0], q[1], q[2]); return; }
        d.t += dt * (d.on === 2 ? 2.1 : -2.1) * clamp(0.6 + Math.abs(flow) * 0.7, 0.6, 2.2);
        if (d.on === 2 && d.t >= 1) { d.on = 1; return; } if (d.on === 3 && d.t <= 0) { d.on = 0; dots.hide(i); return; }
        const u = clamp(d.t, 0, 1) * (PATH.length + 1), a = Math.floor(u), k = u - a, q = inLung(d), hub = [q[0] * 0.55, 2.2, 1.02], A = PATH[a] || hub, B = PATH[a + 1] || (a + 1 === PATH.length ? hub : q), w = a < 5 ? 0.06 : 0.02;
        dots.at(i, A[0] + (B[0] - A[0]) * k + Math.sin(i * 7) * w, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k + Math.cos(i * 5) * w);
      });
      // Air in the room around the face, with the same spacing as inside.
      for (let j = 0; j < 46; j++) { const [a, b, c, d] = drift[j], i = N - 46 + j; if (D[i].on) continue; dots.at(i, ...at(a + 14 * Math.sin(t * 0.6 + d), b + 12 * Math.cos(t * 0.5 + d * 2), c)); }
      dots.done();
      if ((clock += dt) < 0.08) return; clock = 0;
      hist.push([time, FRC + x, Palv * 98.07]); while (hist.length && time - hist[0][0] > 20) hist.shift();
      const pa = Math.round((Palv * 98.07) / 10) * 10;
      tag.set(Math.abs(pa) < 15 ? 'inside = outside' : `inside: ${pa > 0 ? '+' : '−'}${fmt(Math.abs(pa))} Pa`);
      s.read('a', `${fmt(FRC + x, 1)} litres in the lungs`); s.read('b', `${pa > 0 ? '+' : pa < 0 ? '−' : ''}${fmt(Math.abs(pa))} Pa against the air outside`); s.read('c', p.open ? `${fmt(p.depth * p.rate, 1)} litres a minute` : 'Nothing can flow');
      s.read('d', p.open ? `${fmt(Math.max(0, p.depth - 0.15) * p.rate, 1)} litres a minute reach the air sacs` : 'The muscles pull, but no air comes in');
    },
    chart(ctx, w, h, c) {
      const t0 = Math.max(0, time - 20), H = (h - 34) / 2, big = hist.reduce((a, q) => Math.max(a, Math.abs(q[2])), 150) * 1.15;
      const A = plot(ctx, { x: 58, y: 6, w: w - 72, h: H, series: [{ data: hist.map(([a, b]) => [a - t0, b]), color: c.cold }], xmin: 0, xmax: 20, ymin: 2, ymax: 6, c, grid: 2 });
      const B = plot(ctx, { x: 58, y: H + 16, w: w - 72, h: H, series: [{ data: hist.map(([a, , b]) => [a - t0, b]), color: c.hot }], xmin: 0, xmax: 20, ymin: -big, ymax: big, c, grid: 2 });
      label(ctx, '6 L', 52, A.my(6) + 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, '2 L', 52, A.my(2), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'air in the lungs', w - 18, 18, { color: c.cold, size: 12, align: 'right' });
      label(ctx, 'equal', 52, B.my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'pressure inside', w - 18, H + 28, { color: c.hot, size: 12, align: 'right' }); label(ctx, `−${fmt(big / 1.15)} Pa`, 52, B.my(-big), { color: c.muted, size: 11, align: 'right' }); label(ctx, '20 seconds', w - 14, h - 4, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 2. the bottle model ----------

function jar(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(9);
  take(table(s, { w: 7.4, d: 4.2, h: 0.18 }), 0, -0.9, 0);
  // A bottle without a bottom on a ring stand. 1 unit = 7 cm.
  take(s.lathe([[1.16, 1.5], [1.18, 1.56], [1.16, 1.62], [1.16, 3.1], [1.08, 3.5], [0.84, 3.84], [0.5, 4.04], [0.33, 4.16], [0.3, 4.3], [0.3, 4.62], [0.35, 4.66], [0.35, 4.74]], 'glass', { opacity: 0.2, seg: 72, cast: false }));
  take(s.ring(1.24, 0.055, 'iron', { rot: [Math.PI / 2, 0, 0], at: [0, 1.46, 0] }));
  for (const a of [0.55, 2.6, 4.7]) take(s.tube([[Math.cos(a) * 1.24, 1.46, Math.sin(a) * 1.24], [Math.cos(a) * 1.42, 0.3, Math.sin(a) * 1.42], [Math.cos(a) * 1.62, -0.87, Math.sin(a) * 1.62]], 0.05, 'iron'));
  take(s.cyl(0.29, 0.36, '#b98a5a', { top: 0.33, at: [0, 4.66, 0], rough: 0.95 }));
  take(s.tube([[0, 5.35, 0], [0, 4.6, 0], [0, 3.72, 0]], 0.085, 'steel')); for (const k of [-1, 1]) take(s.tube([[0, 3.76, 0], [k * 0.12, 3.6, 0], [k * 0.46, 3.38, 0], [k * 0.54, 3.18, 0]], 0.075, 'steel'));
  const plug = take(s.group(s.cyl(0.12, 0.3, 'red', { top: 0.16 }), s.ball(0.17, 'red', { at: [0, 0.2, 0] })), 0, 5.42, 0);
  const pear = [[0.001, -1.6], [0.32, -1.55], [0.62, -1.4], [0.86, -1.12], [0.98, -0.75], [0.96, -0.36], [0.78, 0.02], [0.5, 0.3], [0.28, 0.46], [0.2, 0.56], [0.2, 0.7]];
  const balloons = [-1, 1].map((k) => { const m = take(s.lathe(pear, 'red', { opacity: 0.62, seg: 40, rough: 0.3 }), k * 0.54, 3.2, 0); take(s.ring(0.1, 0.03, 'bone', { rot: [Math.PI / 2, 0, 0], at: [k * 0.54, 3.18, 0] })); return m; });
  // The rubber skin over the open bottom, drawn to a knob.
  const R = 14, N = 48, g = new THREE.PlaneGeometry(1, 1, N, R), pos = g.attributes.position, skin = take(s.mesh(g, '#3f7fa8', { side: 'double', rough: 0.4, opacity: 0.96 }));
  take(s.cyl(1.2, 0.16, '#3f7fa8', { open: true, side: 'double', at: [0, 1.58, 0] }));
  const knob = take(s.group(s.ball(0.13, 'steel'), s.cyl(0.05, 0.2, 'steel', { at: [0, 0.1, 0] })));
  const grip = take(hand(s, { size: 1.5 })); grip.curl(0.66); grip.rotation.set(0.1, 0.25, -2.55);
  const airIn = s.many('ball', 90, 'cold', { r: 0.05, cast: false }), airOut = s.many('ball', 90, 'grey', { r: 0.05, cast: false }); take(airIn); take(airOut);
  const I = Array.from({ length: 90 }, () => { let v; do v = [rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1)]; while (Math.hypot(...v) > 0.95); return v; }), O = Array.from({ length: 90 }, () => [rand() * 6.283, Math.sqrt(rand()), rand(), rand() * 6]);
  const flow = s.arrow('cold', { r: 0.07 }), tug = s.arrow('hot', { r: 0.075 }); take(flow); take(tug);
  s.label('balloons: the lungs', () => root.visible && [0.95, 2.95, 0.4], { side: 'right', plain: true }); s.label('rubber skin: the diaphragm', () => root.visible && [1.1, 1.5 - y * 0.4, 0.4], { side: 'right', plain: true });
  let y = 0, dp = 0, Vb = 0.06, was = 0.06, clock = 0, size = 0.3;
  s.anchor('skinRubber', () => root.visible && [0.45, 1.48 - y * 0.55, 0.5]); s.anchor('balloon', () => root.visible && [-0.62, 3.1 - size * 0.9, 0.3]); s.anchor('gap', () => root.visible && [0.02, 2.0, 0.55]); s.anchor('tube', () => root.visible && [0, 5.35, 0.1]);
  // Litres and hPa: 2.1 litres of trapped air around two balloons that swell by 15 ml per hPa.
  const solve = (pulled, open) => { let lo = 0, hi = 400; for (let i = 0; i < 30; i++) { const d = (lo + hi) / 2, swell = open ? 0.015 * d : 0.06 * (1013 / (1013 - d) - 1); if (2.1 * 1013 < (2.1 + pulled - swell) * (1013 - d)) lo = d; else hi = d; } return lo; };
  return {
    root, start() { Vb = was = 0.06; },
    update(dt, t) {
      let pulled = (p.pull / 100) * 0.42; dp = solve(pulled, p.open);
      if (dp > 32) { let lo = 0, hi = pulled; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (solve(m, p.open) < 32) lo = m; else hi = m; } pulled = lo; dp = 32; } // stronger than an arm can pull
      const goal = 0.06 + (p.open ? 0.015 * dp : 0.06 * (1013 / (1013 - dp) - 1)); Vb += (goal - Vb) * Math.min(1, dt * 5); y += (pulled * 2.5 - y) * Math.min(1, dt * 6);
      const speed = (Vb - was) / Math.max(dt, 1e-3); was = Vb;
      for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, q = j / R; pos.setXYZ(j * (N + 1) + i, Math.cos(a) * 1.17 * q, 1.5 - y * (1 - q) ** 1.35 * (q < 0.06 ? 1 : 1), Math.sin(a) * 1.17 * q); }
      pos.needsUpdate = true; g.computeVertexNormals();
      knob.position.y = 1.36 - y; grip.position.set(0.62, 0.52 - y, 0.36);
      size = Math.cbrt((Vb / 2) * 0.2387 * 1000) * 0.143; const slack = clamp((Vb - 0.06) / 0.2, 0, 1); for (const m of balloons) m.scale.set(size * lerp(0.72, 1, slack), size * lerp(1.5, 1, slack), size * lerp(0.72, 1, slack)); balloons.forEach((m) => { m.position.y = 3.2 - 0.5 * m.scale.y; });
      const n = Math.round(Vb * 180); I.forEach((v, i) => { if (i < n) { const k = i % 2 ? 1 : -1, sc = balloons[0].scale; airIn.at(i, k * 0.54 + v[0] * sc.x * 0.85, balloons[0].position.y - 0.62 * sc.y + v[1] * sc.y * 0.8, v[2] * sc.x * 0.85); } else airIn.hide(i); }); airIn.done();
      O.forEach(([a, r, h, f], i) => { const q = r * 1.04, floor = 1.56 - y * (1 - r * 0.9) ** 1.35; let X = Math.cos(a + 0.1 * Math.sin(t + f)) * q, Z = Math.sin(a) * q, Y = floor + h * (3.55 - floor) + 0.05 * Math.sin(t * 2 + f); for (const m of balloons) { const c = [m.position.x, m.position.y - 0.62 * m.scale.y], dx = X - c[0], dy = Y - c[1], L = Math.hypot(dx / m.scale.x, dy / m.scale.y, Z / m.scale.x); if (L < 1.12 && L > 0.01) { const k = 1.12 / L; X = c[0] + dx * k; Y = c[1] + dy * k; Z *= k; } } if (Math.hypot(X, Z) > 1.1 || Y > 3.7) airOut.hide(i); else airOut.at(i, X, Y, Z); }); airOut.done();
      plug.visible = !p.open; const f = clamp(Math.abs(speed) * 4, 0, 0.8); if (p.open && f > 0.04) flow.set([0.32, speed > 0 ? 6.1 : 5.3, 0], [0.32, speed > 0 ? 6.1 - f : 5.3 + f, 0]); else flow.visible = false;
      if (dp > 2) tug.set([-0.35, 1.1 - y, 0.3], [-0.35, 1.1 - y - dp * 0.022, 0.3]); else tug.visible = false;
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt((Vb - 0.06) * 1000)} ml of air drawn into the balloons`); s.read('b', `${dp > 0.5 ? '−' : ''}${fmt(dp)} hPa in the bottle against outside`); s.read('c', p.open ? 'Open' : 'Plugged'); s.read('d', p.open ? 'More room, lower pressure: air is pushed in' : 'More room, but no air can follow');
    },
    chart(ctx, w, h, c) {
      const V = [], line = (open) => { const out = []; for (let q = 0; q <= 100; q += 4) { const v = (q / 100) * 0.42, d = solve(v, open); out.push([q, open ? 15 * d : 60 * (1013 / (1013 - d) - 1)]); } return out; };
      const m = plot(ctx, { x: 58, y: 10, w: w - 170, h: h - 34, series: [{ data: line(true), color: c.cold }, { data: line(false).map(([a, b]) => [a, Math.min(b, 4)]), color: c.muted, dash: [5, 4] }], xmin: 0, xmax: 100, ymin: 0, ymax: 420, c, grid: 2 }); void V;
      label(ctx, '400 ml', 52, m.my(400) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'tube open', w - 106, m.my(355), { color: c.cold, size: 12 }); label(ctx, 'tube plugged', w - 106, m.my(12), { color: c.muted, size: 12 }); label(ctx, 'air in the balloons', 64, 22, { color: c.ink, size: 12 }); label(ctx, 'pull on the rubber skin, 0 to 100 %', w - 112, h - 6, { color: c.muted, size: 11, align: 'right' });
      ctx.fillStyle = p.open ? c.cold : c.muted; ctx.beginPath(); ctx.arc(m.mx(p.pull), m.my((Vb - 0.06) * 1000), 5, 0, 7); ctx.fill();
    },
  };
}

/** A round window on something far too small to see, tied to the place where it belongs. */
function lens(s, take, [x, y, z], r, name, from) {
  take(s.disc(r, name, { at: [x, y, z - 0.55], rot: [0, 0, 0], rough: 0.95 }));
  take(s.lathe([[r - 0.02, -0.6], [r + 0.02, -0.62], [r + 0.02, 0], [r - 0.03, 0.02]], 'bone', { rot: [Math.PI / 2, 0, 0], at: [x, y, z], seg: 72 }));
  take(s.ring(r + 0.03, 0.07, 'iron', { at: [x, y, z] }));
  const line = s.rope(1, 'iron', { r: 0.022 }), A = new s.THREE.Vector3(x, y, z); take(line.bodies.mesh); take(line.joints.mesh);
  return (p) => { const B = Array.isArray(p) ? new s.THREE.Vector3(...p) : p, d = B.clone().sub(A).setZ(0).normalize().multiplyScalar(r + 0.08); line.set([A.clone().add(d), B]); void from; };
}

// ---------- 3. one air sac, from the beach to the summit ----------

function high(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(12), TOP = 4.1, SPAN = 2.35, MX = -2.5, UP = TOP / 8849;
  // A relief model of a big mountain that starts at the sea, on a round board.
  take(s.cyl(SPAN + 0.18, 0.2, 'wood', { at: [MX, -0.12, 0] }));
  const lift = (x, z) => { const r = Math.hypot(x, z) / SPAN, a = Math.atan2(z, x), k = 0.5 + 0.5 * Math.cos(3 * (a - 1.05) + 0.5 * Math.sin(r * 5)), n = wobble(x * 2.6, z * 2.6, 1.7), n2 = wobble(x * 7, z * 7, 4.2), cone = Math.max(0, 1 - r * 1.06) ** lerp(1.75, 1.02, k); return Math.max(0, TOP * cone * (1 + 0.13 * n * Math.min(1, r * 3) + 0.045 * n2 * Math.min(1, r * 5))); };
  const Q = s.low ? 34 : 84, N = s.low ? 60 : 160, g = new THREE.PlaneGeometry(1, 1, N, Q), pos = g.attributes.position, tint = new Float32Array(pos.count * 3), T = Object.fromEntries(['sand', 'grass', 'leaf', 'rock', 'stone', 'white', 'water'].map((k) => [k, s.tone(k)])), c = new THREE.Color();
  for (let j = 0; j <= Q; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, q = (j / Q) ** 0.9 * SPAN, x = Math.cos(a) * q, z = Math.sin(a) * q, y = lift(x, z), k = j * (N + 1) + i, h = y / UP + 420 * wobble(x * 5, z * 5, 9), e = 0.03, steep = Math.hypot(lift(x + e, z) - y, lift(x, z + e) - y) / e; pos.setXYZ(k, x, y, z); if (y < 0.02) c.copy(T.water); else if (h < 350) c.copy(T.sand); else if (h < 3900) c.lerpColors(T.grass, T.leaf, clamp(h / 2600, 0, 1)); else c.lerpColors(T.leaf, T.rock, clamp((h - 3900) / 700, 0, 1)); if (h > 5200) c.lerp(T.white, clamp((h - 5200) / 500, 0, 1) * clamp(3.9 - steep * 1.1, 0.12, 1)); c.toArray(tint, k * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(tint, 3)); g.computeVertexNormals(); take(s.mesh(g, '#ffffff', { vertexColors: true, rough: 0.92, side: 'double' }), MX, 0, 0);
  const ridge = (h) => { const a = 1.18; for (let r = SPAN; r > 0; r -= 0.01) { const x = Math.cos(a) * r, z = Math.sin(a) * r; if (lift(x, z) >= Math.min(h * UP, TOP - 0.02)) return [MX + x, lift(x, z), z]; } return [MX, TOP, 0]; };
  for (const [h, name] of PLACES) { const q = ridge(h), pole = take(s.group(s.cyl(0.012, 0.42, 'iron', { at: [0, 0.2, 0] }), s.box(0.2, 0.11, 0.012, h === 8849 ? 'red' : 'accent', { at: [0.1, 0.35, 0] })), q[0] + 0.12, q[1] - 0.02, q[2] - 0.02); s.label(name, () => root.visible && [pole.position.x + 0.1, pole.position.y + 0.42, pole.position.z], { side: 'right', plain: true }); }
  const who = take(person(s, { h: 0.62, shirt: 'orange', sleeves: 'long', trousers: 'black', hair: 'red' }));
  const haze = take(s.many('ball', 300, 'cold', { r: 0.034, cast: false })), H = []; while (H.length < 300) { const y = -8400 * Math.log(1 - rand() * 0.7) * UP, x = rand.range(-2.5, 2.5), z = rand.range(-2.2, 2.2); if (Math.hypot(x, z) < 2.5 && y > lift(x, z) + 0.12) H.push([x + MX, y, z, rand() * 6]); }
  // The air sac: a cluster of bubbles cut open, with a capillary wrapped around the largest.
  const C = [2.95, 2.25, 0], tie = lens(s, take, C, 1.95, 'skin'), ring = [0.55, 1.35, 2.5, 3.5, 4.35, 5.5].map((a, i) => [Math.cos(a) * (1.17 + 0.05 * (i % 2)), Math.sin(a) * 1.16 + 0.12, -0.12 - 0.1 * (i % 3), 0.42 + 0.05 * (i % 3)]);
  const sac = take(s.sculpt([{ ball: [0, 0.12, 0], r: 1.0 }, ...ring.map(([x, y, z, r]) => ({ ball: [x, y, z], r })), { limb: [[0, 1.0, 0], [0.12, 1.9, -0.05]], r: [0.36, 0.3] }, { ball: [0, 0.12, 0], r: 0.9, cut: true, melt: 0.03 }, ...ring.map(([x, y, z, r]) => ({ ball: [x, y, z], r: r - 0.075, cut: true, melt: 0.03 })), { limb: [[0, 0.8, 0], [0.12, 2.1, -0.05]], r: [0.27, 0.22], cut: true, melt: 0.03 }, { ball: [0, 0.2, 8.05], r: 8, cut: true, melt: 0.02 }], '#d8958c', { cell: 0.055, melt: 0.16, side: 'double', rough: 0.45 }), C[0], C[1], C[2] - 0.05);
  void sac;
  const VEIN = Array.from({ length: 19 }, (_, i) => { const a = 3.5 + (i / 18) * 2.42; return new THREE.Vector3(C[0] + Math.cos(a) * 1.17, C[1] + 0.12 + Math.sin(a) * 1.17, 0.13); }), way = new THREE.CatmullRomCurve3(VEIN); take(s.tube(VEIN, 0.2, 'blood', { opacity: 0.3, seg: 60, cast: false }));
  const cells = take(s.many(bloodCell(s, { r: 0.165 }).geometry, 13, 'blood')), dots = take(s.many('ball', 90, 'red', { r: 0.055, cast: false })), G = Array.from({ length: 90 }, () => { let v; do v = [rand.range(-1, 1), rand.range(-1, 1), rand.range(-0.9, 0.15)]; while (Math.hypot(...v) > 0.92); return { v, d: [rand.gauss() * 0.4, rand.gauss() * 0.4, rand.gauss() * 0.2] }; }), swap = take(s.many('ball', 16, 'red', { r: 0.055, cast: false }));
  const full = s.tone('#d3372c'), empty = s.tone('#6a2440'), oxygen = s.tone('red'), waste = s.tone('grey'), mix = new THREE.Color(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), v0 = new THREE.Vector3();
  const tag = s.label('', () => root.visible && [C[0] + 1.35, C[1] - 0.75, 0.3], { side: 'right' }); s.label('oxygen', () => root.visible && [C[0] - 0.35, C[1] + 0.5, 0.3], { side: 'left', plain: true });
  s.anchor('sacAir', () => root.visible && [C[0] + 0.35, C[1] + 0.35, 0.1]); s.anchor('climber', () => root.visible && [who.position.x - 0.03, who.position.y + 0.45, who.position.z + 0.05]); s.anchor('summit', () => root.visible && [MX, TOP, 0]); s.anchor('cells', () => root.visible && [C[0] + 0.1, C[1] - 1.03, 0.25]); s.anchor('seat', () => root.visible && [C[0] + 1.0, C[1] - 0.45, 0.25]);
  // The bottle adds 20 mmHg of oxygen: about 3 litres a minute mixed into 100 litres of breath a minute.
  const state = (h) => { const PB = barometer(h), co2 = look(p.used ? CO2_USED : CO2_NEW, h), inspired = 0.2095 * (PB - 47) + (p.bottle ? 20 : 0), PA = Math.max(3, inspired - co2 / 0.82), Pa = Math.max(2, PA - 4.5); return { PB, co2, PA, Pa, S: seats(Pa) }; };
  let clock = 0, now = state(0), run = 0;
  return {
    root,
    update(dt, t) {
      now = state(p.height); const q = ridge(p.height); { const px = q[0] - 0.1 * (1 - p.height / 8849); who.position.set(px, lift(px - MX, q[2]) - 0.02, q[2]); } who.rotation.y = 2.6; who.walk(t * 1.4 * (0.4 + now.S), 0.3); who.updateMatrixWorld();
      tie([q[0] - 0.05, q[1] + 0.4, q[2]]);
      H.forEach(([x, y, z, f], i) => haze.at(i, x + 0.05 * Math.sin(t * 0.7 + f), y + 0.04 * Math.cos(t * 0.6 + f), z)); haze.done();
      // Dots in the sac follow the partial pressures: one dot for 2.2 mmHg.
      const nO = Math.round(now.PA / 2.2), nC = Math.round(now.co2 / 2.2);
      G.forEach((d, i) => { for (let k = 0; k < 3; k++) d.v[k] += d.d[k] * dt; const L = Math.hypot(...d.v); if (L > 0.8 || d.v[2] > 0.14 || d.v[2] < -0.75) { const k = d.v[2] > 0.14 ? -1 : 1; if (L > 0.8) { const dot = d.v.reduce((a, x, j) => a + x * d.d[j], 0) / (L * L); if (dot > 0) for (let j = 0; j < 3; j++) d.d[j] -= 2 * dot * d.v[j]; } if (k < 0) { d.d[2] = -Math.abs(d.d[2]); } } if (L > 0.86) for (let j = 0; j < 3; j++) d.v[j] *= 0.86 / L; if (i < nO + nC && i < 90) { dots.at(i, C[0] + d.v[0], C[1] + 0.12 + d.v[1], d.v[2]); dots.tint(i, i < nO ? oxygen : waste); } else dots.hide(i); }); dots.done();
      run += dt * 0.055; const back = Math.max(0.1, now.S - 0.25);
      for (let i = 0; i < 13; i++) { const u = (run + i / 13) % 1; way.getPointAt(u, v0); const S = lerp(back, now.S, clamp((u - 0.15) / 0.45, 0, 1)); cells.turn(i, v0.x, v0.y, v0.z, 1, q0.setFromEuler(e0.set(1.2 + Math.sin(i * 2) * 0.4, i, i * 1.3 + t * 0.2))); cells.tint(i, mix.lerpColors(empty, full, clamp((S - 0.35) / 0.6, 0, 1))); } cells.done();
      const rate = clamp(now.PA / 100, 0.15, 1); for (let i = 0; i < 16; i++) { const u = (t * 0.45 + i / 16) % 1, a = 3.75 + ((i * 0.618) % 1) * 1.9, out = i % 3 === 0, r = lerp(0.62, 1.12, out ? 1 - u : u); if (i / 16 > rate && !out) { swap.hide(i); continue; } swap.at(i, C[0] + Math.cos(a) * r, C[1] + 0.12 + Math.sin(a) * r, 0.1); swap.tint(i, out ? waste : oxygen); } swap.done();
      if ((clock += dt) < 0.1) return; clock = 0; const S100 = Math.round(now.S * 100);
      tag.set(`${S100} of 100 seats taken`);
      s.read('a', `Air pressure ${fmt(now.PB * 1.333)} hPa, ${fmt((now.PB / 759.6) * 100)} % of the sea’s`); s.read('b', `Oxygen ${fmt(now.PA * 1.333)} hPa (at the sea 133)`); s.read('c', `Leaves the lung ${S100} % full`);
      s.read('d', now.S > 0.92 ? 'You feel nothing' : now.S > 0.82 ? 'Out of breath on the stairs' : now.S > 0.62 ? 'Headache, short breath, poor sleep' : now.S > 0.48 ? 'Every step takes several breaths' : 'You would faint within minutes');
    },
    chart(ctx, w, h, c) {
      const curve = []; for (let P = 0; P <= 110; P += 2) curve.push([P * 1.333, seats(P) * 100]);
      const m = plot(ctx, { x: 58, y: 10, w: w - 84, h: h - 34, series: [{ data: curve, color: c.hot, width: 2.5 }], xmin: 0, xmax: 147, ymin: 0, ymax: 100, c, grid: 2 });
      for (const [P, S, col, on] of [[94.9, seats(94.9), c.muted, p.height > 300], [now.Pa, now.S, c.accent, true]]) { if (!on) continue; ctx.strokeStyle = col; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(m.mx(P * 1.333), m.my(0)); ctx.lineTo(m.mx(P * 1.333), m.my(S * 100)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(m.mx(P * 1.333), m.my(S * 100), 5.5, 0, 7); ctx.fill(); }
      label(ctx, '100 %', 52, m.my(100) + 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'seats for oxygen that are taken', m.mx(50), m.my(18), { color: c.hot, size: 12 }); label(ctx, 'oxygen pressure in the blood, 0 to 147 hPa', w - 26, h - 6, { color: c.muted, size: 11, align: 'right' });
      if (p.height > 300) label(ctx, 'at the sea', m.mx(94.9 * 1.333) + 8, m.my(80), { color: c.muted, size: 11 }); label(ctx, 'you', m.mx(now.Pa * 1.333) + 10, m.my(now.S * 100) + 14, { color: c.accent, size: 12 });
    },
  };
}

// ---------- 4. holding the breath ----------

function hold(s) {
  const { p, THREE } = s, { root, take } = own(s), rand = s.rng(21), body = glassBody(s, take, { bones: false });
  take(organ(s, 'brain', { size: 178.96 * K, opacity: 0.3, parts: { brainStem: false } }), ...at(-0.37, 1547.62, 79.81));
  const stem = take(organ(s, 'brain', { size: 71.13 * K, parts: Object.fromEntries(['frontal', 'motor', 'touch', 'parietal', 'temporal', 'occipital', 'limbic', 'insula', 'cerebellum', 'whiteMatter', 'corpusCallosum', 'thalamus', 'hypothalamus', 'basalGanglia', 'hippocampus', 'amygdala', 'ventricles', 'opticNerves', 'olfactory'].map((k) => [k, false]).concat([['brainStem', 'accent']])) }), ...at(-1.4, 1506.4, 75.2));
  const nerves = [-1, 1].map((k) => { const pts = [[k * 6, 1475, 70], [k * 26, 1420, 72], [k * 34, 1340, 95], [k * 42, 1240, 118], [k * 46, 1156, 118]].map((q) => new THREE.Vector3(...at(...q))); take(s.tube(pts, 0.035, 'nerve')); return new THREE.CatmullRomCurve3(pts); });
  const sparks = take(s.many('ball', 14, 'hot', { r: 0.09, cast: false }));
  // The window: blood beside a sensing cell of the brain stem.
  const C = [4.35, 3.95, 0.9], tie = lens(s, take, C, 1.6, '#e9b3a4'); tie(at(6, 1490, 90));
  const cell = take(s.sculpt([{ ball: [0, 0, 0], r: [0.42, 0.34, 0.24] }, { limb: [[0.3, 0.1, 0], [0.75, 0.42, 0]], r: [0.13, 0.05] }, { limb: [[0.75, 0.42, 0], [1.05, 0.44, 0]], r: [0.05, 0.03] }, { limb: [[0.72, 0.4, 0], [0.9, 0.72, 0]], r: [0.045, 0.025] }, { limb: [[-0.3, 0.12, 0], [-0.7, 0.45, 0]], r: [0.13, 0.05] }, { limb: [[-0.7, 0.45, 0], [-1.04, 0.5, 0]], r: [0.05, 0.03] }, { limb: [[-0.66, 0.42, 0], [-0.8, 0.76, 0]], r: [0.045, 0.025] }, { limb: [[0, -0.2, 0], [-0.08, -0.62, 0]], r: [0.13, 0.07] }], 'nerve', { cell: 0.035, melt: 0.12, rough: 0.5 }), C[0], C[1] - 0.72, C[2] - 0.15); cell.material = cell.material.clone(); cell.material.emissive = s.tone('accent');
  const co2 = take(s.many('ball', 60, 'grey', { r: 0.07, cast: false })), acid = take(s.many('ball', 40, 'orange', { r: 0.062, cast: false })), M = Array.from({ length: 100 }, () => ({ r: Math.sqrt(rand()) * 1.42, a: rand() * 6.283, z: rand.range(-0.4, 0.1), f: rand() * 6 }));
  s.label('carbon dioxide', () => root.visible && [C[0] - 0.9, C[1] + 1.0, C[2]], { side: 'left', plain: true }); const pH = s.label('', () => root.visible && [C[0] + 0.55, C[1] + 1.3, C[2]], { side: 'right' }), secs = s.label('', () => root.visible && at(-95, 1500, 120), { side: 'left' });
  s.anchor('stem', () => root.visible && at(0, 1500, 92)); s.anchor('acid', () => root.visible && acidAt); s.anchor('lungHold', () => root.visible && at(-80, 1180, 165)); s.anchor('faint', () => root.visible && at(30, 1600, 130));
  let acidAt = C, state = 'free', time = 0, wait = 0, PC = 40, PO = 97, store = 0, air = 0.4, clock = 0, hist = [], twitch = 0, phase = 0, urge = 0, stop = '', rush = 0;
  void stem;
  const start = () => { state = 'free'; time = 0; PC = 40; PO = 97; hist = []; stop = ''; wait = 0; urge = 0; };
  const dSdP = (P) => (seats(P + 1) - seats(P - 1)) / 2;
  return {
    root, start,
    hold() { hist = []; time = 0; stop = ''; PC = 40; PO = 97; state = p.over ? 'pant' : 'fill'; wait = p.over ? 3 : 1; },
    breathe() { if (state !== 'free') { state = 'gasp'; wait = 6; } },
    update(dt, t) {
      let want = 0, speed = 2;
      if (state === 'pant') { phase += dt * 1.9; want = 0.9 + 0.9 * Math.sin(phase * 6.283); speed = 14; const u = 1 - wait / 3; PC = lerp(40, 22, u); PO = lerp(97, 128, u); if ((wait -= dt) <= 0) { state = 'fill'; wait = 0.9; } } else if (state === 'fill') { want = 2.6; speed = 4; if ((wait -= dt) <= 0) { state = 'hold'; store = PC; } } else if (state === 'hold') {
        want = 2.6; const T = dt * (p.over ? 14 : 6), m = T / 60; time += T; // one second here is six real ones
        // Carbon dioxide first evens out with the tissues, then rises by about 4 mmHg a minute. Oxygen is drawn from
        // five litres of air and from the blood's own store, 250 ml a minute.
        PC += (6 / 0.25) * Math.exp(-(time / 60) / 0.25) * m + 4 * m; PO -= (0.25 * m) / (5 / 863 + 1.0 * Math.max(0, dSdP(PO))); 
        urge = clamp((PC - 40) / 10, 0, 1) + 0.35 * clamp((60 - PO) / 25, 0, 2) * (PC / 40);
        if (urge > 0.72) { twitch += dt * lerp(0.7, 1.7, clamp((urge - 0.72) / 0.28, 0, 1)); want -= 0.7 * Math.max(0, Math.sin(twitch * 6.283)) ** 6; speed = 16; }
        hist.push([time, PC, PO]); if (urge >= 1) { stop = 'gasp'; state = 'gasp'; wait = 6; phase = 0; } else if (PO < 29) { stop = 'faint'; state = 'gasp'; wait = 7; phase = 0; }
      } else if (state === 'gasp') { phase += dt * lerp(0.35, 0.95, clamp(wait / 6, 0, 1)); want = (0.35 + 0.28 * wait) * (0.5 - 0.5 * Math.cos(phase * 6.283)); speed = 9; PC += (40 - PC) * dt * 0.45; PO += (97 - PO) * dt * 1.2; urge = clamp((PC - 40) / 10, 0, 1); if ((wait -= dt) <= 0) state = 'free'; } else { phase += dt * 0.25; want = 0.42 * (0.5 - 0.5 * Math.cos(phase * 6.283)); speed = 9; urge = 0; }
      air += (want - air) * Math.min(1, dt * speed); body.breathe(air);
      const held = state === 'hold' || state === 'fill'; rush += ((held ? 1 : 0) - rush) * Math.min(1, dt * 5); body.who.pose({ rArm: [-0.9 * rush, 0, lerp(-0.12, -0.25, rush)], rFore: [lerp(-0.1, -2.6, rush), 0, lerp(0, 0.85, rush)], lArm: [0, 0, 0.12] });
      const fire = state === 'hold' ? urge : state === 'free' ? 0.12 : 0.8; for (let i = 0; i < 14; i++) { const u = (t * 0.9 + Math.floor(i / 2) / 7) % 1; if (Math.floor(i / 2) / 7 > fire + 0.02) { sparks.hide(i); continue; } const v = nerves[i % 2].getPointAt(u); sparks.at(i, v.x, v.y, v.z, 0.8 + 0.4 * fire); } sparks.done();
      const H = (24 * PC * 0.03) ? (PC / 40) * 40 : 40, nC = Math.round(PC * 0.75), nA = Math.round((H - 14) * 0.62); // pH from the bicarbonate balance
      acidAt = null; M.forEach((m, i) => { const a = m.a + 0.25 * Math.sin(t * 0.5 + m.f), r = m.r + 0.05 * Math.sin(t * 1.3 + m.f), x = C[0] + Math.cos(a) * r, y = C[1] + Math.sin(a) * r * 0.98, on = i < 60 ? i < nC : i - 60 < nA; const hid = Math.hypot((x - C[0]) / 0.5, (y - C[1] + 0.72) / 0.42) < 1; const pool = i < 60 ? co2 : acid, j = i < 60 ? i : i - 60; if (on && !hid) { pool.at(j, x, y, C[2] + m.z); if (i >= 60 && !acidAt && y > C[1] - 0.2) acidAt = [x, y, C[2] + m.z]; } else pool.hide(j); }); acidAt ??= C; co2.done(); acid.done();
      cell.material.emissiveIntensity = clamp(fire, 0, 1) * (0.5 + 0.35 * Math.sin(t * (4 + 6 * fire)));
      if ((clock += dt) < 0.08) return; clock = 0; const ph = 6.1 + Math.log10(24 / (0.0307 * PC));
      pH.set(`pH ${fmt(ph, 2)}`); secs.set(state === 'hold' ? `${fmt(time)} s` : ''); secs.show(state === 'hold');
      s.read('a', state === 'hold' ? `Held for ${fmt(time)} seconds` : stop ? `Held for ${fmt(hist.at(-1)?.[0] || 0)} seconds` : 'Breathing quietly'); s.read('b', `Carbon dioxide ${fmt(PC * 1.333)} hPa, oxygen ${fmt(PO * 1.333)} hPa`); s.read('c', `Acidity: pH ${fmt(ph, 2)}`);
      s.read('d', state === 'hold' ? (urge < 0.45 ? 'No urge yet' : urge < 0.72 ? 'You want to breathe' : 'The diaphragm jerks by itself') : stop === 'faint' ? 'Out of oxygen before the alarm: you would faint' : stop === 'gasp' ? 'The brain stem took over: you gasp' : 'Press “Hold your breath”');
    },
    chart(ctx, w, h, c) {
      const X = Math.max(90, (hist.at(-1)?.[0] || 0) * 1.05), m = plot(ctx, { x: 58, y: 10, w: w - 176, h: h - 34, series: [{ data: hist.map(([a, b]) => [a, b * 1.333]), color: c.hot, width: 2.5 }, { data: hist.map(([a, , b]) => [a, b * 1.333]), color: c.cold, width: 2.5 }, { data: [[0, 66.7], [X, 66.7]], color: c.hot, width: 1, dash: [5, 4] }, { data: [[0, 38.7], [X, 38.7]], color: c.cold, width: 1, dash: [5, 4] }], xmin: 0, xmax: X, ymin: 0, ymax: 175, c, grid: 2 });
      label(ctx, '175 hPa', 52, m.my(175) + 9, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 52, m.my(0), { color: c.muted, size: 11, align: 'right' }); label(ctx, 'you must gasp', w - 112, m.my(66.7) + 4, { color: c.hot, size: 12 }); label(ctx, 'you faint', w - 112, m.my(38.7) + 6, { color: c.cold, size: 12 });
      label(ctx, 'oxygen', 64, 22, { color: c.cold, size: 12 }); label(ctx, 'carbon dioxide', 118, 22, { color: c.hot, size: 12 }); label(ctx, `seconds, 0 to ${fmt(X)}`, w - 118, h - 6, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
