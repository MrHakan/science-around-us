// Light as a wave. Slits a few thousandths of a millimetre wide with the wave behind them (every point of a slit sends
// out a round wave: Huygens), the same slits with single photons, a CD whose tracks split light (d · sin α = m · λ), and
// glare on water with a polarising filter (Fresnel's formulas, n = 1.333). In the tank 1 unit = 2 µm.
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { fish, sun, table, water } from '../sim/props.js';

const PI = Math.PI, RAD = PI / 180, UM = 2, FAR = 5, HALF = 3.3; // tank: slits to screen, half its width (units)
const DISC = { cd: { label: 'CD', d: 1600, pit: 0.5 }, dvd: { label: 'DVD', d: 740, pit: 0.32 }, blu: { label: 'Blu-ray', d: 320, pit: 0.13 } };
/** Shares of light thrown back by water for light that swings level (s) and upright (p). */
const mirror = (deg) => { const a = deg * RAD, c = Math.cos(a), t = Math.sqrt(1 - (Math.sin(a) / 1.333) ** 2), s = ((c - 1.333 * t) / (c + 1.333 * t)) ** 2, p = ((t - 1.333 * c) / (t + 1.333 * c)) ** 2; return { s, p }; };

export default {
  id: 'wave-optics',
  label: 'Light waves spreading behind two narrow slits and making bright and dark stripes on a screen',
  shadow: 7,
  camera: { under: false },
  views: {
    home: { from: [3.4, 6.2, 10.4], at: [0, 0.75, -0.1] },
    above: { from: [0, 10.2, 6.6], at: [0, 0.4, -0.75] },
    screen: { from: [1.4, 2.7, 5.4], at: [0, 1.15, -2.8] },
    one: { from: [2.6, 4.2, 9.6], at: [0, 1.15, -0.4] },
    disc: { from: [0.4, 4.6, 10.6], at: [0, 1.6, 0] },
    shine: { from: [-2.4, 3.4, 6], at: [-2.2, 1.65, 0] },
    tracks: { from: [3.2, 4.1, 7.4], at: [2.7, 1.5, 0] },
    glare: { from: [5.6, 3.9, 12.2], at: [-0.55, 1.75, 0] },
    filter: { from: [6.2, 3.7, 6.2], at: [2, 2.35, 0] },
    pond: { from: [-1.9, 3.8, 5.8], at: [-4.3, 3, -1.6] },
  },
  params: {
    mode: { label: 'Show', value: 'slits', options: [{ value: 'slits', label: 'Waves behind slits', view: 'home' }, { value: 'one', label: 'One photon at a time' }, { value: 'disc', label: 'CD' }, { value: 'glare', label: 'Glare on water' }] },
    count: { label: 'Slits', value: 2, options: [{ value: 1, label: 'One' }, { value: 2, label: 'Two' }, { value: 4, label: 'Four' }], when: (p) => p.mode === 'slits' },
    nm: { label: 'Colour (wavelength)', min: 420, max: 680, step: 5, value: 650, unit: 'nm', when: (p) => p.mode === 'slits' },
    apart: { label: 'Distance between slits', min: 1.2, max: 3, step: 0.1, value: 2, unit: 'µm', digits: 1, when: (p) => p.mode === 'slits' && p.count > 1 },
    wide: { label: 'Width of a slit', min: 0.3, max: 2, step: 0.1, value: 0.5, unit: 'µm', digits: 1, when: (p) => p.mode === 'slits' },
    rate: { label: 'Photons per second', min: 1, max: 200, step: 1, value: 4, when: (p) => p.mode === 'one' },
    watch: { label: 'Detector at the slits', value: false, when: (p) => p.mode === 'one' },
    track: { label: 'Disc', value: 'cd', options: Object.entries(DISC).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'disc' },
    lamp: { label: 'Move the lamp', min: -60, max: 60, step: 1, value: -25, unit: '°', when: (p) => p.mode === 'disc' },
    tilt: { label: 'Tilt the disc', min: 0, max: 60, step: 1, value: 38, unit: '°', when: (p) => p.mode === 'disc' },
    look: { label: 'Light hits the water at', min: 0, max: 85, step: 1, value: 53, unit: '°', when: (p) => p.mode === 'glare' },
    filter: { label: 'Polarising sunglasses', value: false, when: (p) => p.mode === 'glare' },
    turn: { label: 'Turn the filter', min: 0, max: 90, step: 1, value: 0, unit: '°', when: (p) => p.mode === 'glare' && p.filter },
  },
  actions: { clear: 'Clear the screen', reset: 'Reset' },
  readouts: { a: { slits: 'Set-up', one: 'Set-up', disc: 'The disc', glare: 'Sunglasses' }, b: { slits: 'Angle', one: 'Angle', disc: 'The colours', glare: 'You look at' }, c: { slits: 'Light', one: 'Light', disc: 'Light', glare: 'Thrown back' }, d: { slits: 'On a wall', one: 'Count', disc: 'Tracks', glare: 'Glare removed' }, e: 'What happens' },
  notes: {
    slit: { title: 'Slit', text: 'About as narrow as light waves are long. Light does not go straight on behind it. It spreads like a wave behind a harbour gap.' },
    stripe: { title: 'Stripes', text: 'Bright where the waves from all slits arrive in step. Dark where crest meets trough and they cancel.' },
    dot: { title: 'One photon, one dot', text: 'Light always arrives in whole portions, at one spot. Where the next one lands cannot be known.' },
    rainbow: { title: 'Rainbow', text: 'There is no dye on the disc. Its fine tracks send every colour off at an angle of its own.' },
    pits: { title: 'Tracks', text: 'Rows of tiny pits hold the data. On a CD the rows lie 1.6 thousandths of a millimetre apart.' },
    level: { title: 'Thrown back by the water', text: 'The arrows show how the light swings. After the water, most of it swings level with the surface.' },
    glass: { title: 'Polarising filter', text: 'The lines stand for its long molecules, drawn far too large. They swallow light that swings along them. Light that swings across them passes.' },
  },
  anchors: ['middle', 'dark', 'source', 'detector', 'fan', 'white', 'seen', 'bounce', 'eye'],
  chart: { height: 150, label: 'Brightness along the screen, angle of each colour, or share of light thrown back by water' },

  build(s) {
    const { p } = s, box = tank(s), scenes = { slits: box, one: box, disc: disc(s), glare: glare(s) };
    s.ground(-0.18);
    const redo = (...m) => () => { if (m.includes(p.mode)) scenes[m[0]].refresh(); };
    return {
      on: {
        mode(v) { for (const m of new Set(Object.values(scenes))) m.root.visible = m === scenes[v]; scenes[v].refresh(); },
        count: redo('slits', 'one'), nm: redo('slits', 'one'), apart: redo('slits', 'one'), wide: redo('slits', 'one'), watch: redo('slits', 'one'), track: redo('disc'), lamp: redo('disc'), tilt: redo('disc'), look: redo('glare'), filter: redo('glare'), turn: redo('glare'),
      },
      act: {
        clear() { s.set('mode', 'one'); box.clear(); },
        reset() { const back = { slits: { count: 2, nm: 650, apart: 2, wide: 0.5 }, one: { rate: 4, watch: false }, disc: { track: 'cd', lamp: -25, tilt: 38 }, glare: { look: 53, filter: false, turn: 0 } }[p.mode]; for (const [k, v] of Object.entries(back)) s.set(k, v); if (p.mode === 'one') box.clear(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

/** Joins the parts of a group that never move: one mesh per material. */
function bake(s, g) {
  const lots = new Map(), { THREE } = s;
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const q = o.geometry.clone().applyMatrix4(o.matrixWorld), key = `${o.material.uuid}${o.castShadow}`;
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    if (!lots.has(key)) lots.set(key, { m: o, list: [] });
    lots.get(key).list.push(q.index ? q.toNonIndexed() : q);
  });
  const out = s.group();
  for (const { m, list } of lots.values()) { const q = new THREE.Mesh(THREE.mergeGeometries(list), m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; out.add(q); }
  return out;
}
const scene = (s) => { const root = s.add(s.group()); root.visible = false; return { root, tag: (text, at, o) => s.label(text, () => root.visible && at(), o), pin: (name, at) => s.anchor(name, () => root.visible && at()) }; };
const hue = (s, nm) => new s.THREE.Color(wavelengthToRGB(nm).replace(/,1\)$/, ')').replace('rgba', 'rgb'));
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
const trace = (ctx, pts, col, width = 2.4) => { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };

// ---------- 1 and 2. waves and photons behind slits ----------

function tank(s) {
  const { p, THREE, TSL: T } = s, { root, tag, pin } = scene(s), ZS = 2.3, ZW = ZS - FAR, MAX = 12, Y = 0.34; // twelve sources of round waves, shared out among the slits
  root.add(table(s, { w: 9.2, d: 9, h: 0.18, name: 'darkwood' }));
  const still = s.group(s.box(HALF * 2 + 0.24, 0.26, 0.12, 'iron', { at: [0, 0.13, ZW - 0.02] }), s.box(HALF * 2, 0.06, FAR, 'night', { r: 0, at: [0, 0.2, ZS - FAR / 2] })); for (const k of [-1, 1]) still.add(s.box(0.12, 0.44, FAR + 0.1, 'iron', { r: 0.02, at: [k * (HALF + 0.06), 0.22, ZS - FAR / 2] }), s.box(0.16, 2.5, 0.2, 'iron', { at: [k * (HALF + 0.1), 1.25, ZW - 0.1] }));
  still.add(s.box(HALF * 2 + 0.36, 0.14, 0.2, 'iron', { at: [0, 2.5, ZW - 0.1] })); root.add(bake(s, still));
  // The source, a laser in its case.
  const laser = s.group(s.box(0.85, 0.7, 1.35, 'black', { r: 0.07, at: [0, 0.4, 0.1] }), s.cyl(0.2, 0.16, 'steel', { rot: [PI / 2, 0, 0], at: [0, 0.42, -0.62] }), s.cyl(0.1, 0.1, 'orange', { at: [0.2, 0.77, 0.3] })); for (let i = 0; i < 5; i++) laser.add(s.box(0.6, 0.02, 0.05, 'grey', { r: 0, at: [-0.02, 0.755, 0.1 + i * 0.1 - 0.35] })); laser.position.set(0, 0, 4.05); root.add(bake(s, laser));
  const beam = s.box(1, 0.03, 1, 'red', { r: 0, plain: true, opacity: 0.55, cast: false }); beam.material = beam.material.clone(); root.add(beam);
  // The plate: solid pieces with the slits between them.
  const plate = s.many(new THREE.BoxGeometry(1, 1.05, 0.1), 5, 'zinc', { metal: 0.5, rough: 0.4 }); root.add(plate.mesh);
  // The wave, worked out for every pixel: one round wave from each of up to twelve points in the slits.
  const xs = Array.from({ length: MAX }, () => T.uniform(0)), ws = Array.from({ length: MAX }, () => T.uniform(0)), kk = T.uniform(20), ph = T.uniform(0), tint = T.uniform(new THREE.Color('#ff3b20')), gain = T.uniform(1), live = T.uniform(1);
  const at = T.positionLocal.xz, dz = T.float(ZS).sub(at.y); let re = T.float(0), im = T.float(0);
  for (let i = 0; i < MAX; i++) { const r = T.sqrt(at.x.sub(xs[i]).mul(at.x.sub(xs[i])).add(dz.mul(dz))).add(0.02), a = ws[i].div(T.sqrt(r.add(0.12))), q = r.mul(kk); re = re.add(a.mul(T.cos(q))); im = im.add(a.mul(T.sin(q))); }
  const RE = re.toVar(), IM = im.toVar(), swing = RE.mul(T.cos(ph)).add(IM.mul(T.sin(ph))).mul(gain), size = T.sqrt(RE.mul(RE).add(IM.mul(IM))).mul(gain), m = new THREE.MeshBasicNodeMaterial();
  m.colorNode = T.mix(T.color('#10182c'), T.mix(tint, T.vec3(1), T.smoothstep(0.75, 1.5, swing).mul(0.55)), T.clamp(swing.mul(0.62).add(size.mul(0.36)), 0, 1).mul(live));
  const flat = new THREE.PlaneGeometry(HALF * 2, FAR); flat.rotateX(-PI / 2); flat.translate(0, 0, ZS - FAR / 2); const field = new THREE.Mesh(flat, m); field.position.y = Y; root.add(field);
  // Screen with the brightness that these waves add up to.
  const SN = 512, el = new Float32Array(SN); let paint = null; const wall = s.paint(SN, 32, (c) => { paint = c; }), board = s.textured(new THREE.PlaneGeometry(HALF * 2, 2.05), wall, { plain: true }); board.position.set(0, 1.42, ZW + 0.02); root.add(board);
  const LIMIT = s.low ? 1200 : 3600, hits = s.many(new THREE.SphereGeometry(0.026, 6, 4), LIMIT, '#ffd9a0', { cast: false, plain: true }); root.add(hits.mesh); const bins = new Float32Array(66), rand = s.rng(21);
  const rings = [0, 1].map(() => { const g = s.mesh(new THREE.TorusGeometry(1, 0.012, 6, 60, 1.1).rotateZ((PI - 1.1) / 2), 'sun', { rot: [-PI / 2, 0, 0], plain: true, opacity: 0.8, cast: false }); g.material = g.material.clone(); root.add(g); return g; }), bead = s.ball(0.07, 'sun', { plain: true, cast: false }); root.add(bead);
  const eyes = s.group(...[-1, 1].map((k) => s.group(s.box(0.26, 0.3, 0.26, 'green', { r: 0.05 }), s.cyl(0.08, 0.1, 'black', { rot: [PI / 2, 0, 0], at: [0, 0, 0.15] }), s.cyl(0.03, 1.1, 'steel', { at: [0, -0.6, 0] }))));  root.add(eyes); const lit = [0, 1].map(() => { const g = s.glow('good', 0.9, { opacity: 0 }); root.add(g); return g; });
  let slits = [], cdf = null, n = 0, owed = 0, fly = 0, clock = 0, peak = 1, next = 0, went = 0, per = 6;
  const single = () => p.mode === 'one', now = () => (single() ? { N: 2, nm: 650, d: 2, a: 0.5 } : { N: p.count, nm: p.nm, d: p.apart, a: Math.min(p.wide, p.count > 1 ? p.apart - 0.3 : 2) });
  const wave = (x, z, list, k) => { let a = 0, b = 0; for (const x0 of list) for (let j = 0; j < per; j++) { const r = Math.hypot(x - x0.at + ((j - (per - 1) / 2) / per) * x0.w, z), q = 1 / Math.sqrt(r + 0.12); a += q * Math.cos(k * r); b += q * Math.sin(k * r); } return a * a + b * b; };
  const spot = (order) => { const q = now(), sin = (order * q.nm) / 1000 / q.d; return sin < 0.6 ? FAR * Math.tan(Math.asin(sin)) : null; };
  pin('slit', () => [slits[0]?.at ?? 0, 0.75, ZS + 0.1]); pin('stripe', () => [q1() ?? 0, 1.95, ZW + 0.05]); pin('middle', () => [0, 1.2, ZW + 0.05]); pin('dark', () => { const v = spot(0.5); return v ? [v, 1.1, ZW + 0.05] : [0.6, 1.1, ZW + 0.05]; }); pin('source', () => [0, 0.8, 4]); pin('detector', () => p.watch && single() && [slits[1].at + 0.3, 1.45, ZS]); pin('dot', () => single() && n > 0 && [lastHit.x, lastHit.y, ZW + 0.06]);
  const q1 = () => (now().N > 1 ? spot(1) : 0), lastHit = { x: 0, y: 1.4 };
  tag('laser', () => [0, 0.86, 4.2], { side: 'top', plain: true }); tag('screen', () => [HALF, 2.62, ZW], { side: 'top', plain: true });
  const api = {
    root,
    clear() { n = 0; owed = 0; bins.fill(0); hits.show(0); hits.done(); },
    refresh() {
      const q = now(), k = (2 * PI * UM) / (q.nm / 1000), w = q.a / UM, one = single(); slits = Array.from({ length: q.N }, (_, i) => ({ at: ((i - (q.N - 1) / 2) * q.d) / UM, w }));
      per = MAX / q.N; for (let i = 0; i < MAX; i++) { const o = slits[Math.floor(i / per)]; xs[i].value = o.at + ((i % per - (per - 1) / 2) / per) * o.w; ws[i].value = 1 / per / Math.sqrt(q.N); } kk.value = k; gain.value = 1.35; const col = hue(s, q.nm); tint.value.copy(col); beam.material.color.copy(col);
      const edges = [-HALF - 0.05]; for (const o of slits) edges.push(o.at - o.w / 2, o.at + o.w / 2); edges.push(HALF + 0.05); for (let i = 0; i < 5; i++) { const a = edges[i * 2], b = edges[i * 2 + 1]; if (b === undefined) plate.hide(i); else plate.turn(i, (a + b) / 2, 0.55, ZS + 0.05, [Math.max(0.01, b - a), 1, 1], new THREE.Quaternion()); } plate.done(); beam.scale.set(Math.min(6, (q.N - 1) * q.d / UM + 1.3), 1, 1.05); beam.position.set(0, 0.42, ZS + 0.62);
      // Brightness on the screen: with a detector at the slits the two ways no longer add up as waves.
      peak = 0; for (let i = 0; i < SN; i++) { const x = ((i + 0.5) / SN - 0.5) * 2 * HALF; el[i] = one && p.watch ? slits.reduce((a, o) => a + wave(x, FAR, [o], k), 0) : wave(x, FAR, slits, k); peak = Math.max(peak, el[i]); }
      const img = paint.createImageData(SN, 32); for (let i = 0; i < SN; i++) { const v = one ? 0.02 : Math.min(1, (el[i] / peak) ** 0.62); for (let y = 0; y < 32; y++) { const j = (y * SN + i) * 4, f = v * Math.min(1, Math.min(y, 31 - y) / 5 + 0.25), lift = Math.max(0, f - 0.7) * 0.9; img.data[j] = 14 + (Math.min(1, col.r ** (1 / 2.2) + lift) * 255 - 14) * f; img.data[j + 1] = 18 + (Math.min(1, col.g ** (1 / 2.2) + lift) * 255 - 18) * f; img.data[j + 2] = 30 + (Math.min(1, col.b ** (1 / 2.2) + lift) * 255 - 30) * f; img.data[j + 3] = 255; } } paint.putImageData(img, 0, 0); wall.needsUpdate = true;
      cdf = new Float32Array(SN); let sum = 0; for (let i = 0; i < SN; i++) cdf[i] = sum += el[i]; for (let i = 0; i < SN; i++) cdf[i] /= sum;
      hits.mesh.visible = one; live.value = one ? 0.1 : 1; beam.visible = !one; eyes.visible = one && p.watch; eyes.children.forEach((g, i) => { g.position.set(slits[i % slits.length].at + (i ? 0.3 : -0.3), 1.34, ZS - 0.12); }); if (one) api.clear(); fly = 0; rings.forEach((r) => { r.visible = false; }); bead.visible = false;
    },
    update(dt) {
      ph.value = (ph.value + dt * 5.2) % (2 * PI); const one = single(); lit.forEach((g) => { g.material.opacity *= Math.exp(-dt * 6); });
      if (one) {
        owed += dt * p.rate; let k = 0; while (owed >= 1 && n < LIMIT && k++ < 40) { owed -= 1; const u = rand(); let a = 0, b = SN - 1; while (a < b) { const c = (a + b) >> 1; if (cdf[c] < u) a = c + 1; else b = c; } lastHit.x = ((a + rand()) / SN - 0.5) * 2 * HALF; lastHit.y = clamp(1.42 + rand.gauss() * 0.42, 0.5, 2.36); hits.at(n, lastHit.x, lastHit.y, ZW + 0.05); bins[Math.min(65, Math.floor((lastHit.x / HALF + 1) * 33))] += 1; n += 1; next = 1; went = rand() < 0.5 ? 0 : 1; if (p.watch) { lit[went].position.set(slits[went].at + (went ? 0.3 : -0.3), 1.36, ZS + 0.1); lit[went].material.opacity = 0.9; } } if (n >= LIMIT) owed = 0; hits.show(n); hits.done();
        // While one photon is under way, only the wave that guides it can be told. With a detector it comes from one slit.
        const slow = p.rate <= 12; fly = slow ? clamp(owed, 0, 1) : 0; bead.visible = slow && fly < 0.28; bead.position.set(0, 0.42, 3.4 - (fly / 0.28) * (3.4 - ZS)); const r = Math.max(0.01, ((fly - 0.28) / 0.72) * FAR); rings.forEach((g, i) => { g.visible = slow && fly > 0.28 && (!p.watch || i === next % 2); g.position.set(slits[i].at, Y + 0.05, ZS); g.scale.set(r, r, 1); g.material.opacity = 0.85 * (1 - (fly - 0.28) * 0.7); }); if (next && fly < 0.05) next = rand() < 0.5 ? 0 : 1;
      } else { rings.forEach((g) => { g.visible = false; }); bead.visible = false; }
      if ((clock += dt) < 0.12) return; clock = 0; const q = now(), sin = q.nm / 1000 / q.d;
      s.read('a', one ? 'two slits, 2 µm apart' : `${q.N === 1 ? 'one slit' : `${q.N === 2 ? 'two' : 'four'} slits ${fmt(q.d, 1)} µm apart`}, each ${fmt(q.a, 1)} µm wide`); s.read('b', q.N > 1 ? `first stripe at ${fmt(Math.asin(sin) / RAD, 0)}° to the side` : q.nm / 1000 < q.a ? `spreads ${fmt(Math.asin(q.nm / 1000 / q.a) / RAD, 0)}° to each side` : 'spreads to all sides'); s.read('c', `${q.nm} nm, ${fmt(q.nm / 1000, 2)} thousandths of a mm`); s.read('d', one ? `${n} photons so far` : q.N > 1 ? `stripes ${fmt((q.nm / q.d) / 10, 0)} cm apart, if it is 1 m away` : 'no stripes, only a wide glow'); s.read('e', one ? (p.watch ? 'The way is known, the stripes are gone' : n < 70 ? 'Single dots, no order to be seen' : n < 300 ? 'Stripes begin to show' : 'Stripes, dot by dot') : q.N === 1 ? 'The light spreads out' : q.N === 2 ? 'Bright and dark stripes' : 'More slits: narrower, brighter stripes');
    },
    chart(ctx, w, h, c) {
      const X = (x) => 20 + ((x / HALF + 1) / 2) * (w - 34), Y2 = (v) => h - 26 - v * (h - 50); axes(ctx, c, X(-HALF), Y2(1), X(HALF), Y2(0), single() ? 'photons counted' : 'brightness', 'along the screen');
      if (single()) { const top = Math.max(4, ...bins); ctx.fillStyle = c.accent; const bw = (w - 34) / 66; bins.forEach((v, i) => { ctx.fillRect(20 + i * bw + 0.5, Y2(v / top), bw - 1, Y2(0) - Y2(v / top)); }); }
      const pts = []; for (let i = 0; i < SN; i += 2) pts.push([X(((i + 0.5) / SN - 0.5) * 2 * HALF), Y2((el[i] / peak) * (single() ? 0.92 : 1))]); if (!single() || n > 60) trace(ctx, pts, single() ? c.hot : c.accent, single() ? 1.6 : 2.4);
    },
  };
  return api;
}

// ---------- 3. a CD ----------

function disc(s) {
  const { p, THREE, TSL: T } = s, { root, tag, pin } = scene(s), R = 1.95, CX = -2.25, CY = 1.75, BX = 2.75, BY = 0.62, SC = 0.42; // block: 1 µm = 0.42 units
  root.add(table(s, { w: 11.4, d: 5, h: 0.18, name: 'wood' }));
  const tray = s.group(); tray.position.set(CX, CY, 0); root.add(tray); root.add(s.cyl(0.6, 0.1, 'iron', { at: [CX, 0.05, 0] }), s.cyl(0.06, CY - 0.2, 'steel', { at: [CX, (CY - 0.2) / 2, 0] }));
  // Colour of every point of the disc: tracks are circles, so only the part of the light's turn along the radius counts.
  const from = T.uniform(new THREE.Vector3(0, 6, 3)), pitch = T.uniform(1600), metal = new THREE.MeshStandardNodeMaterial({ color: new THREE.Color('#4c545c'), roughness: 0.28, metalness: s.low ? 0.3 : 0.6 });
  const P = T.positionWorld, r0 = T.normalize(T.vec3(T.positionLocal.x, 0, T.positionLocal.z)), out = T.normalize(T.modelWorldMatrix.mul(T.vec4(r0, 0)).xyz), along = T.normalize(T.modelWorldMatrix.mul(T.vec4(r0.z.negate(), 0, r0.x, 0)).xyz), L = T.normalize(from.sub(P)), V = T.normalize(T.cameraPosition.sub(P)), H = L.add(V).toVar(), way = T.abs(T.dot(H, out)).mul(pitch).toVar(), side = T.dot(H, along).toVar();
  const bell = (x, m, w) => { const q = x.sub(m).div(w); return T.exp(q.mul(q).negate()); }, rgb = (l) => T.vec3(bell(l, 612, 46).add(bell(l, 432, 20).mul(0.35)), bell(l, 545, 40), bell(l, 455, 27)); let glow = T.vec3(0); for (const m of [1, 2, 3, 4]) glow = glow.add(rgb(way.div(m)).mul(1.05 / m ** 0.5)); const shine = T.exp(side.mul(side).mul(-26)).add(T.exp(side.mul(side).mul(-3)).mul(0.22));
  metal.emissiveNode = glow.mul(shine).mul(T.smoothstep(0, 0.05, T.length(T.positionLocal.xz).sub(R * 0.4)));
  const prof = (a, b, y) => s.lathe([[a, -0.02], [b - 0.02, -0.02], [b, 0], [b - 0.02, y], [a, y]], 'zinc', { seg: 120 }); const face = prof(R * 0.385, R, 0.03); face.material = metal; tray.add(face, s.lathe([[R * 0.125, -0.02], [R * 0.385, -0.02], [R * 0.385, 0.03], [R * 0.125, 0.03], [R * 0.125, -0.02]], 'glass', { opacity: 0.4, seg: 90 }), s.ring(R * 0.27, 0.02, 'glass', { rot: [PI / 2, 0, 0], at: [0, 0.03, 0] }), s.cyl(R * 0.12, 0.12, 'black', { at: [0, 0, 0] }));
  const bulb = s.group(s.ball(0.24, 'sun', { plain: true, cast: false }), s.glow('sun', 1.8, { opacity: 0.6 }), s.lathe([[0.14, 0.42], [0.2, 0.4], [0.42, 0.02], [0.44, -0.04]], 'teal', { rough: 0.35 })), arm = s.group(bulb); bulb.position.y = 3.1; arm.position.set(CX, CY - 0.1, 0.2); root.add(arm); const pole = s.rope(14, 'iron', { r: 0.04 }); root.add(pole.bodies.mesh, pole.joints.mesh);
  // A tiny piece of the disc, enlarged about 200,000 times; rows run towards the reader.
  const W = 3.4, D = 2.3; root.add(s.box(W, BY, D, 'zinc', { r: 0.02, at: [BX, BY / 2, 0], metal: 0.6, rough: 0.35 })); const pits = s.many(new THREE.CapsuleGeometry(0.5, 1, 5, 14).rotateX(PI / 2), 420, '#8794a0', { metal: 0.6, rough: 0.35 }); root.add(pits.mesh); const rand = s.rng(17), COLS = [430, 480, 530, 580, 620, 670], rays = COLS.flatMap((nm) => [-2, -1, 1, 2].map((m) => ({ nm, m, a: s.arrow(`#${hue(s, nm).getHexString()}`, { r: Math.abs(m) === 1 ? 0.026 : 0.016, plain: true }) }))); rays.forEach((q) => root.add(q.a));
  const white = s.arrow('sun', { r: 0.055 }), back = s.arrow('sun', { r: 0.04 }); root.add(white, back); white.set([BX - 0.12, BY + 2.7, 0], [BX - 0.12, BY + 0.12, 0]); back.set([BX + 0.12, BY + 0.1, 0], [BX + 0.12, BY + 2.1, 0]);
  const loupe = [0, 1].map(() => { const q = s.rope(1, 'faint', { r: 0.009, cast: false }); root.add(q.bodies.mesh, q.joints.mesh); return q; }), V3 = new THREE.Vector3(); let first = [], clock = 0;
  pin('rainbow', () => tray.localToWorld(V3.set(-R * 0.76, 0.05, 0.15))); pin('pits', () => [BX - 0.9, BY + 0.05, 0.85]); pin('fan', () => (first.length ? [BX + 1.65 * Math.sin(first[3]), BY + 1.65 * Math.cos(first[3]), 0] : [BX + 0.4, BY + 1.2, 0])); pin('white', () => [BX - 0.12, BY + 2.3, 0]);
  tag('white light', () => [BX, BY + 2.85, 0], { side: 'top', plain: true }); tag('tracks, enlarged', () => [BX, 0.12, D / 2 + 0.05], { side: 'bottom', plain: true });
  return {
    root,
    refresh() {
      const q = DISC[p.track]; pitch.value = q.d; tray.rotation.set(p.tilt * RAD, 0, 0); arm.rotation.z = -p.lamp * RAD; arm.updateMatrixWorld(true); bulb.getWorldPosition(from.value); const e = from.value; pole.set(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [CX - 2.2 + (e.x - CX + 2.2) * u ** 1.5, 0.05 + (e.y + 0.35 - 0.05) * Math.sin((u * PI) / 2) + 0.5 * Math.sin(u * PI) * (1 - u), -1.7 + (e.z + 1.7) * u ** 1.5]; }));
      const step = (q.d / 1000) * SC, wd = q.pit * SC, rows = Math.floor((W - 0.1) / step); let i = 0; const flat = new THREE.Quaternion(); for (let c = 0; c < rows; c++) { let z = -D / 2 + 0.1 + rand() * 0.2; const x = BX - ((rows - 1) / 2) * step + c * step; while (z < D / 2 - 0.15 && i < 420) { const l = Math.min((0.8 + rand() * 1.8) * (q.d / 1600) * SC, D / 2 - 0.1 - z); if (l > wd) { pits.turn(i++, x, BY, z + l / 2, [wd, wd * 0.5, l / 2], flat); } z += l + (0.6 + rand() * 1.4) * (q.d / 1600) * SC; } } for (; i < 420; i++) pits.hide(i); pits.done();
      first = []; for (const r of rays) { const sin = (r.m * r.nm) / q.d; if (Math.abs(sin) >= 1) { r.a.visible = false; continue; } const a = Math.asin(sin), l = Math.abs(r.m) === 1 ? 2.2 : 1.75; if (r.m === 1) first.push(a); r.a.set([BX + 0.15 * Math.sin(a), BY + 0.15 * Math.cos(a), 0], [BX + l * Math.sin(a), BY + l * Math.cos(a), 0]); }
      const e2 = tray.localToWorld(new THREE.Vector3(R * 0.8, 0.05, 0.1)); loupe[0].set([e2, [BX - W / 2, BY, -D / 2]]); loupe[1].set([e2, [BX - W / 2, 0.02, D / 2]]);
    },
    update(dt) {
      if ((clock += dt) < 0.12) return; clock = 0; const q = DISC[p.track], a = (nm) => (nm < q.d ? `${fmt(Math.asin(nm / q.d) / RAD, 0)}°` : 'nowhere');
      s.read('a', `tracks ${fmt(q.d / 1000, 2)} µm apart`); s.read('b', q.d < 450 ? 'no angle is left for them' : `blue leaves at ${a(450)}, red at ${a(650)}`); s.read('c', 'white light falls straight down'); s.read('d', `${fmt(1e6 / q.d, 0)} on one millimetre`); s.read('e', p.track === 'blu' ? 'Tracks too close: hardly any colour' : p.track === 'dvd' ? 'Closer tracks spread the colours wider' : 'Every colour has its own way');
    },
    chart(ctx, w, h, c) {
      const X = (a) => 46 + (a / 90) * (w - 60), Y = (nm) => h - 26 - ((nm - 400) / 300) * (h - 48); axes(ctx, c, X(0), Y(700), X(90), Y(400), 'wavelength (nm)', 'angle at which it leaves', [15, 30, 45, 60].map((v) => [X(v), `${v}°`])); ctx.fillStyle = c.muted; for (const v of [450, 550, 650]) ctx.fillText(v, 18, Y(v) + 4);
      for (const m of [1, 2, 3]) for (let nm = 400; nm < 698; nm += 3) { const sin = (m * nm) / DISC[p.track].d; if (sin >= 1) break; const a = Math.asin(sin) / RAD, b = Math.asin(Math.min(1, (m * (nm + 3.5)) / DISC[p.track].d)) / RAD; ctx.strokeStyle = wavelengthToRGB(nm); ctx.lineWidth = m === 1 ? 5 : 3; ctx.beginPath(); ctx.moveTo(X(a), Y(nm)); ctx.lineTo(X(b), Y(nm + 3.5)); ctx.stroke(); } if (p.track === 'blu') ctx.fillText('tracks too close: no angle fits', X(6), Y(560));
    },
  };
}

// ---------- 4. glare and a polarising filter ----------

function glare(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), OY = 1.5, X0 = 0.6, IN = 3.1, OUT = 3.4;
  const pond = water(s, { w: 7.2, d: 3.6, h: 1.42 }); pond.position.set(X0, OY, 0); root.add(pond, s.box(7.3, 0.16, 3.7, 'sand', { tex: 'sand', at: [X0, 0.0, 0] })); for (const [x, z, r, q] of [[-2.2, -0.9, 0.3, 1], [1.9, 0.8, 0.22, 3], [2.6, -0.7, 0.34, 5], [-0.6, 1.1, 0.18, 7]]) root.add(s.blob(r, 'rock', { bump: 0.25, seed: q, squash: [1, 0.6, 1], at: [X0 + x, 0.14, z] }));
  const koi = fish(s, { size: 1.05, name: 'orange' }), koi2 = fish(s, { size: 0.75, name: 'red' }); root.add(koi, koi2);
  const star = sun(s, { r: 0.42 }); root.add(star); const ray1 = s.rope(1, 'sun', { r: 0.035, plain: true, cast: false }), ray2 = s.rope(1, 'sun', { r: 0.035, plain: true, cast: false }), ray3 = s.rope(1, 'sun', { r: 0.035, plain: true, cast: false }), ray4 = s.rope(1, 'water', { r: 0.03, plain: true, cast: false }); for (const q of [ray1, ray2, ray3, ray4]) root.add(q.bodies.mesh, q.joints.mesh);
  // Swings of the light, drawn as double arrows across the ray: level with the water, and upright to that.
  const bars = Array.from({ length: 11 }, () => ({ s: [s.arrow('hot', { r: 0.024 }), s.arrow('hot', { r: 0.024 })], p: [s.arrow('physics', { r: 0.024 }), s.arrow('physics', { r: 0.024 })] })); bars.forEach((b) => [...b.s, ...b.p].forEach((a) => root.add(a)));
  const eye = s.group(s.ball(0.36, 'white', { rough: 0.35 }), s.ball(0.21, 'physics', { at: [0, 0, 0.2] }), s.ball(0.115, 'black', { at: [0, 0, 0.32] })); root.add(eye);
  const pane = s.group(), spin = s.group(); pane.add(spin, s.ring(0.82, 0.06, 'black')); spin.add(s.disc(0.8, 'night', { rot: [0, 0, 0], opacity: 0.35, side: 'double', cast: false })); for (let i = -6; i <= 6; i++) { const l = 2 * Math.sqrt(0.78 ** 2 - (i * 0.12) ** 2); spin.add(s.box(l, 0.016, 0.016, 'black', { r: 0, at: [0, i * 0.12, 0], cast: false })); } root.add(pane);
  // What the eye sees, painted: fish and stones, with the glare lying over them.
  const W = 400, HH = 300; let paint = null; const seen = s.paint(W, HH, (c) => { paint = c; }), board = s.group(s.box(3.0, 2.3, 0.12, 'darkwood', { r: 0.04 })), pic = s.textured(new THREE.PlaneGeometry(2.76, 2.07), seen, { plain: true }); pic.position.z = 0.066; board.add(pic); board.position.set(-4.75, 3.35, -1.7); board.rotation.y = 0.42; root.add(board, s.box(0.14, 2.3, 0.14, 'darkwood', { at: [-4.78, 1.1, -1.8] }), s.box(1.1, 0.1, 0.6, 'darkwood', { at: [-4.78, 0, -1.8] }));
  const draw = (g) => { const c = paint, q = c.createLinearGradient(0, 0, 0, HH); q.addColorStop(0, '#2f7d95'); q.addColorStop(1, '#1f5a64'); c.globalAlpha = 1; c.fillStyle = q; c.fillRect(0, 0, W, HH); const r = s.rng(6); for (let i = 0; i < 26; i++) { c.fillStyle = ['#8c857b', '#a99c80', '#6f7f74'][i % 3]; c.beginPath(); c.ellipse(r() * W, 190 + r() * 110, 12 + r() * 24, 7 + r() * 11, 0, 0, 7); c.fill(); }
    for (const [x, y, k, col] of [[150, 130, 1, '#e8862e'], [285, 185, 0.7, '#cf4a34'], [90, 215, 0.5, '#f0e2c8']]) { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 58, 22, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-48, 0); c.lineTo(-92, -24); c.lineTo(-82, 0); c.lineTo(-92, 24); c.fill(); c.beginPath(); c.moveTo(-10, -18); c.quadraticCurveTo(6, -42, 24, -17); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(38, -5, 4, 0, 7); c.fill(); c.restore(); }
    c.globalAlpha = clamp(g * 0.72, 0, 0.94); c.fillStyle = '#eef4f6'; c.fillRect(0, 0, W, HH); const b = s.rng(2); c.globalAlpha = clamp(g * 1.3, 0, 1); c.fillStyle = '#ffffff'; for (let i = 0; i < 90; i++) { const y = 30 + b() * 250; c.beginPath(); c.ellipse(W / 2 + (b() - 0.5) * (120 + y), y, 10 + b() * 26, 2 + b() * 3, 0, 0, 7); c.fill(); } c.globalAlpha = 1; seen.needsUpdate = true; };
  const O = new THREE.Vector3(X0, OY, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), F = new THREE.Vector3(); let q = mirror(53), left = 0, clock = 0;
  pin('level', () => F.clone().sub(O).multiplyScalar(0.62).add(O)); pin('glass', () => p.filter && [F.x + 0.2, F.y + 0.75, 0.35]); pin('seen', () => [-4.65, 3.5, -1.55]); pin('bounce', () => [O.x, O.y + 0.05, 0.1]); pin('eye', () => eye.position);
  tag('what you see', () => [-4.75, 4.6, -1.65], { side: 'top', plain: true }); tag('swings level', () => bars[5].s[0].visible && bars[5].s[0].tip, { side: 'right', tone: 'hot' }); tag('swings upright', () => bars[5].p[0].visible && bars[5].p[0].tip, { side: 'top', tone: 'physics' });
  return {
    root,
    refresh() {
      const a = p.look * RAD; q = mirror(p.look); A.set(X0 - Math.sin(a) * IN, OY + Math.cos(a) * IN, 0); B.set(X0 + Math.sin(a) * OUT, OY + Math.cos(a) * OUT, 0); F.copy(B).sub(O).multiplyScalar(0.72).add(O); star.position.copy(A).sub(O).multiplyScalar(1.14).add(O);
      ray1.set([A, O]); ray2.set([O, p.filter ? F : B]); ray3.show(p.filter); if (p.filter) ray3.set([F, B]); const t = Math.asin(Math.sin(a) / 1.333); ray4.set([O, [X0 + Math.tan(t) * 1.35, 0.12, 0]]);
      eye.position.copy(B).sub(O).multiplyScalar(1.09).add(O); eye.lookAt(O); pane.visible = p.filter; pane.position.copy(F); pane.lookAt(B); spin.rotation.z = p.turn * RAD;
      const back = (q.s + q.p) / 2, gS = q.s * Math.sin(p.turn * RAD) ** 2, gP = q.p * Math.cos(p.turn * RAD) ** 2; left = p.filter ? (gS + gP) / 2 : back;
      const big = Math.max(q.s, q.p, 1e-4), put = (pair, at, dir, v) => pair.forEach((arw, k) => { const l = v * 0.42; arw.set(at.clone(), at.clone().addScaledVector(dir, (k ? -1 : 1) * l)); if (l < 0.03) arw.visible = false; }), inUp = new THREE.Vector3(Math.cos(a), Math.sin(a), 0), outUp = new THREE.Vector3(-Math.cos(a), Math.sin(a), 0);
      bars.forEach((b, i) => { if (i < 3) { const at = A.clone().lerp(O, 0.28 + i * 0.22); put(b.s, at, Z, 1); put(b.p, at, inUp, 1); } else if (i < 7) { const at = O.clone().lerp(F, 0.24 + (i - 3) * 0.2); put(b.s, at, Z, Math.sqrt(q.s / big)); put(b.p, at, outUp, Math.sqrt(q.p / big)); } else { const at = F.clone().lerp(B, 0.28 + (i - 7) * 0.24), axis = outUp.clone().multiplyScalar(Math.cos(p.turn * RAD)).addScaledVector(Z, -Math.sin(p.turn * RAD)); put(b.s, at, axis, 0); put(b.p, at, axis, p.filter && i < 10 ? Math.sqrt((gS + gP) / big) : 0); } });
      draw(clamp((left / 0.045) * (p.filter ? 1.15 : 1), 0, 1.4));
    },
    update(dt, t) {
      koi.position.set(X0 - 0.4 + Math.sin(t * 0.35) * 1.5, 0.75 + Math.sin(t * 0.6) * 0.08, 0.35); koi.rotation.y = Math.cos(t * 0.35) > 0 ? 0 : PI; koi.swim(t); koi2.position.set(X0 + 1 + Math.sin(t * 0.28 + 2) * 1.4, 0.5, -0.7); koi2.rotation.y = Math.cos(t * 0.28 + 2) > 0 ? 0 : PI; koi2.swim(t * 1.2);
      pond.set((x, z) => 0.018 * Math.sin(x * 2.4 + t * 1.4) + 0.012 * Math.sin(z * 3 - t)); if ((clock += dt) < 0.12) return; clock = 0;
      s.read('a', p.filter ? `filter turned by ${fmt(p.turn, 0)}°` : 'no filter'); s.read('b', `${fmt(p.look, 0)}° from the upright`); s.read('c', `${fmt(q.s * 100, 1)} % of level, ${fmt(q.p * 100, q.p < 0.0005 ? 0 : 1)} % of upright light`); s.read('d', `${fmt((1 - left / Math.max(1e-6, (q.s + q.p) / 2)) * 100, 0)} %`); s.read('e', !p.filter ? 'Glare hides the fish' : p.turn > 60 ? 'Turned the wrong way: the glare comes through' : left < 0.004 ? 'The glare is gone' : 'Only a part of the glare is gone');
    },
    chart(ctx, w, h, c) {
      const X = (a) => 46 + (a / 90) * (w - 60), Y = (v) => h - 26 - v * (h - 48), line = (k, col) => { const pts = []; for (let a = 0; a <= 90; a += 1) pts.push([X(a), Y(mirror(Math.min(a, 89.99))[k])]); trace(ctx, pts, col); }; axes(ctx, c, X(0), Y(1), X(90), Y(0), 'share thrown back by water', 'angle from the upright', [20, 40, 53].map((v) => [X(v), `${v}°`])); ctx.fillStyle = c.muted; ctx.fillText('100 %', 6, Y(1) + 4); ctx.fillText('0', 34, Y(0) + 4);
      line('s', c.hot); line('p', c.accent); ctx.fillStyle = c.hot; ctx.fillText('swings level', X(6), Y(0.72)); ctx.fillStyle = c.accent; ctx.fillText('swings upright', X(6), Y(0.72) + 18); for (const [k, col] of [['s', c.hot], ['p', c.accent]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(p.look), Y(q[k]), 5, 0, 7); ctx.fill(); }
    },
  };
}
