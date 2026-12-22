// Atoms and molecules; water. The shapes of the molecules are in nature-molecules.js.
import * as THREE from '../../vendor/three.js';
import LARGER from './nature-molecules.js';

const PI = Math.PI;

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
  // Measured bond lengths and angles (NIST CCCBDB).
  SO2: { atoms: [['S', 0, 0.24, 0], ['O', -1.24, -0.48, 0], ['O', 1.24, -0.48, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  SO3: { atoms: [['S', 0, 0, 0], ...[0, 1, 2].map((i) => ['O', Math.sin(i * a120) * 1.42, Math.cos(i * a120) * 1.42, 0])], bonds: [[0, 1, 2], [0, 2, 2], [0, 3, 2]] },
  H2S: { atoms: [['S', 0, 0.1, 0], ['H', -0.96, -0.83, 0], ['H', 0.96, -0.83, 0]], bonds: [[0, 1], [0, 2]] },
  // Ions side by side, held by their charges: no stick between them.
  NaOH: { atoms: [['Na', -1.3, 0, 0], ['O', 1.0, 0, 0], ['H', 1.96, 0, 0]], bonds: [[1, 2]] },
  NaCl: { atoms: [['Na', -1.2, 0, 0], ['Cl', 1.2, 0, 0]], bonds: [] },
  ...LARGER,
};
MOLECULES.hexadecanoicAcid = MOLECULES.palmiticAcid;

/** Real size of atoms that touch without a bond (van der Waals radii, Å), for space-filling models. */
const ROOM = { H: 1.1, C: 1.7, N: 1.55, O: 1.52, F: 1.47, P: 1.8, S: 1.8, Cl: 1.75, Na: 2.27, K: 2.75, Mg: 1.73, Ca: 2.31, Li: 1.82, Si: 2.1, He: 1.4, Ne: 1.54 };
const Y = new THREE.Vector3(0, 1, 0);

/**
 * Ball-and-stick molecule. spec: a name from MOLECULES or { atoms, bonds }.
 *   fill: true     balls in their real size, no sticks
 *   colors: { O: 'blue', … }   other colours for some elements · bond: a colour for the sticks, or 'atoms': each half like its atom
 * .atoms[i] sits at atom i (up to 16 atoms: the ball itself, so it may move and be recoloured).
 */
export function molecule(s, spec, { size = 1, fill = false, colors = {}, bond = 'grey' } = {}) {
  const m = typeof spec === 'string' ? MOLECULES[spec] : spec;
  if (!m) throw new Error(`molecule: no "${spec}"; there are ${Object.keys(MOLECULES).join(', ')}`);
  const g = new THREE.Group(), looks = m.atoms.map(([el]) => { const [col, r] = ATOM[el] || ATOM.X; return [colors[el] || col, fill ? ROOM[el] || r * 4.4 : r]; });
  const at = m.atoms.map(([, x, y, z]) => new THREE.Vector3(x, y, z)), crowd = at.length > 16, soft = { rough: 0.36 };
  if (crowd) { // large molecules are drawn in one go
    const balls = s.many(new THREE.IcosahedronGeometry(1, s.low ? 2 : at.length > 30 ? 4 : 5), at.length, '#ffffff', soft);
    at.forEach((p, i) => balls.at(i, p.x, p.y, p.z, looks[i][1]).tint(i, looks[i][0])); balls.done(); g.add(balls.mesh);
    g.atoms = at.map((p) => { const o = new THREE.Object3D(); o.position.copy(p); g.add(o); return o; });
  } else g.atoms = at.map((p, i) => { const b = s.ball(looks[i][1], looks[i][0], { at: p.toArray(), seg: s.low ? 24 : 40, ...soft }); g.add(b); return b; });
  const sticks = [];
  if (!fill) for (const [i, j, order = 1] of m.bonds || []) {
    const a = at[i], b = at[j], d = b.clone().sub(a), side = sideways(m, at, i, j, d), r = order === 1 ? 0.085 : order === 2 ? 0.06 : 0.048, gap = order === 2 ? 0.18 : 0.145;
    for (let k = 0; k < order; k++) for (const half of bond === 'atoms' ? [0, 1] : [null]) {
      const mid = a.clone().addScaledVector(d, half === null ? 0.5 : 0.25 + half * 0.5).addScaledVector(side, (k - (order - 1) / 2) * gap);
      sticks.push({ mid, len: d.length() * (half === null ? 1 : 0.5), r, q: new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize()), col: half === null ? bond : looks[half ? j : i][0] });
    }
  }
  if (crowd && sticks.length) {
    const rods = s.many(new THREE.CylinderGeometry(1, 1, 1, s.low ? 8 : 16, 1, true), sticks.length, '#ffffff', soft);
    sticks.forEach((t, i) => rods.turn(i, t.mid.x, t.mid.y, t.mid.z, [t.r, t.len, t.r], t.q).tint(i, t.col)); rods.done(); g.add(rods.mesh);
  } else for (const t of sticks) { const st = s.cyl(t.r, t.len, t.col, { seg: s.low ? 12 : 20, r: 0, ...soft }); st.position.copy(t.mid); st.quaternion.copy(t.q); g.add(st); }
  g.scale.setScalar(size);
  return g;
}

/** Which way the sticks of a double bond lie side by side: in the plane of the atoms around it. */
function sideways(m, at, i, j, d) {
  for (const [a, b] of m.bonds) for (const [here, there] of [[a, b], [b, a]]) {
    if ((here !== i && here !== j) || there === i || there === j) continue;
    const n = at[there].clone().sub(at[here]).cross(d);
    if (n.length() > 0.2 * d.length()) return d.clone().cross(n).normalize();
  }
  const side = new THREE.Vector3(0, 0, 1).cross(d); // nothing beside it, as in O₂
  return side.lengthSq() > 1e-3 ? side.normalize() : side.set(1, 0, 0);
}

// ---------- water ----------

/**
 * Block of see-through water seen as a cutaway: w × d wide, from y = 0 down to −h. .set((x, z) => y)
 * shapes the surface (call it every frame for waves), .level(y) moves a flat surface. Things inside
 * stay visible. Draws last, so add solid objects freely. ripples: small moving wrinkles that catch the light, 0 for none.
 */
export function water(s, { w = 8, d = 5, h = 4, nx = 40, nz = 16, name = 'water', deep = 'deep', opacity = 0.42, ripples = 1 } = {}) {
  const g = new THREE.Group(), T = THREE.TSL, fine = !s.low, line = Math.min(0.06, Math.max(0.018, Math.min(w, d * 1.5) * 0.007)); // width of the bright edge
  const top = s.surface(nx, nz, w, d, name, { opacity: Math.min(0.9, opacity + 0.16), rough: 0.25, cast: false, receive: false });
  g.add(top);
  const mix = s.tone(name).lerp(s.tone(deep), 0.15), shine = s.tone(name).lerp(s.tone('white'), 0.75);
  if (fine) {
    const m = top.material = top.material.clone(), p = T.positionGeometry, t = s.calm ? T.float(0) : T.time, k = 9 / Math.min(4, Math.max(1.2, Math.min(w, d)));
    // Four sets of tiny waves that cross each other: only their slopes are needed.
    let lean = T.vec2(0, 0);
    for (const [dx, dz, f, speed, a] of [[0.92, 0.39, 1, 1.1, 0.5], [-0.55, 0.83, 1.7, 1.5, 0.34], [0.26, -0.97, 2.9, 2.1, 0.22], [-0.98, -0.2, 4.3, 2.6, 0.13]]) lean = lean.add(T.vec2(dx, dz).mul(T.cos(p.x.mul(dx).add(p.z.mul(dz)).mul(f * k).add(t.mul(speed)).add(p.x.mul(0.7).add(p.z.mul(1.1)).sin())).mul(a)));
    const n = T.normalize(T.normalGeometry.add(T.vec3(lean.x, 0, lean.y).mul(0.085 * ripples)));
    m.normalNode = T.transformNormalToView(n).mul(T.faceDirection); m.roughness = 0.12;
    const edge = T.min(T.float(w / 2).sub(T.abs(p.x)), T.float(d / 2).sub(T.abs(p.z))), rim = T.smoothstep(line, line * 0.35, edge), low = T.pow(T.float(1).sub(T.abs(T.dot(T.normalView, T.positionViewDirection))), 3);
    m.colorNode = T.mix(T.materialColor.mul(T.float(1).add(lean.x.add(lean.y).mul(0.07 * ripples))), T.color(shine), rim.mul(0.7));
    m.opacityNode = T.clamp(T.mix(T.materialOpacity, T.float(1), low.mul(0.45)).add(rim.mul(0.35)), 0, 1);
  }
  const skin = (m) => { // walls: clear near the surface, denser with depth, a bright line along the water's edge and the corners
    m.material = m.material.clone();
    const below = T.uv().x.sub(T.positionGeometry.y), depth = T.clamp(below.div(h), 0, 1), rim = T.max(T.smoothstep(line, line * 0.3, below), T.smoothstep(line * 0.6, line * 0.15, T.uv().y).mul(0.55));
    m.material.colorNode = T.mix(T.mix(T.materialColor, T.color(s.tone(deep)), depth.mul(0.28)), T.color(shine), rim.mul(0.8));
    m.material.opacityNode = T.clamp(T.materialOpacity.mul(T.mix(0.72, 1.22, depth)).add(rim.mul(0.4)), 0, 1);
    return m;
  };
  const walls = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([ax, az]) => {
    const n = ax ? nz : nx, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3));
    // uv: height of the surface above this point · distance to the nearer corner
    const side = ax ? d : w, uv = new Float32Array((n + 1) * 4), nrm = new Float32Array((n + 1) * 6), index = [];
    for (let i = 0; i <= n; i++) { for (const k of [0, 3]) nrm.set([ax, 0, az], i * 6 + k); uv[i * 4 + 1] = uv[i * 4 + 3] = Math.min(i, n - i) / n * side; if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(index);
    const m = s.mesh(geo, mix, { opacity: opacity * 0.62, side: 'double', plain: true });
    if (fine) skin(m);
    m.frustumCulled = false; g.add(m);
    return { m, ax, az, n };
  });
  g.add(s.plane(w, d, mix, { at: [0, -h, 0], opacity: opacity * 0.8, plain: true, side: 'double' }));
  g.traverse((o) => { o.renderOrder = 4; });
  top.renderOrder = 5;
  g.set = (fn) => {
    top.set(fn);
    for (const { m, ax, az, n } of walls) {
      const { position: p, uv } = m.geometry.attributes;
      for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5, x = ax ? (ax * w) / 2 : u * w, z = az ? (az * d) / 2 : u * d, y = fn(x, z);
        p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x, -h, z);
        if (fine) { uv.setX(i * 2, y); uv.setX(i * 2 + 1, y); }
      }
      p.needsUpdate = true; if (fine) uv.needsUpdate = true;
    }
    return g;
  };
  g.level = (y) => g.set(() => y);
  g.level(0);
  return g;
}
