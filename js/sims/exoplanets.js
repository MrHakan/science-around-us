// Planets of other stars, four scenes: a transit with its computed light curve, the star that wobbles and shifts its
// spectrum, the zone where water can stay liquid, and starlight that passes through the air of a planet.
import { fmt, clamp } from '../kit.js';
import { globe, molecule, planet, starfield, sun } from '../sim/props.js';

const TAU = Math.PI * 2, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// Two stars: the Sun and TRAPPIST-1. R: radii of the Earth, wide: orbit of the test planet in star radii, days: length of the year there.
const SUNS = { sun: { name: 'a star like the Sun', R: 109.1, T: 5772, L: 1, wide: 215, days: 365, hue: '#ffd36b' }, dwarf: { name: 'the red dwarf TRAPPIST-1', R: 13.0, T: 2566, L: 0.000553, wide: 52.8, days: 6.1, hue: '#ff7a3c' } };
const LIMB = [0.4, 0.26], shine = (r) => { const m = Math.sqrt(Math.max(0, 1 - r * r)); return 1 - LIMB[0] * (1 - m) - LIMB[1] * (1 - m) ** 2; }, WHOLE = Math.PI * (1 - LIMB[0] / 3 - LIMB[1] / 6);
/** Hours a transit lasts: the way across the star (planet of radius k, passing y above the middle) at the speed on its orbit. */
const lasts = (q, k, y) => ((q.days * 24) / (Math.PI * q.wide)) * Math.sqrt(Math.max(0, (1 + k) ** 2 - y * y));
/** Part of the starlight that a disc of radius k hides at (x, y); star radius = 1, the star is darker towards its rim. */
const hidden = (x, y, k) => { if (Math.hypot(x, y) > 1 + k) return 0; let sum = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { const r = k * Math.sqrt((i + 0.5) / 8), a = ((j + 0.5) / 16) * TAU, d = Math.hypot(x + r * Math.cos(a), y + r * Math.sin(a)); if (d < 1) sum += shine(d); } return Math.min(1, ((sum / 128) * Math.PI * k * k) / WHOLE); };
/** Speed of a star of one Sun mass around the common centre: planet in Jupiter masses, orbit in AU. */
const pull = (m, a) => (28.43 * m) / Math.sqrt(a);
// Edges of the habitable zone (Kopparapu et al. 2014): light received compared with the Earth, runaway and maximum greenhouse.
const edge = (T, [s, a, b, c, d]) => { const t = T - 5780; return s + a * t + b * t * t + c * t ** 3 + d * t ** 4; }, HOT = [1.107, 1.332e-4, 1.58e-8, -8.308e-12, -1.931e-15], COLD = [0.356, 6.171e-5, 1.698e-9, -3.198e-12, -5.575e-16];
const zoneOf = (k) => { const q = SUNS[k]; return [Math.sqrt(q.L / edge(q.T, HOT)), Math.sqrt(q.L / edge(q.T, COLD))]; };
const REAL = { sun: [['Mercury', 0.387], ['Venus', 0.723], ['Earth', 1], ['Mars', 1.524]], dwarf: [['b', 0.0115], ['c', 0.0158], ['d', 0.0223], ['e', 0.0293], ['f', 0.0385], ['g', 0.0468], ['h', 0.0619]] };
// Bands in which gases swallow light: [micrometres, width, strength].
const BANDS = { O2: [[0.69, 0.012, 0.35], [0.762, 0.012, 0.75], [1.27, 0.02, 0.3]], O3: [[0.6, 0.06, 0.3], [9.6, 0.4, 0.95]], H2O: [[0.94, 0.03, 0.4], [1.13, 0.04, 0.45], [1.38, 0.06, 0.7], [1.87, 0.08, 0.75], [2.7, 0.14, 0.8], [6.3, 0.7, 0.95]], CO2: [[2.01, 0.04, 0.4], [2.75, 0.08, 0.7], [4.28, 0.13, 1], [15, 1.3, 1]], CH4: [[1.67, 0.05, 0.35], [2.32, 0.09, 0.45], [3.32, 0.12, 0.75], [7.66, 0.35, 0.7]] };
const AIRS = { living: { name: 'Air like that of the Earth', gas: ['O2', 'O3', 'H2O', 'CO2', 'CH4'] }, dead: { name: 'Water, but no life', gas: ['H2O', 'CO2'] }, venus: { name: 'Air like that of Venus', gas: ['CO2'] }, none: { name: 'Bare rock', gas: [] } };
const block = (um, gases) => { let v = 1; for (const g of gases) for (const [c, w, k] of BANDS[g]) v *= 1 - k * Math.exp(-(((um - c) / w) ** 2)); return 1 - v; };

export default {
  id: 'exoplanets',
  label: 'A small dark planet that crosses the disc of its star, a star that wobbles, a green zone around a star, and starlight in thin air',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.35, 2.2] },
  views: {
    home: { from: [0, 1.4, 34], at: [0, -0.1, 0], fov: 8.6 },
    spot: { from: [0, 1.0, 34], at: [0, 0, 0], fov: 5.6 },
    aside: { from: [11, 4, 8.2], at: [0, -0.25, 3.1] },
    wobble: { from: [-0.9, 3, 11.4], at: [-0.9, 0.55, 0] },
    lines: { from: [-1.9, 2.4, 6.6], at: [-1.7, 1.75, 0] },
    zone: { from: [0.35, 5.7, 9.8], at: [0.35, 0.05, 0] },
    air: { from: [0.6, 1.9, 11.6], at: [0.15, 0.2, 0] },
    ring: { from: [1.9, 1.6, 5.6], at: [0.8, 0.45, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'transit', options: [{ value: 'transit', label: 'A tiny shadow', view: 'home' }, { value: 'wobble', label: 'A star that wobbles' }, { value: 'zone', label: 'Not too hot, not too cold' }, { value: 'air', label: 'Air in the starlight' }] },
    star: { label: 'Star', value: 'sun', options: [{ value: 'sun', label: 'Like the Sun' }, { value: 'dwarf', label: 'Red dwarf' }], when: (p) => p.mode === 'transit' || p.mode === 'zone' },
    size: { label: 'Width of the planet', min: 0.5, max: 15, step: 0.1, value: 11.2, format: (v) => `${fmt(v, 1)} × Earth`, when: (p) => p.mode === 'transit' },
    tilt: { label: 'Tilt of its orbit', min: 0, max: 1.5, step: 0.01, value: 0, unit: '°', when: (p) => p.mode === 'transit' },
    mass: { label: 'Mass of the planet', min: -2.6, max: 1, step: 0.01, value: 0, format: (v) => { const m = 10 ** v; return m < 0.1 ? `${fmt(m * 317.8, 0)} × Earth` : `${fmt(m, m < 1 ? 2 : 1)} × Jupiter`; }, when: (p) => p.mode === 'wobble' },
    orbit: { label: 'Distance from its star', min: -1.4, max: 0.8, step: 0.01, value: 0.716, format: (v) => `${fmt(10 ** v, 10 ** v < 1 ? 2 : 1)} × Earth–Sun`, when: (p) => p.mode === 'wobble' },
    dist: { label: 'Distance from its star', min: 0.2, max: 3, step: 0.01, value: 1.02, format: (v) => (v < 1 ? 'nearer than the zone' : v > 2 ? 'beyond the zone' : 'inside the zone'), when: (p) => p.mode === 'zone' },
    air: { label: 'Its air', value: 'living', options: [{ value: 'living', label: 'Like the Earth' }, { value: 'dead', label: 'Water, no life' }, { value: 'venus', label: 'Like Venus' }, { value: 'none', label: 'None' }], when: (p) => p.mode === 'air' },
  },
  actions: { jupiter: 'Like Jupiter', earth: 'Like the Earth', peg: '51 Pegasi b', reset: 'Reset' },
  readouts: { a: { transit: 'You see', wobble: 'You see', zone: 'The star', air: 'The air' }, b: { transit: 'Light', wobble: 'The star moves at', zone: 'Light on the planet', air: 'Missing colours' }, c: { transit: 'The dip lasts', wobble: 'One round', zone: 'From the star', air: 'Now' }, d: { transit: 'By chance', wobble: 'That is', zone: 'Zone', air: 'That means' } },
  notes: {
    shadow: { title: 'The planet', text: 'In its true proportion to the star. From far away you would never see it, only that the star gets a little fainter.' },
    disc: { title: 'A star like any other', text: 'Its rim is darker, because there we see less deep into the hot gas. This gives the curve its round bottom.' },
    centre: { title: 'The common centre', text: 'Star and planet circle around this point. The star is heavy, so its circle is small. For light or near planets it is drawn larger than it is.' },
    marks: { title: 'Dark lines', text: 'Gases in the star swallow certain colours. The lines move together when the star comes nearer or goes away.' },
    green: { title: 'Where water stays liquid', text: 'Nearer to the star, water would boil away. Farther out it would freeze, even with a strong greenhouse effect.' },
    shell: { title: 'A ring of air', text: 'Drawn much too thick. On a globe as large as this one, our air would be thinner than a coat of paint.' },
    golden: { title: 'Space telescope', text: 'Its gilded mirrors collect heat and light. They measure which colours are missing.' },
  },
  anchors: ['orbitRing', 'observer', 'starNow', 'planetNow', 'world', 'tooHot', 'tooCold', 'caught', 'through', 'rays', 'oxygen'],
  chart: { height: 130, label: 'Brightness of the star, its speed towards us and away, planets and zone, or the colours that the air takes out' },

  build(s) {
    const { p } = s; s.scene.add(starfield(s, { n: s.low ? 350 : 800, r: 95, size: 0.18, band: true }));
    const scenes = { transit: transit(s), wobble: wobble(s), zone: zone(s), air: air(s) }, now = () => scenes[p.mode], tell = () => { now().tell(); s.lab.redraw(); };
    const show = () => { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === p.mode; now().show(); tell(); }; let clock = 0;
    const put = (list) => { for (const [k, v] of Object.entries(list)) s.set(k, v); };
    return {
      on: { mode: show, star() { scenes.transit.plan(); scenes.zone.plan(); tell(); }, size: () => scenes.transit.plan(), tilt: () => scenes.transit.plan(), mass: () => scenes.wobble.plan(), orbit: () => scenes.wobble.plan(), dist: () => scenes.zone.place(), air: () => scenes.air.fill() },
      act: {
        jupiter() { if (p.mode === 'wobble') put({ mass: 0, orbit: 0.716 }); else { put({ mode: 'transit', size: 11.2, tilt: 0 }); scenes.transit.again(); } }, earth() { if (p.mode === 'wobble') put({ mass: -2.5, orbit: 0 }); else { put({ mode: 'transit', size: 1, tilt: 0 }); scenes.transit.again(); } },
        peg() { put({ mode: 'wobble', mass: -0.337, orbit: -1.279 }); }, reset() { put({ star: 'sun', size: 11.2, tilt: 0, mass: 0, orbit: 0.716, dist: 1.02, air: 'living' }); scenes.transit.again(); show(); },
      },
      update(dt, t) { now().update(dt, t); if ((clock += dt) < 0.1) return; clock = 0; tell(); },
      chart(ctx, w, h, c) { ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; ctx.lineWidth = 1; now().chart(ctx, w, h, c); },
    };
  },
};

// ---------- small tools ----------

const frame = (ctx, w, h, c, L = 54) => { ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, 18); ctx.lineTo(L, h - 18); ctx.lineTo(w - 12, h - 18); ctx.stroke(); return { L, R: w - 12, T: 18, B: h - 18 }; };
const curve = (ctx, n, fx, fy, colour, wide = 2) => { ctx.strokeStyle = colour; ctx.lineWidth = wide; ctx.beginPath(); for (let i = 0; i <= n; i++) ctx[i ? 'lineTo' : 'moveTo'](fx(i / n), fy(i / n)); ctx.stroke(); };
const dot = (ctx, x, y, colour, r = 4.5) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const lamp = (s, star, power = 3) => { const l = new s.THREE.PointLight('#fff4e0', power, 0, 0); star.add(l); return star; };
const colourOf = (star, name, s) => { const c = s.tone(name); star.ball.material = star.ball.material.userData.own ? star.ball.material : Object.assign(star.ball.material.clone(), { userData: { own: true } }); star.ball.material.color.copy(c); star.halo.material.color.copy(c); };

/** Space telescope with a mirror of 18 gilded hexagons, looking to −x; about 2 high. */
function mirrorScope(s) {
  const g = s.group(), a = 0.2, seg = (y, z) => { const r2 = y * y + z * z, m = s.cyl(a * 1.1, 0.035, '#e8b13c', { seg: 6, metal: 0.95, rough: 0.16 }); m.position.set(-0.16 * r2 + 0.05, y, z); m.rotation.set(0, 0, Math.PI / 2 - y * 0.3); m.rotateOnWorldAxis(new s.THREE.Vector3(0, 1, 0), z * 0.3); return m; };
  const spots = []; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2 && (q || r)) spots.push([a * 1.73 * (q + r / 2) * 1.16, a * 1.5 * r * 1.16]); for (const [z, y] of spots) g.add(seg(y + 0.35, z)); // rings of 6 and 12
  for (const m of g.children) m.position.x += 0.16 * 0.35 * 0.35; g.add(s.cyl(0.13, 0.2, 'black', { at: [-0.05, 0.35, 0], rot: [0, 0, Math.PI / 2] }), s.box(0.22, 0.9, 0.9, '#4a4e55', { r: 0.03, at: [0.22, 0.35, 0] }));
  const eye = [-1.15, 0.35, 0]; for (const [y, z] of [[1.15, 0], [-0.25, 0.65], [-0.25, -0.65]]) g.add(s.tube([[-0.08, y, z], eye], 0.016, 'black', { seg: 4 })); g.add(s.cyl(0.12, 0.05, '#e8b13c', { at: eye, rot: [0, 0, Math.PI / 2], metal: 0.95, rough: 0.16 }));
  for (let i = 0; i < 5; i++) { const k = 1 - i * 0.035; g.add(s.extrude([[-1.5 * k, 0], [-0.75 * k, 0.78 * k], [0.85 * k, 0.78 * k], [1.35 * k, 0], [0.85 * k, -0.78 * k], [-0.75 * k, -0.78 * k]], 0.008, i % 2 ? '#d9c3d6' : '#c9ccd8', { at: [0.1, -0.52 - i * 0.055, 0], rot: [Math.PI / 2, 0, 0], metal: 0.7, rough: 0.3 })); }
  g.add(s.box(0.5, 0.3, 0.5, '#8b9098', { r: 0.03, at: [0.15, -0.95, 0] }), s.box(0.06, 0.02, 1.3, '#2f4d86', { at: [0.45, -1.0, 0.85], rough: 0.3 }), s.cyl(0.05, 0.28, 'steel', { at: [0.1, -0.42, 0] })); return g;
}

// ---------- 1. transit ----------

function transit(s) {
  const { p, THREE } = s, root = s.add(s.group()), RS = 1.5, A = 4.3, star = lamp(s, sun(s, { r: RS }), 2.6); star.halo.scale.setScalar(5.4); star.halo.material.opacity = 0.34; root.add(star);
  const kinds = [[1.7, globe(s, { r: 1, real: true, light: star })], [6.5, planet(s, 'neptune', { r: 1, light: star })], [99, planet(s, 'jupiter', { r: 1, light: star })]], body = s.group(...kinds.map((k) => k[1])); root.add(body);
  const orbit = s.group(s.ring(A, 0.007, '#7f96bf', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.6, seg: 160 })); root.add(orbit); const scope = mirrorScope(s); scope.rotation.y = -Math.PI / 2; scope.scale.setScalar(0.62); scope.position.set(0, -0.15, 7.6); root.add(scope); const beam = s.mesh(new THREE.CylinderGeometry(0.32, RS, 7.4, 48, 1, true), '#ffe2a0', { plain: true, opacity: 0.07, side: 'double' }); beam.rotation.x = Math.PI / 2; beam.position.z = 3.75; root.add(beam);
  const rand = s.rng(17), NOISE = Array.from({ length: 220 }, () => rand.gauss()); let th = -1.4, k = 0.1, y0 = 0, deep = 0, model = [], seen = 0;
  const Q = () => SUNS[p.star], plan = () => { k = p.size / Q().R; y0 = Q().wide * Math.sin((p.tilt * Math.PI) / 180); model = Array.from({ length: 161 }, (_, i) => hidden(-2 + i / 40, y0, k)); deep = Math.max(...model); colourOf(star, Q().hue, s); orbit.rotation.x = Math.asin(clamp((y0 * RS) / A, 0, 0.95)); kinds.forEach(([m, g], i) => { g.visible = p.size <= m && (i === 0 || p.size > kinds[i - 1][0]); }); seen = 0; if (Math.abs(phase()) > 1.25) th = -0.62; draw(); }; // a new planet starts just before its passage
  const V = (...a) => new THREE.Vector3(...a);
  function draw() {
    const x = A * Math.sin(th), z = A * Math.cos(th), tele = s.camera.position.z > 20; body.position.set(x, (z / A) * y0 * RS, z); body.scale.setScalar(k * RS * (tele ? 1 - z / 34 : 1)); scope.visible = beam.visible = !tele;
  }
  const phase = () => (Math.cos(th) > 0 ? (A * Math.sin(th)) / RS : 9), dip = () => (Math.abs(phase()) < 2 ? hidden(phase(), y0, k) : 0); const on = (f) => () => root.visible && f();
  s.anchor('shadow', on(() => Math.cos(th) > -0.2 && [body.position.x, body.position.y + k * RS + 0.03, body.position.z])); s.anchor('disc', on(() => [-0.8, 0.85, 0.9])); s.anchor('orbitRing', on(() => V(-A * 0.86, 0, A * 0.51).applyAxisAngle(V(1, 0, 0), orbit.rotation.x))); s.anchor('observer', on(() => scope.visible && [0.1, 0.55, 7.5]));
  s.label('planet', on(() => body.position.z > -1 && [body.position.x, body.position.y - k * RS * 0.8, body.position.z]), { side: 'bottom', plain: true }); s.label('to us', on(() => scope.visible && [0, 0.7, 7.4]), { side: 'top', plain: true });
  const ppm = (v) => (v * 100 >= 0.1 ? `${fmt(v * 100, 1)} %` : `${fmt(v * 100, 3)} %`);
  return {
    root, plan, again() { th = -0.62; seen = 0; }, show() { s.key.intensity = 0.1; s.hemi.intensity = 0.12; plan(); },
    update(dt) { const c = Math.cos(th); th += dt * mix(1.9, 0.078, smooth(0.6, 0.93, c)); if (th > Math.PI) th -= TAU; const f = phase(); if (Math.abs(f) < 2) seen = Math.max(f < -1.9 ? 0 : seen, (f + 2) / 4); kinds.forEach((q) => { q[1].rotation.y += dt * 0.5; }); draw(); },
    tell() { const q = Q(), d = dip(), long = lasts(q, k, y0); s.read('a', `${q.name[0].toUpperCase()}${q.name.slice(1)}, seen by a telescope`); s.read('b', deep ? `${ppm(1 - d).replace(/^100\.0/, '100')} now, deepest dip ${ppm(deep)}` : '100 %: the planet passes above or below the star'); s.read('c', deep ? `${long < 1.5 ? `${fmt(long * 60, 0)} minutes` : `${fmt(long, long < 10 ? 1 : 0)} hours`}, and it comes back every ${fmt(q.days, q.days < 10 ? 1 : 0)} days` : 'No dip: you would never know that it exists'); s.read('d', `Only 1 in ${Math.round(q.wide)} such orbits points at us`); },
    chart(ctx, w, h, c) {
      const { L, R, T, B } = frame(ctx, w, h, c), lo = Math.max(deep * 1.45, 1.6e-4), X = (u) => L + u * (R - L), Y = (d) => T + 6 + (d / lo) * (B - T - 8); ctx.fillStyle = c.muted; ctx.fillText('brightness of the star against time', L, 12); ctx.textAlign = 'right'; ctx.fillText('100 %', L - 4, Y(0) + 4); const g = deep || 1e-4; ctx.fillText(g > 1e-3 ? fmt(100 - g * 100, 1) : fmt(100 - g * 100, 3), L - 4, Y(g) + 4); ctx.fillText(`${fmt(2 * lasts(SUNS[p.star], 0, 0), 0)} hours →`, R, h - 4);
      const n = Math.round(seen * 220); ctx.globalAlpha = 0.55; for (let i = 0; i < n; i++) dot(ctx, X(i / 220), clamp(Y(model[Math.round((i / 220) * 160)] + NOISE[i] * 1.6e-5), T, B), c.muted, 1.7); ctx.globalAlpha = 1; curve(ctx, 160, X, (u) => Y(model[Math.round(u * 160)]), c.accent); if (Math.abs(phase()) < 2) dot(ctx, X((phase() + 2) / 4), Y(dip()), c.hot);
    },
  };
}

// ---------- 2. wobble ----------

function wobble(s) {
  const { p, THREE } = s, root = s.add(s.group()), CX = 1.7, star = lamp(s, sun(s, { r: 0.52 })), big = planet(s, 'jupiter', { r: 1, light: star }), small = globe(s, { r: 1, real: true, light: star }), body = s.group(big, small); star.halo.scale.setScalar(2); root.add(star, body);
  const path = s.ring(1, 0.005, '#7f96bf', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.7, seg: 140 }), own = s.ring(1, 0.012, '#ffd36b', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.8, seg: 90 }), heart = s.group(s.box(0.16, 0.012, 0.02, 'white', { plain: true }), s.box(0.02, 0.012, 0.16, 'white', { plain: true })); for (const m of [path, own, heart]) { m.position.x = CX; root.add(m); } heart.position.y = 0.56;
  // An observatory on a hill, its dome open towards the star.
  const hill = s.group(), H = -4.75; hill.position.set(H, -0.75, 0); root.add(hill); const mound = s.blob(1, 'grass', { bump: 0.12, seed: 3, squash: [1.05, 0.42, 0.95], seg: 5 }); mound.position.y = -0.36; hill.add(mound, s.cyl(0.42, 0.34, 'white', { at: [0, 0.17, 0] }), s.cyl(0.45, 0.05, 'steel', { at: [0, 0.35, 0] })); const dome = s.mesh(new THREE.SphereGeometry(0.42, 40, 20, Math.PI + 0.26, TAU - 0.52, 0, Math.PI / 2), 'zinc', { side: 'double' }); dome.position.y = 0.37; hill.add(dome, s.box(0.12, 0.2, 0.012, 'darkwood', { at: [0.1, 0.1, 0.42] }), s.cyl(0.09, 0.42, 'white', { at: [0.2, 0.55, 0], rot: [0, 0, -Math.PI / 2 + 0.25] }), s.cyl(0.095, 0.05, 'black', { at: [0.4, 0.6, 0], rot: [0, 0, -Math.PI / 2 + 0.25] }));
  const N = 230, ray = s.rope(N, 'white', { r: 0.017, plain: true }), from = [H + 0.42, -0.12]; root.add(ray.bodies.mesh, ray.joints.mesh); const towards = new THREE.Color('#4f8dff'), still = new THREE.Color('#f3f0e6'), away = new THREE.Color('#ff5340'), c1 = new THREE.Color();
  // The spectrum: a rainbow with the dark lines of real gases (nanometres), above it, below it the same lines at rest.
  const LINES = [396.8, 410.2, 434, 486.1, 517.3, 527, 589.3, 656.3], WD = 5, SX = (nm) => ((nm - 385) / 295 - 0.5) * WD, board = s.group(); board.position.set(-1.75, 2.25, 0); root.add(board); const rainbow = s.paint(1024, 16, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); [[0, '#3a1f8a'], [0.12, '#4030c8'], [0.27, '#2a66e8'], [0.38, '#19b4d8'], [0.47, '#2fc05a'], [0.6, '#b6d33a'], [0.68, '#f4d53a'], [0.77, '#f08c2c'], [0.88, '#d93a2b'], [1, '#8c1f1f']].forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const strip = (y, h) => { const m = s.textured(new THREE.PlaneGeometry(WD, h), rainbow, { plain: true }); m.position.y = y; board.add(m); return LINES.map((nm) => { const b = s.box(nm === 589.3 || nm === 656.3 || nm < 400 ? 0.045 : 0.03, h, 0.01, 'black', { plain: true, r: 0 }); b.position.set(SX(nm), y, 0.01); board.add(b); return b; }); }; const live = strip(0.22, 0.5), rest = strip(-0.24, 0.18); board.add(s.box(WD + 0.16, 1.02, 0.05, '#2b2f3a', { at: [0, 0.03, -0.04] })); s.label('light of the star', () => root.visible && [-1.75, 2.8, 0], { side: 'top', plain: true }); s.label('the same lines at rest', () => root.visible && [-1.75, 1.85, 0], { side: 'bottom', plain: true });
  let a = 0, K = 28, off = 0.5, R = 2, phi = 0; const rand = s.rng(5), NOISE = Array.from({ length: 90 }, () => rand.gauss()), hist = new Float32Array(400); let hi = 0, acc = 0;
  const M = () => 10 ** p.mass, A = () => 10 ** p.orbit, year = () => A() ** 1.5 * 365.25, plan = () => { K = pull(M(), A()); off = clamp(0.55 * ((A() * 215 * M()) / 1047.6) ** 0.35, 0.03, 0.9); R = mix(1.05, 2.35, (p.orbit + 1.4) / 2.2) + off * 0.4; path.scale.set(R, R, 1); own.scale.set(off, off, 1); const m = M(), rj = m > 0.3 ? 0.17 : m > 0.03 ? 0.11 : 0.075; big.visible = m > 0.03; small.visible = !big.visible; body.scale.setScalar(rj); };
  const speed = (b) => Math.sin(b), draw = () => { star.position.set(CX - off * Math.cos(a), 0, off * Math.sin(a)); body.position.set(CX + R * Math.cos(a), 0, -R * Math.sin(a)); };
  const amp = () => clamp((K / 57) ** 0.3, 0.12, 1.5), on = (f) => () => root.visible && f(), V = (...q) => new THREE.Vector3(...q);
  s.anchor('centre', on(() => [CX, 0.58, 0])); s.anchor('starNow', on(() => [star.position.x - 0.25, 0.4, star.position.z + 0.2])); s.anchor('planetNow', on(() => body.position)); s.anchor('marks', on(() => [live[6].position.x - 1.75, 2.47, 0.03]));
  s.label('planet', on(() => body.position), { side: 'bottom', plain: true }); const say = s.label('', on(() => [-2.2, 0.32, 0]), { side: 'top', tone: 'warn' });
  return {
    root, plan, show() { s.key.position.set(-4, 6, 8); s.key.intensity = 0.7; s.hemi.intensity = 0.4; plan(); hist.fill(0); draw(); },
    update(dt) {
      a += dt * 0.95; phi += dt * 9; big.rotation.y += dt; small.rotation.y += dt; draw(); acc += dt; while (acc > 1 / 60) { acc -= 1 / 60; hi = (hi + 1) % 400; hist[hi] = -speed(a); } // speed towards the observer (left): positive = coming
      const v = hist[hi], sh = v * 0.2 * amp(); live.forEach((b, i) => { b.position.x = SX(LINES[i]) - sh; });
      // Waves on their way to us keep the length with which they left the star.
      const x1 = star.position.x - 0.5, z1 = star.position.z, pts = [], len = x1 - from[0]; let ph = phi; for (let i = 0; i <= N; i++) { const f = i / N, past = hist[(hi - Math.min(390, Math.round(f * 105)) + 800) % 400] * amp(), up = Math.sin(ph) * 0.13 * smooth(0, 0.03, f) * smooth(1, 0.97, f); ph -= ((len / N) * TAU) / (0.42 * (1 - 0.42 * past)); pts.push(V(x1 - f * len, mix(0, from[1], f) + up, mix(z1, 0, f))); c1.copy(still).lerp(past > 0 ? towards : away, clamp(Math.abs(past) * 1.1, 0, 1)); if (i < N) ray.bodies.tint(i, c1); ray.joints.tint(i, c1); } ray.set(pts); say.set(v > 0.25 ? 'coming nearer: bluer' : v < -0.25 ? 'going away: redder' : 'sideways: no shift');
    },
    tell() { const y = year(); s.read('a', M() > 0.09 ? 'A giant planet pulls its star around' : 'A small planet hardly moves its star'); s.read('b', `Up to ${K < 10 ? fmt(K, K < 1 ? 2 : 1) : fmt(K, 0)} metres per second`); s.read('c', `${y < 60 ? `${fmt(y, 1)} days` : y < 700 ? `${fmt(y, 0)} days` : `${fmt(y / 365.25, 0)} years`}`); s.read('d', K < 0.3 ? 'As slow as a tortoise' : K < 2.2 ? 'Walking speed' : K < 13 ? 'As fast as a cyclist or a sprinter' : K < 40 ? 'As fast as a car on a country road' : 'Faster than a car on a motorway'); },
    chart(ctx, w, h, c) { const { L, R: r, T, B } = frame(ctx, w, h, c), top = Math.max(K * 1.25, 1.6), X = (f) => L + f * (r - L), Y = (v) => (T + B) / 2 - (v / top) * ((B - T) / 2); ctx.fillStyle = c.muted; ctx.fillText('speed of the star (m/s): nearer is up, away is down', L, 12); ctx.textAlign = 'right'; const lab = K > 1.2 ? K : 1; ctx.fillText(`+${fmt(lab, lab < 10 ? 1 : 0)}`, L - 4, Y(lab) + 4); ctx.fillText(`−${fmt(lab, lab < 10 ? 1 : 0)}`, L - 4, Y(-lab) + 4); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(r, Y(0)); ctx.stroke(); const y = 2 * year(); ctx.fillText(`${y < 60 ? `${fmt(y, 1)} days` : y < 1500 ? `${fmt(y, 0)} days` : `${fmt(y / 365.25, 0)} years`} →`, r, h - 4);
      ctx.globalAlpha = 0.6; for (let i = 0; i < 90; i++) dot(ctx, X((i + 0.5) / 90), clamp(Y(-K * speed(((i + 0.5) / 90) * 2 * TAU) + NOISE[i] * 0.45), T, B), c.muted, 2); ctx.globalAlpha = 1; curve(ctx, 140, X, (f) => Y(-K * speed(f * 2 * TAU)), c.accent); const f = ((a / TAU / 2) % 1 + 1) % 1; dot(ctx, X(f), Y(-K * speed(f * 2 * TAU)), c.hot); },
  };
}

// ---------- 3. the zone where water can be liquid ----------

function zone(s) {
  const { p, THREE } = s, root = s.add(s.group()), CX = -1.55, OUT = 2.75, star = lamp(s, sun(s, { r: 0.3 }), 3.2); star.position.x = CX; star.halo.scale.setScalar(1.5); root.add(star); // OUT: outer edge of the zone in scene units
  const disc = (name, o) => { const m = s.mesh(new THREE.BufferGeometry(), name, { plain: true, opacity: o, side: 'double' }); m.position.set(CX, -0.02, 0); root.add(m); return m; }, green = disc('#4fd08a', 0.34), hot = disc('#ff6a3c', 0.17), cold = disc('#6fb4ff', 0.12);
  const lanes = Array.from({ length: 7 }, () => { const r = s.ring(1, 0.005, '#9fb0cc', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.55, seg: 120 }), b = s.ball(0.075, '#b9b2a8', { seg: 24 }); r.position.x = CX; root.add(r, b); return { r, b, a: 0, w: 1, d: 1 }; }); const names = lanes.map((l) => s.label('', () => root.visible && l.b.visible && l.b.position, { side: 'top', plain: true }));
  const mine = s.ball(0.14, '#5fa8ff', { seg: 28 }), ring = s.ring(1, 0.011, 'hot', { rot: [Math.PI / 2, 0, 0], plain: true, seg: 140 }); ring.position.x = CX; root.add(mine, ring);
  // The same planet, large: with seas, frozen over, or under steam.
  const spot = [3.65, 0.75, 0.9], live = globe(s, { r: 1.15, real: true, light: star }), steam = planet(s, 'venus', { r: 1.15, light: star }), frozen = s.group(s.ball(1.15, '#dfeaf0', { tex: 'snow', texSize: 0.9, seg: 72 })); for (const g of [live, steam, frozen]) { g.position.set(...spot); root.add(g); }
  const cord = [0, 1].map(() => { const r = s.rope(1, '#9fb0cc', { r: 0.004, plain: true, opacity: 0.45 }); root.add(r.bodies.mesh, r.joints.mesh); return r; }); let a = 0.7, scale = 1, z = [1, 2], AU = 1;
  const flat = (m, r0, r1) => { m.geometry.dispose(); m.geometry = new THREE.RingGeometry(r0, r1, 120, 1).rotateX(-Math.PI / 2); };
  // The slider runs 0 … 1 (star to zone), 1 … 2 (through the zone), 2 … 3 (beyond), so that it fits every star.
  const real = (v) => (v < 1 ? z[0] * v : v < 2 ? mix(z[0], z[1], v - 1) : z[1] * (v - 1)), state = () => (p.dist < 1 ? 'steam' : p.dist > 2 ? 'ice' : 'sea');
  const plan = () => { z = zoneOf(p.star); scale = OUT / z[1]; flat(hot, 0.34, z[0] * scale); flat(green, z[0] * scale, OUT); flat(cold, OUT, OUT * 1.24); colourOf(star, SUNS[p.star].hue, s); star.scale.setScalar(p.star === 'sun' ? 1 : 0.62); lanes.forEach((l, i) => { const q = REAL[p.star][i]; l.b.visible = l.r.visible = Boolean(q); if (!q) return; l.d = q[1] * scale; l.w = 0.5 * (z[0] / q[1]) ** 1.5; l.a = i * 2.3 + 0.5; l.r.scale.set(l.d, l.d, 1); names[i].set(q[0]); }); place(); };
  const place = () => { AU = real(p.dist); const r = Math.min(AU * scale, OUT * 1.235), st = state(); ring.scale.set(r, r, 1); live.visible = st === 'sea'; steam.visible = st === 'steam'; frozen.visible = st === 'ice'; mine.material = mine.material.userData.own ? mine.material : Object.assign(mine.material.clone(), { userData: { own: true } }); mine.material.color.copy(s.tone(st === 'sea' ? '#4f9be8' : st === 'steam' ? '#e6cd98' : '#eaf3f7')); draw(); };
  const V = (...q) => new THREE.Vector3(...q), draw = () => { const r = ring.scale.x; mine.position.set(CX + r * Math.cos(a), 0, -r * Math.sin(a)); lanes.forEach((l) => l.b.position.set(CX + l.d * Math.cos(l.a), 0, -l.d * Math.sin(l.a))); const c = V(...spot), d = c.clone().sub(mine.position).normalize(), side = V().crossVectors(d, s.camera.getWorldDirection(V())).normalize(); cord.forEach((k, i) => { const g = i ? 1 : -1; k.set([mine.position.clone().addScaledVector(side, 0.14 * g), c.clone().addScaledVector(side, 1.15 * g)]); }); };
  const on = (f) => () => root.visible && f(); s.anchor('green', on(() => { const r = mix(z[0] * scale, OUT, 0.5); return [CX - r * 0.5, 0, r * 0.86]; })); s.anchor('world', on(() => [spot[0] + 0.35, spot[1] + 0.5, spot[2] + 0.95])); s.anchor('tooHot', on(() => [CX - z[0] * scale * 0.45, 0, z[0] * scale * 0.45])); s.anchor('tooCold', on(() => [CX - OUT * 0.8, 0, OUT * 0.8]));
  const say = s.label('', on(() => [spot[0], spot[1] - 1.2, spot[2]]), { side: 'bottom', tone: 'warn' });
  return {
    root, plan, place, show() { s.key.position.set(-6, 3, 5); s.key.intensity = 0.5; s.hemi.intensity = 0.3; plan(); }, update(dt) { a += dt * 0.5 * Math.min(2.4, (z[0] / AU) ** 1.5); lanes.forEach((l) => { l.a += dt * Math.min(2, l.w); }); for (const g of [live, steam, frozen]) g.rotation.y += dt * 0.18; draw(); say.set({ sea: 'seas of water', steam: 'water has boiled away', ice: 'frozen over' }[state()]); },
    tell() { const q = SUNS[p.star], light = q.L / (AU * AU); s.read('a', `${q.name[0].toUpperCase()}${q.name.slice(1)}`); s.read('b', `${light < 10 ? fmt(light, 2) : fmt(light, 0)} times as much as on the Earth`); s.read('c', `${AU < 0.1 ? `${fmt(AU * 149.6, 1)} million km` : `${fmt(AU * 149.6, 0)} million km`}`); s.read('d', `From ${fmt(z[0] * 149.6, p.star === 'sun' ? 0 : 1)} to ${fmt(z[1] * 149.6, p.star === 'sun' ? 0 : 1)} million km`); },
    chart(ctx, w, h, c) { const L = 90, R = w - 14, X = (au) => L + (Math.log10(au / 0.008) / Math.log10(2.6 / 0.008)) * (R - L); ctx.fillStyle = c.muted; ctx.fillText('distance from the star (million km)', L, 12); ['sun', 'dwarf'].forEach((k, i) => { const y = 38 + i * 42, q = zoneOf(k); ctx.globalAlpha = k === p.star ? 1 : 0.4; ctx.fillStyle = c.good; ctx.fillRect(X(q[0]), y - 9, X(q[1]) - X(q[0]), 18); ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); ctx.fillStyle = c.muted; ctx.textAlign = 'right'; ctx.fillText(i ? 'red dwarf' : 'like the Sun', L - 8, y + 4); for (const [, d] of REAL[k]) dot(ctx, X(d), y, c.ink, 3); if (k === p.star) dot(ctx, X(AU), y, c.hot, 5.5); }); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.fillStyle = c.muted; for (const v of [2, 5, 10, 50, 150]) ctx.fillText(v, X(v / 149.6), h - 6); },
  };
}

// ---------- 4. air in the starlight ----------

function air(s) {
  const { p, THREE, TSL: T } = s, root = s.add(s.group()), star = lamp(s, sun(s, { r: 1.75 }), 2.8), PX = 0.3, RP = 1.05, body = globe(s, { r: RP, real: true, light: star, air: false }), rock = planet(s, 'mercury', { r: RP, light: star }), veiled = planet(s, 'venus', { r: RP, light: star }); star.position.x = -5.6; star.halo.scale.setScalar(5.4); root.add(star); for (const g of [body, rock, veiled]) { g.position.x = PX; root.add(g); }
  const shell = s.mesh(new THREE.SphereGeometry(1.52, 64, 40), '#8cc4ff', { plain: true, opacity: 0.2 }), rim = shell.material = shell.material.clone(); { const c = T.abs(T.dot(T.normalView, T.positionViewDirection)); rim.opacityNode = T.mix(0.3, 0.05, c).mul(T.materialOpacity.mul(5)); } shell.position.x = PX; shell.renderOrder = 2; root.add(shell);
  const scope = mirrorScope(s); scope.position.set(4.3, 0.62, 0); scope.scale.setScalar(0.92); scope.rotation.y = 0.6; root.add(scope);
  // One ray for each gas, in a false colour that stands for the band which this gas swallows.
  const GAS = [['O2', 'oxygen', '#ff5a4a', 'O2'], ['O3', 'ozone', '#b98cff', 'O3'], ['H2O', 'water vapour', '#4fb3ff', 'H2O'], ['CH4', 'methane', '#5fd68a', 'CH4'], ['CO2', 'carbon dioxide', '#ffb03b', 'CO2']], rays = GAS.map(([k, name, colour], i) => { const y = 1.12 + i * 0.085, z = 0.12 * Math.sin(i * 2.1), a = s.rope(1, colour, { r: 0.018, plain: true }), b = s.rope(1, colour, { r: 0.018, plain: true }), gone = s.rope(1, colour, { r: 0.005, plain: true, opacity: 0.3 }); for (const r of [a, b, gone]) root.add(r.bodies.mesh, r.joints.mesh); const stop = PX - 0.05 + i * 0.09; a.set([[-4.25, y * 0.9, z], [stop, y, z]]); b.set([[stop, y, z], [4.2, 0.55 + i * 0.2, z]]); gone.set([[stop, y, z], [4.2, 0.55 + i * 0.2, z]]); return { k, name, colour, a, b, gone, y, z, stop, x: 4.0, end: 0.55 + i * 0.2 }; });
  const flow = s.many('ball', 60, 'white', { r: 0.035, plain: true, seg: 1 }); root.add(flow.mesh); for (let i = 0; i < 60; i++) flow.tint(i, GAS[i % 5][2]);
  const rand = s.rng(8), mols = GAS.flatMap(([k, , , shape], g) => Array.from({ length: 5 }, (_, i) => { const m = molecule(s, shape, { size: 0.062 }), a = (g + i * 5) / 25 * TAU + rand() * 0.2, r = 1.3 + rand.range(-0.1, 0.12); m.position.set(PX + Math.cos(a) * r * 0.92, Math.sin(a) * r, 0.55 + rand.range(-0.1, 0.35)); root.add(m); return { m, k, w: rand.range(0.3, 0.9), a }; }));
  const has = (k) => AIRS[p.air].gas.includes(k), on = (f) => () => root.visible && f(); const fill = () => { body.visible = p.air === 'living' || p.air === 'dead'; veiled.visible = p.air === 'venus'; rock.visible = p.air === 'none'; if (body.clouds) body.clouds.visible = true; shell.visible = p.air !== 'none'; rim.color.set(p.air === 'venus' ? '#ffd58a' : '#8cc4ff'); rays.forEach((r) => { r.b.show(!has(r.k)); r.gone.show(has(r.k)); }); mols.forEach((q) => { q.m.visible = has(q.k); }); };
  s.anchor('shell', on(() => [PX + 0.9, -1.12, 0.3])); s.anchor('golden', on(() => [4.25, 1.5, 0.2])); s.anchor('rays', on(() => [-2.2, 1.18, 0.1])); s.anchor('caught', on(() => { const r = rays.find((q) => has(q.k)); return r && [r.stop, r.y, r.z]; })); s.anchor('through', on(() => { const r = rays.find((q) => !has(q.k)); return r && [2.4, mix(r.y, r.end, 0.55), r.z]; })); s.anchor('oxygen', on(() => { const q = mols.find((m) => m.k === 'O2' && m.m.visible && m.m.position.y > 0.2); return q && q.m.position; }));
  GAS.forEach(([k, name], g) => { const q = mols[g * 5 + [4, 0, 2, 4, 1][g]]; s.label(name, on(() => has(k) && q.m.position), { side: ['bottom', 'right', 'left', 'right', 'left'][g], plain: true }); }); s.label('star', on(() => [-4.6, -1.9, 0.6]), { side: 'bottom', plain: true });
  return {
    root, fill, show() { s.key.position.set(3, 5, 8); s.key.intensity = 0.95; s.hemi.intensity = 0.4; fill(); }, update(dt, t) { for (const g of [body, rock, veiled]) g.rotation.y += dt * 0.12; mols.forEach((q) => { q.m.rotation.x += dt * q.w; q.m.rotation.y += dt * q.w * 0.7; }); for (let i = 0; i < 60; i++) { const r = rays[i % 5], f = ((i / 60) * 12.3 + t * 0.22) % 1, x = mix(-4.25, 4.2, f); if (x > r.stop && has(r.k)) { flow.hide(i); continue; } const y = x < r.stop ? mix(r.y * 0.9, r.y, (x + 4.25) / (r.stop + 4.25)) : mix(r.y, r.end, (x - r.stop) / (4.2 - r.stop)); flow.at(i, x, y, r.z, 1); } flow.done(); },
    tell() { const g = AIRS[p.air].gas; s.read('a', AIRS[p.air].name); s.read('b', g.length ? `${g.map((k) => GAS.find((q) => q[0] === k)[1]).join(', ')}` : 'None'); s.read('c', 'The planet stands in front of its star'); s.read('d', p.air === 'living' ? 'Oxygen together with methane: something must keep making both' : p.air === 'dead' ? 'Rain is possible, but no sign of life' : p.air === 'venus' ? 'Thick carbon dioxide: probably an oven' : 'Nothing to breathe, nothing to see'); },
    chart(ctx, w, h, c) {
      const { L, R, T: a, B } = frame(ctx, w, h, c), X = (um) => L + (Math.log(um / 0.55) / Math.log(18 / 0.55)) * (R - L), g = AIRS[p.air].gas, Y = (v) => B - 6 - v * (B - a - 26); ctx.fillStyle = c.muted; ctx.fillText('light held back by the air', L, 12); ctx.textAlign = 'center'; for (const um of w < 480 ? [0.7, 2, 4, 8, 15] : [0.7, 1, 2, 4, 8, 15]) ctx.fillText(um === 15 && w < 480 ? '15' : `${um} µm`, X(um), h - 4);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 420; i++) { const um = 0.55 * (18 / 0.55) ** (i / 420); ctx[i ? 'lineTo' : 'moveTo'](X(um), Y(block(um, g))); } ctx.stroke(); const tags = { O2: [[0.762, 'O₂']], O3: [[9.6, 'O₃']], H2O: [[1.38, 'H₂O'], [6.3, 'H₂O']], CO2: [[4.28, 'CO₂'], [15, 'CO₂']], CH4: [[3.32, 'CH₄'], [7.66, 'CH₄']] }; for (const k of g) for (const [um, t] of tags[k]) { ctx.fillStyle = GAS.find((q) => q[0] === k)[2]; ctx.fillText(t, X(um) + (um === 6.3 ? -6 : um === 7.66 ? 4 : 0), Y(block(um, g)) - 5); }
    },
  };
}
