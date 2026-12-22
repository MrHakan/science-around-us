// Light sorted by colour. Sunlight with its dark lines (real wavelengths, measured since Fraunhofer), one
// hydrogen atom (1/λ = R (1/n² − 1/m²)), a flame test, and a firework. Emission of the salts: strongest lines and bands
// between 400 and 700 nm. Brightness of sunlight: Planck's curve at 5,772 K.
import { fmt, clamp, wavelengthToRGB } from '../kit.js';
import { burner, house, prism, starfield, sun, table, tree } from '../sim/props.js';

const PI = Math.PI, RYD = 1.09678e7, HC = 1239.84;
// Dark lines of the Sun: nm, depth, width, element.
const DARK = [[404.6, 0.7, 0.05, 'fe'], [406.4, 0.6, 0.04, 'fe'], [407.2, 0.6, 0.04, 'fe'], [410.2, 0.85, 0.16, 'h'], [413.2, 0.5, 0.03, 'fe'], [414.4, 0.55, 0.04, 'fe'], [418.7, 0.4, 0.03, 'fe'], [420.2, 0.5, 0.03, 'fe'], [422.7, 0.9, 0.12, 'ca'], [425.0, 0.45, 0.03, 'fe'], [425.4, 0.5, 0.03, 'cr'], [426.0, 0.55, 0.04, 'fe'], [427.2, 0.55, 0.04, 'fe'], [427.5, 0.45, 0.03, 'cr'], [430.8, 0.75, 0.14, 'fe'], [432.6, 0.6, 0.04, 'fe'], [434.0, 0.88, 0.17, 'h'], [438.4, 0.7, 0.07, 'fe'], [440.5, 0.55, 0.04, 'fe'], [441.5, 0.45, 0.03, 'fe'], [445.5, 0.4, 0.04, 'ca'], [452.9, 0.4, 0.03, 'fe'], [486.1, 0.92, 0.2, 'h'], [489.1, 0.45, 0.04, 'fe'], [492.0, 0.5, 0.04, 'fe'], [495.8, 0.5, 0.05, 'fe'], [516.7, 0.72, 0.07, 'mg'], [517.3, 0.82, 0.1, 'mg'], [518.4, 0.88, 0.12, 'mg'], [520.5, 0.4, 0.03, 'cr'], [520.8, 0.5, 0.04, 'cr'], [522.7, 0.45, 0.04, 'fe'], [527.0, 0.6, 0.07, 'fe'], [532.8, 0.5, 0.05, 'fe'], [537.1, 0.4, 0.04, 'fe'], [539.7, 0.4, 0.04, 'fe'], [540.6, 0.4, 0.04, 'fe'], [543.0, 0.4, 0.04, 'fe'], [544.7, 0.4, 0.04, 'fe'], [552.8, 0.4, 0.05, 'mg'], [557.3, 0.35, 0.03, 'fe'], [558.7, 0.35, 0.03, 'fe'], [561.6, 0.38, 0.04, 'fe'], [589.0, 0.85, 0.12, 'na'], [589.6, 0.8, 0.1, 'na'], [610.3, 0.35, 0.03, 'ca'], [612.2, 0.45, 0.05, 'ca'], [616.2, 0.45, 0.05, 'ca'], [613.7, 0.3, 0.03, 'fe'], [619.2, 0.3, 0.03, 'fe'], [625.3, 0.32, 0.03, 'fe'], [627.8, 0.3, 0.2, 'air'], [639.4, 0.3, 0.03, 'fe'], [640.0, 0.32, 0.03, 'fe'], [643.9, 0.4, 0.04, 'ca'], [646.3, 0.35, 0.04, 'ca'], [649.5, 0.32, 0.03, 'fe'], [656.3, 0.95, 0.24, 'h'], [667.8, 0.28, 0.03, 'fe'], [686.9, 0.6, 0.5, 'air'], [688.2, 0.35, 0.4, 'air']];
const ELEMENT = { none: { label: 'Nothing' }, h: { label: 'Hydrogen' }, na: { label: 'Sodium' }, ca: { label: 'Calcium' }, mg: { label: 'Magnesium' }, fe: { label: 'Iron' }, he: { label: 'Helium' } };
const HELIUM = [[447.1, 0.6], [471.3, 0.25], [492.2, 0.3], [501.6, 0.6], [587.6, 1], [667.8, 0.7]];
/** Salts: [nm, strength, width]; the wide ones are bands of molecules that form in the flame. */
const SALT = {
  sr: { label: 'Strontium', bands: [[606, 0.45, 4], [636, 0.75, 4], [648, 0.6, 4], [662, 1, 5], [675, 0.9, 5], [460.7, 0.1, 1]], heap: 'white' },
  ba: { label: 'Barium', bands: [[507, 0.6, 4], [514, 0.9, 4], [524, 1, 4], [532, 0.75, 4], [553.5, 0.25, 1]], heap: 'white' },
  cu: { label: 'Copper', bands: [[428, 0.5, 4], [435, 0.85, 4], [443, 1, 4], [452, 0.8, 4], [479, 0.4, 5], [488, 0.3, 5]], heap: 'teal' },
  na: { label: 'Sodium', bands: [[589.3, 1, 1.2]], heap: 'white' },
  ca: { label: 'Calcium', bands: [[554, 0.4, 4], [603, 0.7, 5], [618, 1, 4], [623, 1, 4], [422.7, 0.15, 1]], heap: 'bone' },
  iron: { label: 'Iron filings', glow: 2100, heap: 'iron' },
};
const planck = (nm, T) => (560 / nm) ** 5 * ((Math.exp(14388000 / (560 * T)) - 1) / (Math.exp(14388000 / (nm * T)) - 1));
const sunlight = (nm, lines = true) => { let v = planck(nm, 5772) / 1.04; if (lines) for (const [l, d, w] of DARK) if (Math.abs(nm - l) < w * 5) v *= 1 - d * Math.exp(-(((nm - l) / w) ** 2)); return v; };
const emitted = (nm, salt) => (salt.glow ? planck(nm, salt.glow) / planck(700, salt.glow) : Math.min(1, salt.bands.reduce((a, [l, v, w]) => a + v * Math.exp(-(((nm - l) / w) ** 2)), 0)));
const rgbOf = (nm) => wavelengthToRGB(nm).match(/[\d.]+/g).slice(0, 3).map(Number);
/** Colour of a mixture of wavelengths, as a CSS colour. */
const mixed = (salt) => { const sum = [0, 0, 0]; for (let nm = 400; nm <= 700; nm += 2) { const v = emitted(nm, salt), c = rgbOf(nm); for (let i = 0; i < 3; i++) sum[i] += v * (c[i] / 255) ** 2.2; } const top = Math.max(...sum); return `rgb(${sum.map((v) => Math.round(255 * (v / top) ** (1 / 2.2))).join(',')})`; };
const jump = (lo, hi) => 1e9 / (RYD * (1 / lo ** 2 - 1 / hi ** 2));

export default {
  id: 'spectra',
  label: 'Sunlight spread out by a prism into rows of colour that are crossed by many dark lines',
  mood: 'night',
  shadow: 7,
  views: {
    home: { from: [0.6, 3.5, 13], at: [0, 2.05, 0] },
    strip: { from: [2.2, 3, 7.2], at: [2.1, 2.55, -1] },
    gas: { from: [-3.6, 2.9, 6.4], at: [-3.9, 2.3, -0.4] },
    atom: { from: [0.8, 5.9, 9.9], at: [0, 1.35, -0.3] },
    ruler: { from: [0.3, 3.2, 7.4], at: [0, 2.3, -2.6] },
    flame: { from: [0.8, 3.4, 10.4], at: [0, 1.75, 0] },
    tip: { from: [-1.7, 2.7, 5.4], at: [-2.1, 1.85, 0] },
    sky: { from: [0.6, 2.2, 14.6], at: [0.2, 3.6, 0] },
    shell: { from: [2.8, 1.8, 6.2], at: [2.75, 0.95, 2.1] },
  },
  params: {
    mode: { label: 'Show', value: 'sun', options: [{ value: 'sun', label: 'Sunlight', view: 'home' }, { value: 'atom', label: 'Hydrogen atom' }, { value: 'flame', label: 'Flame test' }, { value: 'sky', label: 'Firework' }] },
    pick: { label: 'Compare with glowing', value: 'none', options: Object.entries(ELEMENT).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'sun' },
    cool: { label: 'Cooler gas around the Sun', value: true, when: (p) => p.mode === 'sun' },
    high: { label: 'Outer level', min: 2, max: 6, step: 1, value: 3, when: (p) => p.mode === 'atom' },
    low: { label: 'Inner level', value: 2, options: [{ value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }], when: (p) => p.mode === 'atom' },
    way: { label: 'The electron', value: 'fall', options: [{ value: 'fall', label: 'Falls and gives off light' }, { value: 'climb', label: 'Climbs and takes light in' }], when: (p) => p.mode === 'atom' },
    salt: { label: 'In the fire', value: 'sr', options: Object.entries(SALT).map(([value, q]) => ({ value, label: q.label })), when: (p) => p.mode === 'flame' || p.mode === 'sky' },
  },
  actions: { launch: { label: 'Launch', primary: true }, wipe: 'Clear the lines', reset: 'Reset' },
  readouts: { a: 'Light source', b: 'Colour', c: 'Energy', d: 'Lines', e: 'What happens' },
  notes: {
    band: { title: 'Sunlight, cut into strips', text: 'From violet at the top left to deep red at the bottom right. Each strip goes on where the one above ends.' },
    shell: { title: 'Outer layer of the Sun', text: 'A thin layer of cooler gas. Its atoms take out exactly those colours that fit them.' },
    level: { title: 'Levels', text: 'The electron can only be at certain distances. In between there is nothing for it.' },
    line: { title: 'One line for each jump', text: 'A long jump gives light with much energy, violet or ultraviolet. A short jump gives red or infrared.' },
    fire: { title: 'Hot salt', text: 'The heat knocks electrons to higher levels. Falling back, they give off the colour of their element.' },
    print: { title: 'Its spectrum', text: 'The same light spread out by colour. Only a few colours are there, the rest is dark.' },
    star: { title: 'Star', text: 'A pressed lump of fuel, oxygen-giver and a metal salt. It burns for two or three seconds.' },
    burst: { title: 'Burst', text: 'All stars were thrown out at the same speed, so they form a ball that sinks as it slows down.' },
  },
  anchors: ['prism', 'match', 'electron', 'nucleus', 'wire', 'charge', 'fuse', 'mortar'],
  chart: { height: 150, label: 'Brightness of the light against its wavelength, or the energy levels of hydrogen' },

  build(s) {
    const { p } = s; s.scene.add(starfield(s, { n: s.low ? 250 : 700, r: 60, size: 0.1 }));
    const scenes = { sun: solar(s), atom: atom(s), flame: test(s), sky: firework(s) };
    const redo = (...m) => () => { for (const k of m) if (p.mode === k) scenes[k].refresh(); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].refresh(); }, pick: redo('sun'), cool: redo('sun'), high: redo('atom'), low: redo('atom'), way: redo('atom'), salt: redo('flame', 'sky') },
      act: {
        launch() { s.set('mode', 'sky'); scenes.sky.launch(); }, wipe() { s.set('mode', 'atom'); scenes.atom.wipe(); },
        reset() { const back = { sun: { pick: 'none', cool: true }, atom: { high: 3, low: 2, way: 'fall' }, flame: { salt: 'sr' }, sky: { salt: 'sr' } }[p.mode]; for (const [k, v] of Object.entries(back)) s.set(k, v); if (p.mode === 'atom') scenes.atom.wipe(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

const scene = (s) => { const root = s.add(s.group()); root.visible = false; return { root, tag: (text, at, o) => s.label(text, () => root.visible && at(), o), pin: (name, at) => s.anchor(name, () => root.visible && at()) }; };
/** Two axes with their names and the marks [[x, text], …] below; marks that would touch the name are left out. */
function axes(ctx, c, x0, y0, x1, y1, yName, xName, marks = []) {
  ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.fillText(yName, x0 + 6, 13); ctx.textAlign = 'right'; ctx.fillText(xName, x1, y1 + 17); const free = x1 - ctx.measureText(xName).width - 16;
  ctx.textAlign = 'center'; for (const [x, text] of marks) if (x < free) ctx.fillText(text, x, y1 + 17); ctx.textAlign = 'left';
}
/** Curve of brightness against wavelength, filled with its own colours. */
function rainbowCurve(ctx, w, h, c, f, from = 400, to = 700, name = 'brightness') {
  const X = (nm) => 22 + ((nm - from) / (to - from)) * (w - 40), Y = (v) => h - 26 - v * (h - 50), n = Math.round(w - 40);
  for (let i = 0; i < n; i++) { const nm = from + ((i + 0.5) / n) * (to - from), v = clamp(f(nm), 0, 1.06); ctx.fillStyle = wavelengthToRGB(nm); ctx.fillRect(22 + i, Y(v), 1.3, Y(0) - Y(v)); }
  axes(ctx, c, X(from), Y(1.05), X(to), Y(0), name, 'wavelength (nm)', [450, 500, 550, 600].map((v) => [X(v), v])); return { X, Y };
}
const table2 = (s, w, d) => table(s, { w, d, h: 0.18, name: 'darkwood' });

// ---------- 1. sunlight ----------

function solar(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), SX = -4.5, SY = 2.55, BX = 2.35, BY = 2.6, BZ = -1.1, BW = 6.2, BH = 3.7, ROWS = 10, W = 1240, H = 740;
  root.add(table2(s, 12.4, 5));
  const star = sun(s, { r: 1.05 }); star.position.set(SX, SY, -0.6); root.add(star, s.cyl(0.06, SY - 1, 'steel', { at: [SX, (SY - 1) / 2, -0.6] }), s.cyl(0.5, 0.08, 'iron', { at: [SX, 0.04, -0.6] }));
  const mist = s.ball(1.28, 'hot', { opacity: 0.16, cast: false }), N = 90, atoms = s.many('ball', N, 'warn', { r: 0.035, cast: false, plain: true }); mist.position.copy(star.position); root.add(mist, atoms.mesh); const rand = s.rng(8), A = Array.from({ length: N }, () => { const z = rand.range(-1, 1), a = rand() * 6.283, h = Math.sqrt(1 - z * z), r = rand.range(1.1, 1.26); return [Math.cos(a) * h * r, z * r, Math.sin(a) * h * r, rand() * 6]; });
  // Slit and prism on a small stand, light running through both.
  const PX = -1.55, PY = 1.75, glass = prism(s, { a: 1.05, l: 1 }); glass.position.set(PX, PY, 0); root.add(glass, s.cyl(0.45, 0.1, 'iron', { at: [PX, PY - 0.42, 0] }), s.cyl(0.06, PY - 0.5, 'steel', { at: [PX, (PY - 0.5) / 2, 0] }), s.box(0.9, 0.08, 0.8, 'iron', { at: [PX, 0.04, 0] })); for (const k of [-1, 1]) root.add(s.box(0.08, 0.95, 0.42, 'black', { r: 0.01, at: [-2.65, PY + 0.32, k * 0.25] })); root.add(s.box(0.14, 1.2, 0.14, 'steel', { at: [-2.65, 0.65, -0.4] }), s.box(0.5, 0.08, 0.7, 'iron', { at: [-2.65, 0.04, -0.2] }));
  const ray = s.rope(2, '#fff3cf', { r: 0.035, plain: true, cast: false }); root.add(ray.bodies.mesh, ray.joints.mesh); ray.set([[SX + 0.9, SY - 0.2, -0.25], [-2.65, PY + 0.3, 0], [PX - 0.27, PY + 0.08, 0]]);
  // Eight of the colours on their way to the board.
  [420, 455, 490, 525, 560, 590, 625, 670].forEach((nm, i) => { const q = s.rope(2, 'white', { r: 0.016, plain: true, cast: false, opacity: 0.85 }); q.tint(new THREE.Color(wavelengthToRGB(nm).replace(/rgba\((.+),1\)/, 'rgb($1)'))); root.add(q.bodies.mesh, q.joints.mesh); q.set([[PX - 0.27, PY + 0.08, 0], [PX + 0.28, PY + 0.1 - i * 0.006, 0], [BX - BW / 2 + 0.05, BY + BH / 2 - 0.25 - i * 0.44, BZ + 0.1]]); });
  // The board: ten strips of 30 nm each, sunlight above, the glowing element below.
  let paint = null; const seen = s.paint(W, H, (c) => { paint = c; }), board = s.group(s.box(BW + 0.24, BH + 0.24, 0.14, 'iron', { r: 0.04 })), pic = s.textured(new THREE.PlaneGeometry(BW, BH), seen, { plain: true }); pic.position.z = 0.076; board.add(pic); board.position.set(BX, BY, BZ); root.add(board); for (const k of [-1, 1]) root.add(s.box(0.16, 0.9, 0.16, 'iron', { at: [BX + k * 2.2, 0.4, BZ] }));
  const where = (nm) => { const row = clamp(Math.floor((nm - 400) / 30), 0, ROWS - 1), u = (nm - 400 - row * 30) / 30; return [BX - BW / 2 + 0.06 + u * (BW - 0.12), BY + BH / 2 - ((row + 0.42) / ROWS) * BH, BZ + 0.1]; };
  // Lamp with the gas or vapour that is compared.
  const lampG = s.group(s.cyl(0.34, 0.16, 'black', { at: [0, 0.08, 0] }), s.cyl(0.16, 0.22, 'steel', { at: [0, 0.26, 0] }), s.cyl(0.16, 0.22, 'steel', { at: [0, 1.62, 0] }), s.capsule(0.15, 1.1, 'glass', { at: [0, 0.94, 0], opacity: 0.35, cast: false })), core = s.capsule(0.075, 1.05, 'white', { at: [0, 0.94, 0], plain: true, cast: false }), halo = s.glow('white', 1.9, { opacity: 0.6 }); core.material = core.material.clone(); halo.position.y = 0.94; lampG.add(core, halo); lampG.position.set(-0.4, 0, 1.35); root.add(lampG);
  const FOCUS = { h: 486.1, na: 589.3, ca: 422.7, mg: 517.6, fe: 527, he: 587.6, none: 516 }; let clock = 0;
  pin('band', () => where(545)); pin('shell', () => [SX + 0.95, SY + 0.78, 0.0]); pin('prism', () => [PX, PY + 0.35, 0.3]); pin('match', () => { const q = where(FOCUS[p.pick]); q[1] -= 0.06; return q; }); const name = tag('', () => p.pick !== 'none' && [-0.4, 1.95, 1.35], { side: 'top', tone: 'warn' });
  return {
    root,
    refresh() {
      mist.visible = atoms.mesh.visible = p.cool; const c = paint, rh = H / ROWS, own = p.pick !== 'none', list = p.pick === 'he' ? HELIUM : DARK.filter((q) => q[3] === p.pick).map((q) => [q[0], q[1]]); c.fillStyle = '#05070d'; c.fillRect(0, 0, W, H);
      const img = c.createImageData(W, 1); for (let r = 0; r < ROWS; r++) {
        for (let i = 0; i < W; i++) { const nm = 400 + r * 30 + ((i + 0.5) / W) * 30, v = clamp(sunlight(nm, p.cool), 0, 1), q = rgbOf(clamp(nm, 402, 698)); for (let k = 0; k < 3; k++) img.data[i * 4 + k] = q[k] * v ** 0.75; img.data[i * 4 + 3] = 255; }
        const top = Math.round(r * rh + 3), h1 = Math.round(rh * (own ? 0.62 : 0.9)); for (let y = 0; y < h1; y++) c.putImageData(img, 0, top + y); if (own) for (const [l, v] of list) if (l >= 400 + r * 30 && l < 430 + r * 30) { const x = ((l - 400 - r * 30) / 30) * W; c.globalAlpha = 0.45 + 0.55 * v; c.fillStyle = wavelengthToRGB(l); c.fillRect(x - 2.5, top + h1 + 2, 5, rh * 0.26); c.globalAlpha = 1; }
      } seen.needsUpdate = true; lampG.visible = own; if (own) { const col = mixed({ bands: list.map(([l, v]) => [l, v, 1]) }); core.material.color.set(col).lerp(new THREE.Color('#ffffff'), 0.35); halo.material.color.set(col); name.set(`glowing ${ELEMENT[p.pick].label.toLowerCase()}`); }
    },
    update(dt, t) {
      star.rotation.y += dt * 0.05; for (let i = 0; i < N; i++) { const a = A[i], w = 0.02 * Math.sin(t * 2 + a[3]); atoms.at(i, star.position.x + a[0] * (1 + w), star.position.y + a[1] * (1 + w), star.position.z + a[2] * (1 + w)); } atoms.done(); if ((clock += dt) < 0.15) return; clock = 0;
      const n = p.pick === 'none' ? 0 : p.pick === 'he' ? HELIUM.length : DARK.filter((q) => q[3] === p.pick).length; s.read('a', 'surface of the Sun, 5,772 K'); s.read('b', '400 nm (violet) to 700 nm (red)'); s.read('c', `${fmt(HC / 700, 1)} to ${fmt(HC / 400, 1)} electronvolts for each portion`); s.read('d', p.cool ? (n ? `${n} lines of ${ELEMENT[p.pick].label.toLowerCase()} in this range` : `${DARK.length} of many thousand dark lines drawn`) : 'none'); s.read('e', !p.cool ? 'Without the outer gas: an unbroken rainbow' : p.pick === 'he' ? 'No dark lines fit: helium hides' : n ? 'Every bright line has its dark twin' : 'Thin dark lines cross the rainbow');
    },
    chart(ctx, w, h, c) {
      const { X, Y } = rainbowCurve(ctx, w, h, c, (nm) => { let v = 0; const st = 300 / (w - 40); for (let k = 0; k < 3; k++) v = k ? Math.min(v, sunlight(nm + (k - 1) * st * 0.5, p.cool)) : sunlight(nm - st * 0.5, p.cool); return v; });
      if (p.pick !== 'none') { ctx.strokeStyle = c.warn; ctx.lineWidth = 2; for (const [l] of p.pick === 'he' ? HELIUM : DARK.filter((q) => q[3] === p.pick)) { ctx.beginPath(); ctx.moveTo(X(l), 14); ctx.lineTo(X(l), Y(1.05) + 5); ctx.stroke(); } }
    },
  };
}

// ---------- 2. a hydrogen atom ----------

function atom(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), CY = 0.55, radius = (n) => 0.2 + 0.098 * n * n, NAME = (nm) => (nm < 380 ? 'ultraviolet' : nm < 440 ? 'violet' : nm < 490 ? 'blue' : nm < 500 ? 'blue-green' : nm < 570 ? 'green' : nm < 590 ? 'yellow' : nm < 620 ? 'orange' : nm < 780 ? 'red' : 'infrared');
  const col = (nm) => (nm < 390 ? '#b9a2ff' : nm > 770 ? '#9a3b30' : wavelengthToRGB(nm).replace(/rgba\((.+),1\)/, 'rgb($1)'));
  root.add(s.cyl(4.2, 0.16, 'night', { at: [0, -0.02, 0], rough: 0.8 }), s.cyl(4.28, 0.1, 'iron', { at: [0, -0.1, 0] })); const core = s.ball(0.14, 'red', { at: [0, CY, 0], glow: 0.4 }); root.add(core, s.glow('red', 0.9, { opacity: 0.4 }).translateY(CY));
  const rings = [1, 2, 3, 4, 5, 6].map((n) => { const m = s.ring(radius(n), 0.013, 'sky', { rot: [PI / 2, 0, 0], at: [0, CY, 0], plain: true, opacity: 0.55, cast: false, seg: 120 }); m.material = m.material.clone(); root.add(m); return m; });
  const e = s.ball(0.11, '#7fc0ff', { plain: true, cast: false }), eh = s.glow('#7fc0ff', 0.7, { opacity: 0.7 }); root.add(e, eh);
  for (const n of [1, 2, 3, 4, 5, 6]) tag(`${n}`, () => [radius(n) * 0.707, CY, radius(n) * 0.707], { side: 'center', plain: true });
  // Ruler of wavelengths at the back; every jump leaves its line there.
  const RW = 7.4, RH = 1.05, W = 1184, H = 168, u = (nm) => Math.log(nm / 85) / Math.log(2400 / 85); let paint = null; const seen = s.paint(W, H, (c) => { paint = c; }), board = s.group(s.box(RW + 0.2, RH + 0.2, 0.12, 'iron', { r: 0.04 })), pic = s.textured(new THREE.PlaneGeometry(RW, RH), seen, { plain: true }); pic.position.z = 0.066; board.add(pic); board.position.set(0, 2.75, -3.1); board.rotation.x = -0.08; root.add(board); for (const k of [-1, 1]) root.add(s.box(0.12, 2.4, 0.12, 'iron', { at: [k * 2.8, 1.05, -3.2] }));
  const at = (nm) => new THREE.Vector3((clamp(u(nm), 0.01, 0.99) - 0.5) * RW, 2.75, -3.0); tag('ultraviolet', () => [-2.6, 3.42, -3], { side: 'top', plain: true }); tag('visible', () => [at(540).x, 3.42, -3], { side: 'top', plain: true }); tag('infrared', () => [2.3, 3.42, -3], { side: 'top', plain: true });
  const packet = s.rope(26, 'white', { r: 0.03, plain: true, cast: false }); root.add(packet.bodies.mesh, packet.joints.mesh); const crowd = s.many(new THREE.SphereGeometry(0.05, 10, 7), 34, 'white', { cast: false, plain: true }); root.add(crowd.mesh); const rand = s.rng(5), C = Array.from({ length: 34 }, (_, i) => ({ u: i / 34, nm: 400 + rand() * 300, y: rand.range(-0.35, 0.35), z: rand.range(-1.5, 1.5) }));
  let marks = new Map(), phase = 0, clock = 0, ang = 0, fly = -1, nm = 656, hue = '#fff'; const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), D = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const hiN = () => Math.max(p.high, p.low + 1), draw = () => { const c = paint; c.fillStyle = '#05070d'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x++) { const l = 85 * (2400 / 85) ** (x / W); if (l > 385 && l < 760) { c.globalAlpha = p.way === 'climb' ? 1 : 0.16; c.fillStyle = wavelengthToRGB(l); c.fillRect(x, 0, 1, H); } else if (p.way === 'climb') { c.globalAlpha = 0.5; c.fillStyle = l < 385 ? '#4c4270' : '#4a2622'; c.fillRect(x, 0, 1, H); } } c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,0.35)'; for (const l of [100, 200, 500, 1000, 2000]) c.fillRect(u(l) * W, H - 22, 2, 22); for (const [l, k] of marks) { c.fillStyle = p.way === 'climb' ? '#020308' : col(l); c.globalAlpha = Math.min(1, 0.4 + k * 0.3); c.fillRect(u(l) * W - 2.5, 0, 5, H); } c.globalAlpha = 1; seen.needsUpdate = true; };
  pin('level', () => [-radius(3) * 0.8, CY, radius(3) * 0.6]); pin('line', () => at(nm).add(new THREE.Vector3(0, 0.25, 0.06))); pin('electron', () => e.position); pin('nucleus', () => core.position);
  return {
    root, wipe() { marks = new Map(); draw(); },
    refresh() { nm = jump(p.low, hiN()); hue = col(nm); packet.tint(new THREE.Color(hue)); marks = new Map([...marks].filter(() => p.way === this.last)); this.last = p.way; phase = 0; fly = -1; rings.forEach((m, i) => { const on = i + 1 === p.low || i + 1 === hiN(); m.material.color.copy(s.tone(on ? 'warn' : 'sky')); m.material.opacity = on ? 1 : 0.4; }); draw(); },
    update(dt, t) {
      const was = phase; phase = (phase + dt / 3.4) % 1; const climb = p.way === 'climb', H1 = hiN(), rl = radius(p.low), rh = radius(H1), q = (a, b) => clamp((phase - a) / (b - a), 0, 1), soft = (v) => v * v * (3 - 2 * v);
      // fall: wait outside, drop at 0.35, light leaves, wait inside, get knocked up again at 0.9. climb: the other way round.
      const r = climb ? rl + (rh - rl) * soft(q(0.35, 0.43)) - (rh - rl) * soft(q(0.88, 0.98)) : rh - (rh - rl) * soft(q(0.35, 0.43)) + (rh - rl) * soft(q(0.88, 0.98)); ang += dt * 2.6 / Math.max(0.45, r) ** 0.8; e.position.set(Math.cos(ang) * r, CY, Math.sin(ang) * r); eh.position.copy(e.position);
      const start = climb ? 0.08 : 0.4, end = climb ? 0.36 : 0.78; if (phase >= start && was < start) { P0.copy(climb ? D.set(-4.6, CY + 0.6, 2.4) : e.position); } fly = phase >= start && phase < end ? (phase - start) / (end - start) : -1;
      if (fly >= 0) { P1.copy(climb ? e.position : at(nm)); D.subVectors(P1, P0); const len = D.length(), dir = D.clone().normalize(), side = new THREE.Vector3().crossVectors(dir, UP).normalize(), up = new THREE.Vector3().crossVectors(side, dir), lam = clamp(0.16 * (nm / 500) ** 0.7, 0.07, 0.42), pts = [], L = 1.05, head = fly * (len + (climb ? 0 : 0.2)); for (let i = 0; i <= 26; i++) { const d = head - (i / 26) * L; if (d < 0 || d > len) continue; pts.push(P0.clone().addScaledVector(dir, d).addScaledVector(up, 0.13 * Math.sin((d / lam) * 2 * PI - t * 14) * Math.sin((i / 26) * PI))); } packet.show(pts.length > 1); if (pts.length > 1) packet.set(pts); } else packet.show(false);
      if (phase >= end && was < end) { const k = Math.round(nm * 10) / 10; marks.set(k, (marks.get(k) || 0) + 1); draw(); }
      crowd.mesh.visible = climb; if (climb) { for (let i = 0; i < 34; i++) { const o = C[i]; o.u = (o.u + dt * 0.13) % 1; const y = CY + 0.6 + o.y + o.u * 1.6, x = -4.8 + o.u * 9.6; crowd.at(i, x, y, o.z + 1.4 - o.u * 2.4, 0.8); crowd.tint(i, new THREE.Color(col(o.nm))); } crowd.done(); }
      if ((clock += dt) < 0.12) return; clock = 0; const E = HC / nm; s.read('a', climb ? 'white light from outside' : 'one glowing hydrogen atom'); s.read('b', `${fmt(nm, 0)} nm, ${NAME(nm)}`); s.read('c', `${fmt(13.606 / p.low ** 2, 2)} − ${fmt(13.606 / H1 ** 2, 2)} = ${fmt(E, 2)} electronvolts`); s.read('d', `${marks.size} on the ruler so far`); s.read('e', climb ? `Takes in only light of ${fmt(nm, 0)} nm` : `Falls from level ${H1} to level ${p.low}`);
    },
    chart(ctx, w, h, c) {
      const Y = (E) => h - 16 - ((13.606 + E) / 13.606) * (h - 38), x0 = 60, x1 = w - 90; ctx.font = `12px ${c.sans}`; ctx.fillStyle = c.muted; ctx.fillText('energy of the electron', x0, 13); for (let n = 1; n <= 6; n++) { const E = -13.606 / n ** 2, on = n === p.low || n === hiN(); ctx.strokeStyle = on ? c.warn : c.faint; ctx.lineWidth = on ? 2.4 : 1.2; ctx.beginPath(); ctx.moveTo(x0, Y(E)); ctx.lineTo(x1, Y(E)); ctx.stroke(); if (n < 5) { ctx.fillStyle = on ? c.warn : c.muted; ctx.fillText(`level ${n}`, x1 + 8, Y(E) + 4 + (n === 4 ? -9 : n === 3 ? 0 : n === 2 ? 5 : 0)); } }
      const a = Y(-13.606 / hiN() ** 2), b = Y(-13.606 / p.low ** 2), x = (x0 + x1) / 2, up = p.way === 'climb'; ctx.strokeStyle = ctx.fillStyle = hue === '#fff' ? c.ink : hue; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x, b); ctx.stroke(); const y = up ? a : b, k = up ? 1 : -1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 8 * k); ctx.lineTo(x + 5, y + 8 * k); ctx.fill(); ctx.fillText(`${fmt(nm, 0)} nm`, x + 12, (a + b) / 2 + 4);
    },
  };
}

// ---------- 3. a flame test ----------

function test(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), FX = -2.4, BX = 2.1, BW = 5.4, BH = 1.35, W = 1080, H = 270; root.add(table2(s, 11.4, 4.8));
  const gas = burner(s, { h: 1.35, light: 0.75, air: 1 }); gas.position.set(FX, 0, 0); root.add(gas); const top = gas.top ?? 1.35;
  const stand = s.group(s.box(0.9, 0.08, 0.6, 'iron', { at: [0, 0.04, 0] }), s.cyl(0.045, 2.6, 'steel', { at: [0, 1.3, 0] }), s.box(0.2, 0.2, 0.2, 'black', { r: 0.04, at: [0, top + 0.62, 0] }), s.cyl(0.02, 1.25, 'zinc', { rot: [0, 0, PI / 2], at: [0.68, top + 0.62, 0], seg: 10 }), s.ring(0.09, 0.016, 'zinc', { at: [1.39, top + 0.62, 0], seg: 24 })); stand.position.set(FX - 1.38, 0, 0); root.add(stand); const bead = s.ball(0.075, 'white', { at: [FX, top + 0.62, 0], glow: 0.6 }); root.add(bead);
  const tongues = [0, 1, 2, 3, 4].map((i) => { const g = s.glow('white', 1, { opacity: 0.5 }); root.add(g); return g; }), sparks = s.many(new THREE.SphereGeometry(0.02, 6, 4), 70, 'white', { cast: false, plain: true }); root.add(sparks.mesh);
  // Dishes with the salts.
  const ids = Object.keys(SALT), dishes = ids.map((id, i) => { const g = s.group(s.lathe([[0, 0.03], [0.26, 0.03], [0.32, 0.1], [0.34, 0.1], [0.28, 0], [0, 0]], 'bone', { seg: 40, rough: 0.35 }), s.blob(0.21, SALT[id].heap, { bump: 0.14, seed: i + 2, squash: [1, 0.42, 1], at: [0, 0.09, 0], rough: 0.95 })); g.position.set(-1.75 + i * 0.82, 0, 1.55); root.add(g); s.onClick(g, () => s.set('salt', id)); return g; }), mark = s.ring(0.4, 0.02, 'warn', { rot: [PI / 2, 0, 0], plain: true }); root.add(mark); ids.forEach((id, i) => tag(SALT[id].label.toLowerCase(), () => [-1.75 + i * 0.82, 0.02, 1.95], { side: 'bottom', plain: true }));
  // Slit, grating and the strip on which the light falls.
  const lensBox = s.group(s.cyl(0.24, 0.9, 'black', { rot: [0, 0, PI / 2] }), s.cyl(0.28, 0.14, 'steel', { rot: [0, 0, PI / 2], at: [-0.42, 0, 0] })); lensBox.position.set(-1.15, top + 0.62, -0.35); lensBox.rotation.y = 0.25; root.add(lensBox, s.cyl(0.045, top + 0.4, 'steel', { at: [-1.15, (top + 0.4) / 2, -0.35] }), s.cyl(0.3, 0.07, 'iron', { at: [-1.15, 0.035, -0.35] }));
  let paint = null; const seen = s.paint(W, H, (c) => { paint = c; }), board = s.group(s.box(BW + 0.22, BH + 0.22, 0.12, 'iron', { r: 0.04 })), pic = s.textured(new THREE.PlaneGeometry(BW, BH), seen, { plain: true }); pic.position.z = 0.066; board.add(pic); board.position.set(BX, 2.55, -1.3); root.add(board); for (const k of [-1, 1]) root.add(s.box(0.14, 2, 0.14, 'iron', { at: [BX + k * 1.9, 0.95, -1.35] }));
  const beams = Array.from({ length: 6 }, () => { const q = s.rope(1, 'white', { r: 0.014, plain: true, cast: false, opacity: 0.8 }); root.add(q.bodies.mesh, q.joints.mesh); return q; }), X = (nm) => BX - BW / 2 + ((nm - 400) / 300) * BW, base = new THREE.Color(), white = new THREE.Color('#ffffff'); let clock = 0;
  pin('fire', () => [FX + 0.05, top + 1.05, 0.1]); pin('print', () => { const q = SALT[p.salt], nm = q.glow ? 640 : q.bands.reduce((a, b) => (b[1] > a[1] ? b : a))[0]; return [X(nm), 2.55, -1.2]; }); pin('wire', () => [FX, top + 0.62, 0.08]);
  return {
    root,
    refresh() {
      const q = SALT[p.salt], c = paint, img = c.createImageData(W, 1); base.set(mixed(q)); for (let i = 0; i < W; i++) { const nm = 400 + ((i + 0.5) / W) * 300, v = emitted(nm, q) ** 0.8, k = rgbOf(clamp(nm, 403, 697)); for (let j = 0; j < 3; j++) img.data[i * 4 + j] = 5 + k[j] * v; img.data[i * 4 + 3] = 255; } for (let y = 0; y < H; y++) c.putImageData(img, 0, y); c.fillStyle = 'rgba(255,255,255,0.5)'; for (let nm = 450; nm < 700; nm += 50) c.fillRect(((nm - 400) / 300) * W - 1, H - 16, 2, 16); seen.needsUpdate = true;
      tongues.forEach((g, i) => g.material.color.copy(base).lerp(white, i === 4 ? 0.6 : 0.08)); mark.position.set(dishes[ids.indexOf(p.salt)].position.x, 0.02, 1.55); bead.material = s.mat(SALT[p.salt].heap, { glow: 0.5 });
      const list = q.glow ? [430, 480, 530, 580, 630, 680].map((nm) => [nm]) : q.bands; beams.forEach((b, i) => { const l = list[i]; b.show(Boolean(l)); if (l) { b.set([[-0.72, top + 0.62, -0.46], [X(l[0]), 2.55, -1.2]]); b.tint(new THREE.Color(wavelengthToRGB(l[0]).replace(/rgba\((.+),1\)/, 'rgb($1)'))); } });
    },
    update(dt, t) {
      gas.flicker?.(t); tongues.forEach((g, i) => { const w = 0.5 + 0.5 * Math.sin(t * (5 + i) + i * 2); g.position.set(FX + 0.05 * Math.sin(t * 4 + i * 1.7), top + 0.7 + i * 0.3 + w * 0.05, 0.05); g.scale.set(1.15 - i * 0.16, 1.5 - i * 0.12 + w * 0.12, 1); g.material.opacity = i === 4 ? 0.12 : 0.5; });
      const it = p.salt === 'iron'; for (let i = 0; i < 70; i++) { const u = (t * (0.5 + (i % 7) * 0.06) + i * 0.137) % 1, a = i * 2.4, r = u * (0.3 + (i % 5) * 0.16); if (!it && i > 22) { sparks.hide(i); continue; } sparks.at(i, FX + Math.cos(a) * r, top + 0.7 + u * 1.7 - (it ? u * u * 0.9 : 0), Math.sin(a) * r, 1 - u * 0.7); if (i % 9 === Math.floor(t * 9) % 9) sparks.tint(i, base); } sparks.done();
      if ((clock += dt) < 0.12) return; clock = 0; const q = SALT[p.salt], best = q.glow ? null : q.bands.reduce((a, b) => (b[1] > a[1] ? b : a))[0]; s.read('a', q.glow ? 'glowing iron dust in a gas flame' : `${q.label.toLowerCase()} salt in a gas flame`); s.read('b', q.glow ? 'golden: all colours, red strongest' : `strongest at ${fmt(best, 0)} nm`); s.read('c', q.glow ? 'any amount' : `${fmt(HC / best, 2)} electronvolts for each portion`); s.read('d', q.glow ? 'none: an unbroken band' : `${q.bands.length} lines or bands`); s.read('e', q.glow ? 'Solid bits glow because they are hot' : { sr: 'Crimson red', ba: 'Pale green', cu: 'Blue, and hard to keep', na: 'Strong yellow', ca: 'Orange-red' }[p.salt]);
    },
    chart(ctx, w, h, c) { rainbowCurve(ctx, w, h, c, (nm) => emitted(nm, SALT[p.salt])); },
  };
}

// ---------- 4. a firework ----------

function firework(s) {
  const { p, THREE } = s, { root, tag, pin } = scene(s), N = s.low ? 130 : 230, TRAIL = s.low ? 4 : 9, MX = -0.9, TOP = 5.4; // 1 unit = 20 m
  root.add(s.cyl(7.6, 0.2, 'grass', { at: [0, -0.1, 0], tex: 'grass' })); for (const [x, z, r] of [[-5, -2.4, 0.3], [-3.7, -3.2, 0.1], [4.2, -3, -0.2], [5.4, -1.7, -0.5]]) { const h = house(s, { w: 1, h: 0.62, d: 0.8, lit: true }); h.position.set(x, 0, z); h.rotation.y = r; root.add(h); } for (const [x, z, h, q] of [[-6.1, -1.2, 1.1, 1], [-2.5, -3.9, 1.4, 2], [3.1, -4, 1.3, 4], [6.2, -2.8, 1, 5]]) { const t = tree(s, { h, seed: q }); t.position.set(x, 0, z); root.add(t); }
  root.add(s.box(0.9, 0.16, 0.5, 'wood', { at: [MX, 0.08, 0] })); for (const k of [-0.25, 0, 0.25]) root.add(s.cyl(0.09, 0.62, 'black', { at: [MX + k, 0.42, 0] }));
  // A shell, cut open: stars around a bursting charge, a fuse, and the lifting charge below.
  const model = s.group(); model.position.set(2.75, 1.05, 2.2); root.add(model); const R = 0.82, half = { arc: PI, from: PI / 2 }, bowl = (r, name, t = 0.06) => s.lathe([...Array.from({ length: 25 }, (_, i) => [Math.sin((i / 24) * PI) * r, -Math.cos((i / 24) * PI) * r]), ...Array.from({ length: 25 }, (_, i) => [Math.sin((i / 24) * PI) * (r - t), Math.cos((i / 24) * PI) * (r - t)])], name, { ...half, seg: 48, rough: 0.9 });
  model.add(bowl(R, 'wood'), bowl(0.42, 'bone', 0.04), s.sculpt([{ ball: [0, 0, -0.02], r: 0.3 }, { ball: [0.14, 0.1, 0.06], r: 0.16 }, { ball: [-0.12, -0.1, 0.08], r: 0.17 }], 'black', { cell: 0.04 }), s.cyl(0.05, 0.62, 'red', { at: [0, -0.62, 0] }), s.tube([[0, 0.8, 0], [0.05, 1.1, 0], [0.3, 1.32, 0.05], [0.62, 1.28, 0.1]], 0.028, 'sand'), s.cyl(0.42, 0.24, 'red', { top: 0.3, at: [0, -0.9, 0] })); root.add(s.cyl(0.5, 0.06, 'iron', { at: [2.75, 0.03, 2.2] }));
  const grain = s.many(new THREE.SphereGeometry(0.095, 14, 10), 64, 'white', { rough: 0.9 }); model.add(grain.mesh); let g = 0; for (let ring = 0; ring < 5; ring++) { const a = ((ring + 0.5) / 5) * PI, r = 0.6, n = Math.max(3, Math.round(Math.sin(a) * 9)); for (let i = 0; i < n && g < 64; i++) { const b = PI + (i / (n - 1)) * PI; grain.at(g++, Math.cos(b) * Math.sin(a) * r, Math.cos(a) * r, Math.sin(b) * Math.sin(a) * r * 0.98 + 0.03); } } for (; g < 64; g++) grain.hide(g); grain.done();
  tag('shell, cut open', () => [2.75, 0.04, 2.8], { side: 'bottom', plain: true });
  const stars = s.many(new THREE.SphereGeometry(0.05, 8, 6), N * TRAIL, 'white', { cast: false, plain: true }); root.add(stars.mesh); const flash = s.glow('#fff2d0', 5, { opacity: 0 }), glowB = s.glow('white', 7, { opacity: 0 }), tail = s.many(new THREE.SphereGeometry(0.035, 6, 5), 30, '#ffcf8a', { cast: false, plain: true }); root.add(flash, glowB, tail.mesh);
  const rand = s.rng(14), dir = Array.from({ length: N }, (_, i) => { const z = 1 - (2 * (i + 0.5)) / N, a = i * 2.39996, h = Math.sqrt(1 - z * z), k = 0.93 + rand() * 0.12; return [Math.cos(a) * h * k, z * k, Math.sin(a) * h * k, rand()]; }), base = new THREE.Color(), ember = new THREE.Color('#3a1408'), mix = new THREE.Color(), hot = new THREE.Color('#fff6e0'); let t0 = 0, clock = 0;
  // Air stops the light stars quickly: distance = v/k · (1 − e^(−kt)), and they sink with g·t/k.
  const K = 1.5, V0 = 5, G = 0.5, UP = 1.7, CX = MX + 0.75, place = (d, t) => { const r = (V0 / K) * (1 - Math.exp(-K * t)), sink = (G / K) * (t - (1 - Math.exp(-K * t)) / K); return [CX + d[0] * r, TOP + d[1] * r - sink, d[2] * r]; };
  pin('burst', () => t0 > UP + 0.2 && t0 < UP + 3 && place(dir[Math.floor(N * 0.2)], t0 - UP)); pin('star', () => [2.75 + 0.42, 1.05 + 0.42, 2.25]); pin('charge', () => [2.72, 1.0, 2.45]); pin('fuse', () => [2.75 + 0.4, 2.35, 2.25]); pin('mortar', () => [MX, 0.72, 0.05]);
  return {
    root, launch() { t0 = 0; s.announce('A rocket shell rises and bursts.'); },
    refresh() { base.set(mixed(SALT[p.salt])); glowB.material.color.copy(base); for (let i = 0; i < 64; i++) grain.tint(i, mix.copy(s.tone(SALT[p.salt].heap)).lerp(base, 0.35)); },
    update(dt) {
      t0 += dt; if (t0 > 7.2) t0 = 0; const t = t0 - UP, rise = clamp(t0 / UP, 0, 1), iron = p.salt === 'iron';
      for (let i = 0; i < 30; i++) { const q = rise - i * 0.018; if (t > 0.05 || q <= 0) { tail.hide(i); continue; } const y = 0.7 + (TOP - 0.7) * (1 - (1 - q) ** 1.8); tail.at(i, MX + 0.75 * q, y, 0, 1.3 - i * 0.04); } tail.done();
      flash.position.set(CX, TOP, 0); flash.material.opacity = s.calm ? 0 : clamp(1 - t / 0.45, 0, 1) * (t > 0 ? 0.8 : 0); glowB.position.copy(flash.position); glowB.material.opacity = t > 0 ? 0.32 * Math.exp(-t * 0.6) * clamp(3.4 - t, 0, 1) : 0;
      for (let i = 0; i < N; i++) for (let k = 0; k < TRAIL; k++) { const j = i * TRAIL + k, d = dir[i], back = t - k * (iron ? 0.1 : 0.055), life = 2.7 + d[3] * 0.7; if (t <= 0 || back <= 0 || back > life) { stars.hide(j); continue; } const q = place(d, back), fade = clamp((life - back) / 0.7, 0, 1); stars.at(j, q[0], q[1], q[2], (1 - k / (TRAIL + 1)) * (0.35 + 0.65 * fade) * (iron ? 0.75 : 1)); stars.tint(j, mix.copy(base).lerp(hot, clamp(0.75 - back * 2.2, 0, 1)).lerp(ember, k / TRAIL * 0.55 + (1 - fade) * 0.5)); } stars.done();
      if ((clock += dt) < 0.12) return; clock = 0; const q = SALT[p.salt], best = q.glow ? null : q.bands.reduce((a, b) => (b[1] > a[1] ? b : a))[0]; s.read('a', q.glow ? 'glowing iron filings' : `stars with ${q.label.toLowerCase()} salt`); s.read('b', q.glow ? 'gold, as long as they are hot' : `strongest at ${fmt(best, 0)} nm`); s.read('c', q.glow ? 'any amount' : `${fmt(HC / best, 2)} electronvolts for each portion`); s.read('d', q.glow ? 'none: an unbroken band' : `${q.bands.length} lines or bands`); s.read('e', t < 0 ? 'The shell rises' : t < 3.2 ? `Burst, about ${fmt((V0 / K) * (1 - Math.exp(-K * t)) * 40, 0)} m across` : 'The stars have burnt out');
    },
    chart(ctx, w, h, c) { rainbowCurve(ctx, w, h, c, (nm) => emitted(nm, SALT[p.salt])); },
  };
}
