// Ready-made models built from simple shapes, so every scene shares one look: small matte museum
// models on paper. Each function takes the sim's `s` and returns an Object3D that is not yet in the
// scene (use s.add). Sizes are in scene units; models stand on y = 0 unless noted.
import * as THREE from '../vendor/three.js';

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

// ---------- places and things ----------

export function house(s, { w = 1.6, h = 1, d = 1.2, wall = 'white', roof = 'brick', chimney = true, lit = false } = {}) {
  const g = new THREE.Group();
  g.add(s.box(w, h, d, wall, { at: [0, h / 2, 0] }), s.extrude([[-w * 0.58, 0], [w * 0.58, 0], [0, h * 0.7]], d * 1.12, roof, { at: [0, h, 0] }));
  const win = { glow: lit ? 0.9 : 0, rough: 0.4 };
  for (const x of [-w * 0.27, w * 0.27]) g.add(s.box(w * 0.18, h * 0.28, 0.03, lit ? 'yellow' : 'glass', { at: [x, h * 0.58, d / 2 + 0.01], ...win }));
  g.add(s.box(w * 0.17, h * 0.5, 0.03, 'darkwood', { at: [0, h * 0.25, d / 2 + 0.01] }));
  if (chimney) g.add(s.box(w * 0.12, h * 0.5, w * 0.12, 'brick', { at: [w * 0.28, h * 1.42, 0] }));
  return g;
}

/** Block of flats / skyscraper with window bands. */
export function tower(s, { w = 1, h = 3, d = 1, name = 'stone', floors = 8 } = {}) {
  const g = new THREE.Group();
  g.add(s.box(w, h, d, name, { at: [0, h / 2, 0] }));
  for (let i = 0; i < floors; i++) g.add(s.box(w * 1.01, (h / floors) * 0.42, d * 1.01, 'glass', { at: [0, (h / floors) * (i + 0.55), 0], cast: false, rough: 0.3 }));
  return g;
}

/** Puffy cloud centred on the origin, about `size` wide. */
export function cloud(s, { size = 1.6, name = 'white', opacity = 1, seed = 1 } = {}) {
  const g = new THREE.Group();
  const parts = [[0, 0, 0, 0.3], [0.26, -0.04, 0.04, 0.22], [-0.27, -0.05, 0, 0.22], [0.1, 0.12, -0.05, 0.22], [-0.12, 0.1, 0.06, 0.2], [0.42, -0.09, 0, 0.13], [-0.43, -0.1, 0.02, 0.12]];
  parts.forEach(([x, y, z, r], i) => g.add(s.blob(r, name, { bump: 0.1, seed: seed + i, seg: 4, at: [x, y, z], opacity, rough: 1, squash: [1, 0.82, 1] })));
  g.scale.setScalar(size);
  return g;
}

/** Cargo ship along x, waterline at y = 0. .hull is the painted hull. */
export function ship(s, { l = 4, hull = 'physics', deck = 'wood', cargo = true, seed = 3 } = {}) {
  const g = new THREE.Group(), k = l / 4;
  const side = (y, inset) => { const p = []; const L = 2 - inset, B = 0.42 - inset * 0.35; p.push([-L, -B * 0.8], [L * 0.62, -B], [L * 0.86, -B * 0.62], [L, 0], [L * 0.86, B * 0.62], [L * 0.62, B], [-L, B * 0.8]); return p; };
  const slab = (y, h, inset, name) => { const m = s.extrude(side(y, inset), h, name, { rot: [-PI / 2, 0, 0] }); m.position.y = y + h / 2; return m; };
  g.hull = slab(-0.02, 0.36, 0, hull);
  g.add(slab(-0.34, 0.32, 0.06, 'brick'), g.hull, slab(0.34, 0.03, 0.03, deck));
  g.add(s.box(0.42, 0.62, 0.62, 'white', { at: [-1.5, 0.66, 0] }), s.box(0.5, 0.12, 0.7, 'white', { at: [-1.48, 1.0, 0] }), s.box(0.44, 0.09, 0.64, 'glass', { at: [-1.46, 0.9, 0] }), s.cyl(0.1, 0.34, hull, { at: [-1.62, 1.2, 0] }));
  if (cargo) {
    const r = s.rng(seed), names = ['orange', 'teal', 'blue', 'red', 'yellow', 'grey'];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) for (let q = 0; q < 2; q++) if (q === 0 || r() > 0.35) g.add(s.box(0.38, 0.17, 0.2, r.pick(names), { at: [-0.95 + i * 0.41, 0.455 + q * 0.18, -0.22 + j * 0.22] }));
  }
  g.scale.setScalar(k);
  return g;
}

/** Sailing boat along x; .sail and .boom rotate about y. */
export function sailboat(s, { l = 2, hull = 'white', sail = 'white' } = {}) {
  const g = new THREE.Group(), k = l / 2;
  g.add(s.extrude([[-0.9, 0.18], [1.05, 0.22], [0.7, -0.08], [-0.75, -0.12]], 0.5, hull, { bevel: 0.06 }), s.box(1.3, 0.04, 0.4, 'wood', { at: [0, 0.24, 0] }), s.cyl(0.025, 2, 'darkwood', { at: [0.2, 1.2, 0], seg: 10 }), s.extrude([[-0.12, 0], [0.12, 0], [0.08, -0.5], [-0.08, -0.5]], 0.04, 'iron', { at: [0, -0.15, 0] }));
  const boom = new THREE.Group(); boom.position.set(0.2, 0.42, 0);
  boom.add(s.cyl(0.02, 1.05, 'darkwood', { at: [-0.52, 0, 0], rot: [0, 0, PI / 2], seg: 8 }));
  const shape = [[0, 0.04], [-1, 0.04], [-0.02, 1.65]];
  g.sail = s.extrude(shape, 0.015, sail, { side: 'double' });
  boom.add(g.sail);
  g.boom = boom;
  g.add(boom);
  g.scale.setScalar(k);
  return g;
}

/** Car along x, wheels on y = 0. .wheels rotate about z. */
export function car(s, { l = 2, name = 'accent' } = {}) {
  const g = new THREE.Group(), k = l / 2;
  g.body = new THREE.Group();
  g.body.add(s.box(1.9, 0.34, 0.8, name, { r: 0.1, at: [0, 0.38, 0] }), s.extrude([[-0.62, 0], [0.5, 0], [0.24, 0.34], [-0.42, 0.34]], 0.68, 'glass', { at: [-0.04, 0.54, 0], rough: 0.35 }), s.box(0.72, 0.05, 0.7, name, { r: 0.02, at: [-0.13, 0.89, 0] }));
  for (const z of [-0.26, 0.26]) g.body.add(s.ball(0.06, 'yellow', { at: [0.94, 0.42, z], seg: 12, glow: 0.3 }), s.box(0.03, 0.07, 0.13, 'red', { at: [-0.95, 0.42, z] }));
  g.wheels = [[0.58, 0.4], [0.58, -0.4], [-0.58, 0.4], [-0.58, -0.4]].map(([x, z]) => { const w = new THREE.Group(); w.position.set(x, 0.19, z); w.add(s.cyl(0.19, 0.13, 'black', { rot: [PI / 2, 0, 0], seg: 28 }), s.cyl(0.1, 0.14, 'steel', { rot: [PI / 2, 0, 0], seg: 6 })); return w; });
  g.add(g.body, ...g.wheels);
  g.roll = (d) => { g.wheels.forEach((w) => { w.rotation.z -= d / (0.19 * k); }); return g; };
  g.scale.setScalar(k);
  return g;
}

/** Airliner along x (nose +x), centred on the fuselage. */
export function plane(s, { l = 3, name = 'white', trim = 'accent' } = {}) {
  const g = new THREE.Group(), k = l / 3;
  g.add(s.capsule(0.2, 2.4, name, { rot: [0, 0, PI / 2] }), s.box(2.2, 0.03, 0.41, trim, { at: [0, 0.03, 0] }));
  const wing = [[0.35, 0], [-0.1, 0], [-0.55, 1.35], [-0.35, 1.35]];
  g.add(s.extrude(wing, 0.05, name, { rot: [PI / 2, 0, 0], at: [0.1, -0.07, 0.1] }), s.extrude(wing.map(([x, y]) => [x, -y]), 0.05, name, { rot: [PI / 2, 0, 0], at: [0.1, -0.07, -0.1] }));
  const tail = [[0.15, 0], [-0.12, 0], [-0.3, 0.5], [-0.18, 0.5]];
  g.add(s.extrude(tail, 0.04, name, { rot: [PI / 2, 0, 0], at: [-1.15, 0.04, 0.05] }), s.extrude(tail.map(([x, y]) => [x, -y]), 0.04, name, { rot: [PI / 2, 0, 0], at: [-1.15, 0.04, -0.05] }), s.extrude([[0.2, 0], [-0.15, 0], [-0.38, 0.6], [-0.2, 0.6]], 0.05, trim, { at: [-1.12, 0.1, 0] }));
  for (const z of [-0.52, 0.52]) g.add(s.capsule(0.075, 0.22, 'steel', { rot: [0, 0, PI / 2], at: [0.12, -0.2, z] }));
  g.scale.setScalar(k);
  return g;
}

export function rocket(s, { h = 2, name = 'white', trim = 'accent' } = {}) {
  const g = new THREE.Group(), k = h / 2;
  g.add(s.lathe([[0, 2], [0.09, 1.82], [0.2, 1.5], [0.24, 1.2], [0.24, 0.35], [0.17, 0.2], [0, 0.2]], name, { side: undefined }), s.cyl(0.245, 0.14, trim, { at: [0, 1.15, 0] }), s.cyl(0.15, 0.2, 'iron', { top: 0.09, at: [0, 0.12, 0] }));
  for (let i = 0; i < 3; i++) { const f = new THREE.Group(); f.rotation.y = (i * PI * 2) / 3; f.add(s.extrude([[0.22, 0.62], [0.52, 0.1], [0.52, -0.02], [0.2, 0.26]], 0.04, trim)); g.add(f); }
  g.scale.setScalar(k);
  return g;
}

export function table(s, { w = 4, d = 2, h = 0.12, y = 0, name = 'wood', legs = 0 } = {}) {
  const g = new THREE.Group();
  g.add(s.box(w, h, d, name, { r: 0.03, at: [0, y - h / 2, 0] }));
  if (legs) for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(s.box(0.12, legs, 0.12, name, { at: [x * (w / 2 - 0.15), y - h - legs / 2, z * (d / 2 - 0.15)] }));
  return g;
}

// ---------- lab ware and kitchen ----------

/**
 * Glass vessel with liquid. kind: 'beaker' | 'flask' | 'tube' | 'glass' | 'bottle'. .level(0–1) sets the
 * filling, .liquid is the liquid mesh (material.color to tint), .r and .h are the inner size.
 */
export function vessel(s, { kind = 'beaker', r = 0.6, h = 1.4, liquid = 'water', level = 0.6 } = {}) {
  const g = new THREE.Group();
  const P = {
    beaker: [[0, 0], [r * 0.94, 0], [r, 0.06], [r, h], [r * 1.05, h + 0.02]],
    glass: [[0, 0], [r * 0.78, 0], [r * 0.82, 0.05], [r, h]],
    tube: [[0, 0], [r * 0.5, r * 0.13], [r * 0.87, r * 0.5], [r, r], [r, h], [r * 1.1, h + 0.02]],
    flask: [[0, 0], [r * 0.95, 0], [r, 0.08], [r * 0.3, h * 0.68], [r * 0.3, h], [r * 0.36, h + 0.03]],
    bottle: [[0, 0], [r * 0.95, 0], [r, 0.06], [r, h * 0.6], [r * 0.38, h * 0.8], [r * 0.38, h]],
  }[kind];
  const at = (y) => { for (let i = 1; i < P.length; i++) if (P[i][1] >= y && P[i][1] > P[i - 1][1]) { const [r0, y0] = P[i - 1], [r1, y1] = P[i]; return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); } return P[P.length - 1][0]; };
  g.glass = s.lathe(P, 'glass', { opacity: 0.28, rough: 0.12, cast: false });
  g.r = r; g.h = h;
  g.level = (v) => {
    if (g.liquid) { g.liquid.geometry.dispose(); g.remove(g.liquid); }
    const top = Math.max(0.001, v * h), prof = [[0, 0.02]];
    for (let i = 0; i <= 16; i++) { const y = 0.02 + ((top - 0.02) * i) / 16; prof.push([Math.max(0.001, at(Math.max(0.021, y)) * 0.96), y]); }
    prof.push([0, top]);
    const mat = g.liquid?.material || s.mat(liquid, { opacity: 0.62, rough: 0.2, side: 'double' }).clone();
    g.liquid = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 48), mat);
    g.liquid.renderOrder = 1;
    g.liquid.visible = v > 0.002;
    g.add(g.liquid);
    g.top = top;
    return g;
  };
  g.level(level);
  g.glass.renderOrder = 2;
  g.add(g.glass);
  return g;
}

export function cup(s, { r = 0.45, h = 0.7, name = 'white', drink = 'brown', level = 0.82 } = {}) {
  const g = new THREE.Group();
  g.add(s.lathe([[0, 0], [r * 0.72, 0], [r * 0.8, 0.05], [r, h], [r * 0.93, h], [r * 0.74, 0.08], [0, 0.08]], name), s.ring(h * 0.28, 0.045, name, { at: [r * 1.05, h * 0.52, 0], arc: PI * 2 }));
  g.drink = s.disc(r * (0.76 + 0.17 * level), drink, { at: [0, h * level, 0], rough: 0.25 });
  g.add(g.drink);
  return g;
}

/** Cooking pot (cutaway: true shows the inside). .fill is the water. */
export function pot(s, { r = 0.8, h = 0.8, name = 'steel', level = 0.7, cutaway = false, liquid = 'water' } = {}) {
  const g = new THREE.Group(), arc = cutaway ? PI * 1.5 : PI * 2, from = cutaway ? PI * 0.5 : 0;
  g.add(s.lathe([[0, 0], [r * 0.95, 0], [r, 0.06], [r, h], [r * 0.94, h], [r * 0.94, 0.07], [0, 0.06]], name, { arc, from, rough: 0.45 }));
  for (const x of [-1, 1]) if (!cutaway || x < 0) g.add(s.ring(0.12, 0.03, 'black', { at: [x * (r + 0.06), h * 0.8, 0], rot: [PI / 2, 0, 0] }));
  g.fill = s.cyl(r * 0.93, h * level, liquid, { at: [0, 0.07 + (h * level) / 2, 0], opacity: 0.55, rough: 0.2 });
  g.add(g.fill);
  return g;
}

/** Flame at the origin: call .flicker(t, size) in update(). */
export function flame(s, { size = 1, inner = 'yellow', outer = 'orange' } = {}) {
  const g = new THREE.Group();
  const prof = [[0, 0], [0.12, 0.06], [0.17, 0.2], [0.13, 0.42], [0.05, 0.68], [0, 0.86]];
  const o = s.lathe(prof, outer, { opacity: 0.75, plain: true, side: undefined }), i = s.lathe(prof, inner, { opacity: 0.95, plain: true, side: undefined });
  i.scale.set(0.6, 0.62, 0.6);
  const halo = s.glow(outer, 1.7, { opacity: 0.35 }); halo.position.y = 0.35;
  g.add(o, i, halo);
  g.flicker = (t, k = 1) => {
    const f = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 17.3 + 1) * 0.05;
    o.scale.set(1 + Math.sin(t * 13) * 0.05, f, 1 + Math.cos(t * 12) * 0.05); o.rotation.z = Math.sin(t * 6) * 0.05; i.rotation.z = Math.sin(t * 7 + 1) * 0.06;
    g.scale.setScalar(Math.max(0.0001, size * k)); g.visible = k > 0.01;
    return g;
  };
  g.flicker(0);
  return g;
}

/** Thermometer standing at the origin; .set(0–1). */
export function thermometer(s, { h = 1.6, name = 'hot' } = {}) {
  const g = new THREE.Group(), r = h * 0.045;
  g.add(s.capsule(r, h * 0.86, 'glass', { opacity: 0.35, at: [0, h * 0.53, 0], rough: 0.1 }), s.ball(r * 1.7, name, { at: [0, r * 1.7, 0], seg: 20 }));
  const col = s.cyl(r * 0.55, 1, name, { seg: 14 });
  g.add(col);
  for (let i = 0; i <= 8; i++) g.add(s.box(r * (i % 2 ? 0.7 : 1.2), 0.008, 0.01, 'ink', { at: [r * 1.7, h * (0.16 + i * 0.095), 0], cast: false }));
  g.set = (v) => { const L = h * 0.08 + Math.max(0, Math.min(1, v)) * h * 0.78; col.scale.y = L; col.position.y = r * 1.7 + L / 2; return g; };
  g.set(0.4);
  return g;
}

// ---------- electricity and magnetism ----------

/** Battery along y, plus end up. */
export function battery(s, { h = 1, r = 0.24, name = 'ink', band = 'copper' } = {}) {
  const g = new THREE.Group();
  g.add(s.cyl(r, h * 0.66, name, { at: [0, h * 0.33, 0] }), s.cyl(r, h * 0.28, band, { at: [0, h * 0.8, 0] }), s.cyl(r * 0.38, h * 0.07, 'steel', { at: [0, h * 0.975, 0] }));
  return g;
}

/** Light bulb, screw base at the origin; .light(0–1). */
export function bulb(s, { size = 1, name = 'yellow' } = {}) {
  const g = new THREE.Group();
  const glass = s.lathe([[0.13, 0.26], [0.16, 0.36], [0.3, 0.62], [0.31, 0.78], [0.2, 0.96], [0, 1.02]], name, { opacity: 0.45, rough: 0.15, side: undefined });
  glass.material = glass.material.clone();
  const wire = s.tube([[-0.1, 0.5, 0], [-0.07, 0.7, 0], [0, 0.6, 0], [0.07, 0.7, 0], [0.1, 0.5, 0]], 0.012, 'warn');
  wire.material = wire.material.clone();
  const halo = s.glow('sun', 2.4, { opacity: 0 }); halo.position.y = 0.7;
  g.add(s.cyl(0.14, 0.26, 'steel', { at: [0, 0.13, 0] }), s.cyl(0.08, 0.06, 'black', { at: [0, 0, 0] }), glass, wire, halo);
  const dim = s.tone('glass'), lit = s.tone(name);
  g.light = (v) => { glass.material.color.lerpColors(dim, lit, Math.min(1, v * 1.5)); glass.material.opacity = 0.35 + 0.5 * v; glass.material.emissive.copy(lit); glass.material.emissiveIntensity = v * 0.9; wire.material.emissive.set('#ffb347'); wire.material.emissiveIntensity = v * 2; halo.material.opacity = v * 0.65; return g; };
  g.light(0);
  g.scale.setScalar(size);
  return g;
}

/** Bar magnet along x, centred: north red (+x), south blue. */
export function barMagnet(s, { l = 2, w = 0.45, h = 0.35 } = {}) {
  const g = new THREE.Group();
  g.add(s.box(l / 2, h, w, 'red', { at: [l / 4, 0, 0] }), s.box(l / 2, h, w, 'blue', { at: [-l / 4, 0, 0] }));
  return g;
}

/** Compass lying flat; .point(angle) turns the red end to that heading (radians, 0 = −z, clockwise). */
export function compass(s, { r = 0.5 } = {}) {
  const g = new THREE.Group();
  g.add(s.cyl(r, r * 0.22, 'gold', { at: [0, r * 0.11, 0] }), s.cyl(r * 0.88, 0.01, 'paper', { at: [0, r * 0.225, 0], cast: false }));
  const n = new THREE.Group(); n.position.y = r * 0.3;
  n.add(s.extrude([[-r * 0.1, 0], [r * 0.1, 0], [0, r * 0.72]], r * 0.05, 'red', { rot: [-PI / 2, 0, 0] }), s.extrude([[-r * 0.1, 0], [r * 0.1, 0], [0, -r * 0.72]], r * 0.05, 'steel', { rot: [-PI / 2, 0, 0] }), s.ball(r * 0.07, 'gold', { seg: 12 }));
  g.needle = n; g.add(n);
  g.point = (a) => { n.rotation.y = -a; return g; };
  return g;
}

/** Wire coil along x, centred. */
export function coil(s, { turns = 8, r = 0.5, l = 1.4, wire = 0.035, name = 'copper' } = {}) {
  const pts = [];
  for (let i = 0; i <= turns * 14; i++) { const a = (i / 14) * PI * 2; pts.push([-l / 2 + (l * i) / (turns * 14), Math.cos(a) * r, Math.sin(a) * r]); }
  return s.tube(pts, wire, name, { seg: turns * 26, rough: 0.45 });
}

// ---------- sky ----------

/** Glowing Sun. .halo is the glow sprite. */
export function sun(s, { r = 1, name = 'sun' } = {}) {
  const g = new THREE.Group();
  g.add(s.ball(r, name, { plain: true, seg: 48 }));
  g.halo = s.glow(name, r * 5, { opacity: 0.55 });
  g.add(g.halo);
  return g;
}

/** Earth texture (equirectangular) drawn from Natural Earth coastlines: needs `await earthReady()` before build, or call globe() and it paints itself when ready. */
let land = null;
export const landRings = async () => (land ??= (await import('../vendor/land.js')).default);
export function drawLand(ctx, w, h, rings) {
  ctx.beginPath();
  for (const ring of rings) {
    // Follow each coast across the date line instead of jumping to the other edge of the map.
    const pts = [];
    for (let i = 0, shift = 0; i < ring.length; i += 2) {
      if (i) { const d = ring[i] - ring[i - 2]; if (d > 1800) shift -= 3600; else if (d < -1800) shift += 3600; }
      pts.push([ring[i] + shift, ring[i + 1]]);
    }
    const [first, last] = [pts[0], pts.at(-1)];
    if (Math.abs(last[0] - first[0]) > 1800) pts.push([last[0], -900], [first[0], -900]); // Antarctica goes all the way round
    const lons = pts.map((p) => p[0]), min = Math.min(...lons), max = Math.max(...lons);
    for (const turn of [-3600, 0, 3600]) {
      if (max + turn < -1800 || min + turn > 1800) continue;
      pts.forEach(([lon, lat], i) => { const x = ((lon + turn) / 3600 + 0.5) * w, y = ((900 - lat) / 1800) * h; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.closePath();
    }
  }
}

/**
 * Earth globe centred on the origin, north up. Latitude/longitude → point: .at(lat, lon, height).
 * paint(ctx, w, h, rings) may draw extra things on the 2048 × 1024 map after land and ice.
 */
export function globe(s, { r = 1, ocean = 'water', ground = 'grass', grid = false, ice = true, paint } = {}) {
  const css = (n) => `#${s.tone(n).getHexString()}`;
  let rings = null;
  const texture = s.paint(2048, 1024, () => {});
  const redraw = () => {
    const el = texture.image, ctx = el.getContext('2d'), w = el.width, h = el.height;
    ctx.fillStyle = css(ocean); ctx.fillRect(0, 0, w, h);
    if (rings) { drawLand(ctx, w, h, rings); ctx.fillStyle = css(ground); ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(40,40,30,.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (ice && rings) { ctx.save(); drawLand(ctx, w, h, rings); ctx.clip('evenodd'); ctx.fillStyle = css('white'); ctx.fillRect(0, h * 0.86, w, h); ctx.beginPath(); ctx.ellipse(w * 0.385, h * 0.09, w * 0.05, h * 0.09, 0, 0, 7); ctx.fill(); ctx.restore(); }
    if (grid) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; for (let i = 0; i <= 24; i++) { ctx.beginPath(); ctx.moveTo((w * i) / 24, 0); ctx.lineTo((w * i) / 24, h); ctx.stroke(); } for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, (h * i) / 12); ctx.lineTo(w, (h * i) / 12); ctx.stroke(); } }
    paint?.(ctx, w, h, rings);
    texture.needsUpdate = true;
  };
  redraw();
  landRings().then((x) => { rings = x; redraw(); s.lab.redraw(); });
  const g = new THREE.Group();
  g.ball = s.textured(new THREE.SphereGeometry(r, 64, 40), texture, { rough: 0.85 });
  g.add(g.ball);
  g.redraw = redraw; g.texture = texture;
  g.at = (lat, lon, height = 0) => latLon(lat, lon, r + height);
  return g;
}
/** Point on a sphere of radius r in the globe's own frame (north = +y, 0° lon = +x, 90°E = −z). */
export function latLon(lat, lon, r = 1) {
  const a = (lat * PI) / 180, o = (lon * PI) / 180;
  return new THREE.Vector3(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o));
}

/** Moon with maria and craters. The dark "face" looks along +z. */
export function moon(s, { r = 0.3, seed = 4 } = {}) {
  const rand = s.rng(seed);
  const tex = s.paint(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfccc4'; ctx.fillRect(0, 0, w, h);
    const spot = (x, y, a, col) => { const g = ctx.createRadialGradient(x, y, 0, x, y, a); g.addColorStop(0, col); g.addColorStop(0.7, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, a, 0, 7); ctx.fill(); };
    for (const [x, y, a] of [[0.2, 0.36, 60], [0.27, 0.34, 44], [0.3, 0.44, 40], [0.17, 0.5, 66], [0.33, 0.4, 26], [0.24, 0.58, 34]]) spot(x * w, y * h, a, 'rgba(120,118,115,.75)');
    for (let i = 0; i < 260; i++) { const x = rand() * w, y = rand.range(0.06, 0.94) * h, a = 2 + rand() ** 4 * 16; spot(x, y, a, 'rgba(150,147,140,.55)'); spot(x - a * 0.2, y - a * 0.2, a * 0.6, 'rgba(228,225,216,.5)'); }
  });
  return s.textured(new THREE.SphereGeometry(r, 48, 32), tex, { rough: 1 });
}

/** Star background for mood 'night'. */
export function starfield(s, { n = 900, r = 60, seed = 9, size = 0.12 } = {}) {
  const rand = s.rng(seed);
  const m = s.many(new THREE.OctahedronGeometry(1, 0), n, '#ffffff', { plain: true, cast: false, receive: false });
  const tints = ['#ffffff', '#cfe0ff', '#fff0d2', '#ffd9b8'].map((x) => new THREE.Color(x));
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(r);
    m.at(i, v.x, v.y, v.z, size * (0.25 + rand() ** 3)).tint(i, rand.pick(tints).clone().multiplyScalar(rand.range(0.35, 1)));
  }
  m.done();
  return m.mesh;
}

// ---------- molecules ----------

/** Element colours close to the usual convention, tuned for both themes. */
export const ATOM = {
  H: ['#f4f1ea', 0.23], C: ['#4a4a4c', 0.34], O: ['#cc3f33', 0.32], N: ['#3f66c4', 0.32], S: ['#dcb52e', 0.4], P: ['#e08a2e', 0.4], Cl: ['#4fa35a', 0.4], F: ['#8cc56a', 0.28],
  Na: ['#8a63c7', 0.4], K: ['#7a54b5', 0.46], Ca: ['#6aa26a', 0.46], Mg: ['#58a08c', 0.42], Fe: ['#c06a2f', 0.42], Cu: ['#c57848', 0.42], Zn: ['#8d99ad', 0.42], Al: ['#a3adb5', 0.42], Si: ['#c9a574', 0.4], Li: ['#b063b8', 0.36], Au: ['#d9a93a', 0.44], Ag: ['#b9c4c9', 0.44], He: ['#bfe3e8', 0.26], Ne: ['#e58ba3', 0.3], X: ['#8d8a84', 0.36],
};
const a120 = PI * 2 / 3;
/** Shapes in units of about 1 Å: atoms [symbol, x, y, z], bonds [i, j, order]. */
export const MOLECULES = {
  H2: { atoms: [['H', -0.37, 0, 0], ['H', 0.37, 0, 0]], bonds: [[0, 1]] },
  O2: { atoms: [['O', -0.6, 0, 0], ['O', 0.6, 0, 0]], bonds: [[0, 1, 2]] },
  N2: { atoms: [['N', -0.55, 0, 0], ['N', 0.55, 0, 0]], bonds: [[0, 1, 3]] },
  Cl2: { atoms: [['Cl', -0.99, 0, 0], ['Cl', 0.99, 0, 0]], bonds: [[0, 1]] },
  HCl: { atoms: [['H', -0.75, 0, 0], ['Cl', 0.5, 0, 0]], bonds: [[0, 1]] },
  CO: { atoms: [['C', -0.56, 0, 0], ['O', 0.56, 0, 0]], bonds: [[0, 1, 3]] },
  NO: { atoms: [['N', -0.57, 0, 0], ['O', 0.57, 0, 0]], bonds: [[0, 1, 2]] },
  CO2: { atoms: [['C', 0, 0, 0], ['O', -1.16, 0, 0], ['O', 1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  H2O: { atoms: [['O', 0, 0.06, 0], ['H', -0.76, -0.52, 0], ['H', 0.76, -0.52, 0]], bonds: [[0, 1], [0, 2]] },
  O3: { atoms: [['O', 0, 0.4, 0], ['O', -1.08, -0.25, 0], ['O', 1.08, -0.25, 0]], bonds: [[0, 1, 2], [0, 2]] },
  NO2: { atoms: [['N', 0, 0.3, 0], ['O', -1.1, -0.2, 0], ['O', 1.1, -0.2, 0]], bonds: [[0, 1, 2], [0, 2]] },
  NH3: { atoms: [['N', 0, 0.12, 0], ...[0, 1, 2].map((i) => ['H', Math.cos(i * a120) * 0.94, -0.26, Math.sin(i * a120) * 0.94])], bonds: [[0, 1], [0, 2], [0, 3]] },
  CH4: { atoms: [['C', 0, 0, 0], ['H', 0, 1.09, 0], ...[0, 1, 2].map((i) => ['H', Math.cos(i * a120) * 1.03, -0.36, Math.sin(i * a120) * 1.03])], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
};
/** Ball-and-stick molecule. spec: a name above or { atoms, bonds }. fill: true draws space-filling balls. */
export function molecule(s, spec, { size = 1, fill = false } = {}) {
  const m = typeof spec === 'string' ? MOLECULES[spec] : spec;
  const g = new THREE.Group();
  g.atoms = m.atoms.map(([el, x, y, z]) => { const [col, r] = ATOM[el] || ATOM.X; const b = s.ball(r * (fill ? 2.6 : 1), col, { at: [x, y, z], seg: 24, rough: 0.5 }); g.add(b); return b; });
  if (!fill) for (const [i, j, order = 1] of m.bonds || []) {
    const a = g.atoms[i].position, b = g.atoms[j].position, d = b.clone().sub(a), len = d.length();
    const side = new THREE.Vector3(0, 0, 1).cross(d).normalize(); if (side.lengthSq() < 0.5) side.set(1, 0, 0);
    for (let k = 0; k < order; k++) {
      const st = s.cyl(order > 1 ? 0.05 : 0.085, len, 'grey', { seg: 12 });
      st.position.copy(a).addScaledVector(d, 0.5).addScaledVector(side, (k - (order - 1) / 2) * 0.17);
      st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      g.add(st);
    }
  }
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

// ---------- water ----------

/**
 * Block of see-through water seen as a cutaway: w × d wide, from y = 0 down to −h. .set((x, z) => y)
 * shapes the surface (call it every frame for waves), .level(y) moves a flat surface. Things inside
 * stay visible. Draws last, so add solid objects freely.
 */
export function water(s, { w = 8, d = 5, h = 4, nx = 40, nz = 16, name = 'water', deep = 'deep', opacity = 0.42 } = {}) {
  const g = new THREE.Group();
  const top = s.surface(nx, nz, w, d, name, { opacity: Math.min(0.9, opacity + 0.16), rough: 0.25, cast: false, receive: false });
  g.add(top);
  const mix = s.tone(name).lerp(s.tone(deep), 0.15);
  const walls = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([ax, az]) => {
    const n = ax ? nz : nx, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3));
    const nrm = new Float32Array((n + 1) * 6), index = [];
    for (let i = 0; i <= n; i++) { for (const k of [0, 3]) nrm.set([ax, 0, az], i * 6 + k); if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setIndex(index);
    const m = s.mesh(geo, mix, { opacity: opacity * 0.62, side: 'double', plain: true });
    m.frustumCulled = false; g.add(m);
    return { m, ax, az, n };
  });
  g.add(s.plane(w, d, mix, { at: [0, -h, 0], opacity: opacity * 0.8, plain: true, side: 'double' }));
  g.traverse((o) => { o.renderOrder = 4; });
  top.renderOrder = 5;
  g.set = (fn) => {
    top.set(fn);
    for (const { m, ax, az, n } of walls) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5, x = ax ? (ax * w) / 2 : u * w, z = az ? (az * d) / 2 : u * d;
        p.setXYZ(i * 2, x, fn(x, z), z); p.setXYZ(i * 2 + 1, x, -h, z);
      }
      p.needsUpdate = true;
    }
    return g;
  };
  g.level = (y) => g.set(() => y);
  g.level(0);
  return g;
}
