// Bones: a skull with a jaw that opens, a thigh bone, and a whole skeleton with the joints of `person`.
import * as THREE from '../../vendor/three.js';
import { loftGeometry } from '../sculpt.js';
import { ADULT, frame, moving } from './life-person.js';
import { evenNet, merged, shared, soft, tint } from './life-rig.js';

const PI = Math.PI, both = (make) => [1, -1].flatMap((k) => make(k));
const ball = (r, at, n = 12) => { const [x, y, z] = Array.isArray(r) ? r : [r, r, r], g = new THREE.SphereGeometry(1, n, Math.round(n * 0.65)); g.deleteAttribute('uv'); return g.scale(x, y, z).translate(...at); };
const mesh = (s, key, make, material) => { const m = new THREE.Mesh(shared(s, key, make), material); m.castShadow = !(material.opacity < 0.6); m.receiveShadow = true; return m; };
/** A little darker in the hollows and towards the ends, as old bone is. */
const aged = (g, dark = () => 0) => tint(g, (x, y, z) => { const v = 1 + 0.05 * Math.sin(x * 60 + Math.sin(y * 45) * 2) * Math.sin(z * 50 + y * 30) - dark(x, y, z); return [v, v * 0.985, v * 0.95]; });
/** Bone with thick ends: points and radii along it. */
const shaft = (pts, radii, seg = 10, steps = 3) => loftGeometry(pts.map((at, i) => ({ at, r: radii[i] })), { seg, steps });

// ---------- skull (same measures and origin as the head of a person) ----------

const JAW = [0.098, -0.002];
const SKULL = () => [
  { ball: [0, 0.151, -0.014], r: [0.0685, 0.077, 0.0885] }, { ball: [0, 0.15, 0.026], r: [0.0565, 0.055, 0.047], melt: 0.03 }, { ball: [0, 0.098, -0.02], r: [0.046, 0.026, 0.055], melt: 0.03 },
  { ball: [0, 0.083, 0.045], r: [0.03, 0.026, 0.035], melt: 0.02 }, { limb: [[-0.04, 0.137, 0.061], [0.04, 0.137, 0.061]], r: 0.0095, melt: 0.02 }, { ball: [0, 0.0665, 0.053], r: [0.0265, 0.0095, 0.0275], melt: 0.01 },
  ...both((k) => [{ ball: [k * 0.04, 0.1, 0.055], r: [0.0125, 0.012, 0.013], melt: 0.015 }, { limb: [[k * 0.046, 0.101, 0.05], [k * 0.0665, 0.105, 0.014]], r: [0.0068, 0.0052], melt: 0.008 }, { limb: [[k * 0.0665, 0.105, 0.014], [k * 0.06, 0.108, -0.014]], r: [0.0052, 0.0075], melt: 0.01 }, { limb: [[k * 0.054, 0.1, -0.022], [k * 0.051, 0.0785, -0.015]], r: [0.013, 0.0065], melt: 0.012 }]),
  { limb: [[0, 0.128, 0.068], [0, 0.107, 0.0815]], r: [0.0085, 0.006], melt: 0.01 },
  ...both((k) => [{ ball: [k * 0.03, 0.1185, 0.079], r: [0.0178, 0.0162, 0.032], turn: [0, k * 0.22, k * -0.12], cut: true, melt: 0.005 }, { ball: [k * 0.079, 0.126, 0.036], r: [0.0175, 0.019, 0.025], cut: true, melt: 0.012 }]),
  { ball: [0, 0.0925, 0.086], r: [0.0075, 0.014, 0.019], cut: true, melt: 0.003 }, ...both((k) => [{ ball: [k * 0.0058, 0.0855, 0.084], r: [0.0072, 0.0075, 0.018], cut: true, melt: 0.003 }]),
];
const MANDIBLE = () => [
  ...both((k) => [{ limb: [[0, 0.0275, 0.0635], [k * 0.026, 0.034, 0.05]], r: [0.0115, 0.0105], melt: 0.006 }, { limb: [[k * 0.026, 0.034, 0.05], [k * 0.043, 0.0475, 0.004]], r: [0.0105, 0.0095], melt: 0.006 }, { limb: [[k * 0.043, 0.0475, 0.002], [k * 0.0505, JAW[0], JAW[1]]], r: [0.0105, 0.0068], flat: [0.6, 1, 1.35], melt: 0.012 }, { limb: [[k * 0.045, 0.062, 0.012], [k * 0.05, 0.094, 0.018]], r: [0.008, 0.0035], flat: [0.6, 1, 1.2], melt: 0.01 }]),
  { ball: [0, 0.022, 0.0665], r: [0.016, 0.009, 0.009], melt: 0.012 }, { ball: [0, 0.0425, 0.049], r: [0.0265, 0.0095, 0.0255], melt: 0.012 }, { ball: [0, 0.04, 0.032], r: [0.0195, 0.03, 0.026], cut: true, melt: 0.008 },
];
/** Teeth along the arch: narrow in front, broad at the back. */
const teeth = (low, y, up, n = 14) => merged(Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n - 0.5) * 2.75, front = Math.cos(a), w = front > 0.75 ? 0.0036 : 0.0046, g = new THREE.SphereGeometry(1, low ? 5 : 9, low ? 4 : 7); g.deleteAttribute('uv'); return tint(g.scale(w, 0.0072, front > 0.75 ? 0.0026 : 0.0044).rotateY(a).translate(Math.sin(a) * 0.0255, y - up * 0.002, 0.0505 + Math.cos(a) * 0.0245), () => [1.12, 1.13, 1.14]); }));
const skullShape = (low, fine) => merged([aged(evenNet(SKULL(), { cell: low ? 0.011 : fine ? 0.0068 : 0.0092, melt: 0.02 }), (x, y, z) => 0.25 * Math.max(0, 1 - Math.hypot((Math.abs(x) - 0.03) / 0.018, (y - 0.118) / 0.017) ** 4) * (z > 0.03 ? 1 : 0) + 0.3 * Math.max(0, 1 - Math.hypot(x / 0.013, (y - 0.09) / 0.017) ** 4) * (z > 0.04 ? 1 : 0)), teeth(low, 0.0555, 1)]);
const jawShape = (low, fine) => merged([aged(evenNet(MANDIBLE(), { cell: low ? 0.01 : fine ? 0.0064 : 0.0082, melt: 0.01 })), teeth(low, 0.0505, -1)]).translate(0, -JAW[0], -JAW[1]);
function headBones(s, look, fine) {
  const g = new THREE.Group(), jaw = new THREE.Group(); jaw.position.set(0, JAW[0], JAW[1]);
  jaw.add(mesh(s, `jaw ${fine}`, () => jawShape(s.low, fine), look)); g.add(mesh(s, `skull ${fine}`, () => skullShape(s.low, fine), look), jaw);
  return { g, jaw };
}
/** Skull standing on y = 0, `h` high, facing +z. .open(0–1) lowers the jaw. */
export function skull(s, { h = 1, name = 'bone' } = {}) {
  const g = new THREE.Group(), { g: all, jaw } = headBones(s, soft(s, name, 'bone', { texSize: 0.12 }), true);
  all.position.y = -0.0125; g.add(all); g.scale.setScalar(h / 0.216); g.jaw = jaw;
  g.open = (u) => { jaw.rotation.x = 0.42 * u; jaw.position.z = JAW[1] + 0.006 * u; return g; };
  return g;
}

// ---------- long bone ----------

const FEMUR = () => [
  { limb: [[0, 0.16, 0], [0.008, 0.5, 0.022]], r: [0.05, 0.034], melt: 0.03 }, { limb: [[0.008, 0.5, 0.022], [-0.004, 0.86, 0]], r: [0.034, 0.044], melt: 0.004 }, { limb: [[0, 0.85, 0], [0.112, 0.935, 0.008]], r: [0.045, 0.034], melt: 0.05 }, { ball: [0.142, 0.945, 0.01], r: 0.057, melt: 0.012 },
  { ball: [-0.036, 0.905, -0.01], r: [0.043, 0.058, 0.042], melt: 0.03 }, { ball: [0.033, 0.795, -0.034], r: [0.022, 0.03, 0.02], melt: 0.03 },
  ...both((k) => [{ ball: [k * 0.05, 0.055, -0.02], r: [0.04, 0.056, 0.066], melt: 0.035 }, { ball: [k * 0.055, 0.105, 0], r: [0.04, 0.05, 0.042], melt: 0.05 }]), { ball: [0, 0.035, -0.085], r: [0.02, 0.055, 0.05], cut: true, melt: 0.02 }, { ball: [0, 0.075, 0.075], r: [0.02, 0.06, 0.028], cut: true, melt: 0.03 },
];
const femurShape = (low) => aged(evenNet(FEMUR(), { cell: low ? 0.026 : 0.0145, melt: 0.03 }), (x, y) => 0.07 * Math.max(0, 1 - Math.abs(y - 0.5) * 2.4) - 0.05);
/** Thigh bone standing on its lower end, `l` long. */
export function boneLong(s, { l = 1, name = 'bone' } = {}) { const g = new THREE.Group(); g.add(mesh(s, 'femur', () => femurShape(s.low), soft(s, name, 'bone', { texSize: 0.5 }))); g.scale.setScalar(l); return g; }

// ---------- skeleton ----------

/** The back seen from the side: height above the hips → how far behind the middle. */
const curve = (y) => -0.045 - 0.02 * Math.sin((y - 0.06) * 9.5) - 0.022 * THREE.MathUtils.smoothstep(y, 0.2, 0.36) + 0.034 * THREE.MathUtils.smoothstep(y, 0.42, 0.62);
function trunkBones(low) {
  const list = [], n = low ? 6 : 10, V = (y, dz = 0) => [0, y, curve(y) + dz];
  // Backbone: 5 + 12 + 7 vertebrae, thinner towards the neck, each with its spines; discs between them.
  for (let i = 0; i < 24; i++) {
    const y = 0.085 + 0.535 * (i / 23) ** 0.93, r = 0.0205 - 0.0085 * (i / 23), h = 0.0115 - 0.0035 * (i / 23), lean = (curve(y + 0.01) - curve(y - 0.01)) / 0.02;
    list.push(loftGeometry([[-h, 1.05], [-h * 0.55, 0.92], [h * 0.55, 0.92], [h, 1.05]].map(([d, k]) => ({ at: [0, y + d, curve(y) + d * lean], r: [r * k, r * k * 0.86] })), { seg: low ? 6 : 9, steps: 1 }));
    if (!low || i % 2) list.push(shaft([V(y, -r * 0.7), [0, y - 0.006, curve(y) - r - 0.013], [0, y - 0.015, curve(y) - r - 0.026]], [0.0062, 0.0048, 0.0032], 5, 1));
    if (!low) list.push(shaft([[-r - 0.017, y + 0.002, curve(y) - r * 0.75], [0, y, curve(y) - r * 0.65], [r + 0.017, y + 0.002, curve(y) - r * 0.75]], [0.0034, 0.0056, 0.0034], 5, 1));
  }
  // Ribs: twelve pairs; seven reach the breastbone, three join them, two end free.
  for (let i = 0; i < 12; i++) {
    const y = 0.475 - i * 0.0258, u = i / 11, w = 0.062 + 0.078 * Math.sin(Math.min(1, u * 1.35 + 0.16) * PI * 0.5), d = 0.05 + 0.05 * Math.sin(Math.min(1, u * 1.3 + 0.1) * PI * 0.62), fall = 0.05 + 0.05 * u, end = i < 7 ? 1 : i < 10 ? 0.9 - (i - 7) * 0.07 : 0.52 - (i - 10) * 0.12, steps = low ? 6 : 10;
    list.push(...both((k) => [loftGeometry(Array.from({ length: steps + 1 }, (_, j) => { const q = (j / steps) * end, a = q * PI * 0.97, x = k * (0.014 + (w - 0.0) * Math.sin(a) ** 0.72 * (1 - 0.16 * q)), z = curve(y) + 0.008 + (d * 0.98 + 0.018) * (1 - Math.cos(a)); return { at: [x, y + 0.012 * Math.sin(a) - fall * smooth(q) + (i > 5 && q > 0.7 ? (q - 0.7) * 0.12 * (i - 4) * 0.25 : 0), z], r: [0.0038, 0.0066] }; }), { seg: low ? 4 : 5, steps: 1 })]));
  }
  list.push(loftGeometry([[0.452, 0.052, 0.02], [0.425, 0.062, 0.0185], [0.405, 0.069, 0.0115], [0.34, 0.082, 0.0145], [0.3, 0.085, 0.012], [0.275, 0.084, 0.004]].map(([y, z, w]) => ({ at: [0, y, z], r: [w, 0.0058] })), { seg: n, steps: 3 }));
  list.push(...both((k) => [
    shaft([[k * 0.014, 0.458, 0.048], [k * 0.07, 0.473, 0.05], [k * 0.13, 0.487, 0.012], [k * 0.178, 0.488, -0.006]], [0.0095, 0.0068, 0.0068, 0.0085], n, 4),
    evenNet([{ ball: [k * 0.108, 0.41, -0.086], r: [0.042, 0.072, 0.0068], turn: [0.16, k * 0.5, k * 0.2] }, { ball: [k * 0.092, 0.44, -0.093], r: [0.045, 0.03, 0.0065], turn: [0.1, k * 0.5, 0] }, { limb: [[k * 0.075, 0.445, -0.1], [k * 0.172, 0.484, -0.034]], r: [0.0055, 0.0085], melt: 0.012 }, { limb: [[k * 0.14, 0.45, -0.058], [k * 0.18, 0.458, -0.01]], r: [0.012, 0.0145], melt: 0.012 }], { cell: low ? 0.019 : 0.0135, melt: 0.012 }),
  ]));
  // Hips: two wide wings, joined behind by the sacrum and in front at the pubis, with a socket for each leg.
  const hips = [{ limb: [[0, 0.075, -0.048], [0, -0.012, -0.075]], r: [0.036, 0.011], flat: [1, 1, 0.55], melt: 0.015 }, { limb: [[0, -0.012, -0.075], [0, -0.034, -0.062]], r: [0.01, 0.005] }, { limb: [[-0.02, -0.024, 0.048], [0.02, -0.024, 0.048]], r: 0.0125, melt: 0.012 }];
  for (const k of [1, -1]) hips.push({ ball: [k * 0.082, 0.07, -0.022], r: [0.056, 0.062, 0.0115], turn: [0.25, k * -0.85, k * -0.28], melt: 0.02 }, { limb: [[k * 0.045, 0.058, -0.058], [k * 0.07, 0.03, -0.02]], r: [0.018, 0.018], melt: 0.02 }, { ball: [k * 0.079, 0.004, 0.0], r: [0.03, 0.033, 0.032], melt: 0.02 }, { limb: [[k * 0.07, 0.005, 0.018], [k * 0.02, -0.022, 0.048]], r: [0.0135, 0.01], melt: 0.012 }, { limb: [[k * 0.075, -0.01, -0.012], [k * 0.058, -0.068, -0.014]], r: [0.016, 0.0145], melt: 0.012 }, { limb: [[k * 0.058, -0.068, -0.012], [k * 0.02, -0.032, 0.046]], r: [0.011, 0.0085], melt: 0.01 }, { ball: [k * 0.105, 0, 0.004], r: 0.024, cut: true, melt: 0.004 });
  list.push(evenNet(hips, { cell: low ? 0.022 : 0.0145, melt: 0.012 }));
  return aged(merged(list));
}
const smooth = (q) => q * q * (3 - 2 * q);
/** Five rays of thin bones: hand or foot. ray(i) → points; knuckles get a little thicker. */
const rays = (low, list, r) => list.flatMap((pts) => pts.slice(1).map((p, i) => { const a = pts[i], w = r * (1 - i * 0.14), at = (q) => a.map((v, k) => v + (p[k] - v) * q); return shaft([at(0.04), at(0.25), at(0.75), at(0.96)], [w * 1.3, w * 0.78, w * 0.74, w * 1.12], low ? 4 : 6, 1); }));
/** Upper and lower arm, thigh and shin, each hanging from its joint; k: left +1, right −1. */
const LIMBS = {
  Arm: (low, k) => [evenNet([{ ball: [k * -0.006, -0.004, 0], r: 0.0225 }, { ball: [k * 0.012, -0.012, 0.004], r: 0.0145, melt: 0.012 }, { limb: [[k * 0.002, -0.02, 0], [0, -0.14, 0]], r: [0.0165, 0.0105], melt: 0.016 }, { limb: [[0, -0.14, 0], [0, -0.25, 0.002]], r: [0.0105, 0.0125], melt: 0.004 }, { limb: [[-0.022, -0.268, 0], [0.022, -0.268, 0]], r: 0.0118, melt: 0.016 }], { cell: low ? 0.015 : 0.0115, melt: 0.01 })],
  Fore: (low, k) => {
    const X = (x) => -k * x, n = low ? 6 : 10, list = [shaft([[X(0.008), 0.012, -0.016], [X(0.007), -0.02, -0.006], [X(0.01), -0.1, -0.012], [X(0.006), -0.196, -0.016], [X(0.006), -0.208, -0.017]], [0.012, 0.0115, 0.0072, 0.006, 0.0065], n), shaft([[X(-0.008), -0.012, 0.01], [X(-0.007), -0.03, 0.009], [X(-0.006), -0.11, 0.014], [X(0), -0.185, 0.011], [X(0), -0.206, 0.01]], [0.0105, 0.0072, 0.0068, 0.0112, 0.0125], n)];
    for (let i = 0; i < 8; i++) list.push(ball(0.0075, [X(0.002 * (i % 3)), -0.217 - Math.floor(i / 4) * 0.0125, -0.0195 + (i % 4) * 0.0125], low ? 5 : 8));
    const bend = [[0.0, 0.0], [0.004, 0.062], [0.013, 0.1], [0.026, 0.123], [0.036, 0.138]];
    for (const [z, l] of [[0.0255, 0.95], [0.0085, 1.03], [-0.0085, 0.98], [-0.0245, 0.82]]) list.push(...rays(low, [bend.map(([x, y]) => [X(x), -0.236 - y * l, z * (0.72 + y * 3.4)])], 0.0056));
    list.push(...rays(low, [[[X(0.004), -0.222, 0.022], [X(0.014), -0.262, 0.044], [X(0.02), -0.29, 0.05], [X(0.024), -0.31, 0.05]]], 0.0062));
    return list;
  },
  Leg: (low, k) => [evenNet(FEMUR(), { cell: low ? 0.036 : 0.03, melt: 0.03 }).translate(-0.142, -0.945, -0.01).scale(k * -0.43, 0.43, 0.43).rotateZ(k * -0.15)],
  Shin: (low, k) => {
    const n = low ? 6 : 11, list = [evenNet([{ limb: [[-0.018, -0.018, -0.004], [0.018, -0.018, -0.004]], r: 0.0185 }, { limb: [[0, -0.03, 0], [0, -0.2, 0.004]], r: [0.0225, 0.0118], melt: 0.02 }, { limb: [[0, -0.2, 0.004], [0, -0.375, 0]], r: [0.0118, 0.0115], melt: 0.004 }, { ball: [0, -0.392, 0], r: [0.0205, 0.0165, 0.0185], melt: 0.018 }, { limb: [[k * -0.016, -0.395, 0], [k * -0.0185, -0.412, 0]], r: [0.009, 0.006], melt: 0.01 }], { cell: low ? 0.016 : 0.0115, melt: 0.01 }), shaft([[k * 0.027, -0.045, -0.014], [k * 0.027, -0.065, -0.013], [k * 0.028, -0.2, -0.008], [k * 0.024, -0.385, -0.004], [k * 0.023, -0.418, -0.002]], [0.0095, 0.0058, 0.0056, 0.0068, 0.0078], n), ball([0.0165, 0.0185, 0.009], [0, 0.012, 0.034], n)];
    list.push(evenNet([{ ball: [0, -0.418, 0.006], r: [0.018, 0.014, 0.024] }, { limb: [[0.002 * k, -0.435, -0.018], [0.002 * k, -0.452, -0.046]], r: [0.017, 0.0165], melt: 0.02 }, { ball: [0, -0.436, 0.04], r: [0.027, 0.0155, 0.026], melt: 0.02 }], { cell: low ? 0.016 : 0.0115, melt: 0.014 }));
    for (const [x, l, w] of [[-0.026, 0.98, 1.6], [-0.01, 1.04, 1], [0.004, 1, 1], [0.017, 0.93, 1], [0.03, 0.84, 1]]) list.push(...rays(low, [(w > 1 ? [[0, 0], [0.062, 0.013], [0.094, 0.016], [0.118, 0.017]] : [[0, 0], [0.066, 0.013], [0.088, 0.0125], [0.102, 0.016], [0.113, 0.0175]]).map(([z, y]) => [k * x * (0.72 + z * 3.4), -0.445 - y, 0.05 + z * l])], 0.0056 * w));
    return list;
  },
};
/** Human skeleton about `h` tall, facing +z, with the .joints, .walk(t) and .pose() of `person`; .jaw(0–1) opens the mouth. */
export function skeleton(s, { h = 1.7, name = 'bone' } = {}) {
  const { g, J } = frame(ADULT), look = soft(s, name, 'bone', { texSize: 0.35 }), { g: head, jaw } = headBones(s, look);
  J.head.add(head); J.body.add(mesh(s, 'skeleton trunk', () => trunkBones(s.low), look));
  for (const [n, k] of [['l', 1], ['r', -1]]) for (const part of Object.keys(LIMBS)) J[`${n}${part}`].add(mesh(s, `skeleton ${n}${part}`, () => flipped(aged(merged(LIMBS[part](s.low, k)))), look));
  g.scale.setScalar(h / 1.7); moving(g, J, ADULT.hip);
  g.jaw = (u) => { jaw.rotation.x = 0.42 * u; return g; };
  g.updateMatrixWorld(true);
  return g;
}
/** Turns a net right side out again after it was mirrored. */
function flipped(g) {
  const p = g.attributes.position, n = g.attributes.normal, I = g.index.array, v = [0, 1, 2].map(() => new THREE.Vector3()), m = new THREE.Vector3();
  for (let q = 0; q < I.length; q += 3) { v.forEach((w, k) => w.fromBufferAttribute(p, I[q + k])); v[1].sub(v[0]); v[2].sub(v[0]); if (v[1].cross(v[2]).dot(m.fromBufferAttribute(n, I[q])) < 0) [I[q + 1], I[q + 2]] = [I[q + 2], I[q + 1]]; }
  return g;
}
