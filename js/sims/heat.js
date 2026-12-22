// Heat on the move. Three scenes: two fingertips touching wood and another material (real heat
// conduction on a grid, enlarged), a vacuum flask cut open beside a mug, and a person in the wind.
import { fmt, clamp, plot, label } from '../kit.js';
import { person, thermometer, cup, table, tree, vessel } from '../sim/props.js';

// Conductivity k (W/m·K), density rho (kg/m³), specific heat c (J/kg·K).
const SKIN = { k: 0.37, rho: 1050, c: 3100 }, BODY = 33;
const MATTER = {
  wood: { name: 'wood', tone: 'wood', k: 0.12, rho: 500, c: 2000 },
  steel: { name: 'steel', tone: 'steel', k: 16, rho: 7900, c: 500 },
  copper: { name: 'copper', tone: 'copper', k: 400, rho: 8960, c: 385 },
  glass: { name: 'glass', tone: 'glass', k: 1.05, rho: 2500, c: 840 },
  foam: { name: 'plastic foam', tone: 'white', k: 0.035, rho: 30, c: 1400 },
};

export default {
  id: 'heat',
  label: 'Two enlarged fingertips touching a block of wood and a block of steel, coloured by temperature',
  shadow: 7,
  views: {
    home: { from: [2.6, 5.6, 12.4], at: [0, 2.75, 0] },
    wood: { from: [-1.6, 3.7, 6.4], at: [-2.1, 2.7, 0] },
    metal: { from: [2.6, 3.7, 6.4], at: [2.1, 2.5, 0] },
    flask: { from: [2.6, 5.4, 13.6], at: [0.5, 2.8, 0] },
    gap: { from: [0.4, 3.5, 6.2], at: [-1.1, 2.7, 0.4] },
    neck: { from: [1.2, 6.8, 7.4], at: [-1.1, 4.8, 0] },
    wind: { from: [3.2, 3.6, 11.4], at: [0, 1.95, 0] },
    face: { from: [2.4, 3.7, 5.2], at: [0.1, 2.85, 0] },
    gauge: { from: [4.2, 2.9, 6.6], at: [2, 1.35, 0.4] },
  },
  params: {
    mode: { label: 'Show', value: 'touch', options: [{ value: 'touch', label: 'Touch test', view: 'home' }, { value: 'flask', label: 'Thermos' }, { value: 'wind', label: 'Wind' }] },
    material: { label: 'Compare wood with', value: 'steel', options: [{ value: 'steel', label: 'Steel' }, { value: 'copper', label: 'Copper' }, { value: 'glass', label: 'Glass' }, { value: 'foam', label: 'Foam' }], when: (p) => p.mode === 'touch' },
    temp: { label: 'Temperature of both blocks', min: -10, max: 70, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'touch' },
    vacuum: { label: 'Vacuum between the walls', value: true, when: (p) => p.mode === 'flask' },
    silver: { label: 'Mirror coating', value: true, when: (p) => p.mode === 'flask' },
    lid: { label: 'Stopper in', value: true, when: (p) => p.mode === 'flask' },
    wind: { label: 'Wind', min: 0, max: 60, step: 1, value: 0, unit: 'km/h', when: (p) => p.mode === 'wind' },
    air: { label: 'Air temperature', min: -25, max: 15, step: 1, value: 5, unit: '°C', when: (p) => p.mode === 'wind' },
    coat: { label: 'Windproof jacket and hood', value: false, when: (p) => p.mode === 'wind' },
  },
  actions: { touch: { label: 'Touch both', primary: true }, lift: 'Lift the fingers', pour: 'Pour fresh tea', reset: 'Reset' },
  readouts: { t: 'Time', a: 'Temperature', b: 'Heat flow', c: 'In short' },
  notes: {
    left: { title: 'Wood', text: 'A poor conductor. Only a thin top layer warms up, and then hardly any heat can leave the finger.' },
    right: { title: 'The other material', text: 'Metal carries heat away into its depth as fast as the skin can deliver it.' },
    gap: { title: 'The gap', text: 'With the air pumped out, nothing is left in here to carry heat from the inner wall to the outer one.' },
    stopper: { title: 'The stopper', text: 'It keeps the steam in. Hot tea loses most of its heat by evaporating.' },
    layer: { title: 'The warm layer', text: 'Air warmed by the body. It is really only millimetres thick, and wind makes it thinner still.' },
    thermometer: { title: 'Thermometer', text: 'It shows the temperature of the air. Wind does not change it.' },
  },
  anchors: ['woodBlock', 'metalBlock', 'mirror', 'mug', 'inside', 'cheek', 'bottle', 'jacket'],
  chart: { height: 130, label: 'Temperature against time' },

  build(s) {
    const { p } = s;
    s.ground(-0.19);
    const scenes = { touch: touchTest(s), flask: flask(s), wind: windy(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); };
    const again = (k) => () => scenes[k].start();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, material: again('touch'), temp: again('touch') },
      act: { touch() { go('touch'); scenes.touch.start(); scenes.touch.down(true); }, lift() { go('touch'); scenes.touch.start(); scenes.touch.down(false); }, pour() { go('flask'); scenes.flask.start(); }, reset() { scenes[p.mode].start(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Joins all parts of a group that never move against each other into one mesh per material. */
function weld({ THREE }, g) {
  const sets = new Map(), own = new THREE.Matrix4(); g.updateMatrixWorld(true); own.copy(g.matrixWorld).invert();
  g.traverse((m) => {
    if (!m.isMesh) return;
    const key = [m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(), at = own.clone().multiply(m.matrixWorld), q = m.geometry.clone().applyMatrix4(at); q.deleteAttribute('uv');
    if (!q.index) q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i));
    if (at.determinant() < 0) { const a = q.index.array; for (let k = 0; k < a.length; k += 3) [a[k], a[k + 1]] = [a[k + 1], a[k]]; }
    if (!sets.has(key)) sets.set(key, [m, []]); sets.get(key)[1].push(q);
  });
  g.clear(); for (const [m, list] of sets.values()) { const one = new THREE.Mesh(list.length > 1 ? THREE.mergeGeometries(list) : list[0], m.material); one.castShadow = m.castShadow; one.receiveShadow = m.receiveShadow; one.renderOrder = m.renderOrder; g.add(one); }
  return g;
}

/** A smooth line through a few points [x, y]; closed: back to the first one. */
const smooth = ({ THREE }, pts, n = 6, closed = false) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), closed, 'centripetal').getPoints((pts.length - (closed ? 0 : 1)) * n).slice(0, closed ? -1 : undefined).map((v) => [Math.max(0, v.x), v.y]);
/** Turned vessel with a slice cut out of its front; the two cut faces get a lighter tone. */
function sliced(s, profile, name, { from, arc, face = '#d5dadc', ...o }) {
  const { THREE } = s, g = s.group(s.lathe(profile, name, { from, arc, ...o })), flat = new THREE.ShapeGeometry(new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(x, y))));
  for (const a of [from, from + arc]) g.add(s.mesh(flat, face, { side: 'double', rough: 0.4, rot: [0, a - Math.PI / 2, 0], cast: false })); return g;
}
/** Turned wooden foot that carries a thermometer. */
const foot = (s, h, at) => s.lathe(smooth(s, [[0.36, 0], [0.37, 0.05], [0.3, 0.1], [0.12, 0.17], [0.085, 0.3], [0.09, h * 0.75], [0.15, h - 0.05], [0.19, h - 0.02], [0.18, h], [0, h]]), 'wood', { tex: 'wood', at, seg: 40 });
/** Colour of a temperature: deep blue −10 °C, pale blue 15, warm orange 33, red 60. */
function heatScale(s) {
  const stops = [[-10, 'blue'], [12, 'sky'], [22, 'ice'], [33, 'warm'], [58, 'red']].map(([v, n]) => [v, n === 'warm' ? s.tone('skin').lerp(s.tone('orange'), 0.45) : s.tone(n)]), out = new s.THREE.Color();
  return (T) => { let i = 1; while (i < stops.length - 1 && T > stops[i][0]) i++; const [a, ca] = stops[i - 1], [b, cb] = stops[i]; return out.lerpColors(ca, cb, clamp((T - a) / (b - a), 0, 1)); };
}

// ---------- 1. touching ----------

// One scene unit is 5 mm. Each side is a cut through fingertip and block: a grid of 0.5 mm cells in
// which heat flows by conduction only.
function touchTest(s) {
  const { p, THREE } = s, root = s.add(s.group());
  const NX = 34, NB = 26, NF = 32, D = 0.1, NY = NB + NF, TOP = NB * D;
  const colour = heatScale(s), rand = s.rng(4);
  root.add(s.box(10.6, 0.18, 5.4, '#c9c5bb', { tex: 'stone', texSize: 2.2, r: 0.05, rough: 0.45, at: [0, -0.09, -0.2] }));
  const stuff = { wood: ['wood'], steel: ['steel', { rough: 0.3 }], copper: ['copper', { rough: 0.3 }], glass: ['#a5cccf', { rough: 0.06 }], foam: ['white', { tex: 'plaster', texSize: 0.7, rough: 0.95 }] }, solidOf = (m, grain) => { const [n, o = {}] = stuff[Object.keys(MATTER).find((k) => MATTER[k] === m)]; return s.mat(n, o, grain); };
  // Half-width of the fingertip at a height above the contact.
  const tip = (h) => (h > 1.3 ? 1.5 : 0.95 + 0.55 * Math.sqrt(1 - (1 - h / 1.3) ** 2));

  const side = (x0, pick) => {
    const g = root.add(s.group()) && s.group(); g.position.x = x0; root.add(g);
    const T = new Float64Array(NX * NY), dT = new Float64Array(NX * NY), solid = new Uint8Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) solid[j * NX + i] = j < NB || Math.abs((i + 0.5) * D - 1.7) < tip((j - NB + 0.5) * D) ? 1 : 0;
    const block = s.box(3.4, TOP, 1.9, 'wood', { at: [0, TOP / 2, -0.96] }); g.add(block);
    const finger = s.group(); g.add(finger);
    // Back half of the fingertip with its fine ridges; the nail lies on the left, the bone shows on the cut.
    const profile = [[0, 0]], nail = [], edge = [], side = Math.PI * 1.5; for (let k = 0; k <= 110; k++) { const h = (k / 110) * 1.5; profile.push([tip(Math.max(0.004, h)) + (h < 1.35 ? 0.009 * Math.sin(h * 62) * clamp((1.35 - h) * 4, 0, 1) : 0), h]); } profile.push([1.5, 2.2], [1.485, 2.32], [1.5, 2.44], [1.488, 2.56], [1.5, 2.7], [1.5, NF * D]);
    for (let k = 0; k <= 16; k++) { const h = 0.5 + (k / 16) * 1.55; (h < 0.72 ? edge : nail).push([tip(h) + 0.085 - 0.05 * (k / 16) ** 4, h]); } const back = (q) => [...q, ...[...q].reverse().map(([x, y]) => [x - 0.075, y])]; nail.unshift(edge.at(-1));
    const plate = (q, name) => sliced(s, back(q), name, { from: side - 0.78, arc: 0.78, face: name, rough: 0.22 }), roof = s.mesh(new THREE.CircleGeometry(1.5, 40, 0, Math.PI), '#c4675b', { rough: 0.6, rot: [-Math.PI / 2, 0, 0], at: [0, NF * D, 0], cast: false });
    const bone = new THREE.ExtrudeGeometry(new THREE.Shape(new THREE.CatmullRomCurve3([[-0.3, 1.36], [0.12, 1.24], [0.54, 1.36], [0.58, 1.62], [0.4, 1.9], [0.34, 2.25], [0.42, 2.6], [0.62, 2.84], [0.56, 3.03], [0.12, 2.98], [-0.32, 3.03], [-0.38, 2.84], [-0.18, 2.6], [-0.1, 2.25], [-0.16, 1.9], [-0.34, 1.62]].map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getPoints(90).slice(0, -1).map((v) => new THREE.Vector2(v.x, v.y))), { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
    finger.add(weld(s, s.group(s.lathe(profile, 'skin', { from: Math.PI / 2, arc: Math.PI, seg: 60 }), roof, plate(nail, '#e9b3a4'), plate(edge, '#f3e6d6'), s.mesh(bone, 'bone', { tex: 'bone', texSize: 0.5, cast: false }), s.tube(Array.from({ length: 41 }, (_, i) => { const u = Math.abs(i - 20) / 20, h = u ** 1.7 * NF * D; return [Math.sign(i - 20) * (h < 0.02 ? 0.93 * (u / 0.15) : tip(h)) * 0.992, Math.max(0.03, h), 0]; }), 0.03, '#c17a58', { seg: 160, cast: false }))));
    // The cut faces, painted with the computed temperatures.
    const face = (w, h, shape) => { const geo = new THREE.PlaneGeometry(1, 1, 24, 30), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const y = (q.getY(i) + 0.5) * h; q.setXYZ(i, q.getX(i) * 2 * shape(y), y, 0); } geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(q.count * 3), 3)); return s.mesh(geo, '#ffffff', { vertexColors: true, plain: true }); };
    const cut = face(3.4, TOP, () => 1.7), skin = face(3, NF * D, (y) => tip(y));
    cut.position.z = 0.002; g.add(cut); finger.add(skin);
    const sample = (x, y) => { const i = clamp(Math.floor((x + 1.7) / D), 0, NX - 1); let j = clamp(Math.floor(y / D), 0, NY - 1), k = i; while (!solid[j * NX + k] && k !== 17) k += k < 17 ? 1 : -1; return T[j * NX + k]; };
    const paint = (m, up) => { const q = m.geometry.attributes.position, col = m.geometry.attributes.color; for (let i = 0; i < q.count; i++) colour(sample(q.getX(i) * 0.98, up ? TOP + Math.max(0.02, q.getY(i)) : Math.min(TOP - 0.02, q.getY(i)))).toArray(col.array, i * 3); col.needsUpdate = true; };
    // Small parcels of heat crossing the contact, at a rate given by the computed flow.
    const N = 70, dots = s.many('ball', N, 'hot', { r: 0.075, cast: false }); g.add(dots.mesh);
    const parcels = Array.from({ length: N }, () => null);
    let due = 0;
    const self = {
      g, finger, flux: 0, contact: BODY, mat: MATTER.wood,
      reset() { self.mat = pick(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) T[j * NX + i] = j < NB ? p.temp : BODY; block.material = solidOf(self.mat, 'y'); parcels.fill(null); self.flux = 0; self.contact = BODY; paint(cut, false); paint(skin, true); dots.mesh.count = 0; },
      step(dt, touching) {
        const m = self.mat, aB = m.k / (m.rho * m.c), aS = SKIN.k / (SKIN.rho * SKIN.c), h = 0.0005, n = Math.max(1, Math.ceil((dt * Math.max(aB, aS)) / (0.2 * h * h))), q = dt / n / (h * h);
        const kk = (2 * m.k * SKIN.k) / (m.k + SKIN.k), jB = q * (kk / (m.rho * m.c)), jS = q * (kk / (SKIN.rho * SKIN.c));
        for (let r = 0; r < n; r++) {
          dT.fill(0);
          for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
            const c = j * NX + i; if (!solid[c]) continue;
            const a = q * (j < NB ? aB : aS);
            if (i < NX - 1 && solid[c + 1]) { const f = a * (T[c] - T[c + 1]); dT[c] -= f; dT[c + 1] += f; }
            if (j < NY - 1 && solid[c + NX]) {
              if (j === NB - 1) { if (touching) { const d = T[c] - T[c + NX]; dT[c] -= jB * d; dT[c + NX] += jS * d; } } else { const f = a * (T[c] - T[c + NX]); dT[c] -= f; dT[c + NX] += f; }
            }
          }
          for (let c = 0; c < T.length; c++) T[c] += dT[c];
          for (let i = 0; i < NX; i++) { const c = (NY - 1) * NX + i; if (solid[c]) T[c] = BODY; } // blood keeps the finger warm
        }
        let sum = 0, area = 0, tc = 0;
        for (let i = 0; i < NX; i++) { const c = (NB - 1) * NX + i; if (!solid[c + NX]) continue; const a = T[c], b = T[c + NX]; sum += (kk * (b - a)) / h; tc += (a * m.k + b * SKIN.k) / (m.k + SKIN.k); area += 1; }
        self.flux = touching ? sum / area / 10000 : 0; // watts per cm²
        self.contact = touching ? tc / area : BODY;
      },
      draw(dt) {
        paint(cut, false); paint(skin, true);
        due += Math.min(0.9, Math.abs(self.flux)) * 34 * dt;
        const deep = clamp(Math.sqrt((self.mat.k / (self.mat.rho * self.mat.c)) * 40) * 200, 0.35, 2.3), dir = Math.sign(self.flux) || 1;
        for (let i = 0; i < N; i++) {
          if (!parcels[i] && due > 1) { due -= 1; parcels[i] = { x: rand.range(-0.85, 0.85), v: rand.range(0.7, 1.3), u: rand.range(-0.35, 0.35) * Math.min(1, deep), y: 1.4, dir }; }
          const q = parcels[i]; if (!q) { dots.hide(i); continue; }
          q.y -= q.v * dt * (q.y < 0 ? clamp(deep, 0.5, 1.6) : 1.5); if (q.y < 0) q.x += q.u * dt * 1.6;
          if (q.y < -deep) { parcels[i] = null; dots.hide(i); continue; }
          const y = q.dir > 0 ? q.y : 1.4 - deep - q.y; // backwards when the block is the warmer side
          dots.at(i, q.x, TOP + y, 0.06, clamp(Math.min((1.4 - q.y) * 5, (q.y + deep) * 4), 0, 1));
        }
        dots.mesh.count = N; dots.done();
      },
    };
    return self;
  };
  const wood = side(-2.1, () => MATTER.wood), other = side(2.1, () => MATTER[p.material]), both = [wood, other];
  // The two spoons the blocks stand for.
  const spoon = (thick, x) => { const g = s.sculpt([{ ball: [1.15, 0, 0], r: [0.42, 0.13, 0.3] }, { ball: [1.17, 0.14, 0], r: [0.36, 0.17, 0.245], cut: true, melt: 0.02 }, { limb: [[0.8, 0.0, 0], [0.4, 0.045, 0], [-0.5, 0.05, 0], [-1.15, 0.03, 0]], r: thick ? [0.075, 0.07, 0.085, 0.1] : [0.075, 0.055, 0.075, 0.125], flat: [1, thick ? 0.85 : 0.42, 1] }], 'wood', { cell: 0.032, melt: 0.1 }); g.position.set(x, 0.12, 1.35); g.rotation.y = 0.12; root.add(g); return g; };
  spoon(true, -2.3); const twin = spoon(false, 1.9);
  both.forEach((b, k) => { b.tag = s.label('', () => root.visible && [b.g.position.x + (k ? 1.15 : -1.15), TOP + 0.02 + lift, 0.05], { side: k ? 'right' : 'left', tone: 'hot', priority: 2 }); b.name = s.label('', () => root.visible && [b.g.position.x, 0.42, 0.05], { side: 'center', plain: true }); });
  s.anchor('left', () => root.visible && [-2.7, TOP - 0.12, 0.05]); s.anchor('right', () => root.visible && [2.7, TOP - 0.5, 0.05]);
  s.anchor('woodBlock', () => root.visible && [-2.9, 1.2, 0.05]); s.anchor('metalBlock', () => root.visible && [1.4, 1.2, 0.05]);
  let time = 0, lift = 1, on = true, hist = [], clock = 0;
  return {
    root,
    start() { time = 0; hist = []; clock = 1; lift = on ? 0.45 : 0.9; both.forEach((b) => b.reset()); twin.material = solidOf(other.mat, 'x'); wood.name.set(`wood, ${fmt(p.temp)} °C`); other.name.set(`${other.mat.name}, ${fmt(p.temp)} °C`); },
    down(v) { on = v; lift = v ? 0.45 : 0.9; },
    update(dt) {
      lift += clamp((on ? 0 : 0.9) - lift, -1.6 * dt, 1.6 * dt);
      const touching = on && lift <= 0.001;
      if (touching && time < 60) time += dt;
      both.forEach((b) => { b.finger.position.y = TOP + lift; b.step(dt, touching); b.draw(dt); });
      if ((clock += dt) < 0.1) return; clock = 0;
      if (touching && time < 20) hist.push([time, wood.contact, other.contact]);
      both.forEach((b) => b.tag.set(`skin ${fmt(b.contact)} °C`));
      s.read('t', touching ? `${fmt(time, 0)} s of touching (real time)` : 'Not touching yet');
      s.read('a', `Skin on wood ${fmt(wood.contact, 1)} °C, on ${other.mat.name} ${fmt(other.contact, 1)} °C`);
      s.read('b', `${fmt(Math.abs(wood.flux), 2)} and ${fmt(Math.abs(other.flux), 2)} W per cm²`);
      const feel = (b) => (Math.abs(b.contact - BODY) < 1.2 ? 'neutral' : b.contact > 45 ? 'burning hot' : b.contact > BODY ? 'warm' : b.contact < 25 ? 'cold' : 'mild');
      s.read('c', touching ? `Wood feels ${feel(wood)}, ${other.mat.name} feels ${feel(other)}` : `Both blocks are at ${fmt(p.temp)} °C`);
    },
    chart(ctx, w, h, c) {
      const lo = Math.min(p.temp, BODY) - 3, hi = Math.max(p.temp, BODY) + 3;
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 150, h: h - 36, xmax: 20, ymin: lo, ymax: hi, c, xlabel: 'seconds of touching', series: [{ data: hist.map((q) => [q[0], q[1]]), color: c.warn }, { data: hist.map((q) => [q[0], q[2]]), color: c.accent }, { data: [[0, p.temp], [20, p.temp]], color: c.muted, dash: [4, 5], width: 1 }] });
      label(ctx, `${fmt(hi - 3)} °C`, 38, my(hi - 3) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, `${fmt(lo + 3)} °C`, 38, my(lo + 3) + 4, { color: c.muted, size: 11, align: 'right' });
      const e = hist[hist.length - 1]; if (e) { label(ctx, 'skin on wood', mx(20) + 6, my(e[1]) + 4, { color: c.warn, size: 12 }); label(ctx, `skin on ${other.mat.name}`, mx(20) + 6, my(e[2]) + (Math.abs(my(e[1]) - my(e[2])) < 13 ? 17 : 4), { color: c.accent, size: 12 }); }
    },
  };
}

// ---------- 2. a vacuum flask ----------

// One unit is about 4 cm. Half a litre of tea; heat-loss figures (W/K) from standard formulas.
function flask(s) {
  const { p } = s, root = s.add(s.group()), X = -1.1, G = s.group(); G.position.x = X; root.add(G);
  const rand = s.rng(8), open = 0.9, mid = 0.32; // the wedge cut out of the front, in radians either side of `mid`
  const inner = smooth(s, [[0, 0.5], [0.72, 0.5], [0.92, 0.6], [0.95, 0.85], [0.95, 3.75], [0.88, 4.2], [0.62, 4.6], [0.52, 4.85], [0.52, 5.3]]), outer = smooth(s, [[0, 0.06], [1.22, 0.06], [1.39, 0.14], [1.42, 0.35], [1.42, 3.85], [1.34, 4.35], [0.98, 4.8], [0.74, 5.05], [0.7, 5.3]]);
  // Both walls have a thickness; the cut runs through them, bright like fresh metal.
  const from = mid + open, arc = Math.PI * 2 - 2 * open, shine = [], wall = (pr, d) => [...pr, ...[...pr].reverse().map(([x, y], i, a) => { const [ax, ay] = a[Math.max(0, i - 1)], [bx, by] = a[Math.min(a.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [Math.max(0, x + ((by - ay) / l) * d), y - ((bx - ax) / l) * d]; })];
  for (const [pr, d] of [[inner, 0.05], [outer, 0.07]]) { const g = sliced(s, wall(pr, d), 'steel', { from, arc, seg: 90, rough: 0.2, face: '#eef2f3' }); g.children[0].material = g.children[0].material.clone(); shine.push(g.children[0].material); G.add(g); }
  G.add(weld(s, s.group(s.lathe(smooth(s, [[0.5, 5.27], [0.5, 5.36], [0.62, 5.4], [0.76, 5.34], [0.78, 5.2], [0.74, 5.12]]), 'iron', { seg: 60 }), s.lathe([[0, -0.0], [1.44, 0], [1.47, 0.05], [1.47, 0.3], [1.43, 0.33]], 'accent', { rough: 0.4, seg: 80, from, arc }), s.cyl(1.44, 0.05, 'accent', { at: [0, 0.025, 0], rough: 0.4 }), ...[0, 1].map((i) => s.lathe([[1.425, 4.02 - i * 0.12], [1.445, 4.0 - i * 0.12], [1.425, 3.97 - i * 0.12]], 'accent', { from, arc, seg: 80 })))));
  G.add(s.lathe(smooth(s, [[0, 0.58], [0.66, 0.58], [0.84, 0.66], [0.87, 0.9], [0.87, 3.7], [0.84, 3.99], [0.88, 4.05], [0.8, 4.02], [0, 4.02]]), '#7b3f18', { rough: 0.1, seg: 70 }));
  // Stopper: a ribbed plug with a rubber ring, and a knob to turn it.
  const cork = weld(s, s.group(s.lathe([[0, -0.4], [0.4, -0.4], [0.44, -0.36], ...[0, 1, 2, 3].flatMap((i) => [[0.46, -0.3 + i * 0.13], [0.49, -0.26 + i * 0.13], [0.46, -0.22 + i * 0.13]]), [0.5, 0.34], [0, 0.34]], '#d9d3c4', { rough: 0.6 }), s.ring(0.47, 0.045, 'red', { at: [0, 0.24, 0], rot: [Math.PI / 2, 0, 0], rough: 0.8 }), s.lathe(smooth(s, [[0.0, 0.34], [0.6, 0.35], [0.66, 0.4], [0.66, 0.58], [0.58, 0.66], [0.3, 0.68], [0, 0.68]]), 'accent', { rough: 0.35 }), ...Array.from({ length: 18 }, (_, i) => s.box(0.03, 0.16, 0.05, 'accent', { r: 0.01, at: [Math.sin(i * 0.349) * 0.665, 0.49, Math.cos(i * 0.349) * 0.665], rot: [0, i * 0.349, 0], rough: 0.35 })))); G.add(cork); root.add(table(s, { w: 10.4, d: 4.8, h: 0.18 }));
  const mug = cup(s, { r: 0.75, h: 1.35, name: 'white', drink: 'brown' }); mug.position.set(2.7, 0, 0.3); root.add(mug);
  const tf = thermometer(s, { h: 3.4 }), tm = thermometer(s, { h: 3.4 }); tf.position.set(X - 2.15, 0.32, 0.2); tm.position.set(4.25, 0.32, 0); root.add(tf, tm, foot(s, 0.32, [X - 2.15, 0, 0.2]), foot(s, 0.32, [4.25, 0, 0]));
  const tagF = s.label('', () => root.visible && [X - 2.15, 3.85, 0.2], { side: 'top', tone: 'hot' }), tagM = s.label('', () => root.visible && [4.25, 3.85, 0], { side: 'top', tone: 'hot' });
  // Air molecules in the gap, drawn next to the two cut edges where you can look in.
  const N = 110, air = s.many('ball', N, 'faint', { r: 0.045, cast: false }); G.add(air.mesh);
  const mol = Array.from({ length: N }, (_, i) => ({ a: i % 2 ? from + rand() ** 2 * 0.5 : from + arc - rand() ** 2 * 0.5, r: rand.range(1, 1.36), y: rand.range(0.7, 4), vr: rand.pick([-1, 1]) * rand.range(0.6, 1.2), vy: rand.range(-0.6, 0.6), hot: rand() }));
  // Heat radiation: short dashes that leave the hot inner wall and may bounce back.
  const R = 44, rays = s.many('ball', R, 'orange', { r: 0.06, cast: false, plain: true }); G.add(rays.mesh);
  const ray = Array.from({ length: R }, (_, i) => ({ a: i % 2 ? from + 0.02 : from + arc - 0.02, y: 0.8 + ((i * 7) % R) / R * 3.1, r: 0.95 + rand() * 0.45, d: 1, wait: rand() * 2 }));
  const q = new s.THREE.Quaternion(), ax = new s.THREE.Vector3(1, 0, 0), dir = new s.THREE.Vector3();
  const V = 46, steam = s.many('ball', V, 'foam', { r: 0.18, opacity: 0.5, cast: false }); root.add(steam.mesh);
  const puff = Array.from({ length: V }, () => ({ t: rand() * 2.4, x: rand.gauss() * 0.3, z: rand.gauss() * 0.3 }));
  const hot = s.tone('hot'), cold = s.tone('cold'), mix = new s.THREE.Color();
  const edge = (r, y) => () => root.visible && [X + r * Math.sin(from), y, r * Math.cos(from) + 0.03];
  s.anchor('gap', edge(1.18, 2.6)); s.anchor('mirror', edge(0.95, 1.7)); s.anchor('stopper', () => root.visible && [X + 0.35, cork.position.y + 0.1, 0.45]); s.anchor('mug', () => root.visible && [2.7, 1.1, 0.8]); s.anchor('inside', () => root.visible && [X + 0.25, 2.9, 0.88]);
  let T = 90, M = 90, hours = 0, hist = [], clock = 0, up = 0;
  // Loss of the flask in W per degree: gap (air or vacuum) + radiation, in series with the room air outside, plus the neck.
  const loss = () => { const gap = p.vacuum ? 0.02 : 5.4, rad = p.silver ? 0.08 : 6.6; return 0.035 / (1 / (gap + rad) + 1 / 14) + (p.lid ? 0.017 : 0.22); };
  return {
    root,
    start() { T = M = 90; hours = 0; hist = [[0, 90, 90]]; clock = 1; },
    update(dt) {
      const dh = hours < 12 ? dt / 3 : 0; hours += dh;
      T += (20 - T) * (1 - Math.exp((-loss() * dh * 3600) / 2095)); M += (20 - M) * (1 - Math.exp(-dh / 0.75));
      up += ((p.lid ? 0 : 1) - up) * Math.min(1, dt * 5); cork.position.set(up * 1.5, 5.02 + up * 0.75, up * 0.3); cork.rotation.z = -up * 0.5;
      shine.forEach((m) => { m.color.copy(s.tone(p.silver ? 'steel' : 'glass')); m.metalness = p.silver ? (s.low ? 0.2 : 0.8) : 0; });
      const n = p.vacuum ? 0 : N;
      mol.forEach((o, i) => { if (i >= n) return air.hide(i); o.r += o.vr * dt; o.y += o.vy * dt; if (o.r < 1) { o.r = 1; o.vr = Math.abs(o.vr); o.hot = 1; } if (o.r > 1.37) { o.r = 1.37; o.vr = -Math.abs(o.vr); o.hot = 0; } if (o.y < 0.7 || o.y > 4) { o.y = clamp(o.y, 0.7, 4); o.vy *= -1; } air.at(i, o.r * Math.sin(o.a), o.y, o.r * Math.cos(o.a)); air.tint(i, mix.lerpColors(cold, hot, o.hot)); return null; });
      air.done();
      const warm = clamp((T - 20) / 70, 0, 1);
      ray.forEach((o, i) => {
        if (o.wait > 0) { o.wait -= dt; rays.hide(i); return; }
        o.r += o.d * dt * 0.9;
        if (o.d > 0 && p.silver && o.r > 1.36) o.d = -1; // the mirror turns it round
        if ((o.d < 0 && o.r < 0.96) || o.r > 2.3) { o.r = 0.96; o.d = 1; o.wait = rand() * 1.4 + (1 - warm) * 4; }
        dir.set(Math.sin(o.a), 0, Math.cos(o.a)); q.setFromUnitVectors(ax, dir);
        rays.turn(i, o.r * dir.x, o.y, o.r * dir.z, [2, 0.6, 0.6].map((k) => k * clamp((2.3 - o.r) * 3, 0, 1)), q);
      });
      rays.done();
      puff.forEach((o, i) => { o.t += dt; if (o.t > 2.4) { o.t = 0; o.x = rand.gauss() * 0.25; o.z = rand.gauss() * 0.25; } const fromMug = i % 2, k = fromMug ? (M - 20) / 70 : up * warm, y = (fromMug ? 1.2 : 5.35) + o.t * 0.55; steam.at(i, (fromMug ? 2.7 : X) + o.x * (fromMug ? 1.2 : 0.8) + Math.sin(o.t * 3 + i) * 0.06, y, (fromMug ? 0.3 : 0) + o.z, k * Math.sin((o.t / 2.4) * Math.PI)); });
      steam.done();
      tf.set(T / 100); tm.set(M / 100);
      if ((clock += dt) < 0.1) return; clock = 0;
      if (dh) hist.push([hours, T, M]);
      tagF.set(`flask ${fmt(T)} °C`); tagM.set(`mug ${fmt(M)} °C`);
      s.read('t', `${fmt(hours, 1)} hours`); s.read('a', `Flask ${fmt(T)} °C, mug ${fmt(M)} °C`); s.read('b', `The flask loses ${fmt(loss() * (T - 20), 1)} W`);
      s.read('c', p.vacuum && p.silver && p.lid ? 'All three ways out are blocked' : [!p.vacuum && 'air carries heat across the gap', !p.silver && 'heat rays pass between the walls', !p.lid && 'steam escapes at the top'].filter(Boolean).join(', '));
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 120, h: h - 36, xmax: 12, ymin: 0, ymax: 100, c, xlabel: 'hours', series: [{ data: hist.map((k) => [k[0], k[1]]), color: c.hot }, { data: hist.map((k) => [k[0], k[2]]), color: c.muted, dash: [5, 4] }] });
      label(ctx, '100 °C', 38, my(100) + 8, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0 °C', 38, my(0) + 4, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'flask', mx(12) + 6, my(T) + 4, { color: c.hot }); label(ctx, 'mug', mx(12) + 6, my(M) + (Math.abs(my(T) - my(M)) < 13 ? 17 : 4), { color: c.muted });
    },
  };
}

// ---------- 3. wind ----------

// One unit is half a metre. Air parcels flow round the body as an ideal fluid round a post; the warm
// layer next to the skin (really millimetres thin) is drawn much thicker.
function windy(s) {
  const { p } = s, root = s.add(s.group()), rand = s.rng(6);
  root.add(s.cyl(4.7, 0.16, 'grass', { at: [0, -0.08, 0], seg: 90 })); const oak = tree(s, { h: 3, seed: 5 }); oak.position.set(3.0, 0, -2.9); root.add(oak);
  const who = person(s, { h: 3.4, shirt: 'teal', skin: '#e0ab86' }); who.rotation.y = 0.55; root.add(who);
  const skin = who.joints.head.children[0].material, base = s.tone('skin'), numb = s.tone('blue'), flush = s.tone('red');
  who.pose({ lArm: [0.15, 0, 0.16], rArm: [0.15, 0, -0.16] });
  // Padded jacket with a hood, pulled over the same person.
  const jacket = s.group(s.sculpt([
    { limb: [[0, 1.66, 0.0], [0, 2.1, 0.01], [0, 2.62, 0]], r: [0.4, 0.38, 0.4], flat: [1, 0.8, 0.68] }, { limb: [[-0.34, 2.72, 0], [0.34, 2.72, 0]], r: 0.16 }, { limb: [[0, 2.7, 0], [0, 2.95, 0.02]], r: [0.24, 0.2] },
    ...[-1, 1].flatMap((k) => [{ limb: [[0.42 * k, 2.68, 0], [0.54 * k, 2.24, 0.03], [0.6 * k, 1.74, 0.14]], r: [0.165, 0.145, 0.12] }]),
    { ball: [0, 3.2, -0.04], r: [0.295, 0.375, 0.32], melt: 0.12 }, { ball: [0, 3.15, 0.26], r: [0.2, 0.26, 0.3], cut: true, melt: 0.03 }, { ball: [0, 3.13, 0.02], r: [0.235, 0.27, 0.24], cut: true, melt: 0.02 }, { ball: [0, 1.3, 0], r: [0.5, 0.2, 0.4], cut: true, melt: 0.04 },
  ], 'orange', { cell: 0.038, melt: 0.1, tex: 'fabric', texSize: 0.35, rough: 0.8 }), s.box(0.03, 1.25, 0.02, 'black', { at: [0, 2.15, 0.292], r: 0.005 }), ...[-1, 1].flatMap((k) => [s.box(0.2, 0.025, 0.02, 'black', { at: [0.2 * k, 1.98, 0.255], rot: [0, 0.35 * k, -0.35 * k], r: 0.005 }), s.tube([[0.07 * k, 2.86, 0.23], [0.075 * k, 2.72, 0.285], [0.07 * k, 2.6, 0.3]], 0.009, 'white')])); jacket.rotation.y = 0.55; root.add(jacket);
  const halo = s.lathe(smooth(s, [[0.3, 0], [0.33, 0.5], [0.42, 1.3], [0.6, 1.8], [0.63, 2.4], [0.5, 2.8], [0.37, 3.1], [0.29, 3.4], [0.15, 3.55], [0, 3.58]], 8), 'orange', { opacity: 0.2, cast: false, plain: true, side: undefined, seg: 72 }); halo.material = halo.material.clone(); root.add(halo);
  // Weather post: a board with a small roof. A tree stump with its rings carries the bottle.
  const post = weld(s, s.group(s.cyl(0.06, 1.2, 'darkwood', { at: [0, 0.6, -0.14] }), s.box(0.5, 1.8, 0.07, 'white', { r: 0.02, at: [0, 1.76, -0.12] }), ...[-1, 1].map((k) => s.box(0.42, 0.05, 0.42, 'darkwood', { at: [0.17 * k, 2.74, 0], rot: [0, 0, -0.42 * k] })))), th = thermometer(s, { h: 1.6 }); th.position.y = 0.95; post.add(th); post.position.set(2.75, 0, 0.35); root.add(post);
  const stump = weld(s, s.group(s.lathe(smooth(s, [[0.62, 0], [0.5, 0.06], [0.42, 0.2], [0.4, 0.44], [0.42, 0.53], [0.38, 0.545]]), 'bark', { texSize: 0.7, tex: 'bark' }), s.cyl(0.39, 0.03, 'wood', { at: [0, 0.535, 0] }), ...[0.06, 0.12, 0.17, 0.23, 0.28, 0.33].map((r) => s.ring(r, 0.006, 'darkwood', { at: [0.01, 0.55, 0], rot: [Math.PI / 2, 0, 0], cast: false })), ...[0.4, 2.3, 4.4].map((a) => s.loft([{ at: [Math.cos(a) * 0.36, 0.2, Math.sin(a) * 0.36], r: 0.12 }, { at: [Math.cos(a) * 0.6, 0.05, Math.sin(a) * 0.6], r: 0.08 }, { at: [Math.cos(a) * 0.82, -0.03, Math.sin(a) * 0.82], r: 0.03 }], 'bark', { texSize: 0.7 })))); stump.position.set(1.75, 0, 1.05); root.add(stump);
  const bottle = vessel(s, { kind: 'bottle', r: 0.2, h: 0.85, level: 0.62 }); bottle.position.set(1.75, 0.55, 1.05); root.add(bottle);
  const tagA = s.label('', () => root.visible && [2.75, 2.65, 0.35], { side: 'top', tone: 'cold' }), tagB = s.label('', () => root.visible && [1.75, 0.62, 1.25], { side: 'bottom', tone: 'cold' }), tagS = s.label('', () => root.visible && [0.3, 3.2, 0.3], { side: 'right', tone: 'hot' });
  const N = 520, dots = s.many('ball', N, 'sky', { r: 0.045, cast: false }); root.add(dots.mesh);
  const fresh = (o, x) => { o.x = x; o.y = rand.range(0.1, 4.2); o.z = rand.gauss() * 0.75; o.q = 0; o.life = rand.range(3, 9); return o; };
  const P = Array.from({ length: N }, () => fresh({}, rand.range(-4.5, 4.5)));
  const gusts = [[1.1, 1.2], [2.3, -0.6], [3.5, 0.6]].map(([y, z]) => { const a = s.arrow('physics', { r: 0.05 }); root.add(a); return [a, y, z]; });
  s.label('wind', () => root.visible && p.wind > 2 && [-4.3, 3.5, 0.6], { side: 'top', plain: true });
  const cold = s.tone('blue'), hot = s.tone('hot'), mix = new s.THREE.Color();
  // Heat transfer from a face-sized cylinder (Hilpert-type fit) and the body's own resistance behind the skin.
  const film = (v) => { const Re = (v * 0.67 * 0.18) / 1.35e-5; return Math.max(4, ((0.4 * Math.sqrt(Re) + 0.06 * Re ** 0.667) * 0.872 * 0.024) / 0.18) + 4.5; };
  const local = () => (p.wind / 3.6) * (p.coat ? 0.06 : 1);
  const settle = () => { const Ro = 1 / film(local()), k = Ro / (Ro + 0.091); return p.air + (38 - p.air) * k; };
  let skinT = 24, water = 20, thick = 1, mins = 0, hist = [], clock = 0;
  s.anchor('layer', () => root.visible && [-0.5 - thick * 0.1, 2.3, 0.35]); s.anchor('cheek', () => root.visible && [0.14, 3.02, 0.26]); s.anchor('thermometer', () => root.visible && [2.75, 1.75, 0.4]); s.anchor('bottle', () => root.visible && [1.75, 0.95, 1.2]); s.anchor('jacket', () => root.visible && p.coat && [0.3, 2.2, 0.5]);
  return {
    root,
    start() { skinT = settle(); water = 20; mins = 0; hist = []; clock = 1; },
    update(dt, t) {
      mins += dt * 2; // one second here is two minutes
      const v = local(), h = film(v), U = p.wind * 0.12;
      skinT += (settle() - skinT) * (1 - Math.exp((-dt * 2) / (h > 15 ? 5 : 9)));
      const hb = (film(p.wind / 3.6) * 0.045 * 120) / 2095; water += (p.air - water) * (1 - Math.exp(-dt * hb));
      thick += (clamp(9 / h, 0.12, 1.1) - thick) * Math.min(1, dt * 2.5);
      const grow = 1 + thick * 0.75; halo.scale.set(grow, 1 + thick * 0.05, grow); halo.position.x = (1 - thick) * 0.05 * Math.min(1, U); halo.material.opacity = 0.07 + 0.22 * thick;
      jacket.visible = p.coat; skin.color.copy(base).lerp(skinT < 20 ? numb : flush, clamp((20 - skinT) / 45, 0, 0.35));
      const R0 = p.coat ? 0.62 : 0.5;
      P.forEach((o, i) => {
        const r2 = Math.max(0.05, o.x * o.x + o.z * o.z), r = Math.sqrt(r2), body = o.y < 3.5 ? (o.y > 1.55 && o.y < 2.8 ? R0 : 0.34) : 0, k = (body * body) / (r2 * r2);
        let vx = U * (1 - k * (o.x * o.x - o.z * o.z)), vz = -2 * U * k * o.x * o.z;
        if (o.x > 0 && r < 2.4 && Math.abs(o.z) < body) { vx *= 0.35; vz += Math.sin(t * 5 + i) * U * 0.25; } // eddies behind the body
        const near = body && r < body + 0.12 + 0.35 * thick;
        o.q += ((near && !(p.coat && o.y > 1.5) ? 1 : 0) - o.q) * Math.min(1, dt * (near ? 2.6 : U > 1 ? 0.7 : 0.45));
        o.x += (vx + rand.gauss() * 0.25) * dt; o.z += (vz + rand.gauss() * 0.25) * dt; o.y += (rand.gauss() * 0.25 + o.q * 0.55) * dt;
        const rr = Math.hypot(o.x, o.z); if (body && rr < body) { o.x *= body / rr; o.z *= body / rr; }
        o.life -= dt; if (o.x > 4.5 || o.y > 4.6 || (U < 0.3 && o.life < 0)) { fresh(o, U < 0.3 ? rand.range(-4.5, 4.5) : -4.5 - rand() * 0.4); if (U < 0.3 && rand() < 0.45) { const a = rand() * 6.28; o.x = Math.cos(a) * 0.75; o.z = Math.sin(a) * 0.75; o.y = rand.range(0.2, 3.2); } }
        if (o.y < 0.06) o.y = 0.06;
        dots.at(i, o.x, o.y, o.z, 1 + o.q * 0.5); dots.tint(i, mix.lerpColors(cold, hot, o.q));
      });
      dots.done(); th.set((p.air + 30) / 60);
      gusts.forEach(([a, y, z]) => a.set([-4.5, y, z], [-4.5 + p.wind * 0.045, y, z]));
      if ((clock += dt) < 0.1) return; clock = 0;
      hist.push([mins, skinT, water]); if (hist.length > 500) hist.shift();
      const V = p.wind ** 0.16, chill = p.air <= 10 && p.wind >= 5 ? 13.12 + 0.6215 * p.air - 11.37 * V + 0.3965 * p.air * V : null;
      tagA.set(`air ${fmt(p.air)} °C`); tagB.set(`water ${fmt(water)} °C`); tagS.set(`cheek ${fmt(skinT)} °C`);
      s.read('t', `${fmt(mins)} minutes`); s.read('a', `Air ${fmt(p.air)} °C, bare cheek ${fmt(skinT)} °C`); s.read('b', `Bare skin loses ${fmt((h * (skinT - p.air)) / 100, 1)} W per 10 × 10 cm`);
      s.read('c', p.coat ? 'The jacket keeps a layer of still air' : chill === null ? (p.wind < 5 ? 'Hardly any wind: the warm layer stays' : 'Too mild for a wind-chill figure') : `Feels like ${fmt(chill)} °C without wind`);
    },
    chart(ctx, w, h, c) {
      const x1 = Math.max(40, mins), x0 = Math.max(0, x1 - 40), lo = Math.min(0, p.air - 3), { mx, my } = plot(ctx, { x: 44, y: 12, w: w - 150, h: h - 36, xmin: x0, xmax: x1, ymin: lo, ymax: 35, c, xlabel: 'minutes', series: [{ data: hist.filter((k) => k[0] >= x0).map((k) => [k[0], k[1]]), color: c.hot }, { data: hist.filter((k) => k[0] >= x0).map((k) => [k[0], Math.min(35, k[2])]), color: c.cold }, { data: [[x0, p.air], [x1, p.air]], color: c.muted, dash: [4, 5], width: 1 }] });
      label(ctx, '30 °C', 38, my(30) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0 °C', 38, my(0) + 4, { color: c.muted, size: 11, align: 'right' });
      const a = my(skinT), b = my(water), d = my(p.air); label(ctx, 'bare cheek', mx(x1) + 6, a + 4, { color: c.hot }); label(ctx, 'bottle of water', mx(x1) + 6, Math.abs(a - b) < 13 ? a + 18 : b + 4, { color: c.cold }); if (Math.abs(b - d) > 13 && Math.abs(a - d) > 13) label(ctx, 'air', mx(x1) + 6, d + 4, { color: c.muted });
    },
  };
}
