// Laboratory, kitchen and electrical things. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';

const PI = Math.PI;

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
