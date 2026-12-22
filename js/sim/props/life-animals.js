// Animals on four legs (and one frog): each is one smooth skin over its joints, sculpted in metres, facing +x.
// Their colours lie on the skin itself; eyes, noses and claws are small pieces that move with the head.
import * as THREE from '../../vendor/three.js';
import { loftGeometry, solid } from '../sculpt.js';
import { evenNet, hang, hangOn, merged, shared, skeleton, skin, soft, tint } from './life-rig.js';

const both = (make) => [1, -1].flatMap((k) => make(k, k > 0 ? 'r' : 'l')); // facing +x, the right side is +z
/** A chain of limbs through points, all on one bone. Only its beginning melts into the body, else its joints would swell. */
const chain = (bone, pts, radii, more = {}) => pts.slice(1).map((p, i) => ({ limb: [pts[i], p], r: [radii[i], radii[i + 1]], bone, ...more, ...(i ? { melt: radii[i] * 0.3 } : {}) }));
const smooth = THREE.MathUtils.smoothstep;
const speckle = (x, y, z) => (Math.sin(x * 1.7 + Math.sin(y * 1.3 + z)) + Math.sin(y * 1.9 + Math.sin(z * 1.1 - x * 0.7)) + Math.sin(z * 1.5 + Math.sin(x * 1.6 + y * 0.4))) / 3;

/**
 * spec: { joints: { name: [x, y, z, parent] }, clay, cell, melt, coat(x, y, z, colour, tones) → changes the colour of a
 * corner, extra(put): thin soft pieces, put(points, radii, zone, bone); bits(put, low): small hard ones, put(geometry, colour, bone) }. colours: { zone: palette name }; clay names its zone.
 */
function animal(s, key, spec, colours, scale) {
  const g = new THREE.Group(), J = {}, names = Object.keys(spec.joints), at = {};
  for (const [n, [x, y, z, parent]] of Object.entries(spec.joints)) { const j = new THREE.Group(), p = parent ? at[parent] : [0, 0, 0]; at[n] = [x, y, z]; j.position.set(x - p[0], y - p[1], z - p[2]); (parent ? J[parent] : g).add(j); J[n] = j; }
  g.updateMatrixWorld(true);
  const bones = skeleton(J, names, Object.fromEntries(names.map((n) => [n, J[n].matrixWorld]))), look = `${key} ${Object.values(colours).join(' ')} ${s.tone('white').getHexString()}`;
  const body = () => {
    const zones = Object.keys(colours), tones = Object.fromEntries(zones.map((k) => [k, s.tone(colours[k])])), clay = spec.clay(), q = evenNet(clay, { cell: spec.cell * (s.low ? 1.7 : 1), melt: spec.melt });
    // Colours blend where two zones meet, over about one and a half cells of the net.
    const near = zones.map((k) => clay.filter((c) => !c.cut && (c.name || zones[0]) === k).map((c) => solid(c).at)), f = spec.fur || 30, col = new THREE.Color();
    tint(q, (x, y, z) => {
      const d = near.map((all) => all.reduce((m, at) => Math.min(m, at(x, y, z)), 9)), best = Math.min(...d); let sum = 0; col.setRGB(0, 0, 0);
      d.forEach((v, i) => { const w = Math.exp((best - v) / (spec.cell * 0.55)), c = tones[zones[i]]; sum += w; col.r += c.r * w; col.g += c.g * w; col.b += c.b * w; });
      col.multiplyScalar(1 / sum); spec.coat?.(x, y, z, col, tones); col.multiplyScalar(1 + 0.06 * speckle(x * f, y * f * 0.5, z * f) + 0.05 * speckle(x * f * 3, y * f * 2, z * f * 3));
      return [col.r, col.g, col.b];
    });
    // Thin things (ears, horns, locks of hair) would vanish in the net: they are lofted and put on.
    const more = []; spec.extra?.((pts, radii, zone, bone, seg = 10) => { const c = tones[zone]; more.push(hangOn(tint(loftGeometry(pts.map((at, i) => ({ at, r: radii[i] })), { seg: s.low ? 5 : seg, steps: s.low ? 1 : 3 }), (x, y, z) => { const v = 1 + 0.08 * speckle(x * 40, y * 40, z * 40); return [c.r * v, c.g * v, c.b * v]; }), bone, names)); });
    return merged([hang(q, clay, names, spec.soft || spec.cell * 0.8), ...more]);
  };
  const bits = () => { const list = []; spec.bits((q, colour, bone) => { q.deleteAttribute('uv'); const c = s.tone(colour); list.push(hangOn(tint(q, () => [c.r, c.g, c.b]), bone, names)); }, s.low); return merged(list); };
  J.body.add(skin(shared(s, look, body), soft(s, '#ffffff', 'leather', { rough: spec.rough || 0.85, texSize: 0.3 }), bones), skin(shared(s, `${look} bits`, bits), soft(s, '#ffffff', '', { rough: 0.22 }), bones));
  g.scale.setScalar(scale); g.joints = J;
  g.pose = (map) => { for (const [n, r] of Object.entries(map)) J[n].rotation.set(...r); return g; };
  g.updateMatrixWorld(true);
  return g;
}
const ball = (r, at, low, n = 16) => { const [x, y, z] = Array.isArray(r) ? r : [r, r, r]; return new THREE.SphereGeometry(1, low ? 8 : n, low ? 6 : Math.round(n * 0.65)).scale(x, y, z).translate(...at); };
/** Dark eyes with a small light in them. */
const eyes = (put, low, [x, y, z], r, colour, slit) => both((k) => { put(ball(r, [x, y, k * z], low), colour, 'head'); if (slit) put(ball(slit, [x + r * 0.45, y, k * (z + r * 0.42)], low, 10), 'black', 'head'); if (!low) put(ball(r * 0.22, [x + r * 0.5, y + r * 0.6, k * (z + r * 0.62)], low, 8), 'white', 'head'); return []; });

/** Legs in diagonal pairs, as in a walk or a trot; the head nods a little. */
function gait(g, { stride = 0.42, fold = 0.75, bob = 0.012 } = {}) {
  const { joints: J } = g, y0 = J.body.position.y;
  g.walk = (t, amount = 1) => {
    for (const [n, phase] of [['fr', 0], ['bl', 0.35], ['fl', Math.PI], ['br', Math.PI + 0.35]]) {
      const a = Math.sin(t + phase), up = Math.max(0, Math.cos(t + phase)), back = n[0] === 'b';
      J[n].rotation.z = a * stride * amount; J[`${n}Low`].rotation.z = (back ? 0.55 : -1) * up * fold * amount - (back ? 0.12 * a * amount : 0);
      J[`${n}Foot`].rotation.z = (back ? -0.9 : -0.7) * up * fold * amount;
    }
    J.body.position.y = y0 + Math.abs(Math.cos(t)) * bob * amount;
    J.neck.rotation.z = 0.045 * Math.sin(t * 2) * amount; J.tail.rotation.y = 0.18 * Math.sin(t) * amount;
    return g;
  };
  return g;
}
const legJoints = (f, fLow, fFoot, b, bLow, bFoot, zf, zb) => Object.fromEntries(both((k, m) => [[`f${m}`, [...f, k * zf, 'body']], [`f${m}Low`, [...fLow, k * zf, `f${m}`]], [`f${m}Foot`, [...fFoot, k * zf, `f${m}Low`]], [`b${m}`, [...b, k * zb, 'body']], [`b${m}Low`, [...bLow, k * zb, `b${m}`]], [`b${m}Foot`, [...bFoot, k * zb, `b${m}Low`]]]));
const floor = { ball: [0, -30, 0], r: 30, cut: true, melt: 0.004 };

// ---------- dog ----------

const DOG = {
  cell: 0.0175, melt: 0.05, fur: 26,
  joints: { body: [-0.02, 0.43, 0], neck: [0.24, 0.49, 0, 'body'], head: [0.385, 0.635, 0, 'neck'], tail: [-0.3, 0.5, 0, 'body'], ...legJoints([0.17, 0.4], [0.145, 0.245], [0.165, 0.075], [-0.2, 0.42], [-0.145, 0.265], [-0.265, 0.16], 0.078, 0.076) },
  clay: () => [
    { ball: [0.15, 0.435, 0], r: [0.145, 0.142, 0.103], bone: 'body' }, { ball: [-0.02, 0.45, 0], r: [0.19, 0.11, 0.09], bone: 'body' }, { ball: [-0.2, 0.465, 0], r: [0.115, 0.108, 0.088], bone: 'body' }, { ball: [0.27, 0.4, 0], r: [0.05, 0.07, 0.055], bone: 'body', name: 'pale' },
    ...chain('neck', [[0.22, 0.49, 0], [0.38, 0.63, 0]], [0.092, 0.066]),
    { ball: [0.415, 0.672, 0], r: [0.076, 0.064, 0.066], bone: 'head', melt: 0.04 }, { limb: [[0.46, 0.65, 0], [0.563, 0.632, 0]], r: [0.046, 0.034], flat: [1, 1, 0.95], bone: 'head', melt: 0.028, name: 'pale' }, { limb: [[0.44, 0.618, 0], [0.545, 0.603, 0]], r: [0.034, 0.02], bone: 'head', melt: 0.014, name: 'pale' }, { ball: [0.572, 0.642, 0], r: [0.019, 0.016, 0.02], bone: 'head', melt: 0.01 },
    ...both((k) => [{ ball: [0.445, 0.695, k * 0.036], r: [0.026, 0.018, 0.02], bone: 'head', melt: 0.03 }, { ball: [0.393, 0.666, k * 0.077], r: [0.034, 0.066, 0.0125], turn: [k * -0.2, k * 0.1, 0.2], bone: 'head', melt: 0.014, name: 'dark' }]),
    ...chain('tail', [[-0.29, 0.5, 0], [-0.4, 0.475, 0], [-0.52, 0.42, 0], [-0.6, 0.44, 0]], [0.034, 0.029, 0.024, 0.012], { melt: 0.03 }),
    ...both((k, m) => [
      { ball: [0.165, 0.385, k * 0.07], r: [0.062, 0.1, 0.045], bone: `f${m}`, melt: 0.05 }, ...chain(`f${m}`, [[0.165, 0.36, k * 0.078], [0.145, 0.245, k * 0.078]], [0.046, 0.031], { melt: 0.025 }), ...chain(`f${m}Low`, [[0.145, 0.245, k * 0.078], [0.165, 0.075, k * 0.078]], [0.03, 0.022], { melt: 0.02, name: 'pale' }), { ball: [0.184, 0.024, k * 0.079], r: [0.041, 0.0255, 0.029], bone: `f${m}Foot`, melt: 0.025, name: 'pale' },
      { ball: [-0.195, 0.385, k * 0.066], r: [0.085, 0.11, 0.044], bone: `b${m}`, melt: 0.05 }, ...chain(`b${m}`, [[-0.17, 0.34, k * 0.076], [-0.145, 0.265, k * 0.076]], [0.055, 0.038], { melt: 0.03 }), ...chain(`b${m}Low`, [[-0.145, 0.265, k * 0.076], [-0.265, 0.16, k * 0.076]], [0.038, 0.023], { melt: 0.02 }), ...chain(`b${m}Foot`, [[-0.265, 0.16, k * 0.076], [-0.25, 0.05, k * 0.076]], [0.023, 0.021], { melt: 0.015, name: 'pale' }), { ball: [-0.227, 0.024, k * 0.077], r: [0.039, 0.0245, 0.0275], bone: `b${m}Foot`, melt: 0.02, name: 'pale' },
    ]), floor,
  ],
  coat(x, y, z, c, t) { c.lerp(t.pale, 0.55 * smooth(-y, -0.4, -0.33) * (Math.abs(x) < 0.3 ? 1 : 0)); if (x > 0.3 && y < 0.56) c.lerp(t.pale, 0.2); },
  bits(put, low) {
    eyes(put, low, [0.472, 0.684, 0.0445], 0.0115, '#2b1d14'); put(ball([0.0155, 0.0125, 0.0175], [0.586, 0.645, 0], low), 'black', 'head');
    if (!low) { put(new THREE.TorusGeometry(0.031, 0.0022, 5, 18, 2.4).rotateZ(-1.9).rotateX(Math.PI / 2).translate(0.528, 0.6165, 0), '#4a332a', 'head'); both((k, m) => { for (const [x, foot] of [[0.219, `f${m}Foot`], [-0.194, `b${m}Foot`]]) for (const q of [-0.017, 0, 0.017]) put(ball([0.009, 0.005, 0.0045], [x + 0.002 - Math.abs(q) * 0.4, 0.014, k * 0.079 + q], low, 8), 'black', foot); return []; }); }
  },
};
/** Dog, `h` high at the shoulders. .joints: body, neck, head, tail, fl, fr, bl, br (each with …Low, …Foot); .walk(t). */
export const dog = (s, { h = 0.6, coat = '#c08a4e', pale = '#ecd2a4', dark = '#8a5a30' } = {}) => gait(animal(s, 'dog', DOG, { coat, pale, dark }, h / 0.58));

// ---------- cat ----------

const CAT = {
  cell: 0.0085, melt: 0.03, fur: 60, soft: 0.006,
  joints: { body: [0, 0.2, 0], neck: [0.115, 0.215, 0, 'body'], head: [0.185, 0.275, 0, 'neck'], tail: [-0.17, 0.23, 0, 'body'], ...legJoints([0.085, 0.18], [0.075, 0.105], [0.08, 0.035], [-0.125, 0.19], [-0.095, 0.115], [-0.155, 0.065], 0.032, 0.034) },
  clay: () => [
    { ball: [0.075, 0.2, 0], r: [0.072, 0.062, 0.044], bone: 'body' }, { ball: [-0.03, 0.204, 0], r: [0.105, 0.054, 0.045], bone: 'body' }, { ball: [-0.125, 0.207, 0], r: [0.064, 0.056, 0.044], bone: 'body' }, { ball: [0.125, 0.19, 0], r: [0.022, 0.035, 0.026], bone: 'body', name: 'pale' },
    ...chain('neck', [[0.11, 0.215, 0], [0.185, 0.275, 0]], [0.042, 0.032]),
    { ball: [0.212, 0.29, 0], r: [0.041, 0.037, 0.041], bone: 'head', melt: 0.018 }, { ball: [0.241, 0.278, 0], r: [0.0165, 0.0125, 0.0185], bone: 'head', melt: 0.014, name: 'pale' }, { ball: [0.24, 0.266, 0], r: [0.012, 0.0075, 0.012], bone: 'head', melt: 0.008, name: 'pale' }, { limb: [[0.228, 0.3, 0], [0.248, 0.286, 0]], r: [0.011, 0.0065], bone: 'head', melt: 0.012 },
    ...both((k) => [{ ball: [0.222, 0.278, k * 0.024], r: [0.017, 0.015, 0.016], bone: 'head', melt: 0.014 }]),
    ...chain('tail', [[-0.165, 0.228, 0], [-0.23, 0.21, 0], [-0.3, 0.185, 0], [-0.36, 0.2, 0], [-0.4, 0.245, 0]], [0.0165, 0.0135, 0.0125, 0.012, 0.009], { melt: 0.02 }),
    ...both((k, m) => [
      { ball: [0.082, 0.18, k * 0.03], r: [0.031, 0.045, 0.021], bone: `f${m}`, melt: 0.03 }, ...chain(`f${m}`, [[0.083, 0.16, k * 0.033], [0.075, 0.105, k * 0.032]], [0.021, 0.0155], { melt: 0.015 }), ...chain(`f${m}Low`, [[0.075, 0.105, k * 0.032], [0.08, 0.035, k * 0.032]], [0.015, 0.0115], { melt: 0.01 }), { ball: [0.088, 0.0115, k * 0.032], r: [0.0195, 0.0125, 0.0145], bone: `f${m}Foot`, melt: 0.014, name: 'pale' },
      { ball: [-0.12, 0.17, k * 0.031], r: [0.044, 0.053, 0.022], bone: `b${m}`, melt: 0.03 }, ...chain(`b${m}`, [[-0.105, 0.145, k * 0.035], [-0.095, 0.115, k * 0.035]], [0.026, 0.0185], { melt: 0.015 }), ...chain(`b${m}Low`, [[-0.095, 0.115, k * 0.035], [-0.155, 0.065, k * 0.034]], [0.0185, 0.0115], { melt: 0.01 }), ...chain(`b${m}Foot`, [[-0.155, 0.065, k * 0.034], [-0.143, 0.018, k * 0.034]], [0.0115, 0.0105], { melt: 0.008 }), { ball: [-0.129, 0.0115, k * 0.034], r: [0.021, 0.0125, 0.0145], bone: `b${m}Foot`, melt: 0.012, name: 'pale' },
    ]), floor,
  ],
  // Tabby: dark bands across the body and tail, rings on the legs, lines on the brow; the belly is pale.
  coat(x, y, z, c, t) {
    const belly = smooth(-y, -0.185, -0.155) * (y > 0.13 && Math.abs(x) < 0.12 ? 1 : 0), leg = y < 0.14 && x > -0.2, head = x > 0.165 && y > 0.24;
    const wave = head ? (y > 0.305 ? Math.sin(Math.abs(z) * 420 + 1.2) : -1) : leg ? Math.sin(y * 190) * 0.8 : Math.sin(x * 118 + Math.sin(y * 42 + 1) * 0.9 + (Math.abs(z) > 0.02 ? y * 14 : 0));
    c.lerp(t.pale, 0.75 * belly); if (y > 0.028) c.lerp(t.dark, 0.72 * smooth(wave, 0.25, 0.75) * (1 - belly) * (leg ? 0.65 : 1));
  },
  extra(put) { both((k) => { put([[0.2, 0.305, k * 0.024], [0.199, 0.325, k * 0.0265], [0.197, 0.342, k * 0.0305], [0.195, 0.356, k * 0.034]], [[0.009, 0.0185], [0.0075, 0.0155], [0.0045, 0.0085], [0.001, 0.0015]], 'coat', 'head'); return []; }); },
  bits(put, low) {
    eyes(put, low, [0.2385, 0.2965, 0.0165], 0.0094, '#9fae4a', [0.0032, 0.0074, 0.0026]); put(ball([0.0045, 0.0034, 0.005], [0.2555, 0.2825, 0], low), 'pink', 'head');
    if (!low) both((k) => { for (const q of [-0.2, 0.02, 0.24]) put(new THREE.CylinderGeometry(0.0003, 0.0006, 0.055, 4).rotateX(Math.PI / 2).translate(0, 0, 0.0275).rotateY(-0.35).rotateX(-q).scale(1, 1, k).translate(0.247, 0.276, k * 0.012), 'white', 'head'); put(ball([0.004, 0.0125, 0.0092], [0.2035, 0.3265, k * 0.0268], low, 10).translate(0, 0, 0), '#cf9a88', 'head'); return []; });
  },
};
/** Cat, `h` high at the shoulders. Joints and .walk(t) as for dog. */
export const cat = (s, { h = 0.26, coat = '#a8876a', pale = '#efe3cf', dark = '#4f3d31' } = {}) => gait(animal(s, 'cat', CAT, { coat, pale, dark }, h / 0.255), { bob: 0.005 });

// ---------- horse ----------

const HORSE = {
  cell: 0.038, melt: 0.13, fur: 7, soft: 0.034,
  joints: { body: [0, 1.15, 0], neck: [0.58, 1.3, 0, 'body'], head: [0.97, 1.8, 0, 'neck'], tail: [-0.8, 1.3, 0, 'body'], ...legJoints([0.48, 1.0], [0.5, 0.53], [0.505, 0.17], [-0.52, 1.05], [-0.5, 0.83], [-0.68, 0.55], 0.145, 0.14) },
  clay: () => [
    { ball: [0.47, 1.16, 0], r: [0.28, 0.29, 0.2], bone: 'body' }, { ball: [0.02, 1.14, 0], r: [0.45, 0.27, 0.235], bone: 'body' }, { ball: [-0.5, 1.2, 0], r: [0.31, 0.27, 0.225], bone: 'body' }, { limb: [[0.42, 1.44, 0], [0.2, 1.38, 0]], r: [0.07, 0.07], bone: 'body', melt: 0.15 },
    { limb: [[0.54, 1.27, 0], [0.78, 1.55, 0]], r: [0.21, 0.145], flat: [1, 1, 0.62], bone: 'neck' }, { limb: [[0.78, 1.55, 0], [0.97, 1.82, 0]], r: [0.145, 0.105], flat: [1, 1, 0.66], bone: 'neck', melt: 0.03 },
    { limb: [[1.0, 1.82, 0], [1.3, 1.545, 0]], r: [0.108, 0.066], flat: [1, 1, 0.74], bone: 'head', melt: 0.06 }, { ball: [1.055, 1.735, 0], r: [0.1, 0.115, 0.075], bone: 'head', melt: 0.05 }, { ball: [1.345, 1.5, 0], r: [0.068, 0.062, 0.055], turn: [0, 0, -0.6], bone: 'head', melt: 0.05, name: 'dark' }, { ball: [1.31, 1.462, 0], r: [0.045, 0.03, 0.036], bone: 'head', melt: 0.03, name: 'dark' },
    ...both((k) => [{ ball: [1.105, 1.79, k * 0.066], r: [0.042, 0.03, 0.025], bone: 'head', melt: 0.03 }]), ...chain('tail', [[-0.77, 1.33, 0], [-0.87, 1.25, 0]], [0.05, 0.036], { melt: 0.03 }),
    ...both((k, m) => [
      { ball: [0.46, 1.07, k * 0.13], r: [0.13, 0.25, 0.085], bone: `f${m}`, melt: 0.12 }, ...chain(`f${m}`, [[0.47, 0.95, k * 0.15], [0.5, 0.53, k * 0.145]], [0.098, 0.054], { melt: 0.06 }), { ball: [0.503, 0.53, k * 0.145], r: [0.056, 0.066, 0.052], bone: `f${m}`, melt: 0.02 }, ...chain(`f${m}Low`, [[0.5, 0.53, k * 0.145], [0.503, 0.2, k * 0.145]], [0.047, 0.036], { melt: 0.015, name: 'dark' }), { ball: [0.5, 0.175, k * 0.145], r: 0.047, bone: `f${m}Low`, melt: 0.02, name: 'dark' }, ...chain(`f${m}Foot`, [[0.505, 0.17, k * 0.145], [0.545, 0.09, k * 0.145]], [0.04, 0.041], { melt: 0.01, name: 'dark' }), { limb: [[0.548, 0.08, k * 0.145], [0.562, 0.0, k * 0.145]], r: [0.052, 0.068], bone: `f${m}Foot`, melt: 0.004, name: 'hoof' },
      { ball: [-0.54, 1.03, k * 0.12], r: [0.2, 0.27, 0.095], bone: `b${m}`, melt: 0.12 }, ...chain(`b${m}`, [[-0.5, 0.95, k * 0.14], [-0.5, 0.83, k * 0.14]], [0.14, 0.115], { melt: 0.06 }), ...chain(`b${m}Low`, [[-0.5, 0.83, k * 0.14], [-0.675, 0.56, k * 0.14]], [0.115, 0.056], { melt: 0.05 }), { ball: [-0.685, 0.555, k * 0.14], r: [0.06, 0.066, 0.05], bone: `b${m}Low`, melt: 0.02 }, ...chain(`b${m}Foot`, [[-0.68, 0.55, k * 0.14], [-0.655, 0.19, k * 0.14], [-0.615, 0.09, k * 0.14]], [0.05, 0.043, 0.042], { melt: 0.012, name: 'dark' }), { limb: [[-0.61, 0.08, k * 0.14], [-0.595, 0.0, k * 0.14]], r: [0.052, 0.067], bone: `b${m}Foot`, melt: 0.004, name: 'hoof' },
    ]), floor,
  ],
  coat(x, y, z, c, t) { if (y < 0.78 && y > 0.1) c.lerp(t.dark, 0.7 * smooth(-y, -0.75, -0.5)); if (x > 1.08) c.lerp(t.pale, 0.9 * smooth(x * 0.66 + y * 0.75, 2.123, 2.14) * (1 - smooth(Math.abs(z), 0.012, 0.034)) * smooth(-y, -1.85, -1.8)); },
  extra(put) {
    both((k) => { put([[0.955, 1.88, k * 0.05], [0.96, 1.95, k * 0.062], [0.975, 2.015, k * 0.066], [0.99, 2.055, k * 0.062]], [[0.026, 0.032], [0.024, 0.036], [0.014, 0.024], [0.003, 0.004]], 'coat', 'head'); return []; });
    // The mane falls to one side in locks, the tail is a sheaf of long ones.
    for (let i = 0; i < 15; i++) { const u = i / 14, x = 0.965 - 0.56 * u, y = 1.935 - 0.46 * u ** 0.8 - 0.02 * Math.sin(u * 3), w = 0.02 * Math.sin(i * 2.4), l = 0.2 + 0.05 * Math.sin(i * 1.7) - 0.09 * u; put([[x, y - 0.03, -0.012], [x + 0.005, y + 0.022, 0.014], [x - 0.012, y - l * 0.35, 0.07 + 0.045 * u], [x - 0.03 + w, y - l * 0.75, 0.092 + 0.07 * u], [x - 0.045 + w * 2, y - l, 0.09 + 0.08 * u]], [[0.03, 0.014], [0.036, 0.018], [0.036, 0.016], [0.026, 0.012], [0.004, 0.003]], 'mane', 'neck', 8); }
    for (const z of [-0.022, 0.018]) put([[0.985, 1.925, z], [1.05, 1.925, z * 1.3], [1.11, 1.85, z * 1.4], [1.135, 1.77, z]], [[0.022, 0.018], [0.02, 0.022], [0.014, 0.018], [0.003, 0.003]], 'mane', 'head', 8);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 0.034 : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, l = 0.72 + 0.09 * Math.sin(i * 1.9); put([[-0.8, 1.32, z * 0.4], [-0.885 + x * 0.6, 1.23, z], [-0.935 + x * 1.3, 1.0, z * 1.7], [-0.935 + x * 1.5, 0.8, z * 1.9], [-0.92 + x * 0.8, 1.32 - l - 0.08, z]], [0.02, 0.032, 0.038, 0.03, 0.004], 'mane', 'tail', 8); }
  },
  bits(put, low) { eyes(put, low, [1.112, 1.792, 0.0735], 0.0235, '#24170f'); both((k) => { put(ball([0.011, 0.016, 0.008], [1.378, 1.512, k * 0.036], low, 10), '#1c1410', 'head'); return []; }); },
};
/** Horse, `h` high at the withers. Joints and .walk(t) as for dog. */
export const horse = (s, { h = 1.6, coat = '#8a4f2c', dark = '#3a261c', mane = '#2a1d18', hoof = '#4a4038', pale = '#f1e6d2' } = {}) => gait(animal(s, 'horse', HORSE, { coat, dark, hoof, mane, pale }, h / 1.5), { stride: 0.36, fold: 0.62, bob: 0.025 });

// ---------- cow ----------

const COW = {
  cell: 0.036, melt: 0.13, fur: 7, soft: 0.034,
  joints: { body: [0, 0.98, 0], neck: [0.66, 1.12, 0, 'body'], head: [1.02, 1.28, 0, 'neck'], tail: [-0.84, 1.24, 0, 'body'], ...legJoints([0.5, 0.86], [0.5, 0.44], [0.505, 0.15], [-0.58, 0.95], [-0.55, 0.7], [-0.72, 0.44], 0.165, 0.16) },
  clay: () => [
    { ball: [0.47, 0.97, 0], r: [0.3, 0.32, 0.225], bone: 'body' }, { ball: [0.0, 0.95, 0], r: [0.52, 0.345, 0.3], bone: 'body' }, { ball: [-0.55, 1.04, 0], r: [0.3, 0.27, 0.235], bone: 'body' }, { limb: [[0.52, 1.24, 0], [-0.74, 1.255, 0]], r: [0.075, 0.07], bone: 'body', melt: 0.12 }, ...both((k) => [{ ball: [-0.5, 1.22, k * 0.155], r: 0.055, bone: 'body', melt: 0.09 }]),
    { ball: [-0.38, 0.64, 0], r: [0.15, 0.125, 0.14], bone: 'body', melt: 0.05, name: 'pink' }, ...[[-0.32, 1], [-0.32, -1], [-0.44, 1], [-0.44, -1]].map(([x, k]) => ({ limb: [[x, 0.55, k * 0.065], [x, 0.485, k * 0.068]], r: [0.022, 0.017], bone: 'body', melt: 0.02, name: 'pink' })),
    { limb: [[0.62, 1.1, 0], [1.0, 1.27, 0]], r: [0.21, 0.135], flat: [1, 1, 0.68], bone: 'neck' }, { ball: [0.76, 0.93, 0], r: [0.15, 0.17, 0.04], bone: 'neck', melt: 0.1 },
    { limb: [[1.05, 1.32, 0], [1.31, 1.085, 0]], r: [0.118, 0.08], flat: [1, 1, 0.86], bone: 'head', melt: 0.06 }, { ball: [1.065, 1.235, 0], r: [0.1, 0.1, 0.082], bone: 'head', melt: 0.05 }, { ball: [1.352, 1.045, 0], r: [0.062, 0.068, 0.078], turn: [0, 0, -0.7], bone: 'head', melt: 0.04, name: 'pink' }, { ball: [1.305, 1.0, 0], r: [0.05, 0.03, 0.05], bone: 'head', melt: 0.03, name: 'pink' },
    ...both((k) => [{ ball: [1.12, 1.32, k * 0.082], r: [0.045, 0.035, 0.028], bone: 'head', melt: 0.03 }]),
    { ball: [-0.81, 1.26, 0], r: 0.045, bone: 'tail', melt: 0.04 },
    ...both((k, m) => [
      { ball: [0.48, 0.92, k * 0.15], r: [0.13, 0.24, 0.085], bone: `f${m}`, melt: 0.12 }, ...chain(`f${m}`, [[0.49, 0.8, k * 0.17], [0.5, 0.44, k * 0.165]], [0.1, 0.058], { melt: 0.06 }), { ball: [0.505, 0.44, k * 0.165], r: [0.06, 0.066, 0.056], bone: `f${m}`, melt: 0.02 }, ...chain(`f${m}Low`, [[0.5, 0.44, k * 0.165], [0.505, 0.16, k * 0.165]], [0.05, 0.04], { melt: 0.015, name: 'pale' }), { ball: [0.503, 0.145, k * 0.165], r: 0.051, bone: `f${m}Low`, melt: 0.02, name: 'pale' }, ...both((q) => [{ limb: [[0.52, 0.1, k * 0.165 + q * 0.018], [0.555, 0.0, k * 0.165 + q * 0.027]], r: [0.04, 0.044], bone: `f${m}Foot`, melt: 0.004, name: 'hoof' }]),
      { ball: [-0.6, 0.9, k * 0.14], r: [0.19, 0.26, 0.095], bone: `b${m}`, melt: 0.12 }, ...chain(`b${m}`, [[-0.56, 0.82, k * 0.16], [-0.55, 0.7, k * 0.16]], [0.135, 0.105], { melt: 0.06 }), ...chain(`b${m}Low`, [[-0.55, 0.7, k * 0.16], [-0.715, 0.45, k * 0.16]], [0.105, 0.058], { melt: 0.05 }), { ball: [-0.725, 0.445, k * 0.16], r: [0.06, 0.066, 0.053], bone: `b${m}Low`, melt: 0.02 }, ...chain(`b${m}Foot`, [[-0.72, 0.44, k * 0.16], [-0.695, 0.15, k * 0.16]], [0.052, 0.045], { melt: 0.012, name: 'pale' }), ...both((q) => [{ limb: [[-0.68, 0.1, k * 0.16 + q * 0.018], [-0.65, 0.0, k * 0.16 + q * 0.027]], r: [0.04, 0.044], bone: `b${m}Foot`, melt: 0.004, name: 'hoof' }]),
    ]), floor,
  ],
  // Black and white: large patches with their own edge, legs and forehead white.
  coat(x, y, z, c, t) {
    if (y < 0.5 || (y < 0.75 && x > -0.55 && x < -0.2)) return;
    if (x > 0.98 && y > 0.98) { if (x > 1.27 || Math.hypot(x - 1.03, y - 1.46) < 0.12) return; c.lerp(t.patch, smooth(Math.abs(z), 0.028, 0.055)); return; }
    c.lerp(t.patch, smooth(speckle(x * 2.6 + 1.1, y * 2.4 + (z > 0 ? 2.2 : 0.3), z * 2 + 0.4) + 0.35 * (y - 0.85), 0.06, 0.16));
  },
  extra(put) {
    both((k) => {
      put([[1.0, 1.35, k * 0.075], [0.985, 1.345, k * 0.15], [0.975, 1.32, k * 0.23], [0.98, 1.29, k * 0.285]], [[0.022, 0.028], [0.02, 0.052], [0.014, 0.05], [0.004, 0.006]], 'dark', 'head');
      put([[1.01, 1.4, k * 0.055], [1.015, 1.445, k * 0.12], [1.04, 1.5, k * 0.17], [1.075, 1.555, k * 0.165], [1.09, 1.58, k * 0.155]], [0.036, 0.032, 0.023, 0.011, 0.003], 'horn', 'head', 12); return [];
    });
    put([[-0.79, 1.28, 0], [-0.865, 1.22, 0], [-0.885, 1.0, 0], [-0.88, 0.72, 0]], [0.034, 0.028, 0.021, 0.015], 'coat', 'tail'); put([[-0.88, 0.74, 0], [-0.882, 0.66, 0], [-0.88, 0.56, 0], [-0.875, 0.46, 0]], [0.016, 0.036, 0.034, 0.004], 'dark', 'tail');
    for (let i = 0; i < 4; i++) put([[1.0 + i * 0.012, 1.43 - i * 0.006, (i - 1.5) * 0.03], [1.06, 1.45, (i - 1.5) * 0.034], [1.12, 1.39 - (i % 2) * 0.02, (i - 1.5) * 0.03]], [[0.024, 0.02], [0.022, 0.02], [0.003, 0.003]], 'pale', 'head', 7);
  },
  bits(put, low) { eyes(put, low, [1.128, 1.322, 0.0925], 0.0225, '#1d1512'); both((k) => { put(ball([0.01, 0.013, 0.011], [1.39, 1.075, k * 0.036], low, 10), '#3a2422', 'head'); return []; }); },
};
/** Cow, `h` high at the shoulders. Joints and .walk(t) as for dog. */
export const cow = (s, { h = 1.4, coat = '#f3eee2', patch = '#2c2724', horn = '#cfc0a0' } = {}) => gait(animal(s, 'cow', COW, { coat, pale: coat, patch, dark: patch, pink: '#dba492', horn, hoof: '#5a5048' }, h / 1.32), { stride: 0.32, fold: 0.6, bob: 0.02 });

// ---------- rabbit ----------

const RABBIT = {
  cell: 0.0088, melt: 0.035, fur: 60, soft: 0.007,
  joints: { body: [-0.03, 0.1, 0], neck: [0.085, 0.13, 0, 'body'], head: [0.12, 0.165, 0, 'neck'], tail: [-0.175, 0.11, 0, 'body'], ...legJoints([0.07, 0.085], [0.075, 0.05], [0.08, 0.02], [-0.075, 0.1], [-0.02, 0.055], [-0.105, 0.03], 0.03, 0.052) },
  clay: () => [
    { ball: [-0.085, 0.11, 0], r: [0.092, 0.088, 0.066], bone: 'body' }, { ball: [0.03, 0.105, 0], r: [0.08, 0.066, 0.052], bone: 'body' }, { ball: [0.085, 0.1, 0], r: [0.03, 0.04, 0.036], bone: 'body', name: 'pale' }, ...chain('neck', [[0.07, 0.125, 0], [0.125, 0.168, 0]], [0.045, 0.034]),
    { ball: [0.148, 0.178, 0], r: [0.044, 0.036, 0.034], turn: [0, 0, -0.25], bone: 'head', melt: 0.02 }, { ball: [0.183, 0.166, 0], r: [0.017, 0.016, 0.018], bone: 'head', melt: 0.018, name: 'pale' },
    ...both((k) => [{ ball: [0.158, 0.167, k * 0.02], r: [0.02, 0.018, 0.015], bone: 'head', melt: 0.015 }]),
    { ball: [-0.183, 0.118, 0], r: [0.025, 0.027, 0.024], bone: 'tail', melt: 0.006, name: 'white' },
    ...both((k, m) => [
      ...chain(`f${m}`, [[0.068, 0.09, k * 0.03], [0.075, 0.05, k * 0.031]], [0.021, 0.0145], { melt: 0.02 }), ...chain(`f${m}Low`, [[0.075, 0.05, k * 0.031], [0.08, 0.018, k * 0.031]], [0.0135, 0.0115], { melt: 0.01 }), { ball: [0.092, 0.0105, k * 0.031], r: [0.021, 0.0115, 0.0125], bone: `f${m}Foot`, melt: 0.01, name: 'pale' },
      { ball: [-0.07, 0.085, k * 0.048], r: [0.066, 0.06, 0.028], turn: [0, 0, -0.35], bone: `b${m}`, melt: 0.03 }, ...chain(`b${m}Low`, [[-0.02, 0.055, k * 0.056], [-0.1, 0.028, k * 0.056]], [0.024, 0.0155], { melt: 0.02 }), ...chain(`b${m}Foot`, [[-0.105, 0.016, k * 0.056], [-0.005, 0.0125, k * 0.06]], [0.0145, 0.0145], { melt: 0.01, name: 'pale' }),
    ]), floor,
  ],
  coat(x, y, z, c, t) { c.lerp(t.pale, 0.7 * smooth(-y, -0.075, -0.045)); },
  extra(put) { both((k) => { put([[0.132, 0.195, k * 0.012], [0.119, 0.222, k * 0.016], [0.102, 0.258, k * 0.0215], [0.088, 0.29, k * 0.026], [0.08, 0.312, k * 0.028]], [[0.0085, 0.0105], [0.0075, 0.0145], [0.0062, 0.0168], [0.005, 0.012], [0.001, 0.002]], 'coat', 'head', 14); return []; }); },
  bits(put, low) { eyes(put, low, [0.159, 0.1865, 0.029], 0.0082, '#22150f'); put(ball([0.004, 0.0033, 0.0052], [0.1995, 0.1705, 0], low), 'pink', 'head'); both((k) => { put(ball([0.0035, 0.034, 0.0105], [0, 0, 0], low, 12).rotateX(k * 0.13).rotateZ(0.44).translate(0.1055, 0.259, k * 0.0212), '#d9a08f', 'head'); if (!low) for (const q of [-0.15, 0.1]) put(new THREE.CylinderGeometry(0.0003, 0.0005, 0.042, 4).rotateX(Math.PI / 2).translate(0, 0, 0.021).rotateX(-q).scale(1, 1, k).translate(0.19, 0.166, k * 0.012), 'white', 'head'); return []; }); },
};
/** Rabbit, `h` high at the back. .walk(t) hops: one hop per turn (2π). */
export function rabbit(s, { h = 0.2, coat = '#9c8468', pale = '#e6d9c4', white = 'white' } = {}) {
  const g = animal(s, 'rabbit', RABBIT, { coat, pale, white }, h / 0.198), { joints: J } = g, y0 = J.body.position.y;
  g.walk = (t, amount = 1) => {
    const a = Math.sin(t), air = Math.max(0, a), c = Math.cos(t);
    J.body.position.y = y0 + 0.055 * air * amount; J.body.rotation.z = 0.24 * c * (a > -0.3 ? 1 : 0.4) * amount;
    for (const m of ['l', 'r']) { J[`f${m}`].rotation.z = (0.9 * air - 0.35 * Math.max(0, -a)) * amount; J[`f${m}Low`].rotation.z = -0.5 * air * amount; J[`b${m}`].rotation.z = (-0.3 * air - 0.2 * Math.max(0, c) * air) * amount; J[`b${m}Low`].rotation.z = -0.25 * air * amount; J[`b${m}Foot`].rotation.z = (-0.55 * air * Math.max(0, c) - 0.24 * c * (a > -0.3 ? 1 : 0.4)) * amount; }
    J.head.rotation.z = -0.12 * c * amount;
    return g;
  };
  return g;
}

// ---------- frog ----------

const FROG = {
  cell: 0.0165, melt: 0.05, fur: 30, soft: 0.012, rough: 0.38,
  joints: { body: [-0.03, 0.11, 0], neck: [0.1, 0.17, 0, 'body'], head: [0.12, 0.18, 0, 'neck'], ...Object.fromEntries(both((k, m) => [[`f${m}`, [0.08, 0.12, k * 0.1, 'body']], [`f${m}Low`, [0.03, 0.075, k * 0.15, `f${m}`]], [`b${m}`, [-0.15, 0.08, k * 0.07, 'body']], [`b${m}Low`, [0.03, 0.1, k * 0.2, `b${m}`]], [`b${m}Foot`, [-0.15, 0.03, k * 0.19, `b${m}Low`]]])) },
  clay: () => [
    { ball: [-0.03, 0.12, 0], r: [0.17, 0.085, 0.115], turn: [0, 0, 0.42], bone: 'body' }, { ball: [0.02, 0.1, 0], r: [0.12, 0.075, 0.1], turn: [0, 0, 0.3], bone: 'body', name: 'pale' },
    { ball: [0.15, 0.192, 0], r: [0.098, 0.052, 0.1], turn: [0, 0, 0.06], bone: 'head', melt: 0.05 }, { ball: [0.15, 0.168, 0], r: [0.088, 0.042, 0.088], bone: 'head', melt: 0.03, name: 'pale' }, ...both((k) => [{ ball: [0.128, 0.234, k * 0.057], r: 0.031, bone: 'head', melt: 0.022 }]),
    ...both((k, m) => [
      ...chain(`f${m}`, [[0.075, 0.125, k * 0.085], [0.03, 0.075, k * 0.15]], [0.034, 0.024], { melt: 0.03 }), ...chain(`f${m}Low`, [[0.03, 0.075, k * 0.15], [0.095, 0.015, k * 0.14]], [0.025, 0.018], { melt: 0.02 }), ...[-0.7, -0.2, 0.3, 0.8].map((a) => ({ limb: [[0.095, 0.011, k * 0.14], [0.095 + Math.cos(a) * 0.062, 0.008, k * 0.14 + Math.sin(a) * 0.062]], r: [0.0125, 0.0095], bone: `f${m}Low`, melt: 0.012 })),
      ...chain(`b${m}`, [[-0.14, 0.085, k * 0.07], [0.03, 0.1, k * 0.2]], [0.052, 0.036], { melt: 0.03 }), ...chain(`b${m}Low`, [[0.03, 0.1, k * 0.2], [-0.15, 0.03, k * 0.19]], [0.037, 0.02], { melt: 0.015 }), ...chain(`b${m}Foot`, [[-0.15, 0.022, k * 0.19], [-0.02, 0.014, k * 0.225]], [0.02, 0.0165], { melt: 0.012 }), ...[-0.35, -0.05, 0.25, 0.6].map((a, i) => ({ limb: [[-0.02, 0.012, k * 0.225], [-0.02 + Math.cos(a) * (0.12 - Math.abs(i - 1) * 0.016), 0.008, k * (0.225 + Math.sin(a) * 0.12)]], r: [0.0135, 0.0095], bone: `b${m}Foot`, melt: 0.014 })), { ball: [0.02, 0.007, k * 0.232], r: [0.05, 0.006, 0.035], bone: `b${m}Foot`, melt: 0.01, name: 'pale' },
    ]), floor,
  ],
  coat(x, y, z, c, t) { c.lerp(t.dark, 0.75 * smooth(speckle(x * 24 + 1, y * 22, z * 24 + 2), 0.28, 0.45) * (y > 0.05 ? 1 : 0.4)); },
  bits(put, low) { both((k) => { put(ball(0.0265, [0.134, 0.2385, k * 0.0625], low), '#c9a53a', 'head'); put(ball([0.014, 0.0085, 0.009], [0.1445, 0.2405, k * 0.0815], low, 10), 'black', 'head'); put(ball([0.003, 0.003, 0.003], [0.243, 0.205, k * 0.016], low, 8), 'black', 'head'); return []; }); if (!low) put(new THREE.TorusGeometry(0.0985, 0.0022, 5, 36, 3.5).rotateX(-Math.PI / 2).rotateY(-1.75).scale(0.99, 1, 1.0).translate(0.15, 0.176, 0), '#3c4a24', 'head'); },
};
/** Frog, sitting, about `l` long. .hop(u): u 0 → 1 is one leap (0 and 1 sitting, 0.5 stretched in the air). */
export function frog(s, { l = 0.5, coat = '#6f9a3c', pale = '#e4dfae', dark = '#3f5a26' } = {}) {
  const g = animal(s, 'frog', FROG, { coat, pale, dark }, l / 0.42), { joints: J } = g, y0 = J.body.position.y;
  g.hop = (u) => {
    const a = Math.sin(Math.PI * Math.max(0, Math.min(1, u))), out = smooth(a, 0, 0.55);
    J.body.position.y = y0 + 0.26 * a; J.body.rotation.z = 0.5 * Math.cos(Math.PI * u) * out;
    // Each leg unfolds in its own flat: thigh, shank and foot come to lie in one line behind the body.
    for (const [m, k] of [['l', -1], ['r', 1]]) { J[`b${m}`].rotation.set(0, k * -2.05 * out, 0); J[`b${m}Low`].rotation.set(0, k * 2.45 * out, 0); J[`b${m}Foot`].rotation.set(0, k * -2.75 * out, -0.35 * out); J[`f${m}`].rotation.set(0, k * 0.5 * out, -0.35 * out); J[`f${m}Low`].rotation.z = -1.3 * out; }
    return g;
  };
  return g;
}
