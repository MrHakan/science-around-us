// People. One figure, 1.7 units tall, made of a few smooth skins over ten joints: shirt, trousers, head, arms,
// hands, hair, shoes. Everything is made once and shared, so a crowd costs little.
import * as THREE from '../../vendor/three.js';
import { fieldOf, loftGeometry } from '../sculpt.js';
import { band, evenNet, hang, hangOn, merged, rayNet, shared, skeleton, skin, soft, solidGeometry, tint } from './life-rig.js';

const PI = Math.PI;
const BONES = ['body', 'head', 'lArm', 'rArm', 'lFore', 'rFore', 'lLeg', 'rLeg', 'lShin', 'rShin'];
const HIP = 0.9, NECK = 1.5, SHOULDER = [0.2, 1.36], UPPER = 0.28, FORE = 0.21, LEG = 0.084, THIGH = 0.42;
const OUT = 0.72; // the skin is made with the arms held out, so that they do not melt into the chest

const sides = [['l', 1], ['r', -1]];
/** Point on the arm, t from the shoulder down, while the arms are held out. */
const arm = (k, t, z = 0) => [k * (SHOULDER[0] + Math.sin(OUT) * t), SHOULDER[1] - Math.cos(OUT) * t, z];
/** Clay cut off: everything beyond a point, looking along a direction. */
const beyond = (at, d, R = 30, melt = 0.02) => { const l = Math.hypot(...d); return { ball: at.map((v, i) => v + (d[i] / l) * R), r: R, cut: true, melt }; };
const along = (k) => [k * Math.sin(OUT), -Math.cos(OUT), 0];

// ---------- clay ----------

const TORSO = [
  { ball: [0, 1.25, -0.004], r: [0.15, 0.165, 0.099], bone: 'body', melt: 0.05 },
  { ball: [0, 1.07, 0.002], r: [0.134, 0.17, 0.096], bone: 'body', melt: 0.08 },
  { ball: [0, 0.93, -0.006], r: [0.163, 0.14, 0.122], bone: 'body', melt: 0.08 },
  { limb: [[0, 1.398, -0.022], [0.16, 1.36, -0.008]], r: [0.05, 0.043], bone: 'body', melt: 0.05 }, { limb: [[0, 1.398, -0.022], [-0.16, 1.36, -0.008]], r: [0.05, 0.043], bone: 'body', melt: 0.05 },
  { limb: [[0, 1.38, -0.02], [0, 1.45, -0.021]], r: [0.058, 0.044], bone: 'body', melt: 0.04 },
  ...sides.flatMap(([, k]) => [{ ball: [k * 0.062, 1.275, 0.04], r: [0.078, 0.066, 0.05], bone: 'body', melt: 0.06 }, { ball: [k * 0.075, 1.28, -0.056], r: [0.068, 0.085, 0.04], bone: 'body', melt: 0.05 }]),
];
const shirtClay = (long) => [
  ...TORSO,
  ...sides.flatMap(([n, k]) => [
    { ball: [k * 0.192, 1.346, -0.002], r: 0.051, bone: `${n}Arm`, melt: 0.05 },
    { limb: [arm(k, 0.03), arm(k, UPPER)], r: [0.051, long ? 0.041 : 0.047], bone: `${n}Arm`, melt: 0.04 },
    ...(long ? [{ limb: [arm(k, UPPER), arm(k, UPPER + FORE)], r: [0.04, 0.033], bone: `${n}Fore`, melt: 0.03 }, { ball: arm(k, UPPER + 0.06, 0.004), r: [0.0395, 0.09, 0.041], turn: [0, 0, k * OUT], bone: `${n}Fore`, melt: 0.04 }] : []),
    beyond(arm(k, long ? UPPER + FORE - 0.012 : 0.172), along(k), 0.2, 0.012),
  ]),
  beyond([0, 0.905, 0], [0, -1, 0]), beyond([0, 1.43, 0], [0, 1, 0.42]),
];
const trouserClay = [
  { ball: [0, 0.94, 0], r: [0.143, 0.08, 0.1], bone: 'body', melt: 0.05 },
  { ball: [0, 0.865, -0.012], r: [0.12, 0.085, 0.088], bone: 'body', melt: 0.05 },
  ...sides.flatMap(([n, k]) => [
    { ball: [k * 0.064, 0.868, -0.045], r: [0.068, 0.078, 0.06], bone: 'body', melt: 0.05 },
    { limb: [[k * LEG, HIP - 0.02, 0.004], [k * LEG, HIP - THIGH, 0.006]], r: [0.08, 0.056], bone: `${n}Leg`, melt: 0.012 },
    { limb: [[k * LEG, HIP - THIGH, 0.006], [k * LEG, 0.03, -0.008]], r: [0.056, 0.046], bone: `${n}Shin`, melt: 0.03 },
    { ball: [k * LEG, 0.36, -0.02], r: [0.05, 0.12, 0.05], bone: `${n}Shin`, melt: 0.04 },
  ]),
  beyond([0, 0.062, 0], [0, -1, 0]), beyond([0, 0.96, 0], [0, 1, 0]),
];
const armClay = (n, k) => [
  { limb: [arm(k, 0.05), arm(k, UPPER)], r: [0.0415, 0.035], bone: `${n}Arm`, melt: 0.03 },
  { limb: [arm(k, UPPER), arm(k, UPPER + FORE + 0.03)], r: [0.034, 0.022], bone: `${n}Fore`, melt: 0.03 },
  { ball: arm(k, UPPER + 0.065, 0.004), r: [0.035, 0.07, 0.0365], turn: [0, 0, k * OUT], bone: `${n}Fore`, melt: 0.04 },
];

// The head, seen from its own joint (the top of the neck).
const SKULL = [
  { ball: [0, 0.151, -0.014], r: [0.0725, 0.081, 0.092] },
  { ball: [0, 0.15, 0.026], r: [0.06, 0.058, 0.05], melt: 0.03 },
];
const FACE = [
  ...SKULL,
  { ball: [0, 0.085, 0.022], r: [0.054, 0.068, 0.058], melt: 0.03 },
  ...[1, -1].map((k) => ({ limb: [[0, 0.0265, 0.064], [k * 0.0415, 0.057, 0.004]], r: [0.0155, 0.0175], melt: 0.04 })),
  { ball: [0, 0.0245, 0.071], r: [0.0145, 0.012, 0.0125], melt: 0.025 },
  ...[1, -1].map((k) => ({ ball: [k * 0.039, 0.095, 0.045], r: [0.0195, 0.015, 0.02], melt: 0.045 })),
  { limb: [[-0.034, 0.1365, 0.0655], [0.034, 0.1365, 0.0655]], r: 0.0105, melt: 0.025 },
  { ball: [0, 0.052, 0.066], r: [0.025, 0.021, 0.015], melt: 0.03 },
  ...[1, -1].map((k) => ({ ball: [k * 0.0305, 0.118, 0.095], r: [0.0155, 0.0095, 0.0165], cut: true, melt: 0.018 })),
  { limb: [[0, 0.13, 0.074], [0, 0.088, 0.0915]], r: [0.0062, 0.0085], melt: 0.014 },
  { ball: [0, 0.082, 0.0935], r: [0.0098, 0.0088, 0.0102], melt: 0.012 },
  ...[1, -1].map((k) => ({ ball: [k * 0.0098, 0.0785, 0.0855], r: [0.0068, 0.0062, 0.0085], melt: 0.008 })),
  { ball: [0, 0.0545, 0.0785], r: [0.0205, 0.0048, 0.0068], melt: 0.009 }, { ball: [0, 0.0455, 0.0775], r: [0.0165, 0.0055, 0.0068], melt: 0.006 },
];
const EARS = (k) => [
  { ball: [k * 0.0725, 0.111, -0.016], r: [0.0062, 0.0305, 0.0185], turn: [-0.18, -k * 0.38, 0], melt: 0.01 },
  { ball: [k * 0.0675, 0.0845, -0.0085], r: [0.0055, 0.0095, 0.0085], melt: 0.012 },
  { ball: [k * 0.0835, 0.113, -0.0135], r: [0.0062, 0.0185, 0.0105], turn: [-0.18, -k * 0.38, 0], cut: true, melt: 0.005 },
];
const NECKS = [
  { limb: [[0, -0.118, -0.02], [0, -0.05, -0.018]], r: [0.074, 0.041], bone: 'body', melt: 0.03 },
  { limb: [[0, -0.01, -0.016], [0, 0.05, -0.014]], r: [0.0405, 0.0425], bone: 'head', melt: 0.03 },
];
const neck = fieldOf(NECKS, 0.03), face = fieldOf(FACE, 0.02), skull = fieldOf([...SKULL, FACE[2]], 0.03);
/** A point on the front of the face. */
const onFace = (x, y, out = 0) => { let z = 0.03; for (let n = 0; n < 60; n++) { const d = face(x, y, z); if (d > -1e-4) break; z += Math.max(2e-4, -d * 0.8); } return [x, y, z + out]; };

// ---------- nets ----------

/** Rays for a head: from the crown down over the face, under the chin and down the neck; close together in front. */
const faceRay = (u, v) => {
  const w = (v - 0.5) * 2 * PI, a = w - 0.62 * Math.sin(w), up = PI / 2 - 0.12;
  const turn = 0.8, e = u < turn ? up - (u / turn) * (up + 0.85) + 0.09 * Math.sin((u / turn) * PI * 2) : -0.85 * (1 - (u - turn) / (1 - turn));
  const drop = u < turn ? 0 : (u - turn) / (1 - turn);
  return [[0, 0.105 - drop * 0.205, -0.012], [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]];
};

function headShape(s) {
  const clay = [...NECKS, ...FACE.map((p) => ({ ...p, bone: 'head' }))], [rows, seg] = s.low ? [24, 20] : [42, 38];
  const g = rayNet(fieldOf(clay, 0.02), rows, seg, faceRay, { caps: [true, false], reach: 0.2, e: s.low ? 0.004 : 0.002 });
  hang(g, clay, BONES, 0.012);
  // Lips a little redder, eye hollows and the neck under the chin a little darker.
  const near = (x, y, z, c, r) => Math.max(0, 1 - Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]));
  const ears = [1, -1].map((k) => hangOn(evenNet(EARS(k), { cell: s.low ? 0.012 : 0.0072, melt: 0.01 }), 'head', BONES));
  return tint(merged([g, ...ears]), (x, y, z) => {
    const lip = Math.min(1, 2.2 * near(x, y, z, [0, 0.05, 0.082], [0.025, 0.0125, 0.02])), eye = Math.min(1, near(Math.abs(x), y, z, [0.031, 0.119, 0.08], [0.026, 0.017, 0.03])), cheek = near(Math.abs(x), y, z, [0.043, 0.085, 0.065], [0.03, 0.026, 0.04]);
    return [1 - 0.12 * lip - 0.1 * eye, 1 - 0.34 * lip - 0.14 * eye - 0.08 * cheek, 1 - 0.3 * lip - 0.12 * eye - 0.07 * cheek];
  }).translate(0, NECK, 0);
}

/** Bare arm down to the wrist; under a long sleeve only its end. */
function armShape(s, n, k, from = 0.1) {
  const clay = armClay(n, k), a = arm(k, from), b = arm(k, UPPER + FORE + 0.004), d = [b[0] - a[0], b[1] - a[1]];
  const g = rayNet(fieldOf(clay), s.low ? 7 : 14, s.low ? 8 : 14, (u, v) => { const q = k * v * 2 * PI; return [[a[0] + d[0] * u, a[1] + d[1] * u, 0], [Math.cos(q) * Math.cos(OUT), Math.cos(q) * k * Math.sin(OUT), Math.sin(q)]]; }, { caps: [false, false] });
  return plain(hang(g, clay, BONES, 0.012));
}

const plain = (g) => tint(g, () => [1, 1, 1]);
const HEM = (w, o = 0.0045) => [[-w, -0.004], [-w + 0.001, o], [w - 0.002, o], [w, o * 0.4], [w - 0.012, -0.007]];

const throat = (x, y, z) => neck(x, y - NECK, z);
function shirtShape(s, long) {
  const clay = shirtClay(long), whole = fieldOf(clay.filter((p) => !p.cut), 0.05), n = s.low ? 12 : 22;
  const hems = [
    hangOn(band(whole, [0, 0.916, 0], [0, -1, 0], [1, 0, 0], HEM(0.012), n + 8), 'body', BONES),
    hangOn(band(throat, [0, 1.436, -0.019], [0, 1, 0.42], [1, 0, 0], [[-0.013, 0.012], [-0.009, 0.0095], [0.004, 0.0052], [0.0075, 0.0035], [0.007, -0.003]], n), 'body', BONES), // the collar lies around the neck, not on the shirt
    ...sides.map(([b, k]) => hangOn(band(whole, arm(k, long ? UPPER + FORE - 0.014 : 0.166), along(k), [0, 0, 1], HEM(long ? 0.02 : 0.011), n - 4), `${b}${long ? 'Fore' : 'Arm'}`, BONES)),
  ];
  return plain(merged([hang(evenNet(clay, { cell: s.low ? 0.038 : 0.0275, melt: 0.05 }), clay, BONES, 0.014), ...hems]));
}
function trouserShape(s) {
  const whole = fieldOf(trouserClay.filter((p) => !p.cut), 0.05);
  const hems = sides.map(([b, k]) => hangOn(band(whole, [k * LEG, 0.064, -0.006], [0, -1, 0], [1, 0, 0], HEM(0.012, 0.004), s.low ? 10 : 20, 0.075), `${b}Shin`, BONES));
  return plain(merged([hang(evenNet(trouserClay, { cell: s.low ? 0.042 : 0.03, melt: 0.05 }), trouserClay, BONES, 0.014), ...hems]));
}

/** Skirt: hangs from the hips and follows both legs. */
function skirtShape(s) {
  const top = 0.965, low = 0.45, seg = s.low ? 18 : 48, prof = [[0, 0.128, 0.088], [0.12, 0.15, 0.106], [0.3, 0.168, 0.122], [0.62, 0.184, 0.142], [1, 0.198, 0.16]], P = [], I = [];
  const steps = s.low ? 5 : 12, rows = [...Array.from({ length: steps + 1 }, (_, i) => [i / steps, 0]), [1.008, -0.003], [0.99, -0.008], [0.9, -0.012]];
  for (const [u, out] of rows) { const i = Math.max(0, prof.findIndex(([v]) => v >= Math.min(1, u)) - 1), [a, xa, za] = prof[i], [b, xb, zb] = prof[i + 1], q = (Math.min(1, u) - a) / (b - a); for (let j = 0; j < seg; j++) { const w = (j / seg) * 2 * PI, f = 1 + (s.low ? 0 : 0.03) * u * u * Math.sin(w * 9 + 0.7); P.push(Math.cos(w) * (xa + (xb - xa) * q + out) * f, top - u * (top - low), Math.sin(w) * (za + (zb - za) * q + out) * f); } }
  for (let i = 1; i < rows.length; i++) for (let j = 0; j < seg; j++) { const a = (i - 1) * seg + j, b = (i - 1) * seg + ((j + 1) % seg); I.push(a, b, a + seg, b, b + seg, a + seg); }
  const g = hangOn(solidGeometry(P, null, I), 'body', BONES), pos = g.attributes.position, index = g.attributes.skinIndex, weight = g.attributes.skinWeight;
  for (let i = 0; i < pos.count; i++) { const down = THREE.MathUtils.smoothstep(top - pos.getY(i), 0.03, 0.28), left = THREE.MathUtils.smoothstep(pos.getX(i), -0.11, 0.11); index.setXYZW(i, BONES.indexOf('body'), BONES.indexOf('lLeg'), BONES.indexOf('rLeg'), 0); weight.setXYZW(i, 1 - down, down * left, down * (1 - left), 0); }
  return plain(g);
}
/** Bare lower legs under a skirt. */
function legShape(s) {
  const clay = sides.flatMap(([n, k]) => [
    { limb: [[k * LEG, 0.7, 0.002], [k * LEG, HIP - THIGH, 0.004]], r: [0.064, 0.049], bone: `${n}Leg` }, { limb: [[k * LEG, HIP - THIGH, 0.004], [k * LEG, 0.06, -0.018]], r: [0.047, 0.03], bone: `${n}Shin`, melt: 0.03 },
    { ball: [k * LEG, 0.36, -0.018], r: [0.044, 0.11, 0.046], bone: `${n}Shin`, melt: 0.04 }, { ball: [k * LEG, 0.485, 0.02], r: [0.033, 0.036, 0.032], bone: `${n}Shin`, melt: 0.03 },
  ]);
  return plain(merged(sides.map(([, k], i) => { const own = clay.slice(i * 4, i * 4 + 4); return hang(rayNet(fieldOf(own), s.low ? 8 : 16, s.low ? 9 : 14, (u, v) => { const q = v * 2 * PI; return [[k * LEG, 0.64 - 0.575 * u, -0.018 * u], [Math.cos(q), 0, Math.sin(q)]]; }, { caps: [false, false], reach: 0.1 }), own, BONES, 0.012); })));
}

/** Hand hanging from the wrist, seen from the middle of the palm: fingers down, thumb to the front, palm to −x · side. */
function handShape(s, k) {
  const list = [], X = (x) => -k * x, r = s.low ? 5 : 7;
  const palm = [{ limb: [[0, 0.04, 0], [0, 0.0, 0.002]], r: [0.0208, 0.0262], flat: [0.94, 1, 1] }, { ball: [X(-0.001), -0.012, 0.002], r: [0.0135, 0.046, 0.039] }, { ball: [X(0.006), 0.0, 0.022], r: [0.014, 0.03, 0.016] }];
  list.push(rayNet(fieldOf(palm, 0.02), s.low ? 4 : 7, s.low ? 8 : 12, (u, v) => { const q = v * 2 * PI; return [[X(-0.001 * u), 0.044 - 0.092 * u, 0.002], [Math.cos(q), 0, Math.sin(q)]]; }, { caps: [false, true] }));
  const finger = (p, radii) => list.push(loftGeometry(p.map((at, i) => ({ at, r: radii[i] })), { seg: r, steps: 1, closed: [false, true] }));
  const fingers = s.low ? [[0.001, 0.07, 0.026]] : [[0.029, 0.066, 0.0088], [0.0105, 0.075, 0.0092], [-0.008, 0.07, 0.0088], [-0.0255, 0.055, 0.0078]];
  for (const [z, l, w] of fingers) {
    const bend = 0.28 + (0.03 - z) * 3, p = [[X(-0.001), -0.036, z]]; let a = 0.05, at = [X(0), -0.05 - (Math.abs(z - 0.01) * 0.12), z];
    for (const part of [0.02, 0.45, 0.32, 0.2, 0.04]) { a += part > 0.1 ? bend : 0; at = [at[0] + X(Math.sin(a) * l * part), at[1] - Math.cos(a) * l * part, at[2] - z * 0.03]; p.push(at); }
    finger(p, s.low ? [[0.011, 0.03], [0.011, 0.032], [0.01, 0.031], [0.009, 0.028], [0.008, 0.024], [0.004, 0.012]] : [w, w * 1.05, w, w * 0.92, w * 0.82, w * 0.4]);
  }
  finger([[X(0.002), 0.012, 0.02], [X(0.008), -0.008, 0.038], [X(0.013), -0.03, 0.047], [X(0.016), -0.05, 0.049], [X(0.017), -0.056, 0.049]], [0.012, 0.0115, 0.0098, 0.0085, 0.004]);
  return plain(merged(list));
}

/** Both shoes: a leather upper on a sole that is a little wider. */
function shoeShape(s) {
  return merged(sides.map(([n, k]) => {
    const x = k * (LEG + 0.004), w = (z) => 0.0375 + 0.0085 * Math.sin(Math.min(1, Math.max(0, (z + 0.03) / 0.2)) * PI * 0.72);
    const clay = [{ ball: [x, 0.05, -0.03], r: [0.036, 0.045, 0.041] }, { limb: [[x, 0.052, -0.02], [x, 0.034, 0.1]], r: [0.036, 0.031] }, { ball: [x + k * 0.003, 0.03, 0.115], r: [0.0425, 0.03, 0.058] }, { limb: [[x, 0.05, -0.022], [x, 0.1, -0.016]], r: [0.038, 0.036] }, { limb: [[x, 0.024, -0.03], [x + k * 0.002, 0.022, 0.12]], r: [0.034, 0.036] }, beyond([x, 0.012, 0], [0, -1, 0], 30, 0.006)];
    const upper = evenNet(clay, { cell: s.low ? 0.028 : 0.0185, melt: 0.03 }), P = [], I = [], seg = s.low ? 12 : 26, rings = [[0.93, 0], [1, 0.004], [1, 0.017], [0.92, 0.021]];
    for (const [q, y] of rings) for (let j = 0; j < seg; j++) { const a = (j / seg) * 2 * PI, z = 0.052 - Math.cos(a) * 0.126; P.push(x + k * 0.004 * (z > 0.05 ? 1 : 0) + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62 * (w(z) + 0.0035) * q, y, 0.052 + (z - 0.052) * q); }
    rings.forEach((_, i) => { if (i) for (let j = 0; j < seg; j++) { const a = (i - 1) * seg + j, b = (i - 1) * seg + ((j + 1) % seg); I.push(a, a + seg, b, b, a + seg, b + seg); } });
    for (let j = 1; j < seg - 1; j++) I.push(0, j, j + 1, 3 * seg, 3 * seg + j + 1, 3 * seg + j);
    const sole = solidGeometry(P, null, I);
    return hangOn(merged([tint(upper, () => [1, 1, 1]), tint(sole, () => [0.55, 0.55, 0.55])]), `${n}Shin`, BONES);
  }));
}

// ---------- hair ----------

/** Where the hair ends: [direction from the front, height above the middle of the head], both in degrees. */
const HAIRLINE = [[0, 43], [22, 41], [42, 33], [56, 20], [66, -4], [76, -20], [86, -14], [97, 6], [112, 2], [126, -22], [150, -46], [180, -50]];
const lineAt = (deg) => { const q = Math.abs(deg); let i = 0; while (i < HAIRLINE.length - 2 && HAIRLINE[i + 1][0] < q) i++; const [a, ya] = HAIRLINE[i], [b, yb] = HAIRLINE[i + 1], u = (q - a) / (b - a); return ya + (yb - ya) * u * u * (3 - 2 * u); };
/** Hair combed from the crown: every column of the net is a strand. */
function hairShape(s, style) {
  if (style === 'long') return merged([hairShape(s, 'under'), curtain(s)]);
  if (style === 'bun') return merged([hairShape(s, 'tight'), bun(s)]);
  const rows = s.low ? 7 : 14, seg = s.low ? 24 : 72, C = [0, 0.128, -0.012], P = [], I = [], T = [], tight = style === 'tight';
  const crown = new THREE.Vector3(0.12, 1, -0.42).normalize(), end = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= rows; i++) for (let j = 0; j < seg; j++) {
    const u = i / rows, a = (j / seg) * 2 * PI - PI, up = (lineAt((a * 180) / PI) * PI) / 180, lock = Math.sin(j * 1.31 + Math.sin(u * 2.5) * 0.8), fine = Math.sin(j * 2.4 + 1);
    end.set(Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up));
    const angle = crown.angleTo(end); v.copy(crown).multiplyScalar(Math.sin((1 - u) * angle) / Math.sin(angle)).addScaledVector(end, Math.sin(u * angle) / Math.sin(angle)).normalize().applyAxisAngle(crown, 1.3 * u * (1 - u));
    let t = 0.03; for (let n = 0; n < 40; n++) { const d = skull(C[0] + v.x * t, C[1] + v.y * t, C[2] + v.z * t); if (d > -2e-4) break; t += Math.max(4e-4, -d * 0.9); }
    const top = Math.max(0, v.y), front = Math.max(0, Math.cos(a)) * Math.min(1, u * 1.6), thick = tight ? 0.0055 + 0.002 * top : 0.0075 + 0.0115 * top + 0.006 * front * top;
    const lift = -0.003 + (thick + 0.003 + (s.low ? 0 : (tight ? 0.0005 : 0.0011) * lock + 0.0007 * fine) * Math.min(1, u * 3)) * Math.sqrt(Math.max(0, 1 - u ** 9));
    P.push(C[0] + v.x * (t + lift), C[1] + v.y * (t + lift), C[2] + v.z * (t + lift)); T.push(1 + 0.1 * lock + 0.1 * fine);
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); I.push(a, a + seg, b, b, a + seg, b + seg); }
  return tint(solidGeometry(P, null, I), (x, y, z, i) => [T[i], T[i], T[i]]);
}
/** Long hair falls from the crown over the ears to the shoulders. */
function curtain(s) {
  const seg = s.low ? 16 : 52, down = s.low ? 6 : 12, P = [], I = [], T = [], from = 1.12, n = down * 2 + 2;
  for (let j = 0; j <= seg; j++) {
    const w = j / seg, a = from + w * (2 * PI - 2 * from), side = Math.sin(w * PI), full = Math.min(1, side * 3.2) ** 0.6, lock = Math.sin(j * 1.7), fine = Math.sin(j * 2.9 + 1);
    for (let i = 0; i < n; i++) {
      const inner = i > down, u = inner ? (n - 1 - i) / down : i / down, y = 0.185 - u * (0.275 + 0.012 * lock * (s.low ? 0 : 1)) * (0.93 + 0.07 * side), fall = THREE.MathUtils.smoothstep(u, 0.15, 0.75);
      const thick = 0.017 * full * Math.sqrt(Math.max(0, 1 - Math.max(0, u - 0.8) / 0.2 * 0.85)), wave = 0.0035 * Math.sin(u * 9 + 0.5) * fall;
      const rx = 0.066 + 0.0175 * Math.sin(Math.min(1, u * 1.9) * PI * 0.5) - 0.012 * fall + wave + (inner ? 0 : thick) + (inner || s.low ? 0 : 0.0012 * lock + 0.0006 * fine), rz = 0.07 + 0.021 * Math.sin(Math.min(1, u * 1.9) * PI * 0.5) - 0.026 * fall + wave + (inner ? 0 : thick) + (inner || s.low ? 0 : 0.0012 * lock + 0.0006 * fine);
      P.push(Math.sin(a) * rx, y, -0.013 + Math.cos(a) * rz); T.push(1 + 0.09 * lock + 0.08 * fine);
    }
  }
  for (let j = 0; j < seg; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + n; I.push(a, a + 1, b, b, a + 1, b + 1); }
  return tint(solidGeometry(P, null, I), (x, y, z, i) => [T[i], T[i], T[i]]);
}
/** A knot of hair, wound up at the back. */
function bun(s) {
  const g = new THREE.SphereGeometry(1, s.low ? 10 : 26, s.low ? 6 : 14); g.deleteAttribute('uv'); const p = g.attributes.position, T = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), wind = Math.sin(Math.atan2(y, x) * 2 + Math.acos(Math.max(-1, Math.min(1, z))) * 7), k = 1 + 0.05 * wind; p.setXYZ(i, x * 0.034 * k, 0.15 + y * 0.032 * k, -0.118 + z * 0.026 * k); T.push(1 + 0.14 * wind); }
  g.computeVertexNormals();
  return tint(g, (x, y, z, i) => [T[i], T[i], T[i]]);
}
const thread = (s, pts, r) => loftGeometry(pts.map((at, i) => ({ at, r: Array.isArray(r) ? r[i] : r })), { seg: s.low ? 4 : 6, steps: s.low ? 1 : 3 });
const browShape = (s) => plain(merged([1, -1].map((k) => thread(s, [onFace(k * 0.0135, 0.1355, -0.0006), onFace(k * 0.022, 0.1378, -0.0004), onFace(k * 0.032, 0.1383, -0.0004), onFace(k * 0.0425, 0.1345, -0.0004)], [0.0018, 0.0023, 0.0021, 0.0011]))));
/** Eyes, lids and the line of the mouth, in their own colours. */
function eyeShape(s) {
  const list = [], paint = (g, c) => { g.deleteAttribute('uv'); const q = new THREE.Color(c); list.push(tint(g, () => [q.r, q.g, q.b])); };
  const ball = (r, n) => new THREE.SphereGeometry(r, s.low ? 8 : n, s.low ? 5 : Math.round(n * 0.6));
  for (const k of [1, -1]) {
    const at = onFace(k * 0.0305, 0.1185), turn = k * 0.28, X = (dx, dy, dz) => [at[0] + dx * Math.cos(turn) + dz * Math.sin(turn), at[1] + dy, at[2] - dx * Math.sin(turn) + dz * Math.cos(turn)];
    paint(ball(1, 12).scale(0.0118, 0.0056, 0.0052).rotateY(turn).translate(...at), '#e8e0d4');
    paint(ball(1, 10).scale(0.0049, 0.0049, 0.0024).rotateY(turn).translate(...X(-k * 0.0004, 0.0002, 0.0038)), '#3a2a20');
    if (!s.low) paint(thread(s, [-1, -0.5, 0, 0.5, 1].map((q) => X(q * 0.0122, 0.0052 * Math.sqrt(1 - q * q * 0.95) - 0.0004, 0.0052 * Math.sqrt(1 - q * q * 0.9) - 0.0006)), [0.0007, 0.0013, 0.0014, 0.0013, 0.0007]), '#4a3328');
  }
  paint(thread(s, [-0.0185, -0.009, 0, 0.009, 0.0185].map((x) => onFace(x, 0.05 + 0.0018 * (x / 0.0185) ** 2 - 0.0006, -0.0002)), [0.0006, 0.0011, 0.0012, 0.0011, 0.0006]), '#7c4438');
  return merged(list);
}

// ---------- the figure ----------

// Where the joints sit, and how much bigger or smaller each part of a child is (across, along the bone, depth).
export const ADULT = { hip: HIP, neck: NECK, shoulder: SHOULDER, upper: UPPER, thigh: THIGH, leg: LEG };
const CHILD = { hip: 0.81, neck: 1.435, shoulder: [0.168, 1.292], upper: 0.25, thigh: 0.38, leg: 0.078, size: { body: [0.9, 1.04, 1], head: [1.27, 1.27, 1.27], Arm: [0.95, 0.893, 0.95], Fore: [0.95, 0.89, 0.95], Leg: [0.95, 0.905, 0.98], Shin: [0.98, 0.896, 0.98] } };

/** Joints of a figure while the arms are held out; rest: where each joint is then. */
export function frame(m) {
  const g = new THREE.Group(), J = {};
  const joint = (name, x, y, z, parent) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); J[name] = j; return j; };
  const body = joint('body', 0, m.hip, 0, g);
  joint('head', 0, m.neck - m.hip, 0, body);
  for (const [n, k] of sides) {
    joint(`${n}Fore`, 0, -m.upper, 0, joint(`${n}Arm`, k * m.shoulder[0], m.shoulder[1] - m.hip, 0, body)); J[`${n}Arm`].rotation.z = k * OUT;
    joint(`${n}Shin`, 0, -m.thigh, 0, joint(`${n}Leg`, k * m.leg, 0, 0, body));
  }
  g.updateMatrixWorld(true);
  return { g, J, rest: Object.fromEntries(BONES.map((n) => [n, J[n].matrixWorld.clone()])) };
}
/** Gives a figure .joints, .pose() and .walk(). */
export function moving(g, J, hip) {
  for (const [n, k] of sides) J[`${n}Arm`].rotation.z = k * 0.12;
  g.joints = J;
  g.pose = (map) => { for (const [n, r] of Object.entries(map)) J[n].rotation.set(...r); return g; };
  g.walk = (t, amount = 0.6) => {
    const a = Math.sin(t) * amount;
    J.lLeg.rotation.x = -a; J.rLeg.rotation.x = a; J.lArm.rotation.x = a * 0.8; J.rArm.rotation.x = -a * 0.8;
    J.lShin.rotation.x = Math.max(0, Math.sin(t + 2.2)) * amount * 1.2; J.rShin.rotation.x = Math.max(0, -Math.sin(t + 2.2)) * amount * 1.2;
    J.lFore.rotation.x = -0.35 * amount; J.rFore.rotation.x = -0.35 * amount;
    J.body.position.y = hip + Math.abs(Math.cos(t)) * 0.03 * amount - 0.015;
    return g;
  };
}
let grown = null;
/** The same skin on the shorter bones of a child. */
function younger(g) {
  grown ||= frame(ADULT).rest;
  const small = frame(CHILD).rest, move = BONES.map((n) => small[n].clone().multiply(new THREE.Matrix4().makeScale(...(CHILD.size[n] || CHILD.size[n.slice(1)]))).multiply(grown[n].clone().invert()));
  const p = g.attributes.position, { skinIndex: index, skinWeight: weight } = g.attributes, v = new THREE.Vector3(), w = new THREE.Vector3(), sum = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); sum.set(0, 0, 0); for (let q = 0; q < 4; q++) { const a = weight.getComponent(i, q); if (a) sum.addScaledVector(w.copy(v).applyMatrix4(move[index.getComponent(i, q)]), a); } p.setXYZ(i, sum.x, sum.y, sum.z); }
  return g;
}

/**
 * Person about `h` tall, facing +z. .joints: { body, head, lArm, rArm, lFore, rFore, lLeg, rLeg, lShin, rShin }
 * (rotate x to swing forwards, z to lift sideways). .walk(t) swings the limbs; .pose({ joint: [x,y,z] }).
 * Looks: hairstyle 'short' | 'long' | 'bun' | 'bald', sleeves 'short' | 'long', skirt: true (in the colour of
 * the trousers), child: true (larger head, shorter limbs), shoes: a colour. .looks holds the materials.
 */
const crowds = new WeakMap();
export function person(stage, { h = 1.7, shirt = 'accent', trousers = '#46506a', skin: flesh = 'skin', hair = 'brown', sleeves = 'short', hairstyle = 'short', shoes = 'black', skirt = false, child = false } = {}) {
  // In a crowd nobody looks at one face: from the seventh person on, the light version does.
  const number = (crowds.get(stage) || 0) + 1, s = number > 6 && !stage.low ? Object.assign(Object.create(stage), { low: true }) : stage; crowds.set(stage, number);
  const m = child ? CHILD : ADULT, { g, J, rest } = frame(m), bones = skeleton(J, BONES, rest);
  const long = sleeves === 'long', clear = flesh?.isMaterial || flesh === 'glass'; // a see-through figure has no eyes
  const looks = { shirt: soft(s, shirt, 'fabric'), trousers: soft(s, trousers, 'fabric'), skin: soft(s, flesh, 'skin'), hair: soft(s, hair, '', { rough: 0.62 }), shoes: soft(s, shoes, 'leather', { rough: 0.45 }) };
  const put = (joint, name, make, material, opts) => J[joint].add(skin(shared(s, `person ${name}${child ? ' child' : ''}`, () => (child ? younger(make()) : make())), material, bones, opts));
  const onHead = (q) => hangOn(q.translate(0, NECK, 0), 'head', BONES);
  put('head', 'head', () => headShape(s), looks.skin);
  for (const [n, k] of sides) {
    put(`${n}Fore`, `arm ${n}${long ? ' end' : ''}`, () => armShape(s, n, k, long ? UPPER + 0.12 : 0.1), looks.skin);
    const palm = new THREE.Mesh(shared(s, `person hand ${n}`, () => handShape(s, k)), looks.skin); palm.position.y = child ? -0.2225 : -0.25; if (child) palm.scale.setScalar(0.95);
    palm.castShadow = !(looks.skin.opacity < 0.6); palm.receiveShadow = true; J[`${n}Fore`].add(palm);
  }
  put('body', `shirt ${long}`, () => shirtShape(s, long), looks.shirt);
  if (skirt) { put('body', 'skirt', () => skirtShape(s), looks.trousers); put('body', 'legs', () => legShape(s), looks.skin); } else put('body', 'trousers', () => trouserShape(s), looks.trousers);
  put('body', 'shoes', () => shoeShape(s), looks.shoes);
  if (hairstyle !== 'bald') put('head', `hair ${hairstyle}`, () => onHead(hairShape(s, hairstyle)), looks.hair);
  if (!clear) { put('head', 'brows', () => onHead(browShape(s)), looks.hair, { cast: false }); put('head', 'eyes', () => onHead(eyeShape(s)), soft(s, '#ffffff', '', { rough: 0.25 }), { cast: false }); }

  g.scale.setScalar(h / 1.7);
  g.looks = looks; moving(g, J, m.hip);
  g.updateMatrixWorld(true);
  return g;
}
