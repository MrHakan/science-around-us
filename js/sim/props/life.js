// People, animals, plants and the small things they are made of. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';

const PI = Math.PI;

// ---------- people, animals, plants ----------

/**
 * Person about `h` tall. .joints: { body, head, lArm, rArm, lFore, rFore, lLeg, rLeg, lShin, rShin }
 * (rotate x to swing forwards, z to lift sideways). .walk(t) swings the limbs; .pose({ joint: [x,y,z] }).
 */
export function person(s, { h = 1.7, shirt = 'accent', trousers = '#46506a', skin = 'skin', hair = 'brown' } = {}) {
  const g = new THREE.Group(), k = h / 1.7;
  const J = {};
  const joint = (name, x, y, z, parent) => { const j = new THREE.Group(); j.position.set(x, y, z); parent.add(j); J[name] = j; return j; };
  const body = joint('body', 0, 0.9, 0, g);
  body.add(s.capsule(0.15, 0.3, shirt, { at: [0, 0.27, 0] }), s.capsule(0.14, 0.06, trousers, { at: [0, 0.02, 0] }));
  const head = joint('head', 0, 0.6, 0, body);
  head.add(s.ball(0.115, skin, { at: [0, 0.12, 0], seg: 24 }), s.mesh(new THREE.SphereGeometry(0.124, 24, 12, 0, PI * 2, 0, PI * 0.52), hair, { at: [0, 0.135, -0.012], rot: [-0.25, 0, 0] }), s.cyl(0.05, 0.08, skin, { at: [0, 0.0, 0] }));
  for (const [n, x] of [['l', 0.2], ['r', -0.2]]) {
    const arm = joint(`${n}Arm`, x, 0.46, 0, body);
    arm.rotation.z = Math.sign(x) * 0.12;
    arm.add(s.capsule(0.05, 0.2, shirt, { at: [0, -0.13, 0] }));
    const fore = joint(`${n}Fore`, 0, -0.28, 0, arm);
    fore.add(s.capsule(0.042, 0.19, skin, { at: [0, -0.11, 0] }), s.ball(0.052, skin, { at: [0, -0.25, 0], seg: 14 }));
    const leg = joint(`${n}Leg`, x * 0.42, 0, 0, body);
    leg.add(s.capsule(0.072, 0.29, trousers, { at: [0, -0.2, 0] }));
    const shin = joint(`${n}Shin`, 0, -0.42, 0, leg);
    shin.add(s.capsule(0.058, 0.29, trousers, { at: [0, -0.2, 0] }), s.box(0.1, 0.07, 0.24, 'black', { r: 0.03, at: [0, -0.42, 0.05] }));
  }
  g.scale.setScalar(k);
  g.joints = J;
  g.pose = (map) => { for (const [n, r] of Object.entries(map)) J[n].rotation.set(...r); return g; };
  g.walk = (t, amount = 0.6) => {
    const a = Math.sin(t) * amount;
    J.lLeg.rotation.x = -a; J.rLeg.rotation.x = a; J.lArm.rotation.x = a * 0.8; J.rArm.rotation.x = -a * 0.8;
    J.lShin.rotation.x = Math.max(0, Math.sin(t + 2.2)) * amount * 1.2; J.rShin.rotation.x = Math.max(0, -Math.sin(t + 2.2)) * amount * 1.2;
    J.lFore.rotation.x = -0.35 * amount; J.rFore.rotation.x = -0.35 * amount;
    body.position.y = 0.9 + Math.abs(Math.cos(t)) * 0.03 * amount - 0.015;
    return g;
  };
  return g;
}

/** Hand pointing along −y from the wrist at the origin; .curl(0–1) bends the fingers. */
export function hand(s, { size = 1, skin = 'skin' } = {}) {
  const g = new THREE.Group(), fingers = [];
  g.add(s.box(0.44, 0.5, 0.16, skin, { r: 0.08, at: [0, -0.28, 0] }), s.cyl(0.13, 0.3, skin, { at: [0, 0.08, 0] }));
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(); f.position.set(-0.165 + i * 0.11, -0.5, 0);
    const len = [0.14, 0.18, 0.17, 0.11][i];
    f.add(s.capsule(0.05, len, skin, { at: [0, -len / 2 - 0.02, 0] }));
    const t = new THREE.Group(); t.position.y = -len - 0.05; t.add(s.capsule(0.045, len * 0.7, skin, { at: [0, -len * 0.4, 0] })); f.add(t);
    g.add(f); fingers.push([f, t]);
  }
  const th = new THREE.Group(); th.position.set(0.22, -0.2, 0.02); th.rotation.z = 0.8; th.add(s.capsule(0.055, 0.2, skin, { at: [0, -0.12, 0] })); g.add(th);
  g.curl = (a) => { for (const [f, t] of fingers) { f.rotation.x = a * 1.2; t.rotation.x = a * 1.5; } return g; };
  g.scale.setScalar(size);
  return g;
}

/** Bird with wings: .flap(angle in radians). Faces +x. */
export function bird(s, { size = 1, name = 'ink' } = {}) {
  const g = new THREE.Group();
  g.add(s.capsule(0.09, 0.26, name, { rot: [0, 0, PI / 2] }), s.ball(0.085, name, { at: [0.24, 0.05, 0], seg: 16 }), s.cone(0.03, 0.09, 'orange', { at: [0.35, 0.04, 0], rot: [0, 0, -PI / 2] }), s.cone(0.08, 0.2, name, { at: [-0.28, 0.02, 0], rot: [0, 0, PI / 2] }));
  const wings = [1, -1].map((k) => { const w = new THREE.Group(); w.add(s.extrude([[-0.12, 0], [0.12, 0], [0.04, 0.5], [-0.08, 0.46]], 0.02, name, { rot: [PI / 2 * k, 0, 0] })); g.add(w); return w; });
  g.flap = (a) => { wings[0].rotation.x = -a; wings[1].rotation.x = a; return g; };
  g.scale.setScalar(size);
  return g;
}

/** Fish facing +x; .swim(t) wags the tail. Centred on the origin. */
export function fish(s, { size = 1, name = 'orange' } = {}) {
  const g = new THREE.Group();
  const body = s.ball(0.25, name, { seg: 24 }); body.scale.set(1.5, 0.8, 0.45);
  const tail = new THREE.Group(); tail.position.x = -0.32;
  tail.add(s.extrude([[0, 0], [-0.24, 0.2], [-0.18, 0], [-0.24, -0.2]], 0.03, name));
  g.add(body, tail, s.extrude([[-0.12, 0.16], [0.1, 0.18], [-0.1, 0.32]], 0.03, name), s.ball(0.025, 'black', { at: [0.27, 0.05, 0.075], seg: 10 }), s.ball(0.025, 'black', { at: [0.27, 0.05, -0.075], seg: 10 }));
  g.swim = (t) => { tail.rotation.y = Math.sin(t) * 0.5; return g; };
  g.scale.setScalar(size);
  return g;
}

/** Tree. kind: 'round' | 'pine' | 'bare'. */
export function tree(s, { h = 2, kind = 'round', leaf = 'leaf', seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(s.cyl(h * 0.045, h * 0.5, 'darkwood', { top: h * 0.03, at: [0, h * 0.25, 0], seg: 12 }));
  if (kind === 'pine') for (let i = 0; i < 3; i++) g.add(s.cone(h * (0.24 - i * 0.055), h * 0.34, leaf, { at: [0, h * (0.42 + i * 0.2), 0], seg: 16 }));
  else if (kind === 'round') {
    g.add(s.blob(h * 0.24, leaf, { bump: 0.16, seed, seg: 4, at: [0, h * 0.7, 0] }), s.blob(h * 0.16, leaf, { bump: 0.16, seed: seed + 3, seg: 3, at: [h * 0.16, h * 0.56, h * 0.05] }), s.blob(h * 0.15, leaf, { bump: 0.16, seed: seed + 5, seg: 3, at: [-h * 0.16, h * 0.58, -h * 0.03] }));
  } else for (let i = 0; i < 7; i++) { const b = s.cyl(h * 0.016, h * 0.32, 'darkwood', { top: h * 0.006, seg: 8 }); b.position.set(Math.sin(i * 2.4) * h * 0.08, h * (0.48 + i * 0.05), Math.cos(i * 2.4) * h * 0.08); b.rotation.set(Math.cos(i * 2.4) * 0.7, 0, -Math.sin(i * 2.4) * 0.7); g.add(b); }
  return g;
}

/** Leaf lying in the xz plane, stalk at the origin, pointing along +x. */
export function leaf(s, { size = 1, name = 'leaf' } = {}) {
  const g = new THREE.Group(), pts = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([t, Math.sin(t * PI) ** 0.8 * 0.28 * (1 - t * 0.35)]); }
  g.add(s.extrude([...pts, ...pts.slice(1, -1).reverse().map(([x, y]) => [x, -y])], 0.03, name, { rot: [-PI / 2, 0, 0], bevel: 0.01 }), s.cyl(0.014, 1.15, 'green', { at: [0.42, 0.02, 0], rot: [0, 0, PI / 2], seg: 8 }));
  g.scale.setScalar(size);
  return g;
}

// ---------- life ----------

/** DNA double helix along y, centred. .base(i) → [left, right] half-rung meshes; .seq letters. */
export function dna(s, { pairs = 16, r = 0.6, rise = 0.24, turn = 0.6, seq, half = 0 } = {}) {
  const g = new THREE.Group(), L = [], R = [], letters = 'ATGC', pair = { A: 'T', T: 'A', G: 'C', C: 'G', U: 'A' };
  const col = { A: 'green', T: 'red', G: 'yellow', C: 'blue', U: 'orange' };
  g.seq = seq || Array.from({ length: pairs }, (_, i) => letters[(i * 7 + (i >> 1)) % 4]).join('');
  g.rungs = [];
  const y0 = -((pairs - 1) * rise) / 2;
  for (let i = 0; i < pairs; i++) {
    const a = i * turn, y = y0 + i * rise, x = Math.cos(a) * r, z = Math.sin(a) * r;
    L.push([x, y, z]); R.push([-x, y, -z]);
    const b = g.seq[i % g.seq.length];
    const rung = [1, -1].map((k) => { const m = s.cyl(0.055, r * 0.92, col[k > 0 ? b : pair[b]], { seg: 12 }); m.position.set((x / 2) * k * 1.02, y, (z / 2) * k * 1.02); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, 0, z).normalize()); g.add(m); return m; });
    g.rungs.push(rung);
  }
  g.left = s.tube(L, 0.075, 'accent', { seg: pairs * 8 }); g.add(g.left);
  if (!half) { g.right = s.tube(R, 0.075, 'steel', { seg: pairs * 8 }); g.add(g.right); }
  return g;
}

/** Virus with surface spikes, centred. */
export function virus(s, { r = 0.5, name = 'violet', spike = 'red', n = 26 } = {}) {
  const g = new THREE.Group();
  g.add(s.ball(r, name, { seg: 36 }));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, k = Math.sqrt(1 - y * y), v = new THREE.Vector3(Math.cos(a) * k, y, Math.sin(a) * k);
    const f = new THREE.Group(); f.add(s.cyl(r * 0.045, r * 0.24, spike, { at: [0, r * 0.12, 0], seg: 8 }), s.ball(r * 0.1, spike, { at: [0, r * 0.28, 0], seg: 12 }));
    f.position.copy(v).multiplyScalar(r * 0.98); f.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); g.add(f);
  }
  return g;
}

/** Rod-shaped bacterium along x with a tail; .swim(t). */
export function bacterium(s, { l = 1, name = 'teal', tail = true } = {}) {
  const g = new THREE.Group();
  g.add(s.capsule(l * 0.2, l * 0.6, name, { rot: [0, 0, PI / 2] }));
  if (tail) { const t = s.rope(18, name, { r: l * 0.02 }); g.add(t.bodies.mesh, t.joints.mesh); g.swim = (q) => { t.set(Array.from({ length: 18 }, (_, i) => [-l * (0.5 + i * 0.045), Math.sin(i * 0.7 - q * 12) * l * 0.004 * i, Math.cos(i * 0.7 - q * 12) * l * 0.004 * i])); return g; }; g.swim(0); }
  return g;
}

/** Red blood cell (a dimpled disc) lying flat. */
export function bloodCell(s, { r = 0.4, name = 'blood' } = {}) {
  return s.lathe([[0, r * 0.1], [r * 0.35, r * 0.13], [r * 0.7, r * 0.27], [r * 0.93, r * 0.18], [r, 0], [r * 0.93, -r * 0.18], [r * 0.7, -r * 0.27], [r * 0.35, -r * 0.13], [0, -r * 0.1]], name, { side: undefined, seg: 32 });
}

/** X-shaped chromosome standing at the origin's height (centred). */
export function chromosome(s, { h = 1, name = 'accent', name2 = name } = {}) {
  const g = new THREE.Group();
  for (const [k, n] of [[1, name], [-1, name2]]) g.add(s.tube([[k * h * 0.2, h * 0.46, 0], [k * h * 0.13, h * 0.24, 0], [k * h * 0.065, 0.04 * h, 0], [k * h * 0.13, -h * 0.2, 0], [k * h * 0.22, -h * 0.5, 0]], h * 0.075, n), s.ball(h * 0.075, n, { at: [k * h * 0.2, h * 0.46, 0], seg: 16 }), s.ball(h * 0.075, n, { at: [k * h * 0.22, -h * 0.5, 0], seg: 16 }));
  g.add(s.ball(h * 0.085, 'ink', { seg: 14 }));
  return g;
}
