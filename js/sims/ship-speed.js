// What holds a ship back. Friction from the ITTC-57 line and wave drag from the measured resistance of the KRISO container
// ship, a hull that towing tanks all over the world use for comparison. The waves on the water are those of linear theory
// (Kelvin, Michell): every slice of the hull that pushes water aside sends out waves, and the lab adds them up.
import { fmt, clamp, lerp, label } from '../kit.js';
import { ship, water } from '../sim/props.js';

const G = 9.81, RHO = 1025, NU = 1.19e-6, KNOT = 0.514444; // m/s² · kg/m³ · m²/s, sea water of 15 °C · m/s
const TRIP = 1e7, OIL = 0.17, OTHER = 1.5, EFFECT = 0.7, SEA = 1.15; // 10,000 km · kg of fuel per kWh · MW of electricity · share of the shaft power that pulls the ship · extra for wind and waves

export default {
  id: 'ship-speed',
  label: 'A container ship on the sea with the waves it makes, and arrows for the drag of friction and of waves',
  mood: 'sky',
  shadow: 6,
  shade: 0.3,
  views: {
    home: { from: [3.6, 4.3, 8.6], at: [-0.75, 0, 0.05] },
    skin: { from: [-0.5, 0.95, 4.3], at: [-1.45, -0.02, 0.3] },
    top: { from: [-1.4, 11.5, 3.4], at: [-1.4, 0, 0] },
    bulb: { from: [2.6, 1.6, 9.0], at: [-0.1, 0.02, 0.2] },
    nose: { from: [6.2, 0.95, 5.6], at: [1.75, -0.2, 0.3] },
    giant: { from: [6.4, 2.5, 10.2], at: [0.1, 0.1, 1.7] },
    size: { from: [2.4, 7.8, 10.6], at: [0, 0, 0.25] },
  },
  params: {
    mode: { label: 'Show', value: 'fuel', options: [{ value: 'fuel', label: 'Speed and fuel', view: 'home' }, { value: 'bulb', label: 'Bulb under the bow', view: 'bulb' }, { value: 'size', label: 'One large or many small', view: 'size' }] },
    speed: { label: 'Speed', min: 8, max: 26, step: 0.5, value: 24, unit: 'knots', digits: 1 },
    bulb: { label: 'Radius of the bulb', min: 0, max: 4, step: 0.5, value: 3.5, unit: 'm', digits: 1, when: (p) => p.mode === 'bulb' },
    parts: { label: 'Show the two waves', value: true, when: (p) => p.mode === 'bulb' },
    fleet: { label: 'Number of small ships', min: 2, max: 20, step: 1, value: 10, when: (p) => p.mode === 'size' },
  },
  actions: { fast: '24 knots', slow: '18 knots', crawl: '12 knots' },
  readouts: { a: 'Sailing', b: { fuel: 'Drag', bulb: 'Bow waves', size: 'Wetted steel' }, c: { fuel: 'Engine', bulb: 'The bulb', size: 'Engines' }, d: { fuel: 'Fuel', bulb: 'Result', size: 'Result' } },
  notes: {
    rub: { title: 'Friction', text: 'Water sticks to the hull and is dragged along. The layer is about a metre thick at the stern; here it is drawn thicker.' },
    crest: { title: 'The bow wave', text: 'Waves are drawn five times too high. Their length is true: it depends only on the speed of the ship.' },
    nose: { title: 'The bulb', text: 'It lies under water and makes a wave of its own, with a hollow where the bow makes a crest.' },
    big: { title: 'One large ship', text: 'It is 400 metres long. The small ones have the same shape and carry the same cargo together.' },
  },
  anchors: ['drag', 'wake', 'sum', 'hollow', 'strong', 'little', 'hull'],
  chart: { height: 190, label: 'Fuel for a voyage at every speed; what the bulb saves at every speed; or engine power of one large and many small ships' },

  build(s) {
    const { p } = s, scenes = { fuel: voyage(s), bulb: nose(s), size: fleet(s) }, go = (v) => () => s.set('speed', v);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { fast: go(24), slow: go(18), crawl: go(12) },
      update(dt, t) { scenes[p.mode].update(Math.min(dt, 0.05), t); },
      chart(...a) { scenes[p.mode].chart(...a); },
    };
  },
};

// ---------- drag ----------

/** Friction of a smooth plate as long as the ship: the ITTC-57 line used in every towing tank. */
const plate = (re) => 0.075 / (Math.log10(re) - 2) ** 2;
/**
 * Wave drag coefficient of the KRISO container ship against the Froude number, fitted through the model tests of the
 * Tokyo 2015 workshop (Cᴛ·10³ = 3.796, 3.641, 3.475, 3.467, 3.711, 4.501 at Fn = 0.108 … 0.282) after taking off friction with a form factor of 1.12.
 */
const wavy = (fn) => 1e-3 * (0.08 * (fn / 0.2) ** 2 + 1.235 * (fn < 0.2816 ? Math.exp((fn - 0.2816) / 0.0195) : 1 + (fn - 0.2816) / 0.0195)); // beyond the tests: a straight line
/** Drag in kN and power in MW of a ship of this shape. long: its length in metres (the real one: 230). */
function drag(long, knots) {
  const v = knots * KNOT, k = long / 230, wet = 9539 * k * k, q = (0.5 * RHO * v * v * wet) / 1000;
  const rub = q * (1.12 * plate((v * long) / NU) + 0.0003), wave = q * wavy(v / Math.sqrt(G * long)); // 0.0003: a painted hull is a little rough
  return { v, wet, rub, wave, all: rub + wave, power: (((rub + wave) * v) / EFFECT / 1000) * SEA };
}
const hours = (knots) => TRIP / (knots * KNOT) / 3600;
const fuel = (knots) => (drag(230, knots).power + OTHER) * hours(knots) * OIL; // tonnes: MW · h · kg/kWh

// ---------- the waves of a moving ship ----------

const FAN = 26, SPAN = 1.16; // directions of the waves, up to 66° from the course
/**
 * Where the hull pushes water aside: list of [distance behind the stem, change of half the breadth, depth of the hull].
 * The numbers are those of the KRISO ship: breadth 32.2 m, draught 10.8 m; the bow part is 95 m long.
 */
const swell = (t, a) => a * t + (3 - 2 * a) * t * t + (a - 2) * t ** 3; // how the breadth grows from 0 to 1; a: how blunt it begins
const BOW = Array.from({ length: 32 }, (_, i) => [((i + 0.5) / 32) * 95, 16.1 * (swell((i + 1) / 32, 0.8) - swell(i / 32, 0.8)), 10.8]);
const STERN = Array.from({ length: 24 }, (_, i) => [160 + ((i + 0.5) / 24) * 70, -0.55 * 16.1 * (swell(1 - i / 24, 0.8) - swell(1 - (i + 1) / 24, 0.8)), 10.8]); // weakened by the slow water of the friction layer
/**
 * Height of the free waves in metres on a grid behind the bow. xs: distances behind the stem, zs: distances from the middle line (≥ 0).
 * bulb: { r, h } a sphere of radius r at the depth h under the stem, which acts as a doublet.
 */
function waves(xs, zs, v, { hull = [], bulb = null, grain = 1 }) {
  const k0 = G / (v * v), H = new Float32Array(xs.length * zs.length), nz = zs.length, m = hull.length, P = new Float64Array(m + 1), Q = new Float64Array(m + 1), dth = SPAN / FAN;
  const reach = m ? hull[m - 1][0] + 1 : 1, ahead = Uint8Array.from({ length: 401 }, (_, i) => hull.filter((q) => q[0] < (i / 400) * reach).length); // how many slices lie ahead of a point
  for (let j = 0; j < FAN; j++) {
    const th = (j + 0.5) * dth, sec = 1 / Math.cos(th), k = k0 * sec * sec, tan = Math.tan(th), a = k0 * sec, b = k * Math.sin(th), fine = Math.exp(-((k * grain * 0.55) ** 2)) * (1 - (th / SPAN) ** 6);
    const amp = ((2 * k0) / Math.PI) * sec ** 3 * dth * fine; if (fine < 0.002) break;
    for (let i = 0; i < m; i++) { const [x, df, deep] = hull[i], d = (df * (1 - Math.exp(-k * deep))) / k; P[i + 1] = P[i] + d * Math.cos(a * x); Q[i + 1] = Q[i] + d * Math.sin(a * x); }
    const ball = bulb ? Math.PI * bulb.r ** 3 * a * Math.exp(-k * bulb.h) : 0;
    const cx = xs.map((x) => Math.cos(a * x)), sx = xs.map((x) => Math.sin(a * x)), cz = zs.map((z) => Math.cos(b * z)), sz = zs.map((z) => Math.sin(b * z));
    for (let i = 0; i < xs.length; i++) for (let n = 0; n < nz; n++) for (const side of [1, -1]) { // waves that run outwards to this side and to the other
      const from = xs[i] + side * zs[n] * tan; if (from <= 0) continue; // only what lies ahead of a point can send waves to it
      const co = cx[i] * cz[n] - side * sx[i] * sz[n], si = sx[i] * cz[n] + side * cx[i] * sz[n], soft = Math.min(1, from * k0 * 1.5); let h = 0;
      if (m) { const q = from >= reach ? m : ahead[Math.floor((from / reach) * 400)]; h += P[q] * co + Q[q] * si; } h -= ball * si * soft;
      H[i * nz + n] += amp * h;
    }
  }
  return H;
}
/** Drag of the bow waves in kN from the same theory (Michell 1898). */
const making = (v, r) => [-0.55, -0.28, 0, 0.28, 0.55].reduce((a, d) => a + michell(v + d, r) / 5, 0); // mean over one knot up and down: the sharp humps of the theory are not seen on real hulls
function michell(v, r) {
  const k0 = G / (v * v); let R = 0; const n = 90, d = 1.35 / n;
  for (let j = 0; j < n; j++) { const s = 1 / Math.cos((j + 0.5) * d), k = k0 * s * s; let P = 0, Q = 0; for (const [x, df, deep] of BOW) { const q = (df * (1 - Math.exp(-k * deep))) / k; P += q * Math.cos(k0 * s * x); Q += q * Math.sin(k0 * s * x); } Q -= Math.PI * r ** 3 * k0 * s * Math.exp(-k * 6.5); R += (P * P + Q * Q) * s ** 3 * d; }
  return (((4 * RHO * G * G) / Math.PI / (v * v)) * R) / 1000;
}
/** A height field that is read between its points. */
const reader = (xs, zs, H) => { const x0 = xs[0], dx = xs[1] - xs[0], dz = zs[1] - zs[0], nz = zs.length; return (x, z) => { const u = (x - x0) / dx, w = Math.abs(z) / dz; if (u < 0 || u > xs.length - 1.001 || w > nz - 1.001) return 0; const i = Math.floor(u), n = Math.floor(w), a = u - i, b = w - n, q = i * nz + n; return (H[q] * (1 - a) + H[q + nz] * a) * (1 - b) + (H[q + 1] * (1 - a) + H[q + nz + 1] * a) * b; }; };
const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

/** Lighter crests and darker hollows, so that the waves can be seen from above. */
const shaded = (s, sea, k) => { if (s.low) return; const m = sea.children[0].material, T = s.TSL; m.colorNode = m.colorNode.mul(T.clamp(T.float(1).add(T.positionLocal.y.mul(k)), 0.62, 1.45)); };
/** White water: flakes that drift astern in the wake and beside the bow. place(i, age) gives [x, z, size] or null. */
function froth(s, n, root) {
  const m = s.many('ball', n, 'foam', { r: 0.05, rough: 0.9, cast: false, seg: 1 }), q = new s.THREE.Quaternion(); root.add(m.mesh);
  return (i, x, y, z, k) => (k > 0.02 ? m.turn(i, x, y, z, [k * 1.5, k * 0.3, k], q) : m.hide(i)) && m;
}

// ---------- speed and fuel ----------

function voyage(s) {
  const { p } = s, root = s.add(s.group()), U = 230 / 5.2, W = 13, D = 7.4, X0 = 5.1; // metres per unit · size of the piece of sea · its front edge
  const sea = water(s, { w: W, d: D, h: 1.05, nx: s.low ? 90 : 190, nz: s.low ? 44 : 92, opacity: 0.5 }); sea.position.x = X0 - W / 2; root.add(sea); shaded(s, sea, 6);
  const boat = ship(s, { l: 5.2 }); root.add(boat); const STEM = 1.86 * 1.3, AFT = -2.0 * 1.3;
  const flake = froth(s, 260, root), rand = s.rng(5), dots = Array.from({ length: 260 }, () => [rand(), rand() * 2 - 1, rand(), rand()]);
  // Water dragged along by the hull: grains beside the hull, orange where they nearly keep up with it.
  const grains = s.many('ball', 300, 'white', { r: 0.026, rough: 0.6, cast: false }), GR = Array.from({ length: 300 }, () => ({ x: rand(), n: rand() ** 1.4, y: rand() })), slow = s.tone('orange'), free = s.tone('sky').lerp(s.tone('white'), 0.35), tint = new s.THREE.Color(); root.add(grains.mesh);
  const rub = s.arrow('physics', { r: 0.055 }), wave = s.arrow('violet', { r: 0.055 }), push = s.arrow('good', { r: 0.055 }); root.add(rub, wave, push);
  s.label('friction', () => root.visible && rub.visible && [(rub.position.x + rub.tip.x) / 2, 0.72, 0], { side: 'top', tone: 'physics' }); s.label('waves', () => root.visible && wave.visible && wave.tip.x < wave.position.x - 0.12 && [(wave.position.x + wave.tip.x) / 2, 0.6, 0], { side: 'bottom', tone: 'violet' }); s.label('push of the propeller', () => root.visible && [2.75, 0.7, 0], { side: 'top', tone: 'good' });
  const half = (x) => 0.5 * clamp((STEM - x) / 1.6, 0, 1) ** 0.6; // rough outline of the hull, for the grains
  let level = () => 0, shown = -1, wait = 0, now = drag(230, p.speed), clock = 1;
  const xs = range((STEM - X0) * U, (STEM - X0 + W) * U, s.low ? 80 : 150), zs = range(0, (D / 2) * U, s.low ? 26 : 50);
  s.anchor('rub', () => root.visible && [-1.2, -0.16, 0.56]); s.anchor('crest', () => root.visible && [STEM - (62 / U), level(STEM - 62 / U, 0.75), 0.75]); s.anchor('drag', () => root.visible && [rub.tip.x + 0.3, 0.66, 0]); s.anchor('wake', () => root.visible && [-4.4, level(-4.4, 0.4) + 0.02, 0.3]); s.anchor('hull', () => root.visible && [0.4, 0.2, 0.5]);
  return {
    root,
    update(dt, t) {
      now = drag(230, p.speed); wait -= dt;
      if (shown !== p.speed && wait <= 0) { shown = p.speed; wait = 0.09; const f = reader(xs, zs, waves(xs, zs, now.v, { hull: [...BOW, ...STERN], bulb: { r: 3.5, h: 6.5 }, grain: W * U / (s.low ? 90 : 190) })); level = (x, z) => (f((STEM - x) * U, z * U) / U) * 5; sea.set((x, z) => level(x + X0 - W / 2, z)); }
      const go = (now.v / U) * 4 * dt; boat.spin(t * p.speed * 0.45); boat.rotation.z = -0.004; // time runs four times faster
      let m = null; dots.forEach((q, i) => {
        q[0] += (go / (i < 170 ? 5 : 2.2)) * (0.85 + 0.15 * q[3]); if (q[0] > 1) { q[0] -= 1; q[1] = rand() * 2 - 1; } const a = q[0], strong = clamp((p.speed - 7) / 15, 0, 1);
        if (i < 170) { const x = AFT + 0.12 - a * 5, z = q[1] * (0.3 + 0.12 * a) * (0.5 + 0.5 * q[2]); m = flake(i, x, level(x, z) + 0.004, z, (1 - a) ** 1.3 * (0.5 + 0.9 * q[2]) * (0.3 + 0.7 * strong)); }
        else { const x = STEM + 0.03 - a * 2.2, z = Math.sign(q[1]) * (half(x) + 0.05 + a * 0.32 + 0.09 * Math.abs(q[1])); m = flake(i, x, level(x, z) + 0.01, z, (1 - a) ** 1.6 * (0.4 + 0.8 * q[2]) * strong ** 1.4); }
      }); m.done();
      GR.forEach((g, i) => { // speed of the water past the hull: one-seventh power law through the friction layer
        const x = STEM - 0.25 - g.x * 4.6, thick = 0.05 + 0.3 * g.x ** 0.8, off = g.n * 0.62, u = Math.min(1, (off / thick) ** (1 / 7)), pull = off < thick ? 1 - off / thick : 0; g.x += (go / 4.6) * (u - 0.45 * pull); if (g.x > 1) { g.x -= 1; g.n = rand() ** 1.4; g.y = rand(); }
        grains.at(i, x, -0.05 - g.y * 0.24, half(x) + 0.03 + off, 0.75 + 0.5 * pull).tint(i, tint.copy(free).lerp(slow, clamp(pull * 1.3, 0, 1)));
      }); grains.done();
      const k = 1 / 950, x0 = AFT - 0.12; rub.set([x0, 0.62, 0], [x0 - now.rub * k, 0.62, 0]); wave.set([x0 - now.rub * k - 0.02, 0.62, 0], [x0 - now.rub * k - 0.02 - now.wave * k, 0.62, 0]); push.set([2.62, 0.62, 0], [2.62 + now.all * k * 0.5, 0.62, 0]);
      if ((clock += dt) < 0.1) return; clock = 0; const day = hours(p.speed) / 24;
      s.read('a', `${fmt(p.speed, 1)} knots, ${fmt(p.speed * 1.852)} km/h`); s.read('b', `${fmt(now.all)} kN, ${fmt((100 * now.wave) / now.all)} % of it from waves`); s.read('c', `${fmt(now.power, 1)} MW`); s.read('d', `${fmt(Math.round(fuel(p.speed) / 10) * 10)} t for 10,000 km in ${fmt(day, 1)} days`);
    },
    chart(ctx, w, h, c) {
      const L = 56, R = 14, T = 16, B = 26, top = 2300, mx = (v) => L + ((v - 8) / 18) * (w - L - R), my = (v) => T + (1 - v / top) * (h - T - B), small = { size: 11 }, V = range(8, 26, 60), split = (v) => { const d = drag(230, v); return (fuel(v) * d.rub) / d.all; };
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; for (const v of [0, 500, 1000, 1500, 2000]) { ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(w - R, my(v)); ctx.stroke(); label(ctx, `${fmt(v)} t`, L - 6, my(v) + 4, { ...small, color: c.muted, align: 'right' }); } for (const v of [10, 15, 20, 25]) label(ctx, `${v} knots`, mx(v), h - 10, { ...small, color: c.muted, align: 'center' });
      const area = (lo, hi, color) => { ctx.beginPath(); V.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](mx(v), my(hi(v)))); [...V].reverse().forEach((v) => ctx.lineTo(mx(v), my(lo(v)))); ctx.closePath(); ctx.fillStyle = color; ctx.globalAlpha = 0.3; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.beginPath(); V.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](mx(v), my(hi(v)))); ctx.stroke(); };
      area(() => 0, split, c.accent); area(split, fuel, s.tone('violet').getStyle()); ctx.setLineDash([5, 5]); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.6; ctx.beginPath(); V.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](mx(v), my(((fuel(14) - OTHER * hours(14) * OIL) * v * v) / 196 + OTHER * hours(v) * OIL))); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'dashed: exact cube law', mx(14.6), my(fuel(16.2)) - 22, { ...small, color: c.muted, align: 'center' }); label(ctx, 'friction', mx(22.6), my(420), { size: 12, color: c.accent, align: 'center' }); label(ctx, 'waves', mx(24.3), my(1800), { size: 12, color: s.tone('violet').getStyle(), align: 'right' });
      ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.speed), my(fuel(p.speed)), 5.5, 0, 7); ctx.fill(); label(ctx, 'fuel for 10,000 km', L + 6, T + 2, { ...small, color: c.muted });
    },
  };
}

// ---------- the bulb ----------

// Lines of the shared container ship below the water, from amidships to the bow; the bulb can grow and shrink.
const T0 = 0.3, stemAt = [[-0.3, 1.63], [-0.246, 1.775], [-0.12, 1.835], [0, 1.86], [0.135, 1.91]];
const between = (tab, y) => { if (y <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (y <= tab[i][0]) return lerp(tab[i - 1][1], tab[i][1], (y - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0])); return tab.at(-1)[1]; };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function breadth(x, y, q) {
  const h = clamp((y + T0) / 0.57, 0, 1), b = y < -0.17 ? 0.255 + Math.sqrt(Math.max(0, 0.0169 - (0.13 - (y + T0)) ** 2)) : 0.385, xf = lerp(0.628, 1.186, h ** 1.2), e = between(stemAt, y);
  const k = x >= e ? 0 : x > xf ? (1 - ((x - xf) / (e - xf)) ** lerp(2, 2.5, h)) ** lerp(1.045, 0.8, h) : 1, w = b * k, v = q > 0.02 && x > 1.4 ? 1 - ((x - 1.79) / (0.185 * q)) ** 2 - ((y + 0.168) / (0.111 * q)) ** 2 : -1;
  return Math.sqrt(w * w + (v > 0 ? 0.0037 * q * q * v * (x > 1.79 ? 1 : smooth(1.45, 1.79, x)) : 0));
}
const tipAt = (y, q) => { const e = between(stemAt, y), t = q > 0.02 ? 1 - ((y + 0.168) / (0.111 * q)) ** 2 : -1; return Math.max(e, t > 0 ? 1.79 + 0.185 * q * Math.sqrt(t) : -9); };

function nose(s) {
  const { p } = s, { THREE } = s, root = s.add(s.group()), K = 4, U = 230 / 16, SH = 2.7 - 1.86 * K, CUT = 0.055, W = 9.2, ZF = 1.8, D = 3.9; // K: scene units per unit of the ship model; U: metres per scene unit
  const body = s.group(); body.scale.setScalar(K); body.position.x = SH; root.add(body);
  // The shared ship without its after part and without the skin of its bow below the water: that is drawn here, with a bulb of any size.
  const whole = ship(s, { l: 4 }); for (const m of [...whole.children]) { if (!m.isMesh) continue; const g = m.geometry.clone(), tone = g.attributes.color, at = g.attributes.position, I = g.index, keep = []; for (let i = 0; i < I.count; i += 3) { const a = [I.getX(i), I.getX(i + 1), I.getX(i + 2)], x = (at.getX(a[0]) + at.getX(a[1]) + at.getX(a[2])) / 3, y = (at.getY(a[0]) + at.getY(a[1]) + at.getY(a[2])) / 3; if (Math.max(at.getX(a[0]), at.getX(a[1]), at.getX(a[2])) < CUT || (x > 1.08 && y < 0.0118) || (tone && y < 0 && x > 0.9 && tone.getZ(a[0]) > 0.6)) continue; keep.push(...a); } for (let i = 0; i < at.count; i++) if (at.getX(i) < CUT) at.setX(i, CUT); if (!keep.length) continue; g.setIndex(keep); const c = m.clone(); c.geometry = g; body.add(c); }
  const nu = s.low ? 26 : 60, nv = s.low ? 16 : 34, plating = new THREE.BufferGeometry(), P = new Float32Array((nu + 1) * (nv + 1) * 6), I = []; for (const o of [0, 1]) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o * (nu + 1) * (nv + 1) + i * (nv + 1) + j, b = a + nv + 1; if (o) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); }
  plating.setAttribute('position', new THREE.BufferAttribute(P, 3)); plating.setIndex(I); const skin = s.mesh(plating, 'brick', { rough: 0.7, side: 'double', tex: false }); skin.frustumCulled = false; body.add(skin);
  const shape = (q) => { let n = 0; for (const sd of [1, -1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const v = j / nv, y = j === 0 ? -T0 : -T0 + 0.312 * (0.5 - 0.5 * Math.cos(Math.PI * v) * (1 - 0.25 * Math.sin(Math.PI * v) ** 2)), e = tipAt(y, q), x = lerp(1.0, e, 1 - (1 - i / nu) ** 1.6); P[n++] = x; P[n++] = y; P[n++] = i === nu || j === 0 ? 0 : sd * (breadth(x, y, q) + 0.0022); } plating.attributes.position.needsUpdate = true; plating.computeVertexNormals(); };
  { const pts = [[0, -T0]]; for (let j = 0; j <= 14; j++) { const y = -T0 + 0.004 + (j / 14) * 0.56; pts.push([breadth(CUT, Math.min(y, 0.2), 0), y]); } const cap = s.extrude([...pts, ...pts.slice(1).reverse().map(([a, b]) => [-a, b])], 0.008, '#c9c2ae', { rot: [0, -Math.PI / 2, 0], at: [CUT, 0, 0] }); body.add(cap); }
  const sea = water(s, { w: W, d: D, h: 1.75, nx: s.low ? 90 : 170, nz: s.low ? 40 : 76, opacity: 0.4 }); sea.position.z = ZF - D / 2; root.add(sea); shaded(s, sea, 1.1); const X0 = -W / 2;
  // The two waves apart, drawn on the front of the water block; the edge of the water is their sum.
  const lineA = s.rope(90, 'physics', { r: 0.02, cast: false }), lineB = s.rope(90, 'orange', { r: 0.02, cast: false }), rest = s.rope(1, 'white', { r: 0.008, cast: false }); root.add(lineA.bodies.mesh, lineA.joints.mesh, lineB.bodies.mesh, lineB.joints.mesh, rest.bodies.mesh, rest.joints.mesh); rest.set([[X0, 0, ZF + 0.03], [X0 + W, 0, ZF + 0.03]]);
  const flake = froth(s, 130, root), rand = s.rng(8), dots = Array.from({ length: 130 }, () => [rand(), rand() * 2 - 1, rand()]);
  const HIGH = 6, XS = range(-2 * U, (2.7 - X0) * U, s.low ? 70 : 120), ZS = range(0, (Math.max(ZF, D - ZF) + 0.05) * U, s.low ? 24 : 44); let bow = () => 0, ball = () => 0, q = -1, shown = '', wait = 0, clock = 1, mid = -1, peak = -3;
  const at = (f) => (x, z) => (f((2.7 - x) * U, z * U) / U) * HIGH, both = (x, z) => at(bow)(x, z) + at(ball)(x, z);
  s.label('wave of the bow', () => root.visible && p.parts && [mid, at(bow)(mid, ZF), ZF], { side: 'top', tone: 'physics' }); s.label('wave of the bulb', () => root.visible && p.parts && p.bulb > 0.4 && [mid, at(ball)(mid, ZF), ZF], { side: 'bottom', tone: 'orange' });
  s.anchor('nose', () => root.visible && [2.62 + 0.3 * q, -0.62, 0.12]); s.anchor('sum', () => root.visible && [mid + 1.1, both(mid + 1.1, ZF), ZF]); s.anchor('strong', () => root.visible && [peak, at(ball)(peak, ZF), ZF + 0.02]); s.anchor('hollow', () => root.visible && [mid, at(ball)(mid, ZF), ZF + 0.02]);
  /** Change of the whole drag in percent: weaker waves, but more wetted steel (12 r² square metres). */
  const saves = (knots, r) => { const d = drag(230, knots), a = making(d.v, 0), b = making(d.v, r), more = (d.rub * 12 * r * r) / 9539; return { a, b, part: (100 * (a - b - more)) / (d.rub + a) }; };
  let curve = [], curveOf = -1, gain = saves(p.speed, p.bulb);
  return {
    root,
    update(dt, t) {
      const v = p.speed * KNOT, to = p.bulb / 3.5; if (Math.abs(q - to) > 0.004) { q = q < 0 ? to : q + (to - q) * Math.min(1, dt * 5); shape(q); }
      const key = `${p.speed}|${p.bulb}`; wait -= dt;
      if (key !== shown && wait <= 0) { shown = key; wait = 0.09; const grain = (W * U) / (s.low ? 90 : 170); bow = reader(XS, ZS, waves(XS, ZS, v, { hull: BOW, grain })); ball = reader(XS, ZS, waves(XS, ZS, v, { bulb: { r: p.bulb, h: 6.5 }, grain })); sea.set((x, z) => both(x, z + ZF - D / 2)); gain = saves(p.speed, p.bulb);
        const xs = range(X0, X0 + W, 91); lineA.set(xs.map((x) => [x, at(bow)(x, ZF), ZF + 0.03])); lineB.set(xs.map((x) => [x, at(ball)(x, ZF), ZF + 0.035])); mid = xs.reduce((a, x) => (x > -1.6 && at(bow)(x, ZF) > at(bow)(a, ZF) ? x : a), 0); peak = xs.reduce((a, x) => (x > -3.4 && x < 1 && at(ball)(x, ZF) > at(ball)(a, ZF) ? x : a), -1); }
      lineA.show(p.parts); lineB.show(p.parts && p.bulb > 0.2); rest.show(p.parts);
      const go = (v / U) * 1.6 * dt; let m = null; dots.forEach((d, i) => { d[0] += go / 5.4; if (d[0] > 1) { d[0] -= 1; d[1] = rand() * 2 - 1; } const x = 2.72 - d[0] * 5.4, bx = (x - SH) / K, z = Math.sign(d[1]) * (breadth(bx, 0, 0) * K + 0.05 + 0.22 * Math.abs(d[1]) + d[0] * 0.5), size = clamp((p.speed - 7) / 16, 0, 1) * (gain.b / Math.max(gain.a, 60) > 0.75 ? 1 : 0.7); m = flake(i, x, both(x, z) + 0.02, z, z < ZF - 0.1 ? (1 - d[0]) ** 1.2 * (0.6 + 1.3 * d[2]) * size : 0); }); m.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(p.speed, 1)} knots, waves ${fmt((2 * Math.PI * v * v) / G)} m long`); s.read('b', `${fmt(gain.b)} kN; without a bulb ${fmt(gain.a)} kN`); const d = drag(230, p.speed); s.read('c', p.bulb < 0.2 ? 'None' : `${fmt(12 * p.bulb * p.bulb)} m² more steel to rub`); s.read('d', p.bulb < 0.2 ? 'No bulb' : Math.abs(gain.part) < 0.35 ? 'The bulb changes hardly anything' : gain.part > 0 ? `The bulb saves about ${fmt(gain.part, gain.part < 3 ? 1 : 0)} %` : `The bulb costs about ${fmt(-gain.part, 1)} % more`); void d;
    },
    chart(ctx, w, h, c) {
      if (curveOf !== p.bulb) { curveOf = p.bulb; curve = range(8, 26, 37).map((v) => [v, saves(v, p.bulb).part]); }
      const L = 58, R = 14, T = 14, B = 26, hi = 12, lo = -12, mx = (v) => L + ((v - 8) / 18) * (w - L - R), my = (v) => T + ((hi - clamp(v, lo, hi)) / (hi - lo)) * (h - T - B), small = { size: 11 };
      ctx.fillStyle = c.good; ctx.globalAlpha = 0.09; ctx.fillRect(L, my(hi), w - L - R, my(0) - my(hi)); ctx.fillStyle = c.bad; ctx.fillRect(L, my(0), w - L - R, my(lo) - my(0)); ctx.globalAlpha = 1; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      for (const v of [10, 5, 0, -5, -10]) { ctx.beginPath(); ctx.moveTo(L, my(v)); ctx.lineTo(w - R, my(v)); ctx.stroke(); label(ctx, `${v > 0 ? '−' : v < 0 ? '+' : ''}${Math.abs(v)} %`, L - 6, my(v) + 4, { ...small, color: c.muted, align: 'right' }); } for (const v of [10, 15, 20, 25]) label(ctx, `${v} knots`, mx(v), h - 10, { ...small, color: c.muted, align: 'center' });
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2.8; ctx.beginPath(); curve.forEach(([v, y], i) => ctx[i ? 'lineTo' : 'moveTo'](mx(v), my(y))); ctx.stroke(); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(p.speed), my(gain.part), 5.5, 0, 7); ctx.fill();
      label(ctx, 'less drag with the bulb', L + 8, my(hi) + 14, { size: 12, color: c.good }); label(ctx, 'more drag with the bulb', w - R - 8, my(lo) - 8, { size: 12, color: c.bad, align: 'right' });
    },
  };
}

// ---------- one large ship or many small ones ----------

function fleet(s) {
  const { p } = s, root = s.add(s.group()), U = 400 / 6.6, W = 10, D = 8.4, light = s.low ? s : Object.assign(Object.create(s), { low: true }), big = ship(s, { l: 6.6 }), small = Array.from({ length: 20 }, (_, i) => ship(light, { l: 6.6, hull: 'teal', seed: 3 + (i % 3) })), STEM = 1.86 / 4;
  const sea = water(s, { w: W, d: D, h: 0.9, nx: s.low ? 80 : 170, nz: s.low ? 60 : 130, opacity: 0.62 }); root.add(sea, big, ...small); shaded(s, sea, 6); big.position.set(0.3, 0, 2.75);
  const arrows = Array.from({ length: 21 }, (_, i) => { const a = s.arrow(i ? 'teal' : 'physics', { r: i ? 0.03 : 0.045 }); root.add(a); return a; });
  s.label('one large ship', () => root.visible && [big.position.x + 1.4, 0.62, 2.75], { side: 'top', tone: 'physics' }); const tag = s.label('', () => root.visible && [small[0].position.x - len * 0.2, len * 0.17, small[0].position.z - 1.1], { side: 'top', tone: 'teal' });
  const flake = froth(s, 210, root), rand = s.rng(12), dots = Array.from({ length: 210 }, () => [rand(), rand() * 2 - 1, rand()]);
  let shown = '', wait = 0, clock = 1, one = null, each = null, spots = [], len = 1, level = () => 0;
  s.anchor('big', () => root.visible && [big.position.x + 0.9, 0.25, 3.1]); s.anchor('little', () => { const g = small[p.fleet - 1]; return root.visible && [g.position.x + len * 0.2, len * 0.045, g.position.z + len * 0.08]; });
  /** Rows of small ships behind the large one; all have its shape. */
  const line = () => {
    const n = p.fleet, k = n ** (-1 / 3); len = 6.6 * k; const cols = Math.max(1, Math.min(n, Math.floor(8.6 / (len * 1.12)))), rows = Math.ceil(n / cols), gap = Math.min(len * 0.36 + 0.25, 5.2 / Math.max(1, rows - 0.4)); spots = [];
    small.forEach((g, i) => { g.visible = i < n; if (i >= n) return; g.scale.setScalar((6.6 / 4) * k); const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - cols * (rows - 1) : cols, x = ((i % cols) - (inRow - 1) / 2) * len * 1.14 + 0.35, z = 1.55 - (len * 0.1) - r * gap - 0.1; g.position.set(x, 0, z); spots.push([x, z]); });
  };
  return {
    root,
    update(dt, t) {
      const n = p.fleet, k = n ** (-1 / 3), key = `${n}|${p.speed}`; wait -= dt;
      if (key !== shown && wait <= 0) {
        shown = key; wait = 0.12; line(); one = drag(400, p.speed); each = drag(400 * k, p.speed);
        // The same waves as before for ships of other sizes: all lengths of the hull grow by the factor a.
        const field = (a, reach) => { const hull = [...BOW, ...STERN].map(([x, d, h]) => [x * a, d * a, h * a]), xs = range(0, reach * U, 90), zs = range(0, 1.6 * U, 30); return reader(xs, zs, waves(xs, zs, one.v, { hull, bulb: { r: 3.5 * a, h: 6.5 * a }, grain: (W * U) / 170 })); };
        const F = field(400 / 230, 8.2), f = field((400 * k) / 230, len * 1.6), fade = (z, a) => clamp((a - Math.abs(z)) / (a * 0.4), 0, 1), h = (g, x, z, a) => (Math.abs(z) < a ? (g(x * U, z * U) / U) * 5 * fade(z, a) : 0);
        level = (x, z) => { let y = h(F, big.position.x + 6.6 * STEM - x, z - 2.75, 1.1); for (const [a, b] of spots) { const d = a + len * STEM - x; if (d > 0 && d < len * 1.6) y += h(f, d, z - b, Math.min(1.2, len * 0.36)) * clamp((len * 1.6 - d) / (len * 0.4), 0, 1); } return y; }; sea.set(level);
        const scale = 1 / 2600; arrows[0].set([big.position.x - 3.4, 0.45, 2.75], [big.position.x - 3.4 - Math.max(0.12, one.all * scale), 0.45, 2.75]); spots.forEach(([x, z], i) => arrows[i + 1].set([x - len * 0.52, 0.45 * k + 0.05, z], [x - len * 0.52 - Math.max(0.1, each.all * scale), 0.45 * k + 0.05, z])); for (let i = n + 1; i < 21; i++) arrows[i].visible = false;
      }
      big.spin(t * 4); small.forEach((g) => g.spin(t * 7)); const go = (one.v / U) * 5 * dt; let m = null;
      dots.forEach((d, i) => { const large = i < 60, [cx, cz] = large ? [big.position.x, 2.75] : spots[i % spots.length], l = large ? 6.6 : len, reach = large ? 2 : len * 0.55; d[0] += go / reach; if (d[0] > 1) { d[0] -= 1; d[1] = rand() * 2 - 1; } const x = cx - l * 0.49 - d[0] * reach, z = cz + d[1] * l * 0.07; m = flake(i, x, level(x, z) + 0.004, z, x > -W / 2 ? (1 - d[0]) * (0.4 + 0.8 * d[2]) * (large ? 1 : 0.35 + k * 0.5) : 0); }); m.done();
      if ((clock += dt) < 0.1) return; clock = 0; tag.set(`${n} small ships`); const N = n * each.power;
      s.read('a', `${fmt(p.speed, 1)} knots; small ships ${fmt(400 * k)} m long`); s.read('b', `${fmt(Math.round(one.wet / 100) * 100)} m² against ${fmt(Math.round((n * each.wet) / 100) * 100)} m²`); s.read('c', `${fmt(one.power)} MW against ${fmt(N)} MW`); s.read('d', `The small ships need ${fmt(N / one.power, 1)} times as much`);
    },
    chart(ctx, w, h, c) {
      if (!one) return; const n = p.fleet, L = 104, R = 60, top = Math.max(60, one.power, n * each.power) * 1.05, mx = (v) => L + (v / top) * (w - L - R), bar = Math.min(38, h * 0.22), small2 = { size: 12 }, violet = s.tone('violet').getStyle();
      [[one, 1, 'one large ship', h * 0.17], [each, n, `${n} small ships`, h * 0.17 + bar * 1.85]].forEach(([d, m, name, y]) => { const all = m * d.power, rub = (all * d.rub) / d.all; ctx.fillStyle = c.accent; ctx.globalAlpha = 0.75; ctx.fillRect(L, y, mx(rub) - L, bar); ctx.fillStyle = violet; ctx.fillRect(mx(rub), y, mx(all) - mx(rub), bar); ctx.globalAlpha = 1; label(ctx, name, L - 8, y + bar / 2 + 4, { ...small2, color: c.ink, align: 'right' }); label(ctx, `${fmt(all)} MW`, mx(all) + 7, y + bar / 2 + 4, { ...small2, color: c.ink }); label(ctx, `${(Math.round((m * d.wet) / 100) * 100).toLocaleString('en-GB')} m² of steel in the water`, L + 2, y + bar + 13, { size: 11, color: c.muted }); });
      label(ctx, 'engine power for the same cargo at the same speed', L, 16, { size: 11, color: c.muted }); ctx.fillStyle = c.accent; ctx.fillRect(L, h - 20, 11, 11); label(ctx, 'against friction', L + 16, h - 10, { size: 11, color: c.muted }); ctx.fillStyle = violet; ctx.fillRect(L + 116, h - 20, 11, 11); label(ctx, 'against waves', L + 132, h - 10, { size: 11, color: c.muted });
    },
  };
}
