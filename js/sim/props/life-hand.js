// A hand that can bend its fingers: one skin over fifteen bones.
import * as THREE from '../../vendor/three.js';
import { evenNet, hang, hangOn, merged, shared, skeleton, skin, soft, tint } from './life-rig.js';

// Little, ring, middle and index finger: [across, knuckle height, first, middle and last bone, thickness].
const FINGERS = [[-0.165, -0.455, 0.15, 0.09, 0.085, 0.043], [-0.057, -0.49, 0.195, 0.125, 0.095, 0.049], [0.054, -0.5, 0.215, 0.14, 0.1, 0.051], [0.163, -0.485, 0.185, 0.115, 0.095, 0.05]];
const THUMB = { at: [0.15, -0.13, -0.035], bones: [0.2, 0.135, 0.12], r: 0.06 };
const NAMES = ['palm', ...[0, 1, 2, 3].flatMap((i) => [`a${i}`, `b${i}`, `c${i}`]), 'thumb', 'tip'];

/** Joints in the pose of the clay: fingers spread, so that they do not melt together. */
function bones(spread) {
  const g = new THREE.Group(), J = { palm: g }, joint = (name, at, parent) => { const j = new THREE.Group(); j.position.set(...at); parent.add(j); J[name] = j; return j; };
  FINGERS.forEach(([x, y, a, b], i) => { const f = joint(`a${i}`, [x, y, 0], g); f.rotation.z = (x + 0.01) * spread; joint(`c${i}`, [0, -b, 0], joint(`b${i}`, [0, -a, 0], f)); });
  const th = joint('thumb', THUMB.at, g); th.rotation.set(0.1, 0.35, 0.62); joint('tip', [0, -THUMB.bones[0] - THUMB.bones[1], 0], th);
  g.updateMatrixWorld(true);
  return { g, J, rest: Object.fromEntries(NAMES.map((n) => [n, J[n].matrixWorld.clone()])) };
}

function handShape(s) {
  const { rest } = bones(1.5), at = (n, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(rest[n]).toArray(), clay = [
    { limb: [[0, 0.3, 0], [0, -0.03, 0]], r: [0.128, 0.118], flat: [1.08, 1, 0.76], bone: 'palm' },
    { ball: [-0.005, -0.27, 0.005], r: [0.205, 0.235, 0.075], bone: 'palm', melt: 0.08 },
    ...FINGERS.map(([x, y, , , , r]) => ({ limb: [[x * 0.5, -0.1, 0.012], [x * 0.97, y + 0.01, 0.01]], r: [0.07, r * 1.22], bone: 'palm', melt: 0.05 })),
    { ball: [-0.125, -0.2, -0.04], r: [0.07, 0.17, 0.062], turn: [0, 0, 0.12], bone: 'palm', melt: 0.07 },
    { ball: [0, -0.3, -0.185], r: [0.12, 0.17, 0.125], cut: true, melt: 0.07 },
    ...FINGERS.flatMap(([, , a, b, c, r], i) => [
      { limb: [at(`a${i}`, 0, 0.03, 0), at(`a${i}`, 0, -a, 0)], r: [r * 1.08, r * 0.96], bone: `a${i}`, melt: 0.022 },
      { limb: [at(`b${i}`, 0, 0, 0), at(`b${i}`, 0, -b, 0)], r: [r * 0.96, r * 0.87], bone: `b${i}`, melt: 0.012 },
      { limb: [at(`c${i}`, 0, 0, 0), at(`c${i}`, 0, -c + r * 0.83, 0)], r: [r * 0.9, r * 0.83], bone: `c${i}`, melt: 0.012 },
      ...[[`b${i}`, 1.0], [`c${i}`, 0.9]].map(([n, k]) => ({ ball: at(n, 0, 0, 0.007), r: r * k * 0.98, bone: n, melt: 0.03 })),
      { ball: at(`c${i}`, 0, -c * 0.5, -0.012), r: [r * 0.72, r * 0.85, r * 0.68], bone: `c${i}`, melt: 0.02 },
    ]),
    { limb: [at('thumb', 0, 0.02, 0), at('thumb', 0, -THUMB.bones[0], 0)], r: [0.085, 0.063], bone: 'thumb', melt: 0.07 },
    { ball: at('thumb', -0.02, -0.07, -0.025), r: [0.075, 0.14, 0.065], turn: [0, 0.35, 0.62], bone: 'thumb', melt: 0.06 },
    { limb: [at('thumb', 0, -THUMB.bones[0], 0), at('tip', 0, 0, 0)], r: [0.06, 0.055], bone: 'thumb', melt: 0.02 },
    { ball: [0, 5.23, 0], r: 5, cut: true, melt: 0.03 },
    { limb: [at('tip', 0, 0, 0), at('tip', 0, -THUMB.bones[2] + 0.045, 0)], r: [0.056, 0.047], bone: 'tip', melt: 0.012 },
  ];
  const g = tint(hang(evenNet(clay, { cell: s.low ? 0.038 : 0.025, melt: 0.04 }), clay, NAMES, 0.014), () => [1, 1, 1]);
  const nail = (n, y, r) => { const q = new THREE.SphereGeometry(1, s.low ? 6 : 14, s.low ? 4 : 8); q.deleteAttribute('uv'); q.scale(r * 0.62, r * 0.84, 0.011).rotateX(-0.1).translate(0, y, r * 0.86).applyMatrix4(rest[n]); return hangOn(tint(q, () => [1.12, 1.06, 1.04]), n, NAMES); };
  return merged([g, ...FINGERS.map(([, , , , c, r], i) => nail(`c${i}`, -c * 0.6, r * 0.86)), nail('tip', -THUMB.bones[2] * 0.58, 0.05)]);
}

/** Hand pointing along −y from the wrist at the origin, back of the hand to +z, thumb to +x; .curl(0–1) bends the fingers. */
export function hand(s, { size = 1, skin: name = 'skin' } = {}) {
  const { g, J, rest } = bones(0.45), fingers = [0, 1, 2, 3].map((i) => [J[`a${i}`], J[`b${i}`], J[`c${i}`]]);
  // The last joint of a finger follows the middle one, as its tendon makes it do.
  for (const [, mid, last] of fingers) last.updateMatrixWorld = function follow(force) { this.rotation.x = mid.rotation.x * 0.62; this.updateMatrix(); THREE.Object3D.prototype.updateMatrixWorld.call(this, force); };
  const made = bones(1.5).rest; made.palm = rest.palm;
  g.add(skin(shared(s, 'hand', () => handShape(s)), soft(s, name, 'skin'), skeleton(J, NAMES, made)));
  const thumb = J.thumb.rotation.x;
  g.curl = (a) => { for (const [f, m] of fingers) { f.rotation.x = 0.08 + a * 1.25; m.rotation.x = 0.12 + a * 1.5; } J.thumb.rotation.x = thumb + a * 0.55; J.tip.rotation.x = 0.1 + a * 0.6; return g; };
  g.curl(0);
  g.scale.setScalar(size);
  g.updateMatrixWorld(true);
  return g;
}
