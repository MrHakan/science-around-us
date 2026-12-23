// Black holes, three scenes: a hole whose picture is computed by following every ray of light back through curved
// space (Schwarzschild; lengths in units of the edge radius r_s), a fall towards holes of real mass with
// their real tides, and an Earth full of radio telescopes that puts together a picture of M87’s hole.
import { fmt, clamp } from '../kit.js';
import { globe, person, latLon } from '../sim/props.js';

const G = 6.674e-11, C = 2.998e8, SUN = 1.989e30, BODY = 1.8;
const HOLES = { small: { m: 10, name: '10 Suns' }, giant: { m: 4.3e6, name: '4 million Suns' }, monster: { m: 6.5e9, name: '6.5 billion Suns' } };
for (const h of Object.values(HOLES)) { h.rs = (2 * G * h.m * SUN) / C ** 2; h.tide = (x) => (2 * G * h.m * SUN * BODY) / (x * h.rs) ** 3 / 9.81; h.inside = ((2 / 3) * h.rs) / C; }
// The way in, squeezed so that it fits: slider 0 to 0.8 is 10,000 edge radii to the edge, 0.8 to 1 is the inside.
const EDGE = 0.8, where = (u) => (u < EDGE ? 10 ** (4 * (1 - u / EDGE)) : Math.max(1 - (u - EDGE) / (1 - EDGE), 0.01));
const km = (v) => (v >= 1e9 ? `${fmt(v / 1e9, 1)} billion km` : v >= 1e6 ? `${fmt(v / 1e6, v < 1e7 ? 1 : 0)} million km` : `${fmt(v, 0)} km`);
const long = (t) => (t < 0.1 ? `${fmt(t * 1000, 2)} thousandths of a second` : t < 100 ? `${fmt(t, 0)} seconds` : `${fmt(t / 3600, 0)} hours`);
const pull = (g) => (g < 0.01 ? 'nothing you could feel' : g < 1 ? 'a gentle tug' : g < 1e6 ? `${fmt(g, g < 10 ? 1 : 0)} times your weight` : `${fmt(g / 1e6, 0)} million times your weight`);
const DISHES = [['Chile', -23.02, -67.75], ['Mexico', 18.99, -97.31], ['Arizona', 32.7, -109.89], ['Hawaii', 19.82, -155.48], ['Spain', 37.07, -3.39], ['Greenland', 76.53, -68.69], ['France', 44.63, 5.91]];
const DEC = (12.39 * Math.PI) / 180, WAVES = 12.742e6 / 1.3e-3, UAS = Math.PI / 180 / 3600e6; // Earth’s width in wavelengths; a millionth of an arcsecond

/** Backpack, chest box, gloves and helmet with a golden visor, for a person who stands at the origin (in metres). */
function spaceGear(s) {
  const g = s.group(s.box(0.38, 0.54, 0.18, 'white', { r: 0.05, at: [0, 1.22, -0.22] }), s.box(0.3, 0.16, 0.14, '#c9ced8', { r: 0.04, at: [0, 1.54, -0.2] }), s.box(0.21, 0.13, 0.07, '#dfe3ea', { r: 0.025, at: [0, 1.23, 0.14] }), s.box(0.055, 0.035, 0.02, 'red', { r: 0.006, at: [-0.05, 1.24, 0.18] }), s.box(0.055, 0.035, 0.02, 'physics', { r: 0.006, at: [0.05, 1.24, 0.18] }));
  for (const k of [-1, 1]) g.add(s.cyl(0.045, 0.32, '#c9ced8', { at: [k * 0.095, 1.11, -0.32], seg: 20 }), s.tube([[k * 0.15, 1.44, -0.16], [k * 0.2, 1.5, -0.02], [k * 0.14, 1.42, 0.12], [k * 0.09, 1.27, 0.14]], 0.017, '#5f6672', { seg: 24 }));
  g.add(s.ring(0.145, 0.026, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 1.5, 0], seg: 40 }), s.sculpt([{ ball: [0, 0, -0.012], r: [0.19, 0.2, 0.2] }, { ball: [0, 0.012, 0.19], r: [0.135, 0.105, 0.1], cut: true, melt: 0.02 }], 'white', { cell: 0.012, at: [0, 1.645, 0], rough: 0.4 }), s.mesh(new s.THREE.SphereGeometry(0.187, 40, 24), '#d9a441', { at: [0, 1.645, -0.004], rough: 0.12, metal: 0.55 }));
  return g;
}

/** Radio telescope: a bowl of panels with ribs, a receiver on four legs, and a mount on the ground. .head turns, .cup changes colour. */
function radioDish(s) {
  const bowl = Array.from({ length: 9 }, (_, i) => { const r = (i / 8) * 0.17; return [r, r * r * 3.1]; }), cup = s.lathe(bowl, 'white', { seg: 48, rough: 0.5 }), head = s.group(cup, s.ring(0.17, 0.005, 'steel', { rot: [Math.PI / 2, 0, 0], at: [0, 0.0896, 0], seg: 48 }), s.cyl(0.05, 0.03, 'grey', { at: [0, -0.012, 0], top: 0.07, seg: 20 }), s.cyl(0.014, 0.03, '#c9ced8', { at: [0, 0.165, 0], seg: 16 }), s.ball(0.012, 'warn', { plain: true, at: [0, 0.148, 0], seg: 12 }));
  if (!s.low) for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.785; head.add(s.tube([[Math.cos(a) * 0.12, 0.045, Math.sin(a) * 0.12], [Math.cos(a) * 0.012, 0.162, Math.sin(a) * 0.012]], 0.0035, 'steel', { seg: 2 })); }
  const stand = s.group(s.cyl(0.036, 0.1, 'white', { at: [0, -0.07, 0], top: 0.024, seg: 20 }), s.cyl(0.062, 0.025, 'concrete', { at: [0, -0.108, 0], seg: 24 })); return { cup, head, stand };
}

export default {
  id: 'black-holes',
  label: 'A black hole with a glowing disc of gas around it; the light from behind the hole is bent up and over it',
  mood: 'night',
  shadow: 0,
  heavy: true, // each pixel follows a ray of light
  camera: { under: true, zoom: [0.45, 1.6] },
  views: {
    home: { from: [0, 2.1, 12.4], at: [0, 0, 0] },
    above: { from: [0, 9, 8.4], at: [0, 0, 0] },
    side: { from: [0, 0.5, 12.6], at: [0, 0, 0] },
    fall: { from: [0.8, 0.7, 11.4], at: [0.8, 0, 0] },
    body: { from: [-1.2, 0.5, 7], at: [-1.2, 0, 0] },
    tear: { from: [1.3, 0.5, 7.6], at: [1.1, 0, 0] },
    dishes: { from: [0.95, 2.1, 9.6], at: [0.95, 0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'look', options: [{ value: 'look', label: 'What it looks like', view: 'home' }, { value: 'fall', label: 'Falling in' }, { value: 'dishes', label: 'Taking the picture' }] },
    bend: { label: 'Gravity bends light', min: 0, max: 1, step: 0.01, value: 1, format: (v) => `${fmt(v * 100, 0)} % of the real bending`, when: (p) => p.mode === 'look' },
    speed: { label: 'Gas is brighter when it comes toward you', value: true, when: (p) => p.mode === 'look' },
    hole: { label: 'Mass of the hole', value: 'small', options: Object.entries(HOLES).map(([value, h]) => ({ value, label: h.name })), when: (p) => p.mode === 'fall' },
    fall: { label: 'How far you have fallen', min: 0, max: 1, step: 0.002, value: 0.1, format: (v) => (v < EDGE - 0.002 ? `${fmt(where(v), where(v) < 10 ? 1 : 0)} × the edge` : v < EDGE + 0.004 ? 'at the edge' : 'inside'), when: (p) => p.mode === 'fall' },
    eyes: { label: 'Who is watching', value: 'self', options: [{ value: 'self', label: 'The one who falls' }, { value: 'far', label: 'A friend far away' }], when: (p) => p.mode === 'fall' },
    scopes: { label: 'Telescopes', min: 1, max: 7, step: 1, value: 5, digits: 0, when: (p) => p.mode === 'dishes' },
    hours: { label: 'Hours of watching', min: 0, max: 10, step: 0.1, value: 0, unit: 'h', digits: 1, when: (p) => p.mode === 'dishes' },
  },
  actions: { drop: { label: 'Let go', primary: true }, watch: 'Watch for one night', reset: 'Reset' },
  readouts: { a: { look: 'Shadow', fall: 'To the centre', dishes: 'Ring in the sky' }, b: { look: 'Light', fall: 'Feet against head', dishes: 'Finest detail' }, c: { look: 'Gas at the inner rim', fall: 'Your watch', dishes: 'Radio waves' }, d: { look: 'From inside the edge', fall: 'From edge to centre', dishes: 'Measured' } },
  notes: {
    shadow: { title: 'The shadow', text: 'Every ray from here would have to come out of the hole. None can. With the real bending, the dark area is 2.6 times as wide as the hole itself.' },
    behind: { title: 'The far side of the disc', text: 'This gas is behind the hole. Its light goes up, is bent over the top and comes down to you.' },
    you: { title: 'You', text: 'Feet first. Your feet are closer to the hole than your head, so they are pulled harder.' },
    edge: { title: 'The edge', text: 'No wall and no surface. But from here on, every way leads further in. The word for it is event horizon.' },
    dish: { title: 'A radio telescope', text: 'It must see the same spot in the sky at the same moment as the others. Lit ones can, grey ones cannot.' },
    screen: { title: 'The picture so far', text: 'Computed only from what these telescopes measure. More pairs and more hours fill in more detail.' },
  },
  anchors: ['bright', 'front', 'feet', 'centre', 'pair', 'ring'],
  chart: { height: 132, label: 'Rays of light passing a black hole, the pull along the way in, or the pairs of telescopes used so far' },

  build(s) {
    const { p, THREE, TSL: T } = s, V = (...a) => new THREE.Vector3(...a), rand = s.rng(5), rootOf = () => s.add(s.group());
    s.key.position.set(5, 5, 8); s.key.intensity = 2.2; s.hemi.intensity = 0.9;

    // ----- the sky, seen through curved space: each pixel sends a ray backwards from the eye -----
    const uAt = T.uniform(V()), uSize = T.uniform(0.62), uBend = T.uniform(1), uDisc = T.uniform(1), uBeam = T.uniform(1), uTime = T.uniform(0), uHole = T.uniform(1);
    const stars = T.Fn(([d]) => {
      const out = T.vec3(0).toVar();
      for (const [k, cut, shine] of [[34, 0.965, 0.9], [71, 0.972, 0.5]]) { const q = d.mul(k), cell = T.floor(q), h = T.fract(T.sin(T.dot(cell, T.vec3(127.1, 311.7, 74.7))).mul(43758.5453)), g = T.length(q.sub(cell).sub(0.5)); out.addAssign(T.mix(T.vec3(1, 0.86, 0.7), T.vec3(0.75, 0.86, 1), T.fract(h.mul(97))).mul(T.step(cut, h)).mul(T.smoothstep(0.22, 0.04, g)).mul(shine)); }
      const band = T.exp(T.dot(d, T.vec3(0.35, 0.86, -0.37)).mul(3.2).pow2().negate()), haze = T.sin(d.x.mul(9).add(T.sin(d.y.mul(13)).mul(1.7))).mul(T.sin(d.z.mul(11).add(d.x.mul(5)))).mul(0.28).add(0.72);
      return out.add(T.vec3(0.03, 0.028, 0.043).mul(band).mul(haze)).add(T.vec3(0.004, 0.006, 0.014));
    });
    const STEPS = s.low ? 44 : 110, H = s.low ? 0.19 : 0.085;
    const trace = T.Fn(() => {
      const v = T.normalize(T.positionWorld.sub(T.cameraPosition)).toVar(), x = T.cameraPosition.sub(uAt).div(uSize).toVar();
      const c = T.cross(x, v), force = T.dot(c, c).mul(-1.5).mul(uBend).toVar(), light = T.vec3(0).toVar(), clear = T.float(1).toVar();
      // Rays that pass far from the hole bend little and evenly: they can take longer steps.
      const stride = T.smoothstep(9, 14, T.length(c)).mul(1.6).add(1).mul(H).toVar();
      T.Loop(STEPS, () => {
        T.If(uHole.lessThan(0.5).and(uDisc.lessThan(0.01)), () => { T.Break(); }); // nothing here but stars
        const r = T.length(x).toVar();
        T.If(r.lessThan(1).and(uHole.greaterThan(0.5)), () => { clear.assign(0); T.Break(); });
        T.If(r.greaterThan(22).and(T.dot(x, v).greaterThan(0)), () => { T.Break(); });
        const dt = r.mul(stride).toVar(), half = v.add(x.mul(force.div(r.pow(5))).mul(dt.mul(0.5))).toVar(), y = x.add(half.mul(dt)).toVar(), r2 = T.length(y);
        v.assign(half.add(y.mul(force.div(r2.pow(5))).mul(dt.mul(0.5))));
        T.If(x.y.mul(y.y).lessThan(0).and(uDisc.greaterThan(0.01)), () => {
          const hit = T.mix(x, y, x.y.div(x.y.sub(y.y))).toVar(), q = T.length(hit.xz).toVar();
          T.If(q.greaterThan(2.7).and(q.lessThan(8.6)), () => {
            const way = T.vec3(hit.z, 0, hit.x.negate()).div(q), fast = T.sqrt(T.float(0.5).div(q.sub(1))), shift = T.sqrt(T.float(1).sub(T.float(1.5).div(q)).max(0.02)).div(T.float(1).add(fast.mul(T.dot(way, T.normalize(v)))));
            const power = T.mix(T.float(0.8), shift, uBeam), turn = T.atan(hit.z, hit.x).add(uTime.div(q.pow(1.5)).mul(2.4)), wisps = T.sin(q.mul(7).add(T.sin(turn.mul(2).add(q.mul(1.3))).mul(2.2))).mul(0.2).add(T.sin(q.mul(17).add(turn.mul(3))).mul(0.12)).add(0.74);
            const rim = T.smoothstep(2.7, 3.2, q).mul(T.smoothstep(8.6, 5.4, q)), glow = T.pow(T.float(3.2).div(q), 1.7).mul(wisps).mul(T.pow(power.mul(1.2), 3)).mul(rim).mul(1.45);
            light.addAssign(T.mix(T.vec3(1, 0.3, 0.06), T.vec3(1, 0.86, 0.62), T.smoothstep(0.25, 1.9, glow)).mul(glow).mul(clear).mul(uDisc)); clear.mulAssign(T.float(1).sub(rim.mul(0.82).mul(uDisc)));
          });
        });
        x.assign(y);
      });
      return light.add(stars(T.normalize(v)).mul(clear));
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false })); sky.material.colorNode = trace(); sky.renderOrder = -10; sky.frustumCulled = false; s.scene.add(sky);

    // ----- falling in: x runs along a squeezed scale, the edge at XE -----
    const drop = rootOf(), XE = -1.35, HOLE_X = -2.75, FAR = 4.7, spot = (u) => (u < EDGE ? XE + (1 - u / EDGE) * (FAR - XE) : XE + ((u - EDGE) / (1 - EDGE)) * (HOLE_X - XE));
    const doll = person(s, { h: 1.5, shirt: 'white', sleeves: 'long', trousers: '#dfe3ea', skin: '#cdd3de', hair: 'white', hairstyle: 'bald', shoes: '#c9ced8' }); doll.position.set(-0.75, 0, 0); doll.rotation.set(0, 0, -Math.PI / 2); doll.pose({ lArm: [0, 0, 0.9], rArm: [0, 0, -0.9], lLeg: [0, 0, 0.12], rLeg: [0, 0, -0.12] });
    doll.add(spaceGear(s));
    const suit = s.group(doll); drop.add(suit); const skins = []; suit.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); skins.push([m.material, m.material.color.clone(), m.material.opacity]); m.material.transparent = true; } });
    const CR = 340, crumbs = s.many('ball', CR, 'white', { r: 0.05, seg: 8 }), bits = Array.from({ length: CR }, (_, i) => { const t = rand(), c = s.tone(rand.pick(['#f4f4f4', '#dfe3ea', '#c9ced8', '#b7dcff', '#e9b98f'])).clone(); return { t, c, y: rand.range(-1, 1) * (t < 0.55 ? 0.14 : 0.2), z: rand.range(-0.12, 0.12), k: rand.range(0.6, 1.3) }; }); drop.add(crumbs.mesh);
    const forces = [s.arrow('violet', { r: 0.03, plain: true }), s.arrow('violet', { r: 0.03, plain: true })]; drop.add(...forces);
    const rail = s.ring(1.4, 0.012, 'warn', { plain: true, at: [HOLE_X, 0, 0] }), pit = s.ball(0.06, 'warn', { plain: true, at: [HOLE_X, 0, 0] }); drop.add(rail, pit);
    s.label('the edge', () => drop.visible && [HOLE_X, 1.48, 0], { side: 'top', plain: true }); s.label('centre', () => drop.visible && p.fall > 0.82 && p.eyes === 'self' && [HOLE_X, -0.12, 0], { side: 'bottom', plain: true });
    const ticks = [1000, 100, 10].map((n) => { const x = spot(EDGE * (1 - Math.log10(n) / 4)); s.label(`${n >= 1000 ? '1,000' : n} ×`, () => drop.visible && [x, -1.25, 0], { side: 'bottom', plain: true }); return s.cyl(0.008, 0.16, 'faint', { plain: true, at: [x, -1.2, 0] }); }); drop.add(...ticks);
    let state = {}; const dye = new THREE.Color(), redder = (out, c, f) => out.setRGB(c.r * Math.min(1, f * 2.4), c.g * f ** 1.3, c.b * f ** 2); // f: share of its energy that the light keeps on the way out
    const sink = () => {
      const h = HOLES[p.hole], u = p.eyes === 'far' ? Math.min(p.fall, EDGE - 0.004) : p.fall, r = where(u), g = h.tide(r), redness = p.eyes === 'far' ? 1 - Math.sqrt(1 / Math.max(r, 1.0001)) : 1, x = spot(u), torn = g > 100, long2 = 1 + clamp(Math.log10(Math.max(g, 0.3) / 0.3) / 2.5, 0, 1) * 0.75;
      state = { u, r, g, x, torn }; suit.visible = !torn; suit.position.set(x + 0.6 * long2, 0, 0); suit.scale.set(long2, 1 / Math.sqrt(long2), 1 / Math.sqrt(long2)); const near = clamp((x - XE) / 1.6, 0, 1); if (p.eyes === 'far') { suit.scale.multiplyScalar(0.55 + 0.45 * near); suit.position.x = x + 0.6 * long2 * (0.55 + 0.45 * near); }
      const f = p.eyes === 'far' ? redness : 1; for (const [m, c, o] of skins) { redder(m.color, c, f); m.opacity = o * clamp(f * 5, 0.12, 1); }
      const span = 1.4 + clamp(Math.log10(Math.max(g, 100) / 100) / 3, 0, 1) * 2.6, thin = 0.8 / (1 + (span - 1.4) * 0.9); bits.forEach((b, i) => { const q = x + b.t * span; if (!torn || (p.eyes === 'far' && q < XE) || q < HOLE_X) { crumbs.hide(i); return; } crumbs.at(i, q, b.y * thin, b.z * thin, b.k * (0.5 + 0.5 * thin)); crumbs.tint(i, p.eyes === 'far' ? redder(dye, b.c, 1 - Math.sqrt(1 / where(EDGE * (1 - (q - XE) / (FAR - XE))))) : b.c); }); crumbs.done();
      const size = clamp(Math.log10(Math.max(g, 0.02) / 0.02) / 4, 0, 1) * 0.9, l = 0.75 * long2; for (const m of forces) m.visible = !torn && size > 0.12; if (!torn && size > 0.12) { forces[0].set([suit.position.x - l - 0.05, 0.42, 0], [suit.position.x - l - 0.05 - size, 0.42, 0]); forces[1].set([suit.position.x + l + 0.05, 0.42, 0], [suit.position.x + l + 0.05 + size, 0.42, 0]); }
      const up = (x) => x[0].toUpperCase() + x.slice(1); s.read('a', u >= EDGE + 0.004 ? 'Behind the edge' : km((r * h.rs) / 1000)); s.read('b', torn ? 'Torn apart' : up(pull(g))); s.read('c', p.eyes === 'far' ? `Your friend sees it run at ${fmt(redness * 100, redness < 0.1 ? 1 : 0)} % speed` : 'For you it runs as always'); s.read('d', long(h.inside));
    };

    // ----- the Earth as a telescope: M87 lies in the direction M, 12.4 degrees north -----
    const world = rootOf(), R = 1.75, earth = globe(s, { r: R, real: true, light: s.key }), M = V(0, Math.sin(DEC), Math.cos(DEC)), EX = V(1, 0, 0), EY = V().crossVectors(M, EX); world.add(earth);
    const bowls = DISHES.map(([, la, lo]) => { const { cup, head, stand } = radioDish(s), g = s.group(stand, head); cup.material = cup.material.clone(); const up = latLon(la, lo, 1); g.position.copy(up).multiplyScalar(R + 0.1); stand.quaternion.setFromUnitVectors(V(0, 1, 0), up); g.head = head; g.cup = cup; g.up = up; earth.add(g); return g; });
    DISHES.forEach(([name], i) => s.label(name, () => world.visible && i < p.scopes && sees[i] && bowls[i], { side: 'top', plain: true }));
    const arcs = s.many('ball', 21 * 26, 'violet', { r: 0.017, plain: true, seg: 6 }), rays = s.many('ball', 70, 'warn', { r: 0.022, plain: true, seg: 6 }); world.add(rays.mesh, arcs.mesh); let mid = null;
    const N = 44, frame = document.createElement('canvas'); frame.width = frame.height = N; const pen = frame.getContext('2d'), dot = pen.createImageData(N, N), film = s.paint(352, 352, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); }), screen = s.mesh(new THREE.PlaneGeometry(2.7, 2.7), 'white', { plain: true }); screen.material = new THREE.MeshBasicNodeMaterial({ map: film }); const holder = s.group(s.box(2.98, 2.98, 0.12, '#2b3040', { r: 0.05, at: [0, 0, -0.075], rough: 0.5 }), s.box(2.8, 2.8, 0.02, 'black', { r: 0, at: [0, 0, -0.02] }), s.ball(0.02, 'good', { plain: true, at: [1.36, -1.445, -0.012] }), screen); holder.position.set(3.55, 0.1, 0); world.add(holder);
    s.label('picture of M87’s black hole', () => world.visible && [3.55, -1.46, 0], { side: 'bottom', plain: true });
    const sees = DISHES.map(() => false), spin = (h) => -Math.PI / 2 + ((35 + 15 * h) * Math.PI) / 180 , q = V(), axis = V(0, 1, 0);
    const face = (la, lo, h) => latLon(la, lo, 1).applyAxisAngle(axis, spin(h)), J = (n, x) => { let a = 0; for (let k = 0; k < 24; k++) { const t = ((k + 0.5) / 24) * Math.PI; a += Math.cos(n * t - x * Math.sin(t)); } return a / 24; };
    // What a pair of telescopes measures for a ring 42 millionths of an arcsecond wide, brighter below.
    const signal = (u, v) => { const rho = Math.hypot(u, v), x = 2 * Math.PI * rho * 21 * UAS, soft = Math.exp(-2 * (Math.PI * rho * 4.2 * UAS) ** 2); return [J(0, x) * soft, rho ? (-0.62 * J(1, x) * soft * -v) / rho : 0]; };
    let track = [], stale = true, wait = 0;
    const measure = () => {
      track = []; for (let h = 0; h <= p.hours + 1e-6; h += 0.25) { const at = DISHES.slice(0, p.scopes).map(([, la, lo]) => face(la, lo, h)), ok = at.map((a) => a.dot(M) > 0.17); for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) if (ok[i] && ok[j]) { q.subVectors(at[i], at[j]).multiplyScalar(WAVES / 2); const u = q.dot(EX), v = q.dot(EY); if (Math.hypot(u, v) > 3e8) track.push([u, v, i, j, ...signal(u, v)]); } }
      const out = new Float32Array(N * N), W = 118 * UAS, cell = W / (N - 1), HALF = (N - 1) / 2; let top = 0;
      if (!track.length) { for (let i = 0; i < N * N; i++) { const x = (i % N) - HALF, y = Math.floor(i / N) - HALF; out[i] = p.scopes === 1 ? 0.42 * Math.exp(-(x * x + y * y) / 700) : 0; } top = 1; }
      else { // the method radio astronomers call CLEAN: take the raw picture apart into points, then draw each as a soft spot
        const raw = new Float32Array(N * N), B = 2 * N - 1, beam = new Float32Array(B * B), tau = 2 * Math.PI * cell, n = track.length;
        for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const l = (x - N + 1) * tau, m = (N - 1 - y) * tau; let a = 0; for (const o of track) a += Math.cos(o[0] * l + o[1] * m); beam[y * B + x] = a / n; }
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const l = (x - HALF) * tau, m = (HALF - y) * tau; let a = 0; for (const o of track) { const f = o[0] * l + o[1] * m; a += o[4] * Math.cos(f) - o[5] * Math.sin(f); } raw[y * N + x] = a / n; }
        for (let k = 0; k < 260; k++) { let best = -1, high = 1e-4; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (raw[y * N + x] > high && Math.hypot(x - HALF, y - HALF) * cell < 37 * UAS) { high = raw[y * N + x]; best = y * N + x; } if (best < 0) break; const bx = best % N, by = Math.floor(best / N), a = high * 0.12; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { raw[y * N + x] -= a * beam[(y - by + N - 1) * B + x - bx + N - 1]; out[y * N + x] += a * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / 11); } }
        for (let i = 0; i < N * N; i++) { out[i] += raw[i] * 0.6; top = Math.max(top, out[i]); }
      }
      for (let i = 0; i < N * N; i++) { const a = clamp(out[i] / (top || 1), 0, 1) ** 1.15; dot.data[i * 4] = 255 * Math.min(1, a * 1.7); dot.data[i * 4 + 1] = 255 * clamp(a * 1.35 - 0.32, 0, 1); dot.data[i * 4 + 2] = 255 * clamp(a * 2 - 1.35, 0, 1); dot.data[i * 4 + 3] = 255; }
      pen.putImageData(dot, 0, 0); const c = film.image.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(frame, 0, 0, 352, 352); film.needsUpdate = true; stale = false; s.lab.redraw();
    };
    const point = () => {
      earth.rotation.y = spin(p.hours); earth.updateMatrixWorld(true); bowls.forEach((b, i) => { b.visible = i < p.scopes; const w = q.copy(b.up).applyAxisAngle(axis, earth.rotation.y); sees[i] = w.dot(M) > 0.17; const d = M.clone().applyAxisAngle(axis, -earth.rotation.y); b.head.quaternion.setFromUnitVectors(V(0, 1, 0), sees[i] ? d : b.up); b.cup.material.color.set(sees[i] ? '#ffffff' : '#6b7078'); });
      let n = 0; mid = null; for (let i = 0; i < p.scopes; i++) for (let j = i + 1; j < p.scopes; j++) if (sees[i] && sees[j]) { // each pair joined by an arch over the ground
        const a = bowls[i].getWorldPosition(V()).normalize(), b = bowls[j].getWorldPosition(V()).normalize(), w = Math.max(a.angleTo(b), 1e-3); for (let k = 0; k < 26; k++) { const f = (k + 0.5) / 26, l = (R + 0.1 + 0.32 * w * f * (1 - f) * 2) / Math.sin(w); q.set(0, 0, 0).addScaledVector(a, Math.sin((1 - f) * w) * l).addScaledVector(b, Math.sin(f * w) * l); arcs.at(n * 26 + k, q.x, q.y, q.z, 1); if (k === 13 && (!mid || q.z > mid.z)) mid = q.clone(); } n++; }
      for (let k = n * 26; k < 21 * 26; k++) arcs.hide(k); arcs.done();
      let far = 0; for (const o of track) far = Math.max(far, Math.hypot(o[0], o[1])); const sharp = far ? 1 / far / UAS : 0;
      s.read('a', '42 millionths of an arcsecond'); s.read('b', sharp ? `${fmt(sharp, 0)} millionths of an arcsecond` : p.scopes < 2 ? 'One telescope: only a blur' : 'No pair yet'); s.read('c', '1.3 mm long'); s.read('d', `${n} ${n === 1 ? 'pair' : 'pairs'} now, ${track.length} measurements so far`);
    };

    const look = () => p.mode === 'look', S = 0.62;
    // The far part of the disc appears above the shadow, wherever the camera stands.
    const upward = (k) => { const c = s.camera.position, d = V().copy(c).normalize(), side = V(0, 1, 0).cross(d).normalize(), up = d.cross(side); return up.multiplyScalar(k * S); };
    s.anchor('shadow', () => look() && [0, 0.12, 0]); s.anchor('behind', () => look() && p.bend > 0.6 && upward(3.9)); s.anchor('front', () => look() && p.bend < 0.4 && [0.4, 0, 2.6]); s.anchor('bright', () => look() && p.speed && [-2.6, 0, 0.3]);
    s.anchor('you', () => drop.visible && (state.torn ? [state.x + 0.8, 0.1, 0.15] : [suit.position.x + 0.05, 0.05, 0.15])); s.anchor('feet', () => drop.visible && [state.x + 0.03, 0, 0.1]); s.anchor('edge', () => drop.visible && [HOLE_X + 1.4 * Math.cos(0.75), 1.4 * Math.sin(0.75), 0]); s.anchor('centre', () => drop.visible && [HOLE_X, 0, 0.05]);
    s.anchor('dish', () => { if (!world.visible) return false; const i = [0, 1, 4, 3, 2].find((k) => k < p.scopes && sees[k]); return i !== undefined && bowls[i].getWorldPosition(V()); }); s.anchor('pair', () => world.visible && mid); s.anchor('screen', () => world.visible && [3.55 + 0.9, 1, 0.02]); s.anchor('ring', () => world.visible && [3.95, 1.28, 0.02]);
    let auto = null;
    const tell = () => { if (!look()) return; s.read('a', p.bend < 0.03 ? 'As wide as the hole' : `${fmt(p.bend > 2 / 3 ? 1.5 * Math.sqrt(3) * p.bend : 1 / Math.sqrt(1 - p.bend), 1)} times as wide as the hole`); s.read('b', p.bend > 0.97 ? 'Bent as in reality' : p.bend < 0.03 ? 'Runs straight (not real)' : 'Bent too little (not real)'); s.read('c', 'Half the speed of light'); s.read('d', 'No light at all'); };
    const show = () => {
      auto = null; const m = p.mode; drop.visible = m === 'fall'; world.visible = m === 'dishes'; s.hemi.intensity = m === 'dishes' ? 0.4 : 0.9; uDisc.value = m === 'look' ? 1 : 0; uHole.value = m === 'dishes' ? 0 : 1; uBend.value = m === 'look' ? p.bend : m === 'fall' ? 1 : 0; uBeam.value = p.speed ? 1 : 0; uAt.value.set(m === 'fall' ? HOLE_X : 0, 0, 0); uSize.value = m === 'fall' ? 1.4 / 2.6 : S;
      if (m === 'fall') sink(); if (m === 'dishes') { stale = true; point(); } tell(); s.lab.redraw();
    };
    return {
      on: { mode: show, bend(v) { if (look()) { uBend.value = v; tell(); s.lab.redraw(); } }, speed(v) { uBeam.value = v ? 1 : 0; }, hole: () => drop.visible && (sink(), s.lab.redraw()), fall: () => drop.visible && (sink(), s.lab.redraw()), eyes: () => drop.visible && sink(), scopes() { stale = true; if (world.visible) point(); }, hours() { stale = true; if (world.visible) point(); } },
      act: { drop() { s.set('mode', 'fall'); s.set('fall', 0.02); auto = 'fall'; }, watch() { s.set('mode', 'dishes'); s.set('hours', 0); auto = 'hours'; }, reset() { s.set('bend', 1); s.set('speed', true); s.set('hole', 'small'); s.set('fall', 0.1); s.set('eyes', 'self'); s.set('scopes', 5); s.set('hours', 0); show(); } },
      update(dt, t) {
        uTime.value = t; if (auto === 'fall') { const v = Math.min(1, p.fall + dt * 0.075); s.set('fall', v); if (v >= 1) auto = null; } if (auto === 'hours') { const v = Math.min(10, p.hours + dt * 0.9); s.set('hours', v); if (v >= 10) auto = null; }
        if (world.visible) { wait += dt; if (stale && wait > 0.35) { wait = 0; measure(); point(); } const lit = sees.map((v, i) => v && i < p.scopes && i).filter((v) => v !== false); for (let i = 0; i < 70; i++) { if (!lit.length) { rays.hide(i); continue; } const b = bowls[lit[i % lit.length]].getWorldPosition(q), f = 1 - ((t * 0.35 + i / 70 + (i % 7) * 0.13) % 1); rays.at(i, b.x + M.x * f * 5, b.y + M.y * f * 5, b.z + M.z * f * 5, 1); } rays.done(); }
      },
      chart(ctx, w, h, c) {
        ctx.font = `11px ${c.sans}`; const text = (x, y, t, k = 'left', col = c.muted) => { ctx.fillStyle = col; ctx.textAlign = k; ctx.fillText(t, x, y); };
        if (p.mode === 'look') { // the same rays as in the picture, drawn from the side
          const cx = w * 0.42, cy = h / 2 + 4, k = 8.5; ctx.lineWidth = 1.2; for (let b = -6.5; b <= 6.6; b += 0.65) { let x = -cx / k, y = b, vx = 1, vy = 0, lost = false; const f = -1.5 * b * b * p.bend; ctx.beginPath(); ctx.moveTo(cx + x * k, cy + y * k); for (let i = 0; i < 1500; i++) { const r = Math.hypot(x, y); if (r < 1) { lost = true; break; } if (cx + x * k > w + 5 || Math.abs(y) * k > h || x * k < -cx - 5) break; const d = Math.min(0.05 * r, 0.12), a = f / r ** 5; vx += a * x * d; vy += a * y * d; x += vx * d; y += vy * d; ctx.lineTo(cx + x * k, cy + y * k); } ctx.strokeStyle = lost ? c.bad : '#d9a441'; ctx.stroke(); }
          ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, k, 0, 7); ctx.fill(); ctx.strokeStyle = c.muted; ctx.stroke(); ctx.fillStyle = c.panel || c.bg; text(8, 12, 'rays of light from the left', 'left', c.ink); text(w - 8, 12, 'red: lost in the hole', 'right', c.bad); return;
        }
        if (p.mode === 'fall') {
          const L = 14, R2 = w - 14, X = (u) => L + u * (R2 - L), y0 = h - 20, hole = HOLES[p.hole], Y = (g) => y0 - (clamp(Math.log10(Math.max(g, 1e-6)) + 4, 0, 12) / 12) * (y0 - 20); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(X(EDGE), 16, X(1) - X(EDGE), y0 - 16); ctx.lineWidth = 1; for (const [g, name] of [[1, 'you feel it'], [100, 'it tears you apart']]) { ctx.strokeStyle = g > 1 ? c.bad : c.rule; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(L, Y(g)); ctx.lineTo(R2, Y(g)); ctx.stroke(); ctx.setLineDash([]); text(L + 2, Y(g) - 3, name, 'left', g > 1 ? c.bad : c.muted); }
          ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); for (let u = 0; u <= 1.0001; u += 0.01) { const y = Y(hole.tide(where(u))); if (u) ctx.lineTo(X(u), y); else ctx.moveTo(X(u), y); } ctx.stroke(); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(X(state.u ?? 0), Y(state.g ?? 1), 5, 0, 7); ctx.fill(); text(L, 12, 'difference in pull between feet and head', 'left', c.ink); text(X(EDGE) + 4, 28, 'inside'); text(L, h - 5, 'far away'); text(X(EDGE), h - 5, 'the edge', 'center'); return;
        }
        const cy = h / 2 + 5, r = h / 2 - 16, cx = Math.min(w * 0.3, 150), k = r / (WAVES * 1.02); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.fillStyle = c.accent; for (const o of track) for (const g of [1, -1]) { ctx.beginPath(); ctx.arc(cx + g * o[0] * k, cy - g * o[1] * k, 1.7, 0, 7); ctx.fill(); }
        const tx = cx + r + 22; text(tx, 34, 'Each dot: one pair of telescopes at one moment,', 'left', c.ink); text(tx, 50, 'with its distance and direction as M87 sees it.', 'left', c.ink); text(tx, 74, 'Circle: a telescope as large as the Earth.'); text(tx, 90, 'The more of it is filled, the better the picture.');
      },
    };
  },
};
