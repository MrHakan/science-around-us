// Aircraft, rocket and satellite. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';
import { baked, mix, model, net, smooth, soften } from './places-kit.js';

const PI = Math.PI, TAU = PI * 2;
/** Half thickness of a wing section at c (0 = front edge … 1 = back edge), for a chord of 1 and 12 % thickness. */
const foil = (c) => 0.6 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4);

/**
 * Wing from root to tip: at(t) → { x: front edge, y, z, chord, thick (1 = 12 %), up: [y, z] direction of its thickness }.
 * The section is closed and smooth, with a round front edge.
 */
function wing(k, at, name, { n = 16, m = 24, camber = 0.02, turn = true, ...o } = {}) {
  if (k.low) { n = Math.ceil(n / 3); m = 10; }
  const S = net(n, m, (u, v) => { const { x, y, z, chord, thick = 1, up = [1, 0] } = at(u), a = v * TAU, c = (1 - Math.cos(a)) / 2, h = (Math.sin(a) >= 0 ? 1 : -1) * foil(c) * thick * chord + camber * chord * Math.sin(PI * c); return [x - c * chord, y + h * up[0], z + h * up[1]]; }, { wrap: true, turn });
  k.put(S.piece(), name, o); const e = at(1); // closed tip
  k.skin(m / 2, 1, (u, v) => { const c = (1 - Math.cos(u * PI)) / 2, h = foil(c) * (e.thick || 1) * e.chord * (v ? -1 : 1) + camber * e.chord * Math.sin(PI * c), up = e.up || [1, 0]; return [e.x - c * e.chord, e.y + h * up[0], e.z + h * up[1]]; }, name, { ...o, side: 'double' });
  return S;
}

/** Airliner along x (nose +x), centred on the fuselage. gear: true lets the wheels down; .spin(angle) turns the fans. */
export function plane(s, { l = 3, name = 'white', trim = 'accent', gear = false } = {}) {
  const g = new THREE.Group(), R = 0.168;
  g.add(...baked(s, ['plane', name, trim, gear], (k) => {
    const gloss = { rough: 0.32 }, glass = k.tone('glass').lerp(k.tone('night'), 0.85), nu = k.low ? 22 : 72, nv = k.low ? 14 : 44;
    const rad = (x) => (x > 0.92 ? R * Math.max(0, 1 - ((x - 0.92) / 0.5) ** 2.1) ** 0.62 : x < -0.55 ? R * (1 - 0.86 * ((-0.55 - x) / 0.87) ** 1.75) : R), mid = (x) => (x > 0.92 ? -0.045 * ((x - 0.92) / 0.5) ** 1.8 : x < -0.55 ? 0.105 * ((-0.55 - x) / 0.87) ** 1.6 : 0);
    const X = (u) => (u < 0.7 ? mix(-1.42, 0.92, u / 0.7) : 0.92 + 0.5 * Math.sin(((u - 0.7) / 0.3) * PI / 2)), U = (x) => (x < 0.92 ? ((x + 1.42) / 2.34) * 0.7 : 0.7 + (Math.asin((x - 0.92) / 0.5) / (PI / 2)) * 0.3) * nu;
    // The seam runs along the belly; v = 0.5 is the back.
    const S = net(nu, nv, (u, v) => { const x = X(u), a = v * TAU - PI / 2, r = rad(x); return [x, mid(x) + Math.sin(a) * r * 1.03, -Math.cos(a) * r]; }, { wrap: true, turn: true });
    k.put(S.piece(), name, gloss); const V = (a) => ((a + PI / 2) / TAU) * nv; // a: angle over the horizon
    k.ball(rad(-1.42), 'iron', { at: [-1.42, mid(-1.42), 0], scale: [0.6, 1.03, 1], seg: 12 });
    for (const sd of [0, 1]) {
      const side = (a) => (sd ? V(PI - a) : V(a)); // both sides of the hull
      // Line under the windows that widens into the painted tail.
      const line = (u, v) => { const x = mix(-1.36, 1.2, u), w = smooth(-0.75, -1.3, x); return [U(x), side(mix(-0.09 - 0.22 * w, 0.0 + 1.5 * w, v) + 0.02 * smooth(0.9, 1.2, x))]; };
      k.put(S.patch(k.low ? 16 : 56, k.low ? 3 : 10, (u, v) => line(u, sd ? 1 - v : v), 0.0014), trim, gloss);
      const n = k.low ? 0 : 46; for (let i = 0; i < n; i++) { const x = mix(-0.98, 1.0, i / (n - 1)); if (Math.abs(x + 0.02) < 0.02) continue; k.put(S.patch(1, 2, (u, v) => [U(x + (u - 0.5) * 0.017), side(0.235 + ((sd ? 1 - v : v) - 0.5) * 0.15)], 0.0018), glass, { rough: 0.1, cast: false }); }
      if (k.low) k.put(S.patch(12, 1, (u, v) => [U(mix(-0.98, 1.0, u)), side(0.2 + (sd ? 1 - v : v) * 0.1)], 0.0016), glass, { rough: 0.1 });
      else for (const x of [1.075, -1.06]) { const c = [[0, -0.12], [0, 0.2], [0, 0.52], [0.045, 0.52], [0.045, 0.2], [0.045, -0.12]].map(([dx, a]) => S.spot(U(x + dx - 0.022), side(a), 0.0008).at); k.pipe([...c, c[0]], 0.0016, 'grey', { seg: 40, sides: 4, tension: 0.05, cast: false }); }
      // Cockpit: three panes on each side.
      const edge = (a) => 1.278 - 0.15 * Math.max(0, 1.54 - a) ** 1.4; for (const [a0, a1, d] of [[1.13, 1.545, 0.08], [0.73, 1.08, 0.078], [0.43, 0.68, 0.068]]) k.put(S.patch(4, 4, (u, v) => { const a = mix(a0, a1, sd ? 1 - v : v); return [U(edge(a) - d * (1 - u)), side(a)]; }, 0.002), glass, { rough: 0.06, cast: false });
    }
    // Wing box under the belly.
    k.skin(k.low ? 8 : 24, k.low ? 6 : 14, (u, v) => { const x = mix(-0.5, 0.6, u), e = Math.sin(PI * u) ** 0.6, a = PI + v * PI; return [x, -0.06 + Math.sin(a) * 0.135 * e, -Math.cos(a) * 0.17 * e * -1]; }, name, { ...gloss, side: 'double' });
    for (const sd of [1, -1]) k.group({ scale: [1, 1, sd] }, () => {
      const lead = (z) => 0.47 - (z - 0.1) * 0.53, back = (z) => (z < 0.52 ? -0.215 + (z - 0.1) * 0.02 : -0.2066 - (z - 0.52) * 0.265), y = (z) => -0.105 + (z - 0.1) * 0.085 + 0.02 * z * z;
      wing(k, (t) => { const z = mix(0.1, 1.38, t); return { x: lead(z), y: y(z), z, chord: lead(z) - back(z), thick: mix(1.15, 0.85, t) }; }, name, { n: 18, m: 28, ...gloss });
      wing(k, (t) => { const a = t * 1.25, z = 1.38 + 0.075 * Math.sin(a), q = 0.075 * (1 - Math.cos(a)) + (t > 0.4 ? (t - 0.4) * 0.16 : 0); return { x: lead(1.38) - 0.1 * t - 0.04 * t * t, y: y(1.38) + q, z: z + 0.012 * t, chord: mix(lead(1.38) - back(1.38), 0.075, t), thick: 0.75, up: [Math.cos(a), -Math.sin(a)] }; }, trim, { n: 10, m: 20, ...gloss });
      if (!k.low) { // gaps of the flaps and ailerons, slats, fairings of the flap tracks
        const across = (z0, z1, c) => k.pipe([0, 0.33, 0.66, 1].map((q) => { const z = mix(z0, z1, q), ch = lead(z) - back(z); return [lead(z) - c * ch, y(z) + foil(c) * ch * mix(1.15, 0.85, (z - 0.1) / 1.28) + 0.02 * ch * Math.sin(PI * c) + 0.0002, z]; }), 0.0016, 'grey', { seg: 8, sides: 4, cast: false }), along = (z, a, b) => k.pipe([a, (a + b) / 2, b].map((c) => { const ch = lead(z) - back(z); return [lead(z) - c * ch, y(z) + foil(c) * ch * mix(1.15, 0.85, (z - 0.1) / 1.28) + 0.02 * ch * Math.sin(PI * c) + 0.0002, z]; }), 0.0016, 'grey', { seg: 6, sides: 4, cast: false });
        across(0.2, 0.5, 0.74); across(0.54, 1.0, 0.72); across(1.04, 1.32, 0.74); across(0.22, 1.34, 0.13); for (const [z, a, b] of [[0.2, 0.74, 0.995], [0.5, 0.74, 0.995], [0.54, 0.72, 0.99], [1.0, 0.72, 0.99], [1.04, 0.74, 0.99], [1.32, 0.74, 0.99]]) along(z, a, b);
        for (const z of [0.34, 0.68, 0.94]) k.ball(1, name, { at: [back(z) + 0.03, y(z) - 0.016, z], scale: [0.09, 0.014, 0.012], seg: 12, ...gloss });
      }
      // Engine: cowling with a bright lip, core, pylon.
      k.group({ at: [0.42, -0.232, 0.5], rot: [0, 0, PI / 2] }, () => { const seg = k.low ? 14 : 36; k.turn([[0.056, -0.075], [0.068, -0.088], [0.078, -0.085], [0.0845, -0.07]], 'steel', { seg, crease: 2, rough: 0.2 }); k.turn([[0.0845, -0.07], [0.0925, -0.02], [0.0925, 0.06], [0.083, 0.15], [0.074, 0.18], [0.071, 0.18]], trim, { seg, crease: 1, ...gloss }); k.turn([[0.071, 0.18], [0.074, 0.09], [0.076, 0.0], [0.066, -0.05], [0.056, -0.075]], 'iron', { seg, crease: 2, side: 'double', cast: false }); k.turn([[0.055, 0.1], [0.057, 0.16], [0.046, 0.235], [0.042, 0.235]], 'steel', { seg, crease: 1 }); k.turn([[0.034, 0.2], [0.03, 0.25], [0.008, 0.3], [0, 0.302]], 'iron', { seg, crease: 1 }); });
      k.prism(soften([[0.36, -0.15], [0.44, -0.143], [0.3, -0.085], [0.0, -0.075], [0.05, -0.14], [0.22, -0.16]], 0.01, 2), 0.022, name, { at: [0, 0, 0.5], r: 0.006, ...gloss });
      // Tailplane.
      wing(k, (t) => { const z = mix(0.02, 0.53, t); return { x: -1.03 - z * 0.62, y: 0.115 + z * 0.09, z, chord: mix(0.3, 0.115, t), thick: 0.85 }; }, name, { n: 10, m: 20, camber: 0, ...gloss });
    });
    // Fin.
    wing(k, (t) => { const y = mix(0.1, 0.68, t); return { x: -0.92 - (y - 0.1) * 0.78 + 0.13 * smooth(0.12, 0, t), y, z: 0, chord: mix(0.42, 0.17, t) + 0.13 * smooth(0.12, 0, t), thick: 0.85, up: [0, 1] }; }, trim, { n: 14, m: 24, camber: 0, turn: false, ...gloss });
    if (!k.low) { k.rod([-1.247, 0.17, 0.0105], [-1.455, 0.655, 0.004], 0.0015, 'grey', { sides: 4 }); k.rod([-1.247, 0.17, -0.0105], [-1.455, 0.655, -0.004], 0.0015, 'grey', { sides: 4 }); for (const x of [0.6, -0.2]) k.prism([[0, 0], [0.03, 0], [0, 0.03], [-0.012, 0.03]], 0.004, name, { at: [x, R * 1.02, 0] }); }
    if (gear) for (const [x, z, h] of [[1.0, 0, -0.17], [-0.12, 0.26, -0.13], [-0.12, -0.26, -0.13]]) { k.rod([x, h, z], [x, -0.36, z], 0.011, 'steel', { sides: 10 }); k.rod([x + 0.09, h + 0.01, z], [x, -0.29, z], 0.006, 'steel'); for (const q of [-0.026, 0.026]) { k.turn([[0.022, -0.012], [0.04, -0.013], [0.045, -0.007], [0.045, 0.007], [0.04, 0.013], [0.022, 0.012]], 'black', { at: [x, -0.36, z + q], rot: [PI / 2, 0, 0], seg: 22 }); k.cyl(0.022, 0.02, 'steel', { at: [x, -0.36, z + q], rot: [PI / 2, 0, 0], seg: 14 }); } }
  }));
  const fans = [0.5, -0.5].map((z) => { const f = new THREE.Group(); f.position.set(0.445, -0.232, z); f.add(...baked(s, 'plane fan', (k) => { k.turn([[0, -0.052], [0.012, -0.03], [0.02, 0], [0.02, 0.02], [0, 0.02]], 'iron', { rot: [0, 0, PI / 2], seg: 16, crease: 1.5 }); const n = k.low ? 8 : 22; for (let i = 0; i < n; i++) k.group({ rot: [(i / n) * TAU, 0, 0] }, () => k.skin(3, 1, (u, v) => { const r = mix(0.018, 0.073, u), a = (v - 0.5) * mix(0.3, 0.3, u); return [(v - 0.5) * 0.026, Math.cos(a) * r, Math.sin(a) * r]; }, 'steel', { side: 'double', cast: false })); k.cyl(0.074, 0.002, 'black', { at: [-0.02, 0, 0], rot: [0, 0, PI / 2], seg: 24, cast: false }); })); g.add(f); return f; });
  g.fans = fans; g.spin = (a) => { fans.forEach((f) => { f.rotation.x = a; }); return g; };
  g.scale.setScalar(l / 3);
  return g;
}

/** Two-stage rocket standing on y = 0 (its engine bells), h high. */
export function rocket(s, { h = 2, name = 'white', trim = 'accent' } = {}) {
  const g = model(s, ['rocket', name, trim], (k) => {
    const seg = k.low ? 18 : 48, R = 0.17, gloss = { rough: 0.35 }, turn = (p, c, o = {}) => k.turn(p, c, { seg, ...gloss, ...o });
    // First stage: engine skirt, two tanks with a ring between them; dark ring; second stage; fairing.
    turn([[0.15, 0.17], [0.185, 0.17], [0.185, 0.2], [R, 0.3]], 'black', { rough: 0.6 }); turn([[R, 0.3], [R, 1.13]], name); turn([[R, 1.13], [R, 1.25]], 'black', { rough: 0.6 }); turn([[R, 1.25], [R, 1.45], [0.19, 1.49]], name);
    turn([[0.19, 1.49], ...Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * PI / 2; return [i === 16 ? 0 : 0.19 * Math.cos(a) ** 1.12, 1.64 + 0.36 * Math.sin(a)]; })], name, { crease: 2 });
    for (const [y, hh, c, r2] of [[1.09, 0.035, trim, R + 0.0015], [1.29, 0.05, trim, R + 0.0015], [1.62, 0.02, trim, 0.1915]]) turn([[r2, y], [r2, y + hh]], c);
    turn([[0.19, 1.485], [0.194, 1.488], [0.194, 1.496], [0.19, 1.499]], 'grey');
    if (!k.low) for (const y of [0.31, 0.46, 0.62, 0.7, 0.86, 1.02, 1.13, 1.25, 1.43]) turn([[R, y - 0.003], [R + 0.003, y - 0.002], [R + 0.003, y + 0.002], [R, y + 0.003]], 'grey', { shade: 1.1 });
    // Black and white quarters on the ring between the tanks show how it rolls.
    for (let i = 0; i < 4; i++) k.put(net(k.low ? 3 : 8, 1, (u, v) => { const a = (i + u * 0.5) * PI / 2; return [Math.sin(a) * (R + 0.001), 0.625 + v * 0.07, Math.cos(a) * (R + 0.001)]; }).piece(), 'black', gloss);
    // Fins with a thin wedge section, cable duct, small thrusters, hatch.
    for (let i = 0; i < 4; i++) k.group({ rot: [0, PI / 4 + (i * PI) / 2, 0] }, () => { k.prism([[0.16, 0.47], [0.3, 0.24], [0.33, 0.13], [0.33, 0.07], [0.182, 0.17], [0.16, 0.2]], 0.014, trim, { r: 0.005, ...gloss }); });
    if (!k.low) {
      for (const a of [0, PI]) k.group({ rot: [0, a, 0] }, () => { k.box(0.022, 0.8, 0.014, name, { at: [0, 0.71, R + 0.004], r: 0.004, shade: 0.92 }); k.box(0.016, 0.18, 0.012, name, { at: [0, 1.35, R + 0.003], r: 0.004, shade: 0.92 }); }); for (const a of [0.9, 0.9 + PI]) k.group({ rot: [0, a, 0] }, () => { k.box(0.04, 0.03, 0.016, 'grey', { at: [0, 1.4, R + 0.004], r: 0.004 }); for (const q of [-0.012, 0.012]) k.cyl(0.005, 0.014, 'iron', { top: 0.007, at: [q, 1.38, R + 0.008], seg: 8 }); });
      k.box(0.05, 0.075, 0.004, 'grey', { at: [Math.sin(0.55) * R, 0.38, Math.cos(0.55) * R], rot: [0, 0.55, 0], r: 0.002, shade: 1.2 }); for (const a of [0.78, 0.78 + PI]) k.group({ rot: [0, a, 0] }, () => k.box(0.004, 0.42, 0.003, 'grey', { at: [0, 1.72, 0.0], r: 0 }));
    }
    // Engine bells: one in the middle, four around it.
    const bell = [[0.012, 0.19], [0.016, 0.165], [0.012, 0.15], [0.022, 0.125], [0.034, 0.09], [0.044, 0.045], [0.05, 0.0], [0.047, 0.0], [0.04, 0.045], [0.03, 0.09], [0.014, 0.13]], spots = [[0, 0], ...[0, 1, 2, 3].map((i) => [Math.cos(i * PI / 2) * 0.103, Math.sin(i * PI / 2) * 0.103])];
    for (const [x, z] of spots) { k.turn(bell, 'iron', { at: [x, 0, z], seg: k.low ? 10 : 24, crease: 0.9, side: 'double' }); if (!k.low) for (const [y, r] of [[0.03, 0.0475], [0.06, 0.0415], [0.09, 0.0345]]) k.turn([[r, y - 0.002], [r + 0.002, y], [r, y + 0.002]], 'copper', { at: [x, 0, z], seg: 24 }); }
    k.cyl(0.15, 0.02, 'iron', { at: [0, 0.18, 0], seg });
  });
  g.scale.setScalar(h / 2);
  return g;
}

/** Satellite with two solar wings along x, w from tip to tip, centred on its body; the dish looks down (−y). .panels(angle) turns the wings to the sun. */
export function satellite(s, { w = 3, panel = 'blue' } = {}) {
  const g = new THREE.Group();
  g.add(...baked(s, 'satellite', (k) => {
    // Body wrapped in crinkled gold foil.
    const H = 0.27, n = k.low ? 4 : 16; const wob = (a, b, c) => Math.sin(a * 61 + c * 7) * Math.sin(b * 53 + c * 3) + 0.6 * Math.sin((a + b) * 37 + c * 11);
    for (let f = 0; f < 4; f++) k.group({ rot: [0, (f * PI) / 2, 0] }, () => k.skin(n, n + 4, (u, v) => { const a = (u - 0.5) * 2, b = (v - 0.5) * 2, e = (1 - a ** 6) * (1 - b ** 6); return [a * 0.24, b * H, 0.24 + 0.0045 * wob(a * 0.24, b * H, f) * e]; }, 'gold', { rough: 0.35 })); k.box(0.49, 0.02, 0.49, 'white', { at: [0, H, 0], r: 0.005 }); k.box(0.49, 0.02, 0.49, 'white', { at: [0, -H, 0], r: 0.005 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.018, H * 2, 0.018, 'white', { at: [x * 0.24, 0, z * 0.24], r: 0.004 });
    k.box(0.26, 0.2, 0.012, 'white', { at: [0.05, 0.08, 0.25], r: 0.003, rough: 0.2 }); k.box(0.16, 0.12, 0.05, 'black', { at: [-0.12, -0.15, 0.25], r: 0.008 }); k.cyl(0.045, 0.09, 'steel', { at: [0.1, -0.15, 0.27], rot: [PI / 2, 0, 0], seg: 24 }); k.cyl(0.034, 0.01, 'black', { at: [0.1, -0.15, 0.318], rot: [PI / 2, 0, 0], seg: 24, rough: 0.05 });
    // Dish on a tripod with its horn, small antennas, thrusters.
    k.group({ at: [0, -H - 0.09, 0] }, () => { const dish = Array.from({ length: 10 }, (_, i) => { const r = (i / 9) * 0.27; return [r, -r * r * 1.35]; }); k.turn(dish.map(([a, b]) => [a, b]), 'white', { seg: k.low ? 18 : 48, crease: 2, side: 'double', rough: 0.5 }); k.turn([[0.268, -0.096], [0.274, -0.1], [0.27, -0.104], [0.264, -0.1], [0.268, -0.096]], 'grey', { seg: k.low ? 18 : 48 }); for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3 + 0.5; k.rod([Math.cos(a) * 0.25, -0.085, Math.sin(a) * 0.25], [Math.cos(a) * 0.03, -0.27, Math.sin(a) * 0.03], 0.005, 'steel'); } k.turn([[0, 0.03], [0.02, 0.03], [0.034, 0], [0, 0]].map(([a, b]) => [a, b - 0.285]).reverse(), 'gold', { seg: 18 }); k.cyl(0.05, 0.1, 'grey', { at: [0, 0.045, 0], seg: 18 }); });
    if (!k.low) { for (const [x, z] of [[0.17, 0.17], [-0.17, 0.17]]) { k.rod([x, H, z], [x * 1.3, H + 0.22, z * 1.3], 0.005, 'steel'); k.turn([[0.018, 0], [0.03, 0.05], [0.028, 0.05], [0.016, 0.004]], 'white', { at: [x * 1.3, H + 0.21, z * 1.3], seg: 16, side: 'double' }); } k.rod([0, H, -0.15], [0, H + 0.42, -0.15], 0.004, 'steel'); k.box(0.1, 0.07, 0.1, 'grey', { at: [0.02, H + 0.04, -0.05], r: 0.006 }); k.cyl(0.03, 0.06, 'black', { at: [0.12, H + 0.05, 0.02], rot: [0.5, 0, -0.4], seg: 16 }); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.022, 0.04, 'iron', { top: 0.01, at: [x * 0.2, -H - 0.025, z * 0.2], seg: 14 });
    k.rod([-0.38, 0, 0], [0.38, 0, 0], 0.018, 'steel', { sides: 12 });
  }));
  const arms = [1, -1].map((sd) => { const a = new THREE.Group(); a.add(...baked(s, ['solar wing', panel, sd], (k) => k.group({ scale: [sd, 1, 1] }, () => {
    k.rod([0.36, 0, 0], [0.52, 0, 0.13], 0.008, 'steel'); k.rod([0.36, 0, 0], [0.52, 0, -0.13], 0.008, 'steel'); const cell = k.tone(panel).lerp(k.tone('night'), 0.55);
    for (let i = 0; i < 3; i++) { const x = 0.52 + i * 0.327 + 0.16, W = 0.315, D = 0.46; k.box(W, 0.012, D, 'white', { at: [x, 0, 0], r: 0.003, shade: 0.9 }); const nx = k.low ? 1 : 4, nz = k.low ? 1 : 6; for (let a2 = 0; a2 < nx; a2++) for (let b = 0; b < nz; b++) k.box((W - 0.02) / nx - 0.005, 0.003, (D - 0.02) / nz - 0.005, cell, { at: [x + ((a2 + 0.5) / nx - 0.5) * (W - 0.02), 0.0072, ((b + 0.5) / nz - 0.5) * (D - 0.02)], r: 0, rough: 0.15, shade: 0.92 + 0.16 * ((a2 * 7 + b * 5 + i) % 3) / 2, cast: false }); if (i) for (const z of [-0.15, 0.15]) k.cyl(0.009, 0.05, 'steel', { at: [x - 0.1635, 0, z], rot: [PI / 2, 0, 0], seg: 8 }); }
  }))); g.add(a); return a; });
  g.panels = (a) => { arms.forEach((q) => { q.rotation.x = a; }); return g; }; g.panels(0.9);
  g.scale.setScalar(w / 3);
  return g;
}
