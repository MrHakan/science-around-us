// Houses, vehicles, furniture and weather. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';

const PI = Math.PI;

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
