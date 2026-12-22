// What makes a molecule coloured. Four scenes: the long carotene chain above a carrot, an indigo vat, a worn pair of jeans
// and a stain under bleach. Every colour of a dyed thing is computed: measured absorption → light left over
// (Kubelka and Munk's law for paint and cloth) → what the eye makes of it.
import { fmt, clamp, lerp, label, plot, wavelengthToRGB } from '../kit.js';
import { ATOM, molecule, pipette, table } from '../sim/props.js';

const TAU = Math.PI * 2, sm = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); }, seg = (u, a, b) => sm((u - a) / (b - a));

// ---------- from absorption to colour ----------

const NM = Array.from({ length: 41 }, (_, i) => 380 + i * 8);
const bell = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2);
const SUN = NM.map((l) => ((500 / l) ** 5 * (Math.exp(2490 / 500) - 1)) / (Math.exp(2490 / l) - 1)); // 5778 K
// CIE 1931 eye response (Wyman, Sloan and Shirley 2013).
const EYE = NM.map((l) => [1.056 * bell(l, 599.8, 0.0264, 0.0323) + 0.362 * bell(l, 442, 0.0624, 0.0374) - 0.065 * bell(l, 501.1, 0.049, 0.0382), 0.821 * bell(l, 568.8, 0.0213, 0.0247) + 0.286 * bell(l, 530.9, 0.0613, 0.0322), 1.217 * bell(l, 437, 0.0845, 0.0278) + 0.681 * bell(l, 459, 0.0385, 0.0725)]);
const WHITE = [0, 1, 2].map((k) => SUN.reduce((n, v, i) => n + v * EYE[i][k], 0));
/** Linear RGB of a thing that sends back the share f(nm) of sunlight. */
export const seen = (f) => {
  const r = NM.map(f), [X, Y, Z] = [0.9505, 1, 1.089].map((w, k) => (w * SUN.reduce((n, v, i) => n + v * r[i] * EYE[i][k], 0)) / WHITE[k]);
  return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((v) => clamp(v, 0, 1));
};
/** Kubelka–Munk: the share of light that comes back from a thick layer; k = swallowing over scattering. */
export const back = (k) => 1 + k - Math.sqrt(k * k + 2 * k);
const wave = (nm) => 1e7 / nm; // wavenumber, cm⁻¹: proportional to energy
/** Absorption of a carotene chain, 1 at its measured maximum: a row of bands one C=C vibration (1400 cm⁻¹) apart. */
const chainBand = (top, wide = 620) => { const E = wave(top), f = (l) => [[-1370, 0.86], [0, 1], [1400, 0.66], [2800, 0.36], [4200, 0.24], [5600, 0.16], [7000, 0.1]].reduce((n, [d, h]) => n + h * Math.exp(-0.5 * ((wave(l) - E - d) / wide) ** 2), 0), m = f(top); return (l) => f(l) / m; };
const blueRaw = (l) => Math.exp(-0.5 * ((wave(l) - wave(662)) / 1500) ** 2) + 0.8 * Math.exp(-0.5 * ((wave(l) - wave(598)) / 2100) ** 2) + 0.2 * Math.exp(-0.5 * ((l - 340) / 60) ** 2) + 0.19, blueTop = blueRaw(645);
const indigo = (l) => blueRaw(l) / blueTop, leuco = (l) => 0.35 * Math.exp(-0.5 * ((l - 412) / 36) ** 2); // on cotton; dissolved
const PULP = (l) => 0.025 + 0.2 * Math.exp(-Math.max(0, l - 380) / 40), COTTON = (l) => 0.012 + 0.03 * Math.exp(-Math.max(0, l - 380) / 60); // without any dye

// The same skeleton of 40 carbon atoms with ever more double bonds in a row, as a plant builds it. Wavelength (nm) of the
// strongest absorption and its strength (1000 L/mol/cm), measured in hexane.
const CHAINS = { 3: ['phytoene', 286, 68, [14, 18]], 5: ['phytofluene', 348, 73, [10, 18]], 7: ['zeta-carotene', 400, 138, [10, 22]], 9: ['neurosporene', 440, 157, [6, 22]], 11: ['lycopene', 470, 185, [6, 26]], ring: ['beta-carotene', 450, 139, [6, 26]] };
const chainOf = (p) => CHAINS[p.n === 11 && p.ring ? 'ring' : p.n];
/** Absorption in the carrot over that at 450 nm by one unit. In the plant carotene sits in tiny crystals; that shifts it by 7 %. */
const inCarrot = (p) => { const [, top, eps] = chainOf(p), f = chainBand(top, p.n === 11 && p.ring ? 800 : 620); return (l) => (p.amount / 10) * (eps / 139) * f(l / 1.07); };

/** A plain name for a linear RGB colour. */
export function named(rgb) {
  const [r, g, b] = rgb.map((x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, sat = hi ? d / hi : 0, H = d ? 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0;
  if (sat < 0.12) return hi > 0.8 ? 'cream white' : 'grey';
  const hue = H < 9 || H > 340 ? 'red' : H < 21 ? 'orange-red' : H < 34 ? 'orange' : H < 48 ? 'amber' : H < 72 ? 'yellow' : H < 165 ? 'green' : H < 195 ? 'blue-green' : H < 255 ? 'blue' : 'violet';
  return `${sat < 0.45 && hi > 0.6 ? 'pale ' : hi < 0.5 ? 'dark ' : ''}${hue}`;
}

const SHOW = [{ value: 'chain', label: 'Carrot', view: 'home' }, { value: 'vat', label: 'Indigo vat' }, { value: 'jeans', label: 'Worn jeans' }, { value: 'stain', label: 'Bleach a stain' }];

export default {
  id: 'dyes',
  label: 'A long orange carotene molecule above a carrot on a kitchen board, with coloured light falling on both',
  shadow: 8,
  views: {
    home: { from: [0.5, 4.6, 12.8], at: [0, 2.15, 0] },
    molecule: { from: [0.3, 4.2, 8.6], at: [0, 3.35, 0] },
    middle: { from: [0.9, 3.9, 4.6], at: [0, 3.35, 0] },
    end: { from: [3.4, 4.1, 4.2], at: [2.9, 3.3, 0] },
    carrot: { from: [0.8, 2.9, 7.2], at: [0, 0.6, 0.3] },
    vat: { from: [0.3, 4.4, 13], at: [0, 2.45, 0] },
    dip: { from: [-1.6, 3.9, 8.4], at: [-2, 2.45, 0] },
    lens: { from: [3.1, 3.7, 7.6], at: [3.1, 3.25, 0.6] },
    shades: { from: [-4.4, 3.2, 6.4], at: [-4.7, 2.5, -1] },
    jeans: { from: [0.4, 3.7, 13], at: [0, 2.55, 0] },
    pair: { from: [-2.3, 3, 8.2], at: [-2.7, 2.6, 0] },
    weave: { from: [2, 4.3, 6.2], at: [2.75, 3.95, 0.2] },
    yarn: { from: [1.7, 2.2, 6.4], at: [2.7, 1.25, 0.4] },
    stain: { from: [0.2, 6.6, 11.2], at: [0, 1.15, -0.1] },
    shirt: { from: [-1.2, 5.6, 5.6], at: [-1.3, 0.3, 0.1] },
    cut: { from: [2.9, 5.2, 7], at: [2.9, 2.35, -0.3] },
    bottle: { from: [-3.4, 3.4, 5.4], at: [-3.7, 0.85, -0.6] },
  },
  params: {
    mode: { label: 'Show', value: 'chain', options: SHOW },
    n: { label: 'Double bonds in a row', min: 3, max: 11, step: 2, value: 11, format: (v) => String(Math.round(v)), when: (p) => p.mode === 'chain' },
    ring: { label: 'Ends closed into rings', value: true, when: (p) => p.mode === 'chain' && p.n === 11 },
    amount: { label: 'Dye in the carrot', min: 0, max: 200, step: 1, value: 83, unit: 'mg/kg', when: (p) => p.mode === 'chain' },
    dips: { label: 'Dips in the vat', min: 0, max: 10, step: 1, value: 1, when: (p) => p.mode === 'vat' },
    agent: { label: 'Reducing agent in the vat', value: true, when: (p) => p.mode === 'vat' },
    air: { label: 'Oxygen in the air', value: true, when: (p) => p.mode === 'vat' },
    coats: { label: 'Yarn dipped', min: 1, max: 10, step: 1, value: 8, unit: 'times', when: (p) => p.mode === 'jeans' },
    wear: { label: 'Rubbed and washed', min: 0, max: 100, step: 1, value: 45, unit: '%', when: (p) => p.mode === 'jeans' },
    cleaner: { label: 'On the stain', value: 'chlorine', options: [{ value: 'none', label: 'Water only' }, { value: 'oxygen', label: 'Oxygen bleach' }, { value: 'chlorine', label: 'Chlorine bleach' }], when: (p) => p.mode === 'stain' },
    minutes: { label: 'Time', min: 0, max: 20, step: 0.1, value: 0, unit: 'min', digits: 1, when: (p) => p.mode === 'stain' },
    shirt: { label: 'T-shirt', value: 'white', options: [{ value: 'white', label: 'White' }, { value: 'blue', label: 'Dyed blue' }], when: (p) => p.mode === 'stain' },
  },
  actions: { white: 'White carrot', dip: 'Dip the yarn', rub: 'Wear them', pour: 'Bleach it', rinse: 'Rinse', fresh: 'Fresh stain' },
  readouts: { a: 'Molecule', b: 'Swallows most at', c: 'Colour left over', d: 'Now' },
  chart: { height: 142, label: 'How strongly each wavelength is swallowed, the light that is left over, and its colour' },
  notes: {
    moleculeAt: { title: 'One molecule', text: 'Dark balls are carbon, white ones hydrogen. Real length: about three millionths of a millimetre.' },
    carrotAt: { title: 'The carrot', text: 'Its colour is computed from the dye above and its amount. An orange carrot holds about 80 milligrams per kilogram.' },
    vatAt: { title: 'The vat', text: 'Water, indigo, something alkaline and a reducing agent. The front of the tub is cut away.' },
    dyeAt: { title: 'Enlarged', text: 'One cotton fibre and molecules of indigo. Red pairs are oxygen from the air, small blue balls are electrons.' },
    jeansAt: { title: 'A pair of jeans', text: 'Only the yarns that run lengthwise are dyed. The crosswise ones stay white, so the inside is pale.' },
    yarnAt: { title: 'One yarn, cut', text: 'A few hundred cotton fibres twisted together. In reality the yarn is about half a millimetre thick.' },
    shirtAt: { title: 'Tomato sauce', text: 'Its red dye is lycopene, a carotene chain with open ends. It likes fat and cotton, not water.' },
    bottleAt: { title: 'Never mix it', text: 'Bleach with vinegar, limescale remover or an ammonia cleaner gives off poisonous gases. Use it alone, with gloves and an open window.' },
    lensAt: { title: 'On the fibre', text: 'Orange: whole dye molecules on cotton. Green and red pairs: the bleach, one chlorine and one oxygen atom.' },
  },
  anchors: ['cloud', 'ends', 'swallowed', 'through', 'slices', 'hank', 'skinAt', 'docked', 'free', 'oxygenAt', 'electronAt', 'grains', 'rack', 'knee', 'pocket', 'cuff', 'weaveAt', 'crest', 'core', 'rim', 'stone', 'stainAt', 'whole', 'cutAt', 'piece', 'halo'],

  build(s) {
    const { p } = s, scenes = { chain: carrotScene(s), vat: vatScene(s), jeans: jeansScene(s), stain: stainScene(s) }, redo = (k, f) => () => scenes[k][f]();
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, n: redo('chain', 'make'), ring: redo('chain', 'make'), amount: redo('chain', 'tint'), dips: redo('vat', 'dip'), coats: redo('jeans', 'dye'), agent: redo('vat', 'mix'), wear: redo('jeans', 'dye'), cleaner: redo('stain', 'tint'), minutes: redo('stain', 'tint'), shirt: redo('stain', 'tint') },
      act: {
        white() { s.set('mode', 'chain'); s.set('n', 3); },
        dip() { s.set('mode', 'vat'); if (p.dips >= 10) s.set('dips', 0); s.set('dips', p.dips + 1); },
        rub() { s.set('mode', 'jeans'); s.set('wear', 0); scenes.jeans.rub(); },
        pour() { s.set('mode', 'stain'); if (p.cleaner === 'none') s.set('cleaner', 'chlorine'); s.set('minutes', 0); scenes.stain.fresh(); scenes.stain.pour(); },
        rinse() { s.set('mode', 'stain'); scenes.stain.rinse(); },
        fresh() { s.set('mode', 'stain'); s.set('minutes', 0); scenes.stain.fresh(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- shared pieces ----------

/** Swallowed light (curve), light left over (strip) and the colour they make (patch). take, left: functions of nm, 0–1. */
function spectrum(ctx, w, h, c, { take, left, colour, marks = [], key, ghost, text }) {
  const wide = w > 520, x = wide ? 74 : 14, W = w - x - (wide ? 132 : 74), top = 16, H = h - 66, A = 250, B = 750, nm = (i, n) => A + ((B - A) * i) / n, curve = (f) => Array.from({ length: 126 }, (_, i) => [nm(i, 125), f(nm(i, 125))]);
  const { mx, my } = plot(ctx, { x, y: top, w: W, h: H, xmin: A, xmax: B, ymin: 0, ymax: 1.12, grid: 2, c, series: [...(ghost ? [{ data: curve(ghost), color: c.muted, width: 1.4, dash: [4, 4] }] : []), { data: curve(take), color: c.ink, width: 2.6 }] });
  for (const [at, name, on] of marks) { ctx.fillStyle = on ? c.accent : c.muted; ctx.beginPath(); ctx.arc(mx(at), my(0), on ? 5 : 3.2, 0, 7); ctx.fill(); label(ctx, name, mx(at), top - 5, { color: on ? c.accent : c.muted, size: 11, align: 'center', weight: on ? 700 : 500 }); }
  // The strip: each wavelength in its own colour, as bright as the share that is left over.
  const y = top + H + 8, n = 150; for (let i = 0; i < n; i++) { const l = nm(i + 0.5, n), k = clamp(left(l), 0, 1); ctx.globalAlpha = 1; ctx.fillStyle = '#15130f'; ctx.fillRect(x + (W * i) / n, y, W / n + 0.7, 15); if (l < 390) { ctx.globalAlpha = 0.75 * k; ctx.fillStyle = '#b9b4c6'; } else { ctx.globalAlpha = k; ctx.fillStyle = wavelengthToRGB(l); } ctx.fillRect(x + (W * i) / n, y, W / n + 0.7, 15); }
  ctx.globalAlpha = 1; label(ctx, 'ultraviolet', mx(316), y + 28, { color: c.muted, size: 11, align: 'center' }); for (const l of [400, 500, 600, 700]) label(ctx, `${l}${l === 700 && wide ? ' nm' : ''}`, mx(l), y + 28, { color: c.muted, size: 11, align: 'center' });
  if (wide) { label(ctx, 'swallowed', x - 8, top + 14, { color: c.ink, size: 11, align: 'right' }); label(ctx, 'left over', x - 8, y + 12, { color: c.muted, size: 11, align: 'right' }); if (key) label(ctx, key, x - 8, top - 5, { color: c.muted, size: 11, align: 'right' }); }
  const q = wide ? 62 : 44, px = w - (wide ? 66 : 32) - q / 2, py = top + 4; ctx.fillStyle = `rgb(${colour.map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))).join(',')})`; ctx.beginPath(); ctx.roundRect(px, py, q, q * 0.8, 6); ctx.fill(); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.stroke();
  label(ctx, text || named(colour), px + q / 2, py + q * 0.8 + 16, { color: c.ink, size: wide ? 12 : 11, align: 'center' });
}

/** A place whose molecule can be exchanged; old shapes are thrown away. */
function slot(s, parent) { const g = s.group(); parent.add(g); g.show = (spec, size, opts) => { for (const c of [...g.children]) { c.traverse((o) => { o.geometry?.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); g.remove(c); } return g.add(g.mol = molecule(s, spec, { size, ...opts })); }; return g; }

/** Packet of light along y: the crests stand as far apart as the wavelength says (4000 nm = one scene unit). */
function packet(s, nm) {
  const { THREE } = s, L = 0.56, step = nm / 4000, pts = Array.from({ length: 65 }, (_, i) => { const y = (i / 64 - 0.5) * L; return new THREE.Vector3(Math.sin((y / step) * TAU) * 0.075 * Math.exp(-((y / (L * 0.3)) ** 2)), y, 0); });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), s.low ? 48 : 96, 0.013, 5);
}
const LIGHT = [[310, '#9a93ad'], [415, '#7a46cc'], [455, '#2c62dd'], [485, '#1f9fc0'], [525, '#37a34b'], [575, '#d9bd22'], [605, '#e98a24'], [660, '#cf3527']];

// ---------- 1. the carotene chain and the carrot ----------

/** Carbon skeleton of a carotene (32 atoms in the chain, 8 side groups) with all its hydrogen, in ångström. */
export function carotene(run, ring) {
  const V = (x, y, z = 0) => [x, y, z], add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const C = [], bonds = [], dbl = new Set(), side = [2, 6, 10, 14, 19, 23, 27, 31]; C[0] = null;
  for (let i = 1; i <= 32; i++) C[i] = V((i - 16.5) * 1.25, i % 2 ? -0.36 : 0.36);
  for (let i = 2; i < 32; i += 4) if (i !== 14 && i !== 18) dbl.add(i); // the double bonds every member of the family has
  for (let i = run[0]; i <= run[1]; i += 2) dbl.add(i);
  const rings = ring ? [[7, 1], [26, -1]] : [], gone = new Set(), extra = [];
  for (const [at, way] of rings) { // atoms 2–7 (and 26–31) bend back into a ring of six that is twisted out of the plane of the chain
    const next = at + way, d = unit(add(C[at], C[next], -1)), up = unit(cross([0, 0, 1], d)), a = 0.8, w = add(up.map((v) => v * Math.cos(a)), [0, 0, Math.sin(a)]), n = unit(cross(d, w)), mid = add(C[at], d, 1.42), idx = [0, 1, 2, 3, 4, 5].map((k) => at - way * k);
    idx.forEach((i, k) => { const q = (k * TAU) / 6; C[i] = add(add(add(mid, d, -1.42 * Math.cos(q)), w, 1.42 * Math.sin(q) * (at === 7 ? 1 : -1)), n, k === 3 ? 0.35 : k === 4 ? -0.35 : 0); });
    gone.add(at - way * 6); extra.push([at, idx[5], mid, n]);
  }
  const atoms = [], id = {}, put = (el, q) => atoms.push([el, ...q]) - 1; for (let i = 1; i <= 32; i++) if (!gone.has(i)) id[i] = put('C', C[i]);
  for (let i = 1; i < 32; i++) if (id[i] !== undefined && id[i + 1] !== undefined) { const skip = ring && ((i === 2) || (i === 30)) ? false : dbl.has(i); bonds.push([id[i], id[i + 1], skip ? 2 : 1]); }
  const methyl = []; for (const [a, b, mid, n] of extra) { bonds.push([id[a], id[b], 1]); const out = unit(add(C[b], mid, -1)); for (const k of [-1, 1]) { const m = put('C', add(add(C[b], out, 0.86), n, k * 1.25)); bonds.push([id[b], m, 1]); methyl.push(m); } }
  for (const i of side) { if (ring && (i === 2 || i === 31)) continue; const near = [i - 1, i + 1].filter((k) => C[k] && !gone.has(k)).map((k) => add(C[k], C[i], -1)), out = unit(near.reduce((q, v) => add(q, v, -1), [0, 0, 0])); const m = put('C', add(C[i], out, 1.5)); bonds.push([id[i], m, 1]); methyl.push(m); }
  // Hydrogen fills every free place: four bonds for each carbon.
  const heavy = atoms.length; for (let k = 0; k < heavy; k++) {
    const mine = bonds.filter(([a, b]) => (a === k || b === k) && a < heavy && b < heavy), o = atoms[k].slice(1), dirs = mine.map(([a, b]) => unit(add(atoms[a === k ? b : a].slice(1), o, -1))), free = 4 - mine.reduce((q, [, , d]) => q + d, 0), out = unit(dirs.reduce((q, v) => add(q, v, -1), [0, 0, 0])); if (free <= 0) continue;
    let H; if (free === 1) H = [out]; else if (free === 2) { const n = unit(dirs.length > 1 ? cross(dirs[0], dirs[1]) : [0, 0, 1]); H = [add(out.map((v) => v * 0.58), n, 0.82), add(out.map((v) => v * 0.58), n, -0.82)]; } else { const u = dirs[0], a = unit(cross(u, Math.abs(u[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1])), b = cross(u, a); H = [0, 1, 2].map((j) => add(add(u.map((v) => v * -0.33), a, 0.94 * Math.cos((j * TAU) / 3)), b, 0.94 * Math.sin((j * TAU) / 3))); }
    for (const q of H) bonds.push([k, put('H', add(o, q, 1.08)), 1]);
  }
  const from = C[run[0]][0], to = C[run[1] + 1][0]; return { atoms, bonds, from: Math.min(from, to), to: Math.max(from, to), hydrogens: atoms.length - heavy };
}

/** Taproot along x with its thick end at −x: soft shoulders, fine rings of scars, a thin tail. */
function rootShape(s, len, r, seed) {
  const { THREE } = s, rand = s.rng(seed), nu = s.low ? 48 : 120, nv = s.low ? 18 : 40, P = [], C = [], I = [];
  const scars = Array.from({ length: 34 }, () => [rand() ** 1.2 * 0.9 + 0.03, rand() * TAU, rand.range(0.5, 1.5), rand.range(0.4, 1)]), kink = rand.range(-0.5, 0.5);
  for (let i = 0; i <= nu; i++) { const u = i / nu, body = r * Math.min(1, Math.sqrt(1 - (1 - Math.min(1, u / 0.09)) ** 2) * 0.86 + 0.14) * (1 - 0.5 * u ** 1.15) * (u > 0.86 ? Math.sqrt(Math.max(0, 1 - ((u - 0.86) / 0.14) ** 1.3)) * 0.93 + 0.07 : 1), cy = Math.sin(u * 3.6 + kink) * 0.045 * len * 0.3, cz = Math.sin(u * 2.4 + 1 + kink * 2) * 0.05 * len * 0.3;
    for (let j = 0; j <= nv; j++) { const a = (j / nv) * TAU; let k = 1 + 0.018 * Math.sin(3 * a + u * 9 + seed) + 0.012 * Math.sin(u * 47 + Math.sin(a * 2)), dark = 1; for (const [su, sa, w, d] of scars) { const da = Math.abs(((a - sa + 9.42) % TAU) - Math.PI); if (da < w) { const e = Math.exp(-(((u - su) / 0.0055) ** 2)) * (1 - (da / w) ** 2) * d; k -= 0.028 * e; dark -= 0.2 * e; } } dark *= 1 - 0.18 * seg(0.06, u, 0.0) ; P.push((u - 0.5) * len, cy + Math.cos(a) * body * k, cz + Math.sin(a) * body * k); C.push(dark, dark, dark); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv; for (const q of ['X', 'Y', 'Z']) { const m = (N[`get${q}`](a) + N[`get${q}`](b)) / 2; N[`set${q}`](a, m); N[`set${q}`](b, m); } } return g;
}

function carrotScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5), low = s.low;
  root.add(table(s, { w: 12.4, d: 5.6, h: 0.18, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root);
  root.add(s.box(8.2, 0.17, 3.1, 'wood', { r: 0.07, at: [0.35, 0.085, 0.25] }), s.box(7.5, 0.012, 0.05, 'darkwood', { at: [0.35, 0.172, 1.62], r: 0 }));
  const v = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const Y = 0.17, skin = new THREE.MeshStandardNodeMaterial({ vertexColors: true }); skin.roughness = 0.5; const flesh = [skin];
  // Two whole carrots with their green, one cut into slices.
  const whole = (len, r, seed, at, turn) => { const g = s.group(), m = new THREE.Mesh(rootShape(s, len, r, seed), skin); m.castShadow = m.receiveShadow = true; g.add(m, s.cyl(r * 0.3, r * 0.16, 'leaf', { rot: [0, 0, Math.PI / 2], at: [-len / 2 + 0.02, 0.05, 0.03] })); g.position.set(...at); g.rotation.y = turn; root.add(g); return g; };
  whole(4.5, 0.46, 3, [0.35, Y + 0.44, 0.15], 0.05); whole(3.9, 0.39, 8, [0.75, Y + 0.38, -0.78], -0.1);
  const blade = new THREE.SphereGeometry(1, 7, 5); blade.scale(1, 0.12, 0.42); blade.translate(0.9, 0, 0);
  const bits = s.many(blade, 460, 'leaf', { rough: 0.7 }), q = new THREE.Quaternion(), e = new THREE.Euler(), greens = ['#4f8a3c', '#5f9a45', '#43793a'].map((x) => new THREE.Color(x)); root.add(bits.mesh); let k = 0;
  for (const [cx, cy, cz, seedZ] of [[-1.95, Y + 0.5, 0.2, 0], [-1.2, Y + 0.44, -0.62, 1]]) for (let f = 0; f < 4; f++) {
    const spread = (f - 1.5) * 0.34 + seedZ * -0.22, len = 1.9 + 0.35 * Math.sin(f * 2.3 + seedZ), pt = (t) => [cx - t * len * Math.cos(spread), cy + Math.sin(t * 2.6) * (0.28 + 0.12 * (f % 2)) - 0.42 * t * t, cz + Math.sin(spread) * t * len];
    root.add(s.tube([0, 0.25, 0.5, 0.75, 1].map(pt), 0.028, 'leaf', { seg: 14 }));
    for (let i = 0; i < 9; i++) for (const w of [-1, 1]) { const t = 0.34 + i * 0.075, o = pt(t), size = 0.5 * Math.sin(Math.min(1, (1.06 - t) * 1.7) * 1.57) + 0.06, a = -spread + Math.PI + w * 1.05; for (let j = 0; j < 3; j++) { if (k >= 460) break; const d = size * (0.24 + 0.3 * j), b = a + (j === 2 ? 0 : (j ? -1 : 1) * 0.75); e.set(rand.range(-0.4, 0.4), b, rand.range(-0.1, 0.3)); bits.turn(k, o[0] + Math.cos(a) * d * 0.9, o[1] + 0.02 + 0.05 * j, o[2] - Math.sin(a) * d * 0.9, [size * 0.2, size * 0.2, size * 0.24], q.setFromEuler(e)).tint(k++, greens[(i + j) % 3]); } }
  }
  bits.show(k); bits.done();
  // Slices: the paint holds light and shade only, the colour comes from the dye.
  const cut = s.paint(256, 256, (ctx) => { const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128); g.addColorStop(0, '#f4efe2'); g.addColorStop(0.4, '#fffaf0'); g.addColorStop(0.47, '#d8d0c4'); g.addColorStop(0.53, '#efe8dc'); g.addColorStop(0.9, '#f6f0e6'); g.addColorStop(1, '#cfc4b4'); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = 'rgba(120,90,50,.16)'; for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU + 0.03 * Math.sin(i * 7), r0 = i % 2 ? 62 : 14, r1 = i % 2 ? 118 : 50; ctx.lineWidth = 1 + (i % 3); ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); ctx.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); ctx.stroke(); } });
  const face = new THREE.MeshStandardNodeMaterial({ map: cut }); face.roughness = 0.42; flesh.push(face);
  [[2.6, 0.075, 1.0, 0.35, 0, 0], [3.02, 0.13, 0.86, 0.34, 0.5, -0.24], [3.36, 0.13, 1.06, 0.32, 1.2, -0.24], [3.7, 0.13, 0.78, 0.3, 0.2, -0.26], [3.05, 0.07, 1.5, 0.31, 0, 0], [2.2, 0.07, 1.42, 0.33, 0, 0]].forEach(([x, dy, z, r, ty, tz]) => { const g = s.group(), rim = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.985, 0.13, 40, 1, true), skin), n = rim.geometry.attributes.position.count; rim.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.95), 3)); const lid = new THREE.Mesh(new THREE.CircleGeometry(r, 40), face); lid.rotation.x = -Math.PI / 2; lid.position.y = 0.065; rim.castShadow = rim.receiveShadow = lid.receiveShadow = true; g.add(rim, lid); g.position.set(x, Y + dy, z); g.rotation.set(0, ty, tz); root.add(g); });
  // Kitchen knife.
  const knife = s.group(s.extrude([[-1.2, 0], [0.75, 0], [1.05, 0.06], [1.22, 0.17], [1, 0.3], [0.5, 0.36], [-1.2, 0.38]], 0.022, 'steel', { bevel: 0.008 }), s.box(0.12, 0.36, 0.07, 'steel', { at: [-1.24, 0.2, 0] }), s.extrude([[-2.35, 0.08], [-2.2, 0.02], [-1.3, 0.1], [-1.3, 0.38], [-2.1, 0.4], [-2.36, 0.33]], 0.1, 'darkwood', { bevel: 0.03 }), ...[-2.05, -1.75, -1.48].map((x) => s.cyl(0.032, 0.18, 'steel', { rot: [Math.PI / 2, 0, 0], at: [x, 0.24, 0], seg: 14 })));
  knife.rotation.set(-Math.PI / 2 + 0.04, 0, 0.05); knife.position.set(-0.6, Y + 0.1, 1.42); root.add(knife);

  // The molecule: 40 Å from end to end when it is stretched out; four ångström are one unit.
  const K = 0.24, YM = 3.42, mol = slot(s, root); mol.position.y = YM; let cloud = null, spec = null, pulse = 0, endAt = 3.5;
  const guide = [-1, 1].map((side) => { const g = s.cyl(0.011, 1, 'gold', { cast: false, seg: 8, r: 0 }), foot = new THREE.Vector3(0.35 + side * 0.1, Y + 0.86, 0.3); root.add(g); g.aim = (x) => { v.set(side * x, YM - 0.5, 0); dir.subVectors(v, foot); g.scale.y = dir.length(); g.position.addVectors(v, foot).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(up, dir.normalize()); }; return g; });
  const run = s.many('ball', 12, 'blue', { r: 0.045, cast: false, rough: 0.3 }); root.add(run.mesh); // the shared electrons
  const rain = LIGHT.map(([nm, col]) => { const m = s.many(packet(s, nm), low ? 5 : 8, col, { cast: false, receive: false, plain: true }); root.add(m.mesh); return { nm, m, one: Array.from({ length: m.count }, () => ({ u: rand(), x: 0, z: 0, stop: false, spin: rand() * 3, way: 0 })) }; });
  const take = (nm) => 1 - back(inCarrot(p)(nm)), fresh = (o, nm) => { o.x = rand.range(-1, 1); o.z = rand.range(-0.16, 0.16); o.stop = rand() < take(nm); o.way = rand.range(-0.6, 0.6); };
  for (const r of rain) r.one.forEach((o) => fresh(o, r.nm));
  let last = [0, YM, 0], out = [1, 1.5, 1];
  const on = (a) => () => root.visible && a();
  s.anchor('moleculeAt', on(() => [-endAt - 0.1, YM + 0.12, 0.05])); s.anchor('carrotAt', on(() => [-0.6, Y + 0.84, 0.42])); s.anchor('cloud', on(() => [0.65, YM + 0.2, 0.2])); s.anchor('ends', on(() => [endAt, YM + 0.05, 0.1])); s.anchor('swallowed', on(() => last)); s.anchor('through', on(() => out)); s.anchor('slices', on(() => [3.36, Y + 0.24, 1.06]));
  const share = (nm) => back(PULP(nm) + inCarrot(p)(nm)); let rgb = [1, 1, 1];
  const api = {
    root,
    tint() { rgb = seen(share); for (const m of flesh) m.color.setRGB(...rgb); s.read('c', named(rgb)); s.read('d', p.n < 7 ? 'All visible light comes back' : p.n < 9 ? 'Violet is missing' : p.n < 11 || p.ring ? 'Violet and blue are missing' : 'Blue and green are missing'); },
    make() {
      const [name, top, , run] = chainOf(p); spec = carotene(run, p.n === 11 && p.ring); mol.show(spec, K); if (cloud) { root.remove(cloud); cloud.geometry.dispose(); }
      const a = spec.from * K - 0.14, b = spec.to * K + 0.14; cloud = s.loft([0, 0.04, 0.12, 0.3, 0.5, 0.7, 0.88, 0.96, 1].map((u, i, l) => ({ at: [lerp(a, b, u), YM, 0], r: i === 0 || i === l.length - 1 ? 0.03 : i === 1 || i === l.length - 2 ? 0.19 : 0.27 })), 'violet', { opacity: 0.26, seg: 24, steps: 4, cast: false, receive: false, rough: 0.4 }); cloud.material = cloud.material.clone(); cloud.renderOrder = 2; root.add(cloud);
      const half = Math.max(...spec.atoms.map((q) => q[1])) * K; guide.forEach((g) => g.aim(half + 0.1)); endAt = half - 0.35;
      s.read('a', `${name[0].toUpperCase()}${name.slice(1)}`); s.read('b', `${top} nm (${top < 380 ? 'ultraviolet' : top < 430 ? 'violet' : 'blue'})`); api.tint();
    },
    update(dt, t) {
      pulse = Math.max(0, pulse - dt * 2.5); if (cloud) cloud.material.opacity = 0.2 + 0.05 * Math.sin(t * 2) + 0.22 * pulse;
      const mid = ((spec.from + spec.to) / 2) * K, reach = ((spec.to - spec.from) / 2) * K; for (let i = 0; i < 12; i++) run.at(i, mid + reach * Math.sin(t * (1.5 + (i % 5) * 0.16) * (3.2 / (reach + 0.6)) + i * 2.4), YM + (i % 2 ? 1 : -1) * (0.15 + 0.09 * pulse), 0.1 * Math.cos(i * 1.7)); run.done();
      for (const { nm, m, one } of rain) {
        one.forEach((o, i) => {
          o.u += dt * 0.34; if (o.u > 1) { o.u -= 1; fresh(o, nm); }
          // Down onto the molecule; then either swallowed, or on to the carrot and back towards you.
          const hit = 0.42, floor = 0.72, x = o.x * lerp(3.3, 2, seg(o.u, hit, floor)), yb = Y + 0.85; let size = seg(o.u, 0, 0.06), y, z = o.z;
          if (o.u < hit) { y = lerp(YM + 2.5, YM, o.u / hit); dir.set(0, 1, 0); }
          else if (o.stop) { if (o.u < hit + 0.03) { if (Math.abs(o.x) < 0.75) { if (pulse < 0.5) last = [x, YM + 0.05, 0.1]; pulse = 1; } } size = 1 - seg(o.u, hit, hit + 0.06); y = YM; dir.set(0, 1, 0); }
          else if (o.u < floor) { y = lerp(YM, yb, (o.u - hit) / (floor - hit)); z = lerp(o.z, 0.3, seg(o.u, hit, floor)); dir.set(0, 1, 0); }
          else { const w = (o.u - floor) / (1 - floor); y = yb + w * 1.5; z = 0.35 + w * 1.6; dir.set(o.way * 0.7, 1.5, 1.2).normalize(); size = 1 - seg(w, 0.55, 1); if (nm > 560 && i === 0) out = [x + o.way * w * 0.7, y, z]; }
          v.set(o.u > floor ? x + o.way * ((o.u - floor) / (1 - floor)) * 0.7 : x, y, z); q.setFromUnitVectors(up, dir); m.turn(i, v.x, v.y, v.z, Math.max(0.0001, size), q);
        }); m.done();
      }
    },
    chart(ctx, w, h, c) { const top = chainOf(p)[1], f = chainBand(top, p.n === 11 && p.ring ? 800 : 620); spectrum(ctx, w, h, c, { take: f, left: share, colour: rgb, key: 'bonds:', marks: [3, 5, 7, 9, 11].map((n) => { const on = p.n === n, m = on ? top : CHAINS[n === 11 ? 'ring' : n][1]; return [m, String(n), on]; }) }); },
  };
  api.make(); return api;
}

// ---------- 2. the indigo vat ----------

/** Indigo, flat, in ångström: two halves (a five-ring joined to a six-ring) with an oxygen and a nitrogen atom each. */
const INDIGO = (() => {
  const atoms = [], bonds = [], polar = (cx, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
  for (const k of [1, -1]) {
    const base = atoms.length, put = (el, [x, y]) => atoms.push([el, x * k, y * k, 0]), five = 1.896, six = 4.118;
    put('C', polar(five, 1.216, 180)); put('C', polar(five, 1.216, 108)); put('C', polar(five, 1.216, 36)); put('C', polar(five, 1.216, -36)); put('N', polar(five, 1.216, -108)); put('O', polar(five, 2.446, 108));
    for (const d of [90, 30, -30, -90]) put('C', polar(six, 1.43, d));
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [2, 6], [6, 7], [7, 8], [8, 9], [9, 3]]) bonds.push([base + a, base + b]);
  }
  bonds.push([0, 10]); return { atoms, bonds };
})();
/** How much indigo sits on the yarn after so many dips: swallowing over scattering at 650 nm. */
const load = (dips) => 17 * (1 - Math.exp(-dips / 6));
const warpColour = (k) => seen((l) => back(COTTON(l) + k * indigo(l)));

function merge(s, list) {
  const { THREE } = s, P = [], N = [], C = [], I = []; for (const g of list) { const b = P.length / 3, { position: p, normal: n, color: c } = g.attributes; for (let i = 0; i < p.array.length; i++) { P.push(p.array[i]); N.push(n.array[i]); } if (c) for (const v of c.array) C.push(v); if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < p.count; i++) I.push(b + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (C.length) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** A hank: one long yarn wound into a loop, hanging from y = 0 down to −len. */
function hankShape(s, len, w, seed, n = 16) {
  const { THREE } = s, rand = s.rng(seed), list = [];
  for (let k = 0; k < (s.low ? 9 : n); k++) { const a = w * rand.range(0.3, 1), z = rand.range(-1, 1) * w * 0.55, L = len * rand.range(0.9, 1), ph = rand() * 6, pts = []; for (let i = 0; i < 26; i++) { const q = (i / 26) * TAU, c = Math.cos(q), v = (1 - c) / 2; pts.push(new THREE.Vector3(Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.55 * a * (0.45 + 0.5 * v) + 0.02 * Math.sin(v * 9 + ph), -L * v ** 0.94, z * (0.5 + 0.8 * v) + 0.025 * Math.sin(v * 7 + ph))); } list.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), s.low ? 40 : 84, 0.034, s.low ? 5 : 7, true)); }
  list.push(...[0.2].map((v) => { const g = new THREE.TorusGeometry(w * 0.74, 0.03, 8, 30); g.scale(1, 0.62, 1); g.rotateX(Math.PI / 2); g.translate(0, -len * v - 0.05, 0); return g; }));
  return merge(s, list);
}
/** Magnifying glass over a point of the scene: things go into the returned group. */
function lens(s, root, at, r, from, tilt = 0) {
  const { THREE } = s, g = s.group(); g.position.set(...at); g.rotation.x = tilt; root.add(g); g.back = s.disc(r, '#ffffff', { rot: [0, 0, 0], at: [0, 0, -0.55], plain: true }); g.back.material = g.back.material.clone(); g.add(g.back, s.ring(r + 0.04, 0.075, 'gold', { cast: false }));
  const f = new THREE.Vector3(...from).sub(g.position).applyEuler(new THREE.Euler(-tilt, 0, 0)), len = Math.hypot(f.x, f.y), a = Math.atan2(f.y, f.x), b = Math.acos(clamp(r / len, 0, 1));
  for (const k of [-1, 1]) g.add(s.tube([[Math.cos(a + k * b) * r, Math.sin(a + k * b) * r, 0], f.toArray()], 0.012, 'gold', { cast: false, seg: 2 })); g.r = r; return g;
}
/** A fibre seen in the lens, cut off by its rim: across = distance of its middle from the centre, turned by `turn`. */
function fibreIn(s, r, across, thick, turn, z = -0.35) {
  const { THREE } = s, nu = s.low ? 24 : 60, nv = s.low ? 10 : 20, P = [], I = [];
  for (let j = 0; j <= nv; j++) { const q = across - thick + (2 * thick * j) / nv, half = Math.sqrt(Math.max(0, r * r - q * q)); for (let i = 0; i <= nu; i++) { const x = -half + (2 * half * i) / nu, tw = Math.sin(x * 1.5 + across * 3), bulge = Math.sqrt(Math.max(0, 1 - ((q - across) / thick) ** 2)) * thick * 0.62; P.push(x, q, z + bulge * (0.86 + 0.14 * Math.sin(((q - across) / thick) * 2.2 + tw * 2)) + 0.008 * Math.sin((q - across) * 60 + x * 5)); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = s.mesh(g, 'white', { rough: 0.8, side: 'double', cast: false, rot: [0, 0, turn] }); m.material = m.material.clone(); return m;
}
const paintIt = (m, rgb) => m.color.setRGB(...rgb);

function vatScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(17), X = -2.1, R = 1.5, H = 1.95, on = (a) => () => root.visible && a();
  // The workshop: stone floor, a plastered wall with a beam.
  root.add(s.box(13, 0.2, 6.4, 'stone', { tex: 'stone', at: [0, -0.1, 0.1] })); s.add(s.ground(-0.2), undefined, undefined, undefined, root);
  root.add(s.box(13, 5.1, 0.2, 'plaster', { at: [0, 2.55, -2.9] }), s.box(13, 0.32, 0.34, 'darkwood', { at: [0, 5.1, -2.8] }));
  // Tub of staves with iron hoops; the front is left out.
  const n = 30, open = 0.36, stave = s.many(s.box((TAU * R) / n * 0.985, H, 0.13, 'wood', { r: 0.02 }).geometry, n, 'wood', { tex: 'wood' }), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), wood = s.tone('wood'); root.add(stave.mesh); let m = 0;
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; if (Math.cos(a) > Math.cos(open * Math.PI)) continue; stave.turn(m, X + Math.sin(a) * R, H / 2 + (i % 3 === 0 ? 0.02 : 0), Math.cos(a) * R, 1, q.setFromAxisAngle(up, a)).tint(m++, wood.clone().multiplyScalar(0.86 + 0.24 * rand())); } stave.show(m); stave.done();
  const gap = open * TAU; for (const y of [0.32, 1.02, 1.66]) root.add(s.cyl(R + 0.08, 0.11, 'iron', { open: true, arc: TAU - gap + 0.04, side: 'double', rot: [0, gap / 2 - 0.02, 0], at: [X, y, 0], seg: 60 })); root.add(s.cyl(R - 0.05, 0.1, 'darkwood', { at: [X, 0.05, 0] }));
  const bath = s.cyl(R - 0.1, 1.55, '#ffffff', { opacity: 0.6, at: [X, 0.88, 0], rough: 0.15, cast: false, r: 0 }); bath.material = bath.material.clone(); bath.renderOrder = 3; root.add(bath);
  // Where the vat meets the air it turns blue: a skin with froth on it.
  const film = s.textured(new THREE.CircleGeometry(R - 0.1, 56), s.paint(512, 512, (ctx) => { const z = s.rng(4); ctx.clearRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { const a = z() * TAU, d = 250 * Math.sqrt(z()), big = z() < 0.35, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d, keep = Math.sin(x * 0.021 + 1) + Math.sin(y * 0.026 + x * 0.008) + (d > 200 ? 0.9 : 0); if (keep < -0.2) continue; ctx.globalAlpha = 0.55; ctx.fillStyle = big ? '#6f4a5c' : z() < 0.5 ? '#24457c' : '#33609c'; ctx.beginPath(); ctx.ellipse(x, y, (big ? 24 : 13) * (0.5 + z()), (big ? 15 : 9) * (0.5 + z()), z() * 3, 0, TAU); ctx.fill(); } for (let i = 0; i < 260; i++) { const a = z() * TAU, d = z() < 0.6 ? 236 * (0.88 + 0.12 * z()) : 70 * Math.sqrt(z()); ctx.globalAlpha = 0.85; ctx.fillStyle = z() < 0.5 ? '#4a77b4' : '#88a8d2'; ctx.beginPath(); ctx.arc(256 + Math.cos(a) * d + (d < 80 ? 60 : 0), 256 + Math.sin(a) * d - (d < 80 ? 90 : 0), 2 + 6 * z(), 0, TAU); ctx.fill(); } }), { rough: 0.35, cast: false, opacity: 0.99 }); film.rotation.x = -Math.PI / 2; film.position.set(X, 1.665, 0); film.renderOrder = 4; root.add(film);
  const grit = s.many('ball', 160, '#27487f', { r: 0.03, seg: 2 }), G = Array.from({ length: 160 }, () => { const a = rand() * TAU, d = (R - 0.2) * Math.sqrt(rand()); return [X + Math.cos(a) * d, 0.13 + 0.02 * rand(), Math.sin(a) * d, rand.range(0.6, 1.5), rand() * 6, rand()]; }); root.add(grit.mesh);
  // Gallows with a pulley; the hank hangs on a stick.
  const post = (x) => s.box(0.16, 4.7, 0.16, 'darkwood', { at: [x, 2.35, -1.75] }); root.add(post(X - 1.35), post(X + 1.35), s.box(3.1, 0.18, 0.2, 'darkwood', { at: [X, 4.72, -1.75] }), s.box(0.16, 0.16, 2.3, 'darkwood', { at: [X, 4.86, -0.75] }), s.extrude([[0, 0], [0.1, 0], [0.75, 0.62], [0.75, 0.74], [0.6, 0.74]], 0.1, 'darkwood', { bevel: 0.01, rot: [0, -Math.PI / 2, 0], at: [X, 4.05, -1.68] }));
  const wheel = s.group(s.lathe([[0.03, -0.05], [0.2, -0.05], [0.16, -0.015], [0.16, 0.015], [0.2, 0.05], [0.03, 0.05]], 'iron', { rot: [Math.PI / 2, 0, 0] }), s.cyl(0.025, 0.3, 'steel', { rot: [Math.PI / 2, 0, 0] }), ...[-1, 1].map((z) => s.box(0.05, 0.34, 0.03, 'iron', { at: [0, 0.12, z * 0.085] }))); wheel.position.set(X, 4.56, 0); root.add(wheel);
  const cord = s.rope(6, '#cdb78a', { r: 0.022 }), tie = s.rope(4, '#cdb78a', { r: 0.02 }); root.add(cord.bodies.mesh, cord.joints.mesh, tie.bodies.mesh, tie.joints.mesh);
  const yarnMat = s.mat('#ffffff', { rough: 0.95, tex: 'fabric' }).clone(), load3 = new THREE.Mesh(hankShape(s, 1.5, 0.36, 2, 22), yarnMat), stick = s.group(s.cyl(0.05, 1.5, 'wood', { rot: [0, 0, Math.PI / 2] }), load3); load3.castShadow = load3.receiveShadow = true; load3.position.y = 0.06; stick.position.set(X, 3.9, 0); root.add(stick);
  // Rack with finished hanks: the more dips, the darker.
  const RX = -5.0; root.add(s.box(0.1, 3.1, 0.1, 'wood', { at: [RX - 0.95, 1.55, -1.35] }), s.box(0.1, 3.1, 0.1, 'wood', { at: [RX + 0.95, 1.55, -1.35] }), s.cyl(0.04, 2.1, 'wood', { rot: [0, 0, Math.PI / 2], at: [RX, 2.95, -1.35] }), ...[-1, 1].map((x) => s.box(0.1, 0.1, 0.9, 'wood', { at: [RX + x * 0.95, 0.05, -1.35] })));
  const small = hankShape(s, 1.35, 0.23, 6, 12); [1, 4, 10].forEach((d, i) => { const h = new THREE.Mesh(small, yarnMat.clone()); paintIt(h.material, warpColour(load(d))); h.position.set(RX + (i - 1) * 0.6, 3.01, -1.35); h.castShadow = true; root.add(h); s.label(`${d}`, on(() => [RX + (i - 1) * 0.6, 1.5, -1.2]), { side: 'bottom' }); });

  // Bench with what a dyer needs: a crock of indigo powder, dyed cloth, a paddle.
  const BX = 3.35, BZ = -1.5;root.add(table(s, { w: 3.6, d: 1.2, h: 0.1, y: 0.72, name: 'darkwood', legs: 0.62 }).translateX(BX).translateZ(BZ));
  root.add(s.lathe(([[0.001, 0], [0.3, 0], [0.36, 0.06], [0.4, 0.26], [0.36, 0.44], [0.4, 0.49], [0.37, 0.51], [0.32, 0.45], [0.35, 0.26], [0.3, 0.1], [0.001, 0.08]]), '#a86f4a', { rough: 0.45, at: [BX - 1.2, 0.72, BZ] }), s.blob(0.32, '#243f78', { bump: 0.1, seed: 3, squash: [1, 0.42, 1], rough: 0.95, tex: 'sand', texSize: 0.4, at: [BX - 1.2, 1.16, BZ] }), ...[[-0.55, 0.12, 0.13], [-0.3, 0.32, 0.1], [-0.6, 0.38, 0.09]].map(([x, z, q0], i) => s.blob(q0, '#1f3766', { bump: 0.3, seed: i + 7, flat: true, seg: 1, at: [BX + x, 0.78, BZ + z] })));
  [10, 7, 4, 2].forEach((d, i) => { const f = s.box(1.0 - i * 0.03, 0.13, 0.78, 'white', { r: 0.06, tex: 'fabric', rough: 0.95, at: [BX + 0.75 + 0.02 * (i % 2), 0.785 + i * 0.13, BZ], rot: [0, (i - 1.5) * 0.04, 0] }); f.material = f.material.clone(); paintIt(f.material, warpColour(load(d))); root.add(f); });
  root.add(s.extrude([[-0.03, 0], [-0.03, -1.7], [-0.13, -1.85], [-0.14, -2.3], [0.14, -2.3], [0.13, -1.85], [0.03, -1.7], [0.03, 0]], 0.05, 'wood', { bevel: 0.012, at: [0.6, 2.32, -2.55], rot: [-0.12, 0, 0.08] }));

  // The lens on the yarn: a fibre with indigo molecules that are dissolved, docked or dry.
  const L = 1.72, C = [3.35, 3.22, 0.7], glass = lens(s, root, C, L, [X + 0.3, 3.2, 0.3]), fibre = fibreIn(s, L, -1.0, 0.62, 0); glass.add(fibre); const cord2 = [];
  const N = 10, S = 0.1, A = INDIGO.atoms, B = INDIGO.bonds, atoms = s.many('ball', N * A.length, 'white', { r: 1, seg: 3, rough: 0.4, cast: false }), rods = s.many(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), N * B.length, 'white', { rough: 0.5, cast: false }), spark = s.many('ball', N * 2, 'blue', { r: 0.062, glow: 0, cast: false }), oxy = s.many('ball', 24, 'red', { r: 0.075, cast: false }); glass.add(atoms.mesh, rods.mesh, spark.mesh, oxy.mesh);
  const slots = [[-1.0, -0.2, 0.05], [0.42, -0.24, -0.04], [-0.3, -0.03, 0.16], [1.05, -0.05, -0.14], [-0.62, 0.22, -0.1], [0.55, 0.2, 0.08], [0.02, 0.44, -0.05]], M = Array.from({ length: N }, (_, i) => ({ dock: slots[i], x: 0, y: 0, z: 0.25, a: rand() * TAU, ph: rand() * 9, home: [[-0.72, 0.62], [0.62, 0.85], [-0.02, 1.15]][i % 3 === 1 ? 0 : i % 3 === 2 ? 1 : 2], ox: 0 }));
  const yellow = new THREE.Color().setRGB(...seen((l) => back(0.02 + 40 * leuco(l)))), blue = new THREE.Color('#2c4f94'), white = new THREE.Color('#efede6'), tone = new THREE.Color(), red = s.tone('red'), viol = s.tone('violet'), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), d3 = new THREE.Vector3(), turn = new THREE.Quaternion(), lean = new THREE.Quaternion(), eul = new THREE.Euler();
  const T = { down: 1.3, stay: 2.4, up: 1.6 }, DIP = T.down + T.stay + T.up; let clock = 99, ox = 1, before = 0, wet = 0, y = 3.9, tickAt = 1, docked = [0, 0, 0], loose = [0, 0, 0], elec = [0, 0, 0], o2 = [0, 0, 0], rgb = [1, 1, 1];
  s.anchor('vatAt', on(() => [X + 0.95, 0.75, 1.05])); s.anchor('dyeAt', on(() => [C[0] - 1.05, C[1] + 1.1, C[2] + 0.1])); s.anchor('hank', on(() => [X + 0.17, y - 0.95, 0.2])); s.anchor('skinAt', on(() => [X - 0.85, 1.68, 0.55])); s.anchor('docked', on(() => docked)); s.anchor('free', on(() => loose)); s.anchor('oxygenAt', on(() => o2)); s.anchor('electronAt', on(() => elec)); s.anchor('grains', on(() => [X + 0.3, 0.2, 1.1])); s.anchor('rack', on(() => [RX + 0.6, 2.2, -1.1]));
  const tint = () => { const fix = p.agent ? p.dips : 0, now = load(fix), old = load(before && p.agent ? before : 0); rgb = seen((l) => back(COTTON(l) + old * indigo(l) + (now - old) * wet * (ox * indigo(l) + (1 - ox) * leuco(l)))); paintIt(yarnMat, rgb); };
  const api = {
    root,
    dip() { before = Math.max(0, Math.round(p.dips) - 1); clock = p.dips > 0 ? 0 : 99; ox = 0; wet = 0; if (!(p.dips > 0)) ox = 1; tint(); },
    mix() { clock = p.dips > 0 ? 0 : 99; ox = 0; wet = 0; paintIt(bath.material, p.agent ? [0.42, 0.52, 0.06] : [0.42, 0.55, 0.68]); bath.material.opacity = p.agent ? 0.62 : 0.4; film.visible = p.agent; for (let i = 0; i < 160; i++) if (p.agent) grit.hide(i); else grit.at(i, G[i][0], G[i][1], G[i][2], G[i][3]); grit.done(); tint(); },
    update(dt, t) {
      clock += dt; const down = seg(clock, 0, T.down) - seg(clock, T.down + T.stay, DIP), inVat = clock > T.down * 0.8 && clock < T.down + T.stay + 0.4; y = lerp(3.95, 1.98, down); if (clock > T.down * 0.6) wet = Math.max(wet, seg(clock, T.down * 0.6, T.down + 1.4)); if (clock > DIP - 0.5 && p.air && ox < 1) ox = Math.min(1, ox + dt / 5.5); if (clock > DIP - 0.5 && !p.air && ox > 0) ox = Math.max(0, ox - dt);
      stick.position.y = y; stick.rotation.z = 0.02 * Math.sin(t * 1.3); wheel.rotation.z = y * 5; const eye = y + 0.34; cord.set([[X + 0.18, eye, 0], [X + 0.18, 4.6, 0], [X, 4.74, 0], [X - 0.18, 4.6, 0], [X - 0.4, 3.2, -1.6], [X - 0.4, 1.6, -1.7]]); tie.set([[X - 0.62, y, 0], [X + 0.18, eye, 0], [X + 0.62, y, 0]]);
      if (!p.agent) { for (let i = 0; i < 60; i++) { const g = G[i], v = (g[5] + t * 0.07) % 1; grit.at(i, g[0] + 0.08 * Math.sin(t + g[4]), 0.2 + 1.35 * Math.sin(v * Math.PI) * g[5], g[2], g[3] * 0.8); } grit.done(); }
      // Molecules. In the vat they drift in and dock; without the agent they stay in a blue lump.
      const have = p.agent ? Math.min(7, 2 + Math.round(p.dips * 0.62)) : 0, was = p.agent && before > 0 ? Math.min(have - 1, 2 + Math.round(before * 0.62)) : 0, bathIn = inVat || !p.agent; let e = 0;
      M.forEach((o, i) => {
        const isDock = o.dock && i < have && p.dips > 0, old = isDock && i < was, k = isDock ? (old ? 1 : seg(wet, 0.15 + 0.09 * i, 0.6 + 0.05 * i)) : 0; let x, yy, a, on1 = 1; const fx = o.home[0] + 0.22 * Math.sin(t * 0.7 + o.ph) + 0.1 * Math.sin(t * 1.9 + o.ph * 2), fy = o.home[1] * 0.92 + 0.1 * Math.sin(t * 0.9 + o.ph * 1.7), fa = o.a + 0.5 * Math.sin(t * 0.6 + o.ph);
        if (!p.agent) { const row = i % 5, col = i < 5 ? 0 : 1; x = -0.35 + col * 0.95 + 0.04 * Math.sin(t * 2 + i) + 0.12 * Math.sin(t * 0.6); yy = 0.25 + row * 0.17 + 0.05 * Math.sin(t * 0.8); a = col ? 0.5 : -0.5; o.ox = 1; }
        else if (isDock) { x = lerp(fx, o.dock[0], k); yy = lerp(1.3 + 0.2 * (i % 2), o.dock[1], k); a = lerp(Math.sin(fa), o.dock[2], k); on1 = old ? 1 : inVat || k > 0.9 ? 1 : 0; const mine = old ? 1 : clamp(ox * (have - was + 1.2) - (i - was), 0, 1); o.ox = sm(mine); }
        else { x = fx; yy = fy; a = fa; o.ox = 0; on1 = inVat && i >= 7 ? 1 : 0; }
        on1 *= seg(L - 0.52 - Math.hypot(x, yy) * 0.98, -0.1, 0.12); o.size = (o.size ?? 0) + (on1 - (o.size ?? 0)) * Math.min(1, dt * 5 + (dt ? 0 : 1)); o.x = x; o.y = yy; const z = 0.3 + 0.05 * (i % 4), c = Math.cos(a), n1 = Math.sin(a), flat = p.agent ? 1 : 0.34, at = (q) => { const ux = A[q][1] * S, uy = A[q][2] * S * flat; return a3.set(x + ux * c - uy * n1, yy + ux * n1 + uy * c, z + (p.agent ? 0 : A[q][2] * S * 0.5)); };
        tone.lerpColors(yellow, blue, o.ox); const v = o.size;
        A.forEach(([el], q2) => { const w = i * A.length + q2, u = at(q2); atoms.at(w, u.x, u.y, u.z, v < 0.02 ? 0.0001 : v * (el === 'C' ? 0.058 : 0.068)).tint(w, el === 'O' ? red : el === 'N' ? viol : tone); });
        B.forEach(([f, g], q2) => { const w = i * B.length + q2; b3.copy(at(f)); at(g); d3.subVectors(a3, b3); const len = d3.length(); b3.addScaledVector(d3, 0.5); rods.turn(w, b3.x, b3.y, b3.z, v < 0.02 ? 0.0001 : [0.024 * v, len, 0.024 * v], turn.setFromUnitVectors(up, d3.normalize())).tint(w, tone); });
        for (const j of [5, 15]) { const u = at(j), r1 = v * (1 - o.ox); spark.at(e, u.x + 0.09 * Math.cos(t * 3 + e), u.y + 0.09 * Math.sin(t * 3 + e), u.z + 0.06, r1 < 0.03 ? 0.0001 : r1); if (r1 > 0.6 && Math.hypot(x, yy) < 1) elec = [C[0] + u.x, C[1] + u.y, C[2] + u.z + 0.08]; e++; }
        if (isDock && i === Math.min(have - 1, 2)) docked = [C[0] + x, C[1] + yy, C[2] + z + 0.05]; if (i === 8) loose = [C[0] + x, C[1] + yy, C[2] + z + 0.05];
      });
      atoms.done(); rods.done(); spark.done();
      // Oxygen from the air: it bumps into the wet dye and takes the electrons away.
      const airy = !bathIn && p.air; for (let i = 0; i < 12; i++) { const u = (t * 0.16 + i * 0.618) % 1, a = i * 2.4 + Math.sin(i), x0 = Math.sin(a) * 1.25, xx = x0 * (1 - 0.4 * u) + 0.12 * Math.sin(t * 2 + i), yy = lerp(1.35, 0.15, u < 0.5 ? sm(u * 2) : 1 - sm(u * 2 - 1) * 0.9), k = airy ? Math.min(1, u * 8, (1 - u) * 8) * seg(L - Math.hypot(xx, yy), 0.1, 0.3) : 0, q3 = t * 2 + i; oxy.at(i * 2, xx + 0.055 * Math.cos(q3), yy + 0.055 * Math.sin(q3), 0.55, k || 0.0001); oxy.at(i * 2 + 1, xx - 0.055 * Math.cos(q3), yy - 0.055 * Math.sin(q3), 0.55, k || 0.0001); if (i === Math.floor((t * 0.16) / 0.618) % 12 || (k > 0.9 && Math.abs(xx) < 0.7)) o2 = [C[0] + xx, C[1] + yy, C[2] + 0.55]; } oxy.done();
      tone.setRGB(...(bathIn ? (p.agent ? [0.8, 0.87, 0.62] : [0.62, 0.74, 0.84]) : [0.8, 0.87, 0.9])); if (s.c.dark) tone.multiplyScalar(0.55); glass.back.material.color.lerp(tone, dt ? Math.min(1, dt * 4) : 1);
      const lit = p.agent ? p.dips : 0; paintIt(fibre.material, seen((l) => back(COTTON(l) + 0.05 * load(lit) * (before && p.agent ? 1 : wet) * indigo(l) * ox)));
      if ((tickAt += dt) > 0.1) { tickAt = 0; tint(); const dry = ox > 0.97, form = !p.agent || dry; s.read('a', form ? 'Indigo' : 'Leuco-indigo'); s.read('b', form ? '660 nm (red)' : '412 nm (violet)'); s.read('c', p.dips > 0 ? named(rgb) : 'cream white'); s.read('d', clock < T.down ? 'Going into the vat' : clock < T.down + T.stay ? (p.agent ? 'Taking up dissolved dye' : 'The grains do not dissolve') : clock < DIP ? 'Coming out' : !p.dips ? 'Undyed yarn' : !p.agent ? 'Still white' : dry ? `Dry after dip ${p.dips}` : p.air ? 'Taking oxygen from the air' : 'Waiting for oxygen'); }
    },
    chart(ctx, w, h, c) { const f = (l) => (p.agent ? ox * indigo(l) + (1 - ox) * leuco(l) * 2.6 : indigo(l)), k = p.agent ? p.dips : 0; spectrum(ctx, w, h, c, { take: f, ghost: ox > 0.5 || !p.agent ? (l) => leuco(l) * 2.6 : indigo, left: (l) => { const now = load(k), old = load(before && p.agent ? before : 0); return back(COTTON(l) + old * indigo(l) + (now - old) * wet * (ox * indigo(l) + (1 - ox) * leuco(l))); }, colour: rgb, marks: [[412, 'dissolved', p.agent && ox <= 0.5], [660, 'blue form', !p.agent || ox > 0.5]] }); },
  };
  return api;
}

// ---------- 3. jeans, their cloth and one yarn ----------

/** Share of the surface dye that is found at a depth of the yarn: 0 is the skin, 1 the middle. */
export const reach = (depth) => Math.exp(-((Math.max(0, depth) / 0.13) ** 1.5));

function jeansScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(23), low = s.low, on = (a) => () => root.visible && a(), JX = -2.75, V = new THREE.Vector3();
  // A garden with a low wall and a washing line.
  s.add(s.ground(-0.12), undefined, undefined, undefined, root); root.add(s.box(13, 0.12, 6, 'grass', { at: [0, -0.06, 0] }), s.box(13, 1.35, 0.32, 'bricks', { at: [0, 0.67, -2.5] }), s.box(13.1, 0.12, 0.46, 'stone', { tex: 'stone', at: [0, 1.41, -2.5] }));
  const LY = 4.86; for (const x of [-5.2, -0.4]) root.add(s.cyl(0.075, LY + 0.25, 'wood', { at: [x, (LY + 0.25) / 2, 0] }), s.ball(0.1, 'wood', { at: [x, LY + 0.28, 0] })); root.add(s.tube(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [lerp(-5.2, -0.4, u), LY - 0.5 * u * (1 - u), 0]; }), 0.017, 'white', { seg: 40 }));
  // Trousers: legs and seat melt into one hollow body; colours are laid on corner by corner.
  const top = 3.9, leg = (k) => [{ limb: [[k * 0.4, 2.75, 0], [k * 0.45, 1.5, 0.03]], r: [0.47, 0.375], flat: [1, 1, 0.52] }, { limb: [[k * 0.45, 1.5, 0.03], [k * 0.48, 0.18, 0]], r: [0.375, 0.345], flat: [1, 1, 0.56] }];
  const cloth = s.sculpt([...leg(1), ...leg(-1), { ball: [0, 3.05, 0], r: [0.86, 0.72, 0.36], melt: 0.2 }, { limb: [[-0.36, 3.6, 0], [0.36, 3.6, 0]], r: 0.36, flat: [1, 1, 0.75], melt: 0.25 }, { ball: [0, 4.28, 0], r: [1.2, 0.42, 0.8], cut: true, melt: 0.01 }, { ball: [0, 3.75, 0], r: [0.6, 0.5, 0.2], cut: true, melt: 0.03 }, ...[-1, 1].flatMap((k) => [{ ball: [k * 0.48, -0.4, 0], r: [0.8, 0.5, 0.6], cut: true, melt: 0.01 }, { ball: [k * 0.48, 0.1, 0], r: [0.29, 0.3, 0.13], cut: true, melt: 0.02 }])], 'white', { cell: 0.045, melt: 0.1, rough: 0.92 });
  const g = cloth.geometry, pos = g.attributes.position, nor = g.attributes.normal, count = pos.count, expo = new Float32Array(count), mott = new Float32Array(count), inner = new Uint8Array(count), hump = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
  for (let i = 0; i < count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), nz = nor.getZ(i), side = Math.abs(x), front = z > 0 ? clamp(nz * 1.6, 0, 1) : clamp(-nz, 0, 1) * 0.5;
    // Creases: across the lap, behind the knees, along the legs.
    const crease = 0.014 * Math.sin(x * 5 + y * 7 + 2 * Math.sin(y * 3 + x)) + 0.016 * Math.sin(y * 13 + side * 9) * hump(y, 1.45, 0.4) + 0.02 * Math.sin((y - side * 0.7) * 17) * hump(y, 2.75, 0.3);
    inner[i] = (y > 3.45 && Math.hypot(x / 0.62, (y - 3.75) / 0.52, z / 0.215) < 1.04 && nz * z < 0) || (y < 0.42 && Math.hypot((side - 0.48) / 0.3, (y - 0.1) / 0.31, z / 0.14) < 1.05 && nz * z < 0) ? 1 : 0;
    pos.setXYZ(i, x + nor.getX(i) * crease, y, z + nz * crease);
    const lap = 0.3 * Math.max(0, Math.sin((y - side * 0.75) * 17 + 0.6)) * hump(y, 2.78, 0.3) * hump(side, 0.42, 0.4);
    expo[i] = 0.16 + front * (0.95 * hump(side, 0.44, 0.24) * hump(y, 1.55, 0.42) + 0.6 * hump(side, 0.42, 0.24) * hump(y, 2.35, 0.55) + lap) + 0.75 * hump(y, 0.12, 0.09) + 0.35 * hump(y, 3.62, 0.05) + (Math.abs(nz) < 0.35 ? 0.28 : 0); mott[i] = 1 + 0.1 * Math.sin(x * 61 + y * 23) * Math.sin(y * 47 - x * 31) + 0.05 * Math.sin(y * 90);
  }
  g.computeVertexNormals(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(count * 3).fill(1), 3)); cloth.material = s.mat('#ffffff', { rough: 0.94, vertexColors: true, side: 'double' }); const pants = s.group(cloth); pants.position.set(JX, 0.72, 0); root.add(pants); cloth.updateMatrixWorld(true);
  // What the tailor adds: waistband, loops, pockets, seams of orange thread, copper rivets.
  const ray = new THREE.Raycaster(), surf = (x, y, back1) => { ray.set(V.set(x, y, back1 ? -3 : 3), new THREE.Vector3(0, 0, back1 ? 1 : -1)); const m = cloth.matrixWorld; cloth.matrixWorld = new THREE.Matrix4(); const h = ray.intersectObject(cloth)[0]; cloth.matrixWorld = m; return h ? h.point.z + (back1 ? -0.012 : 0.012) : null; };
  const seam = (pts, r = 0.011, name = '#c98a3c') => { const list = pts.map(([x, y]) => [x, y, surf(x, y)]).filter((v) => v[2] !== null); if (list.length > 2) pants.add(s.tube(list, r, name, { seg: list.length * 4, cast: false, rough: 0.8 })); }, along = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  const dark = s.mat('#ffffff', { rough: 0.95 }).clone(); for (const k of [-1, 1]) { seam(along(12, (u) => [k * lerp(0.3, 0.71, u), 3.44 - 0.42 * Math.sin(u * 1.57) ** 1.6])); seam(along(12, (u) => [k * lerp(0.33, 0.7, u), 3.41 - 0.42 * Math.sin(u * 1.57) ** 1.6])); seam(along(26, (u) => [k * lerp(0.1, 0.17, u), lerp(2.2, 0.26, u)]), 0.009); for (const [x, y] of [[0.31, 3.42], [0.7, 3.04]]) { const z = surf(k * x, y); if (z) pants.add(s.cyl(0.03, 0.03, 'copper', { rot: [Math.PI / 2, 0, 0], at: [k * x, y, z], seg: 16 })); } }
  seam(along(10, (u) => [0.0, lerp(3.46, 2.42, u)]), 0.01); seam(along(14, (u) => [0.19 * Math.cos(u * 1.57) ** 0.5, lerp(3.44, 2.72, u ** 0.8)])); for (const y of [3.47, 3.24 + 0.4]) seam(along(16, (u) => [lerp(-0.66, 0.66, u), y - 0.0 + 0.02 * Math.cos((u - 0.5) * 3)]), 0.009);
  for (const x of [-0.5, -0.24, 0.3, 0.55]) { const z = surf(x, 3.56); if (z) { const l = s.box(0.075, 0.24, 0.03, 'white', { at: [x, 3.56, z + 0.012] }); l.material = dark; pants.add(l); } } { const z = surf(0.02, 3.56); if (z) pants.add(s.lathe([[0.001, 0], [0.055, 0], [0.058, 0.015], [0.04, 0.03], [0.001, 0.026]], 'copper', { rot: [Math.PI / 2, 0, 0], at: [0.02, 3.56, z], seg: 24 })); }
  for (const x of [-0.52, 0.52]) { const peg = s.group(...[-1, 1].map((z) => s.box(0.085, 0.44, 0.045, 'wood', { at: [0, 0, z * 0.055], rot: [z * 0.09, 0, 0], r: 0.015 })), s.ring(0.05, 0.012, 'steel', { rot: [0, Math.PI / 2, 0], at: [0, 0.03, 0], seg: 20 })); peg.position.set(JX + x, LY - 0.17, 0); root.add(peg); }

  // A piece of the cloth, enlarged: blue yarns run up, white ones across; over three, under one.
  const F = [2.75, 3.95, 0.1], NW = 10, NF = 9, dx = 0.262, rw = 0.122, patch = s.group(); patch.position.set(...F); patch.rotation.set(-0.12, -0.22, 0); root.add(patch);
  const tubes = [], twill = (i, j) => ((j - i) % 4 + 4) % 4 === 0; for (let i = 0; i < NW; i++) { const pts = along((NF + 1) * 3 + 1, (u) => { const w = u * (NF + 1) - 0.5, j = Math.floor(w), f = w - j, zz = (q) => (twill(i, q) ? -0.105 : 0.105), a = zz(j), b = zz(j + 1), k = sm((f - 0.18) / 0.64); return new THREE.Vector3((i - (NW - 1) / 2) * dx, (u - 0.5) * (NF + 1) * dx, lerp(a, b, k) * (1 + (a === b && a > 0 ? 0.18 * Math.sin(f * Math.PI) : 0))); }); tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), low ? 40 : 90, rw, low ? 8 : 14)); }
  const warpG = merge(s, tubes), wp = warpG.attributes.position, wn = warpG.attributes.normal, wc = new Float32Array(wp.count * 3), wz = new Float32Array(wp.count), wt = new Float32Array(wp.count); for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), y = wp.getY(i), yarn = Math.round(x / dx + (NW - 1) / 2), a = Math.atan2(x - (yarn - (NW - 1) / 2) * dx, 0.0001 + wn.getZ(i) * rw), ply = Math.sin(a * 5 + y * 26); wz[i] = wp.getZ(i) * clamp(wn.getZ(i) * 1.3, 0, 1); wt[i] = 0.9 + 0.1 * ply; wp.setXYZ(i, x + wn.getX(i) * 0.006 * ply, y, wp.getZ(i) + wn.getZ(i) * 0.006 * ply); } warpG.setAttribute('color', new THREE.BufferAttribute(wc, 3)); warpG.computeVertexNormals();
  const warpM = new THREE.Mesh(warpG, cloth.material); warpM.castShadow = warpM.receiveShadow = true; patch.add(warpM); const weft = []; for (let j = 0; j < NF; j++) weft.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(along(NW * 3 + 1, (u) => { const w = u * NW - 0.5, i = Math.floor(w), f = w - i, zz = (q) => (twill(q, j) ? 0.1 : -0.1); return new THREE.Vector3((u - 0.5) * NW * dx * 1.04, (j - (NF - 1) / 2) * dx, lerp(zz(i), zz(i + 1), sm((f - 0.18) / 0.64))); })), low ? 40 : 90, 0.112, low ? 8 : 12)); const weftM = s.mesh(merge(s, weft), '#efe9dc', { rough: 0.95 }); patch.add(weftM);
  patch.add(...[[0, 1.42, 3.0, 0.1], [0, -1.42, 3.0, 0.1]].map(([x, y, w, h1]) => s.box(w, h1, 0.34, 'wood', { at: [x, y, 0] })), ...[-1.45, 1.45].map((x) => s.box(0.1, 2.94, 0.34, 'wood', { at: [x, 0, 0] })));

  // One yarn cut across: fibres twisted round each other, dyed only near the outside.
  const YR = 0.62, YL = 2.7, NFib = low ? 90 : 190, O = [2.75, 1.32, 0.35], yarn = s.group(); yarn.position.set(...O); yarn.rotation.set(0, 1.02, 0); root.add(yarn);
  const fr = (YR / Math.sqrt(NFib)) * 0.98, info = [], P = [], N = [], I = [], segs = low ? 14 : 30, sides = low ? 5 : 7; for (let f = 0; f < NFib; f++) { const r = YR * Math.sqrt((f + 0.5) / NFib) * 0.97, a0 = f * 2.39996, long = r > YR * 0.72, L1 = long ? YL : 0.34, n = long ? segs : 3, wob = rand() * 6, out = rand.range(0, 0.05), base = P.length / 3;
    for (let i = 0; i <= n; i++) { const u = i / n, x = -YL / 2 - out + u * L1, a = a0 + (x + YL / 2) * 1.25 + 0.05 * Math.sin(u * 9 + wob); for (let j = 0; j < sides; j++) { info.push([x, a, r, (j / sides) * TAU, u]); P.push(0, 0, 0); N.push(0, 0, 0); } } for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = base + i * sides + j, b = base + i * sides + ((j + 1) % sides); I.push(a, b, a + sides, b, b + sides, a + sides); }
    const cap = P.length / 3; info.push([-YL / 2 - out - fr * 0.25, a0, r, null, 0]); P.push(0, 0, 0); N.push(-1, 0, 0); for (let j = 0; j < sides; j++) I.push(cap, base + ((j + 1) % sides), base + j); }
  const yg = new THREE.BufferGeometry(); yg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); yg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); yg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.length), 3)); yg.setIndex(I); const stub = new THREE.Mesh(yg, cloth.material); stub.castShadow = stub.receiveShadow = true; stub.frustumCulled = false; yarn.add(stub);
  root.add(s.box(3.0, 0.14, 1.7, 'darkwood', { at: [O[0], 0.07, O[2]], r: 0.04 })); for (const [x, z] of [[-0.42, 0.68], [0.36, -0.6]]) root.add(s.cyl(0.05, 0.5, 'gold', { at: [O[0] + x * 0.9, 0.38, O[2] + z * 0.9], seg: 18 }), s.lathe([[0.05, 0], [0.16, 0.05], [0.2, 0.12]], 'gold', { at: [O[0] + x * 0.9, 0.6, O[2] + z * 0.9] }));
  const pumice = s.blob(0.44, 'grey', { bump: 0.16, seed: 6, squash: [1.25, 0.62, 0.9], tex: 'stone', texSize: 0.5 }); yarn.add(pumice);
  const lint = s.many('ball', 60, '#35598f', { r: 0.024, seg: 2, cast: false }), fluff = Array.from({ length: 60 }, () => ({ u: rand(), x: 0, z: 0 })); root.add(lint.mesh);
  for (const [a, b] of [[[JX + 0.62, 2.45, 0.24], [F[0] - 1.42, F[1] + 1.2, 0.35]], [[JX + 0.62, 2.1, 0.24], [F[0] - 1.42, F[1] - 1.3, 0.35]], [[F[0] - 0.9, F[1] - 1.46, 0.25], [O[0] - 0.85, O[1] + 0.62, 1.4]], [[F[0] + 1.3, F[1] - 1.46, 0.25], [O[0] + 0.85, O[1] + 0.62, -0.4]]]) root.add(s.tube([a, b], 0.011, 'gold', { cast: false, seg: 2 }));

  // The colour of every depth, worked out once for each number of dips.
  const LUT = Array.from({ length: 65 }, () => [1, 1, 1]), at = (f) => LUT[Math.round(clamp(f, 0, 1) * 64)], pale = [0.83, 0.81, 0.76]; let dyed = -1, worn = -1, rubbing = 0, busy = 0, xs = 0, tickAt = 1, face = [1, 1, 1];
  const shift = (x, a, r, w) => { const side = Math.max(0, Math.cos(a)) ** 0.8, deep = 0.3 * w * side * (0.35 + 0.65 * hump(x, 0.15, 0.95)); return [Math.min(r, YR * (1 - deep)), deep]; };
  const paint = () => {
    const w = p.wear / 100; if (dyed !== p.coats) { dyed = p.coats; for (let i = 0; i <= 64; i++) LUT[i] = warpColour(load(p.coats) * (i / 64) ** 1.4); } worn = p.wear;
    const col = g.attributes.color.array; for (let i = 0; i < count; i++) { if (inner[i]) { for (let k = 0; k < 3; k++) col[i * 3 + k] = pale[k] * 0.62 + 0.38 * at(0.6)[k]; continue; } const c = at(Math.exp(-w * 2.6 * expo[i]) * mott[i] * 0.95), h = 0.03 + 0.05 * w; for (let k = 0; k < 3; k++) col[i * 3 + k] = c[k] * (1 - h) + 0.85 * h; } g.attributes.color.needsUpdate = true; face = at(Math.exp(-w * 2.6 * 1.05)); paintIt(dark, at(Math.exp(-w * 0.7)));
    for (let i = 0; i < wz.length; i++) { const e = clamp((wz[i] - 0.1) / 0.13, 0, 1), c = at(Math.exp(-w * 4.2 * e ** 1.5 - 0.25 * w) * wt[i]); wc[i * 3] = c[0]; wc[i * 3 + 1] = c[1]; wc[i * 3 + 2] = c[2]; } warpG.attributes.color.needsUpdate = true;
    const yp = yg.attributes.position, yn = yg.attributes.normal, yc = yg.attributes.color.array; info.forEach(([x, a, r, j], i) => { const [rr] = shift(x, a, r, w), f = j === null ? 0 : fr * (rr < r ? 0.8 : 1), nr = j === null ? 0 : Math.cos(j), nt = j === null ? 0 : Math.sin(j), ca = Math.cos(a), sa = Math.sin(a), q = rr + f * nr; yp.setXYZ(i, x, q * ca - f * nt * sa, q * sa + f * nt * ca); if (j !== null) yn.setXYZ(i, x < -YL / 2 + 0.01 ? -0.6 : 0, nr * ca - nt * sa, nr * sa + nt * ca); const c = at(reach((YR - rr - f * nr * 0.5) / YR)); yc[i * 3] = c[0]; yc[i * 3 + 1] = c[1]; yc[i * 3 + 2] = c[2]; }); yp.needsUpdate = yn.needsUpdate = yg.attributes.color.needsUpdate = true;
  };
  const wv = (x, y, z) => { V.set(x, y, z); yarn.updateMatrixWorld(); return yarn.localToWorld(V).toArray(); };
  s.anchor('jeansAt', on(() => [JX + 0.05, 0.72 + 3.15, 0.36])); s.anchor('knee', on(() => [JX - 0.45, 0.72 + 1.58, 0.22])); s.anchor('pocket', on(() => [JX - 0.55, 0.72 + 3.1, 0.3])); s.anchor('cuff', on(() => [JX, 0.72 + 3.5, -0.18])); s.anchor('weaveAt', on(() => [F[0] - 1.1, F[1] - 0.94, 0.5])); s.anchor('crest', on(() => [F[0] + 0.15, F[1] + 0.25, 0.32])); s.anchor('yarnAt', on(() => wv(0.5, 0.1, YR * 0.9))); s.anchor('core', on(() => wv(-YL / 2 - 0.05, 0, 0))); s.anchor('rim', on(() => wv(-YL / 2 - 0.05, -YR * 0.78, YR * 0.45))); s.anchor('stone', on(() => { V.copy(pumice.position); return yarn.localToWorld(V).toArray(); }));
  return {
    root, dye() { if (root.visible || dyed < 0) paint(); else dyed = worn = -1; }, rub() { rubbing = 1; },
    update(dt, t) {
      if (rubbing) { const w = Math.min(100, p.wear + dt * 14); s.set('wear', w); if (w >= 100) rubbing = 0; } if (worn !== p.wear || dyed !== p.coats) { if (worn >= 0 && p.wear > worn) busy = 1; paint(); } busy = Math.max(0, busy - dt * 0.8);
      xs += dt * (0.5 + 5 * busy); const x = 0.15 + 0.62 * Math.sin(xs), h = YR * (1 - 0.3 * (p.wear / 100)) + 0.24; pumice.position.set(x, h, 0); pumice.rotation.z = 0.05 * Math.cos(xs); 
      fluff.forEach((o, i) => { o.u += dt * 0.8; if (o.u > 1) { o.u -= 1; o.on = busy > 0.15 && p.wear < 100 || rubbing; const q = wv(x + rand.range(-0.4, 0.4), YR * 0.75, rand.range(0.2, 0.55)); o.x = q[0]; o.y = q[1]; o.z = q[2]; } if (!o.on) { lint.hide(i); return; } lint.at(i, o.x + 0.15 * Math.sin(i + o.u * 4), Math.max(0.16, o.y - 1.6 * o.u * o.u), o.z + 0.35 * o.u, 1); }); lint.done(); pants.rotation.y = 0.05 * Math.sin(t * 0.7); pants.rotation.x = 0.0;
      if ((tickAt += dt) > 0.15) { tickAt = 0; s.read('a', 'Indigo'); s.read('b', '660 nm (red)'); s.read('c', `Knee: ${named(face)}`); s.read('d', `${fmt(100 * (1 - Math.exp((-p.wear / 100) * 2.73)))} % of the dye at the knee is gone`); }
    },
    chart(ctx, w, h, c) { const k = load(p.coats) * Math.exp((-p.wear / 100) * 2.73) ** 1.4; spectrum(ctx, w, h, c, { take: (l) => 1 - back(k * indigo(l)), ghost: (l) => 1 - back(load(p.coats) * indigo(l)), left: (l) => back(COTTON(l) + k * indigo(l)), colour: face, marks: [[660, 'indigo', true]], text: 'the knee' }); },
  };
}

// ---------- 4. a stain under bleach ----------

const HALF = { none: Infinity, oxygen: 9, chlorine: 1.2 }; // minutes until half of the molecules are cut
export const whole = (cleaner, minutes) => 0.5 ** (minutes / HALF[cleaner]);
const RED = chainBand(470), PIECE = chainBand(368), stainLight = (cloth, dye, k, l) => back(COTTON(l) + cloth * indigo(l) + 13 * dye * (k * RED(l / 1.05) + (1 - k) * 0.4 * PIECE(l)));

function stainScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(31), low = s.low, on = (a) => () => root.visible && a(), SX = -1.35, SZ = 0.15, along = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  root.add(table(s, { w: 12.4, d: 5.8, h: 0.18, legs: 3 })); s.add(s.ground(-3), undefined, undefined, undefined, root);
  // The T-shirt: front, back of the collar and two sleeves, each a soft skin over the table.
  const hump = (x, y, k) => 0.02 * Math.sin(x * 4 + y * 2.3 + k) + 0.018 * Math.sin(y * 6 - x * 3 + k * 2) + 0.012 * Math.sin(x * 11 + 2 * Math.sin(y * 3)), mat = s.mat('#ffffff', { rough: 0.95, vertexColors: true, side: 'double' }), parts = [], shirt = s.group(); shirt.position.set(SX, 0, SZ); shirt.rotation.y = 0.06; root.add(shirt);
  const net = (nu, nv, at) => { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...at(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; shirt.add(m); parts.push(g); return m; };
  const wide = (v) => 1.24 + 0.05 * Math.cos(v * 5) - 0.12 * seg(v, 0.62, 0.8) , neck = (x, d) => (Math.abs(x) < 0.46 ? d * Math.sqrt(Math.max(0, 1 - (x / 0.46) ** 2)) : 0), topZ = (x) => -1.62 + 0.24 * seg(Math.abs(x), 0.4, 1.2), edge = (u, v) => Math.min(1, (1 - Math.abs(u) ** 14)) ** 0.5 * Math.min(1, v * 26) ** 0.5 * Math.min(1, (1 - v) * 30 + 0.15) ** 0.5, nn = low ? 40 : 96;
  net(nn, nn, (a, v) => { const u = a * 2 - 1, x = u * wide(v), z = lerp(1.68 + 0.02 * Math.sin(x * 5), topZ(x) + neck(x, 0.44), v); return [x, 0.02 + (0.12 + hump(x, z, 0)) * edge(u, v), z]; });
  net(low ? 16 : 34, 10, (a, v) => { const x = (a * 2 - 1) * 0.47; return [x, 0.05 + 0.03 * v, lerp(topZ(x) + 0.5, topZ(x) + neck(x, 0.1), v)]; });
  for (const k of [-1, 1]) net(low ? 14 : 34, low ? 14 : 30, (a, v) => { const w = v * 2 - 1, L = 0.95, x0 = 1.1 + a * L * 0.8, z0 = -0.98 + a * L * 0.42, wd = lerp(0.46, 0.38, a), x = x0 - w * wd * 0.44, z = z0 + w * wd * 0.9; return [k * x, 0.02 + (0.1 + hump(x, z, 3 * k)) * Math.min(1, (1 - Math.abs(w) ** 10)) ** 0.5 * Math.min(1, (1 - a) * 18 + 0.05) ** 0.5, z]; });
  const thread = s.mat('#ffffff', { rough: 0.9 }).clone(); const rib = (pts, r) => { const t = s.tube(pts, r, 'white', { seg: pts.length * 4 }); t.material = thread; shirt.add(t); }; rib(along(21, (u) => { const x = (u * 2 - 1) * 0.46; return [x, 0.15, topZ(x) + neck(x, 0.44) - 0.01]; }), 0.042); rib(along(15, (u) => { const x = (u * 2 - 1) * 0.46; return [x, 0.1, topZ(x) + neck(x, 0.1)]; }), 0.036);
  // Which corner carries how much sauce, and how much bleach reaches it.
  const S0 = [0.1, 0.02], splash = [[0, 0, 0.42], [0.36, 0.16, 0.17], [-0.34, 0.24, 0.13], [0.2, -0.38, 0.12], [-0.42, -0.18, 0.1], [0.6, 0.42, 0.07], [0.1, 0.58, 0.09]], map = parts.map((g) => { const n = g.attributes.position.count, dye = new Float32Array(n), wet = new Float32Array(n); for (let i = 0; i < n; i++) { const x = g.attributes.position.getX(i) - S0[0], z = g.attributes.position.getZ(i) - S0[1], a = Math.atan2(z, x); let d = 0; for (const [sx, sz, r] of splash) { const e = Math.hypot(x - sx, z - sz) / (r * (1 + 0.14 * Math.sin(a * 5 + r * 20) + 0.08 * Math.sin(a * 11))); d = Math.max(d, (1 - seg(e, 0.86, 1.08)) * (0.72 + 0.38 * seg(e, 0.55, 0.95))); } dye[i] = d; wet[i] = 1 - seg(Math.hypot(x, z) * (1 + 0.05 * Math.sin(a * 4)), 0.88, 1.0); } return { dye, wet }; });
  // Bleach bottle, dropper, bowl of sauce.
  const bottle = s.group(s.loft([[0, 0.02, 0.4, 0.28], [0, 0.07, 0.46, 0.33], [0, 0.6, 0.47, 0.34], [0, 1.25, 0.45, 0.32], [0, 1.62, 0.3, 0.24], [0, 1.8, 0.16, 0.16], [0, 1.95, 0.15, 0.15]].map(([x, y, a, b]) => ({ at: [x, y, 0], r: [a, b] })), 'white', { power: 2.8, steps: 6, rough: 0.35 }), s.cyl(0.2, 0.3, 'blue', { at: [0, 2.08, 0], rough: 0.4 }), ...along(14, (u) => s.box(0.02, 0.26, 0.02, 'blue', { at: [Math.cos(u * 5.8) * 0.2, 2.08, Math.sin(u * 5.8) * 0.2], r: 0.006 })), s.tube([[0.34, 1.52, 0], [0.56, 1.42, 0], [0.6, 1.1, 0], [0.42, 0.86, 0]], 0.075, 'white', { rough: 0.35 })); bottle.position.set(-4.7, 0, -1.35); bottle.rotation.y = 0.4; root.add(bottle);
  const tag = s.box(0.5, 0.52, 0.02, 'blue', { at: [0, 0.7, 0.335], r: 0.008, rough: 0.4 }), sign = s.box(0.25, 0.25, 0.012, 'white', { at: [0, 0.74, 0.35], rot: [0, 0, Math.PI / 4], r: 0.004 }), rim = s.box(0.31, 0.31, 0.01, 'red', { at: [0, 0.74, 0.347], rot: [0, 0, Math.PI / 4], r: 0.004 }), drops = s.group(s.box(0.02, 0.1, 0.01, 'black', { at: [0, 0.78, 0.36], r: 0 }), s.ball(0.014, 'black', { at: [0, 0.695, 0.36] })); bottle.add(tag, rim, sign, drops);
  const bowl = s.group(s.lathe([[0.001, 0.03], [0.28, 0.03], [0.3, 0], [0.34, 0.0], [0.62, 0.3], [0.7, 0.46], [0.67, 0.47], [0.58, 0.32], [0.3, 0.09], [0.001, 0.08]], 'white', { rough: 0.25 }), s.lathe([[0.001, 0.36], [0.25, 0.37], [0.45, 0.35], [0.6, 0.345]], '#c9371c', { rough: 0.2 }), ...along(16, (u) => s.ball(0.05 + 0.04 * rand(), u > 0.75 ? '#5f8f3c' : '#d4482a', { at: [0.42 * Math.sqrt(rand()) * Math.cos(u * 40), 0.36, 0.42 * Math.sqrt(rand()) * Math.sin(u * 40)], rough: 0.25, seg: 14 }))); bowl.position.set(-4.75, 0, 1.0); root.add(bowl);
  const spoon = s.group(s.loft([{ at: [-0.95, 0.5, 0], r: [0.02, 0.05] }, { at: [-0.3, 0.2, 0], r: [0.016, 0.03] }, { at: [0.2, 0.06, 0], r: [0.02, 0.05] }], 'steel'), s.mesh(new THREE.SphereGeometry(0.2, 24, 10, 0, TAU, Math.PI / 2, Math.PI / 2).scale(1.3, 0.4, 0.8), 'steel', { side: 'double', at: [0.4, 0.09, 0] })); spoon.position.set(-3.75, 0, 1.75); spoon.rotation.y = 0.5; spoon.rotation.z = -0.05; root.add(spoon);
  const tip = pipette(s, { h: 1.7, name: 'blue', liquid: 'ice', level: 0.5 }), drip = s.many('ball', 3, 'ice', { r: 0.045, cast: false, opacity: 0.85 }); tip.position.set(SX + S0[0], 1.05, SZ + S0[1]); tip.rotation.z = -0.35; root.add(tip, drip.mesh);

  // The lens: fibres, dye molecules (22 carbon atoms with alternating bonds) and the bleach.
  const R = 1.78, C = [3.35, 2.45, -0.7], tilt = -0.42, glass = lens(s, root, C, R, [SX + S0[0] + 0.3, 0.2, SZ + S0[1]], tilt), fibres = [[-0.98, 0.56], [0.1, 0.5], [1.12, 0.46]].map(([a, th]) => { const f = fibreIn(s, R, a, th, 0.42, -0.42); glass.add(f); return f; });
  const NM2 = 9, NC = 22, bead = s.many('ball', NM2 * NC, 'white', { r: 0.056, seg: 2, rough: 0.4, cast: false }), rods = s.many(new THREE.CylinderGeometry(1, 1, 1, 7, 1, true), NM2 * NC * 2, 'white', { rough: 0.5, cast: false }), caps = s.many('ball', NM2 * 2 + 40, 'red', { r: 0.066, seg: 3, cast: false }), chl = s.many('ball', NM2 + 20, ATOM.Cl[0], { r: 0.088, seg: 3, cast: false }); glass.add(bead.mesh, rods.mesh, caps.mesh, chl.mesh);
  const places = [[-0.62, -0.62], [0.72, -0.35], [-0.2, 0.02], [-0.86, 0.36], [0.62, 0.42], [-0.12, 0.66], [0.3, -0.98], [0.2, 1.12], [-0.35, -1.2]], M = places.map(([x, y], i) => ({ x, y, a: 0.42 + rand.range(-0.22, 0.22), bend: rand.range(-0.5, 0.5), at: -Math.log2(1 - (i + 0.62) / (NM2 + 0.7)), from: rand() * TAU, ph: rand() * 9 })), order = [2, 4, 0, 5, 1, 3, 6, 8, 7]; const times = M.map((o) => o.at).sort((a, b) => a - b); order.forEach((m, i) => { M[m].at = times[i]; });
  const orange = new THREE.Color('#e2571f'), ash = new THREE.Color('#b9b6ad'), tone = new THREE.Color(), redT = s.tone('red'), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), d3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion(), world = (x, y, z) => { a3.set(x, y, z).applyEuler(glass.rotation).add(glass.position); return a3.toArray(); };
  let pouring = 0, flush = 0, flushing = false, rgb = [1, 1, 1], tickAt = 1, first = [0, 0, 0], cutP = [0, 0, 0], pieceP = [0, 0, 0], drop = 9;
  s.anchor('shirtAt', on(() => [SX + S0[0] - 0.25, 0.18, SZ + S0[1] + 0.12])); s.anchor('stainAt', on(() => [SX + S0[0] + 0.12, 0.17, SZ + S0[1]])); s.anchor('halo', on(() => [SX + S0[0] + 0.62, 0.17, SZ + S0[1] + 0.35])); s.anchor('bottleAt', on(() => [-4.65, 1.2, -1.0])); s.anchor('lensAt', on(() => world(-1.25, 1.0, 0.2))); s.anchor('whole', on(() => first)); s.anchor('cutAt', on(() => cutP)); s.anchor('piece', on(() => pieceP));
  const tint = () => {
    const k = whole(p.cleaner, p.minutes), cloth0 = p.shirt === 'blue' ? load(3) : 0, soft = p.cleaner === 'chlorine' ? 0.5 ** (p.minutes / 1.8) : p.cleaner === 'oxygen' ? 0.5 ** (p.minutes / 40) : 1, gone = (1 - flush), CELLS = 24, LUT = []; // rows: sauce, columns: bleached or not
    for (let wet = 0; wet < 2; wet++) for (let i = 0; i <= CELLS; i++) { const cl = cloth0 * (wet ? soft : 1), kk = wet ? k : 1, d = i / CELLS; LUT.push(seen((l) => stainLight(cl, d * (kk + (1 - kk) * (wet ? gone : 1)), kk / Math.max(1e-6, kk + (1 - kk) * (wet ? gone : 1)), l))); }
    parts.forEach((g, n) => { const { dye, wet } = map[n], a = g.attributes.color.array; for (let i = 0; i < dye.length; i++) { const j = Math.round(clamp(dye[i], 0, 1) * CELLS), A = LUT[j], B = LUT[CELLS + 1 + j], w = wet[i], damp = 1 - 0.05 * w * (p.minutes > 0.02 ? 1 : 0); for (let q = 0; q < 3; q++) a[i * 3 + q] = (A[q] * (1 - w) + B[q] * w) * damp; } g.attributes.color.needsUpdate = true; }); rgb = LUT[CELLS + 1 + 20]; const plain = LUT[0], bare = LUT[CELLS + 1]; paintIt(thread, plain); fibres.forEach((f) => paintIt(f.material, bare));
  };
  const api = {
    root, tint, fresh() { flush = 0; flushing = false; pouring = 0; tint(); }, pour() { pouring = 1; }, rinse() { flushing = true; },
    update(dt, t) {
      if (pouring) { const end = Math.min(HALF[p.cleaner] * 9, 20), m = Math.min(end, p.minutes + dt * (end < 20 ? 0.95 : 2)); s.set('minutes', m); if (m >= end - 0.06) pouring = 0; }
      if (flushing) { flush = Math.min(1, flush + dt / 3); if (flush >= 1) flushing = false; tint(); }
      drop += dt; for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; if (p.cleaner === 'none' || p.minutes > 19.9 || flush > 0) drip.hide(i); else drip.at(i, SX + S0[0], lerp(1.0, 0.17, u * u), SZ + S0[1], Math.min(1, (1 - u) * 12)); } drip.done(); tip.visible = p.cleaner !== 'none' && flush === 0;
      const m = p.minutes / HALF[p.cleaner], show = p.cleaner !== 'none'; let e = 0, cl = 0, got = false, gotP = false, gotW = false; const rodAt = (n, a, b, r, c) => { d3.subVectors(b, a); const len = d3.length() || 1e-5; rods.turn(n, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, [r, len, r], turn.setFromUnitVectors(up, d3.normalize())).tint(n, c); };
      M.forEach((o, i) => {
        const since = show ? m - o.at : -9, cut = since >= 0, k = cut ? sm(since * 5) : 0, away = cut ? flush : 0, sizeAll = 1 - seg(away, 0.55, 1), wob = 0.03 * Math.sin(t * 1.1 + o.ph); tone.lerpColors(orange, ash, k); const put = [];
        for (let j = 0; j < NC; j++) { const h = j < NC / 2 ? -1 : 1, u = (j - (NC - 1) / 2) * 0.066, zig = (j % 2 ? 1 : -1) * 0.024, y0 = o.bend * u * u * 0.8 + zig, spread = h * (0.1 * k + away * 0.7), swing = h * k * 0.28, x1 = u + spread, y1 = y0 + swing * Math.abs(u), a = o.a, X = o.x + x1 * Math.cos(a) - y1 * Math.sin(a) + wob + away * (0.8 + 0.4 * h), Y = o.y + x1 * Math.sin(a) + y1 * Math.cos(a) + away * (0.9 + 0.5 * h), Z = 0.16 + away * 0.6 + 0.03 * Math.sin(t * 1.3 + o.ph + j * 0.2), inside = seg(R - Math.hypot(X, Y), 0.06, 0.2) * sizeAll; const q = new THREE.Vector3(X, Y, Z); q.k = inside; put.push(q); bead.at(i * NC + j, X, Y, Z, inside || 0.0001).tint(i * NC + j, tone); }
        for (let j = 0; j < NC - 1; j++) { const n = (i * NC + j) * 2, A = put[j], B = put[j + 1], v = Math.min(A.k, B.k), broken = cut && j === NC / 2 - 1; if (v < 0.03 || broken) { rods.at(n, 0, 0, -99, 0.0001); rods.at(n + 1, 0, 0, -99, 0.0001); continue; } const dbl = j % 2 === 1; if (!dbl) { rodAt(n, A, B, 0.02 * v, tone); rods.at(n + 1, 0, 0, -99, 0.0001); } else { const off = new THREE.Vector3(-(B.y - A.y), B.x - A.x, 0).normalize().multiplyScalar(0.026); rodAt(n, A.clone().add(off), B.clone().add(off), 0.014 * v, tone); rodAt(n + 1, A.clone().sub(off), B.clone().sub(off), 0.014 * v, tone); } }
        const L = put[NC / 2 - 1], Q = put[NC / 2], mid = L.clone().add(Q).multiplyScalar(0.5);
        if (cut) { caps.at(e, L.x + 0.085 * k * Math.cos(o.a), L.y + 0.085 * k * Math.sin(o.a), L.z + 0.03, L.k * k || 0.0001).tint(e++, redT); caps.at(e, Q.x - 0.085 * k * Math.cos(o.a), Q.y - 0.085 * k * Math.sin(o.a), Q.z + 0.03, Q.k * k || 0.0001).tint(e++, redT); }
        // The one that will cut this molecule: it wanders about and arrives at the right moment.
        if (show) { const near = clamp(1 + since / Math.max(0.5, o.at * 0.7), 0, 1), far = cut ? clamp(since * 1.6, 0, 1) : 1 - sm(near), a = o.from + (cut ? 2 : 0), d = far * 1.25, X = mid.x + Math.cos(a) * d, Y = mid.y + Math.sin(a) * d + 0.05, v = seg(R - Math.hypot(X, Y), 0.08, 0.25) * (cut ? 1 - seg(since, 0.4, 0.9) : 1); if (p.cleaner === 'chlorine') { chl.at(cl++, X + 0.06, Y + 0.05, mid.z + 0.18, v || 0.0001); if (!cut) caps.at(e, X - 0.07, Y - 0.04, mid.z + 0.18, v || 0.0001).tint(e++, redT); } else if (!cut) { caps.at(e, X + 0.06, Y, mid.z + 0.18, v || 0.0001).tint(e++, redT); caps.at(e, X - 0.06, Y, mid.z + 0.18, v || 0.0001).tint(e++, redT); } }
        if (!cut && !gotW && Math.hypot(o.x, o.y) < 1) { first = world(o.x + 0.3, o.y + 0.15, 0.22); gotW = true; } if (cut && !got && i !== 6) { cutP = world(mid.x, mid.y, mid.z + 0.05); got = true; } if (cut && !gotP && i !== 2) { pieceP = world(put[17].x, put[17].y, put[17].z); gotP = true; }
      });
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * 0.13 * (i % 2 ? 1 : -1), d = 0.6 + 0.9 * ((i * 0.37) % 1), X = Math.cos(a) * d + 0.1 * Math.sin(t * 1.7 + i), Y = Math.sin(a) * d + 0.1 * Math.cos(t * 1.4 + i), v = show && flush < 0.3 ? seg(R - Math.hypot(X, Y), 0.08, 0.25) : 0, q = t * 1.5 + i, c = Math.cos(q) * 0.066, n = Math.sin(q) * 0.066; if (p.cleaner === 'chlorine') { chl.at(cl++, X + c, Y + n, 0.55, v || 0.0001); caps.at(e, X - c, Y - n, 0.55, v || 0.0001).tint(e++, redT); } else { caps.at(e, X + c, Y + n, 0.55, v || 0.0001).tint(e++, redT); caps.at(e, X - c, Y - n, 0.55, v || 0.0001).tint(e++, redT); } }
      bead.done(); rods.done(); caps.show(e); caps.done(); chl.show(cl); chl.done(); tone.setRGB(...(s.c.dark ? [0.2, 0.27, 0.3] : [0.74, 0.83, 0.87])); glass.back.material.color.copy(tone);
      if ((tickAt += dt) > 0.12) { tickAt = 0; const k = whole(p.cleaner, p.minutes); s.read('a', k > 0.5 ? 'Lycopene, whole' : 'Lycopene, mostly cut'); s.read('b', k > 0.5 ? '470 nm (blue)' : 'ultraviolet'); s.read('c', `Stain: ${named(rgb)}`); s.read('d', `${fmt(100 * k)} % whole · ${flush > 0.95 ? 'pieces rinsed out' : `${fmt(100 * (1 - k))} % cut, still in the cloth`}`); }
    },
    chart(ctx, w, h, c) { const k = whole(p.cleaner, p.minutes), cl = p.shirt === 'blue' ? load(3) * (p.cleaner === 'chlorine' ? 0.5 ** (p.minutes / 1.8) : 1) : 0; spectrum(ctx, w, h, c, { take: (l) => k * RED(l) + (1 - k) * (1 - flush) * 0.55 * PIECE(l), ghost: RED, left: (l) => stainLight(cl, 0.85 * (k + (1 - k) * (1 - flush)), k / Math.max(1e-6, k + (1 - k) * (1 - flush)), l), colour: rgb, marks: [[470, 'whole', k > 0.5], [345, 'pieces', k <= 0.5]] }); },
  };
  api.tint(); return api;
}
