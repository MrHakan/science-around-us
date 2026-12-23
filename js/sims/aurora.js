// Northern lights, three scenes: a winter night under curtains of light whose colours depend on height,
// a close look at electrons hitting single atoms (glow times and collisions decide the colour), and the solar wind
// flowing around the Earth’s magnetic field, whose size follows from field strength and wind pressure.
import { fmt, clamp } from '../kit.js';
import { sun, starfield, globe, person, house, tree } from '../sim/props.js';
import { dressLand } from '../sim/surfaces.js';
import { wobble } from '../sim/shapes.js';

// Share of single oxygen atoms and number of particles (relative) by height in km; rounded from standard air tables.
const AIR = [[90, 0.02, 1], [100, 0.05, 0.9], [120, 0.18, 0.62], [150, 0.36, 0.42], [200, 0.57, 0.27], [250, 0.74, 0.19], [300, 0.84, 0.14]];
const air = (h) => { let i = 0; while (i < AIR.length - 2 && AIR[i + 1][0] < h) i++; const a = AIR[i], b = AIR[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return { ox: a[1] + (b[1] - a[1]) * t, n: a[2] + (b[2] - a[2]) * t }; };
const bump = (h, at, low, high) => (h < at ? Math.exp(-(((h - at) / low) ** 2)) : Math.exp(-((h - at) / high)));
// Brightness of the three colours at height h, when the electrons get down to `deep` km.
const shine = (h, deep) => { const cut = clamp((h - deep) / 8, 0, 1); return { green: cut * bump(h, Math.max(deep + 13, 113), 9, 32) * clamp((205 - deep) / 45, 0.06, 1), red: cut * (deep > 150 ? 0.55 : 0.36) * clamp((h - 175) / 65, 0, 1) * Math.exp(-Math.max(0, h - 240) / 45), pink: cut * clamp((112 - deep) / 12, 0, 1) * bump(h, deep + 4, 6, 5) }; };
const COL = { green: '#5cf08a', red: '#ff4a4a', pink: '#e57fe0' };
// Winter land: drifts of snow in front, a chain of mountains at the back. Height at (x, z).
const land = (x, z) => { const far = clamp((-4.6 - z) / 7, 0, 1), up = far * far * (3 - 2 * far), ridge = 1 - Math.abs(wobble(x * 0.62 + 1, z * 0.35, 5)) * 1.7; return -0.42 + 0.05 * wobble(x * 0.7, 1, z * 0.7) + 0.02 * wobble(x * 2.1, z * 1.9, 4) + up * clamp(0.95 + 0.5 * wobble(x * 0.3, 2, z * 0.2) + 0.75 * ridge + 0.16 * wobble(x * 1.9, z * 1.5, 1) + 0.06 * wobble(x * 4.6, z * 4, 3), 0.3, 2.25); };

export default {
  id: 'aurora',
  label: 'Green and red curtains of light moving in the night sky over a snowy landscape with a hut and a person',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.45, 1.7] },
  views: {
    home: { from: [0, 0.75, 9.5], at: [0, 2.35, 0] },
    high: { from: [2, 1.2, 7.6], at: [1, 3.4, 0] },
    atoms: { from: [1.6, 0.9, 7.2], at: [0, 0, 0] },
    shield: { from: [-0.2, 2.2, 10.2], at: [-0.2, 0, 0] },
    pole: { from: [2.9, 3.4, 3.6], at: [0.1, 0.35, 0] },
    planet: { from: [-1.7, 1.3, 5.4], at: [0, 0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'sky', options: [{ value: 'sky', label: 'Night sky', view: 'home' }, { value: 'atoms', label: 'One spot in the air' }, { value: 'shield', label: 'Earth’s magnetic shield' }] },
    deep: { label: 'Electrons get down to', min: 90, max: 220, step: 1, value: 100, unit: 'km', digits: 0, when: (p) => p.mode === 'sky' },
    storm: { label: 'How active the Sun is', min: 0.1, max: 1, step: 0.01, value: 0.55, format: (v) => (v < 0.35 ? 'quiet' : v < 0.75 ? 'lively' : 'a storm'), when: (p) => p.mode === 'sky' },
    height: { label: 'Height above the ground', min: 90, max: 300, step: 1, value: 120, unit: 'km', digits: 0, when: (p) => p.mode === 'atoms' },
    field: { label: 'Strength of Earth’s magnetic field', min: 0, max: 100, step: 1, value: 100, unit: '%', digits: 0, when: (p) => p.mode === 'shield' },
    wind: { label: 'Pressure of the solar wind', min: 1, max: 15, step: 0.1, value: 1, format: (v) => (v < 1.15 ? 'as usual' : `${fmt(v, 0)} × as usual`), when: (p) => p.mode === 'shield' },
  },
  actions: { shoot: { label: 'Solar storm', primary: true }, off: 'Field off', reset: 'Reset' },
  readouts: { a: { sky: 'Place', atoms: 'Height', shield: 'The solar wind' }, b: { sky: 'Colours', atoms: 'Light', shield: 'Shield' }, c: { sky: 'Why', atoms: 'Why', shield: 'Air lost' }, d: { sky: 'Lowest light', atoms: 'Single oxygen atoms', shield: 'Northern lights' } },
  notes: {
    curtain: { title: 'Oxygen, glowing green', text: 'The brightest part, 100 to 150 kilometres up. That is ten times higher than planes fly.' },
    top: { title: 'Oxygen, glowing red', text: 'Above 200 kilometres the air is so thin that the slow red light has time to come out.' },
    electron: { title: 'An electron', text: 'It came down along the magnetic field. On its way it bumps into hundreds of atoms, one after the other.' },
    atom: { title: 'Single oxygen atoms', text: 'Red balls. They glow green or red. Blue pairs are nitrogen, which glows blue or purple at once.' },
    border: { title: 'Edge of the magnetic field', text: 'Here the push of the field and the push of the solar wind are equally strong.' },
    ring: { title: 'The ring of lights', text: 'The aurora lies in a ring around each magnetic pole, in the north and the south at the same time.' },
  },
  anchors: ['hem', 'glowing', 'nitrogen', 'wind', 'tail', 'airloss', 'ground', 'lines', 'day'],
  chart: { height: 118, label: 'Brightness of the colours by height, light sent out so far, or how far the magnetic shield reaches' },

  build(s) {
    const { p, THREE, TSL: T } = s, V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0), rand = s.rng(17), rootOf = () => s.add(s.group());
    s.scene.add(starfield(s, { n: s.low ? 350 : 800, r: 55, size: 0.11 }));

    // ----- 1. the sky: ribbons of light; along each ribbon v = 0 is 85 km high and v = 1 is 325 km -----
    const night = rootOf(), LOW = 85, SPAN = 240, FOOT = 1.55, TALL = 5.2, uT = T.uniform(0), uStorm = T.uniform(0.55), tones = new Float32Array(64 * 4), ramp = new THREE.DataTexture(tones, 64, 1, THREE.RGBAFormat, THREE.FloatType); ramp.magFilter = ramp.minFilter = THREE.LinearFilter;
    [[-5.2, 0, 1, 1], [-7.6, 2.1, 0.75, 0.8], [-10.4, 4.4, 0.6, 0.65]].forEach(([z, ph, bright, amp], i) => {
      const g = new THREE.PlaneGeometry(1, 1, s.low ? 160 : 280, 1), m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), u = T.uv().x, v = T.uv().y, wide = 19 + i * 5;
      const x = u.sub(0.5).mul(wide), wave = T.sin(x.mul(0.55).add(ph).add(uT.mul(0.16))).mul(1.5).add(T.sin(x.mul(1.35).sub(uT.mul(0.27)).add(ph * 2)).mul(0.75)).add(T.sin(x.mul(3.1).add(uT.mul(0.5))).mul(0.16).mul(uStorm.add(0.3))).mul(amp);
      m.positionNode = T.vec3(x.add(T.sin(x.mul(0.8).add(uT.mul(0.2)).add(ph)).mul(1.1)), v.mul(TALL).add(FOOT).add(i * 0.3).add(T.sin(x.mul(0.4).add(ph)).mul(0.3)), wave.add(z));
      const w = u.mul(wide), ray = T.sin(w.mul(11).add(T.sin(w.mul(3.7).add(uT.mul(0.6))).mul(2.4)).add(uT.mul(0.9))).mul(0.5).add(0.5).mul(T.sin(w.mul(23).sub(uT.mul(1.4)).add(T.sin(w.mul(7)).mul(2))).mul(0.3).add(0.7)), patch = T.sin(w.mul(0.7).sub(uT.mul(0.35)).add(ph)).mul(0.4).add(0.6);
      const end = T.smoothstep(0, 0.14, u).mul(T.smoothstep(1, 0.86, u)), c = T.texture(ramp, T.vec2(v, 0.5)); m.colorNode = c.rgb.mul(ray.pow(1.4).mul(0.95).add(0.16)).mul(patch).mul(end).mul(T.smoothstep(1, 0.72, v)).mul(uStorm.mul(1.15).add(0.1)).mul(bright * 1.25); m.opacityNode = T.float(1);
      const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -i; night.add(mesh);
    });
    const snow = s.surface(s.low ? 90 : 190, s.low ? 50 : 110, 36, 21, 'white', { paint: true, rough: 1 }); night.add(snow); snow.position.z = -5;
    { const white = new THREE.Color('#f3f8ff'), stone = new THREE.Color('#5f6879'), c = new THREE.Color(); snow.set((x, z) => land(x, z - 5), (x, z) => { const e = 0.15, dx = land(x + e, z - 5) - land(x - e, z - 5), dz = land(x, z - 5 + e) - land(x, z - 5 - e), steep = Math.hypot(dx, dz) / (2 * e); return c.copy(white).lerp(stone, clamp((steep - 0.5) * 2.4 + 0.3 * wobble(x * 3, 1, z * 3), 0, 0.9)); }); }
    if (!s.low) dressLand(snow.material = snow.material.clone(), [{ tex: 'snow', size: 1.7, bump: 0.5, shade: 0.7, where: (h, up, T2) => T2.smoothstep(0.78, 0.9, up) }, { tex: 'rock', size: 1.5, bump: 1.1, where: (h, up, T2) => T2.smoothstep(0.9, 0.76, up) }]);
    const firs = s.low ? null : new THREE.MeshStandardNodeMaterial({ roughness: 0.9 }); if (firs) { const load = T.smoothstep(0.45, 0.95, T.normalWorld.y.add(T.mx_noise_float(T.positionWorld.mul(7)).mul(0.45))).mul(0.85); firs.colorNode = T.mix(T.color('#2c5a45'), T.color('#e9f1fa'), load); } // branches carry snow on top
    for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1, x = side * (2.1 + 7 * rand() ** 1.3), z = rand.range(-6.5, -0.6), h = rand.range(0.95, 1.9), fir = tree(s, { h, kind: 'pine', leaf: '#3c6156', seed: 1 + (i % 4) * 0.7 }); if (firs) { let n = 0; fir.traverse((m) => { if (m.isMesh && n++) m.material = firs; }); } fir.position.set(x, land(x, z) - 0.03, z); night.add(fir); }
    const hut = house(s, { w: 1.35, h: 0.74, d: 1, wall: '#8e4634', roof: '#e6eef7', lit: true }); hut.position.set(-2.9, land(-2.9, 0.3) - 0.02, 0.3); hut.rotation.y = 0.3; const gleam = s.glow('#ffab52', 2.1, { opacity: 0.32 }); gleam.position.set(-2.72, -0.15, 1.15);
    const me = person(s, { h: 0.95, shirt: 'orange', trousers: '#2f3a52', sleeves: 'long', hairstyle: 'long' }); me.position.set(0.9, land(0.9, 1.7), 1.7); me.rotation.y = Math.PI - 0.3; me.joints.head.rotation.x = -0.5; night.add(hut, gleam, me);
    const cap = s.group(s.lathe([[0.1, 0.125], [0.108, 0.15], [0.102, 0.19], [0.078, 0.232], [0.04, 0.253], [0, 0.258]], 'red', { tex: 'fabric', texSize: 0.25 }), s.ring(0.104, 0.017, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0.135, 0], tex: 'fabric', texSize: 0.2 }), s.blob(0.04, 'white', { at: [0, 0.28, 0], bump: 0.2, seg: 3 })); cap.scale.z = 1.14; me.joints.head.add(cap); me.joints.body.add(s.ring(0.078, 0.034, 'red', { rot: [Math.PI / 2, 0, 0], at: [0, 0.605, 0.005], tex: 'fabric', texSize: 0.25 })); // woollen hat and scarf
    const marks = [100, 200, 300].map((h) => { const y = FOOT + ((h - LOW) / SPAN) * TALL; s.label(`${h} km`, () => night.visible && [6.2, y, -5.2], { side: 'right', plain: true }); return s.box(0.35, 0.012, 0.012, 'white', { plain: true, opacity: 0.6, at: [6, y, -5.2] }); }); night.add(...marks);
    const heightAt = (h) => FOOT + ((h - LOW) / SPAN) * TALL, G = new THREE.Color(), MOONLIT = new THREE.Color('#b9cdf2');
    const paintSky = () => { const mix = [0, 0, 0], c = { green: [0.14, 1, 0.38], red: [1, 0.09, 0.13], pink: [0.95, 0.33, 0.88] }; for (let i = 0; i < 64; i++) { const e = shine(LOW + ((i + 0.5) / 64) * SPAN, p.deep); for (let k = 0; k < 3; k++) { const v = e.green * c.green[k] + e.red * c.red[k] * 0.95 + e.pink * c.pink[k]; tones[i * 4 + k] = v; mix[k] += v / 64; } tones[i * 4 + 3] = 1; } ramp.needsUpdate = true; const f = 1 / Math.max(...mix, 0.05); G.setRGB(0.25 + 0.75 * mix[0] * f, 0.25 + 0.75 * mix[1] * f, 0.3 + 0.7 * mix[2] * f); s.read('a', 'Far north, a clear winter night'); s.read('b', p.deep < 104 ? 'Green, red on top, purple hem' : p.deep < 170 ? 'Green, with red on top' : 'Almost only red'); s.read('c', p.deep < 104 ? 'Fast electrons get deep into the air' : p.deep < 170 ? 'Electrons of middling speed' : 'Slow electrons are stopped high up'); s.read('d', `${fmt(p.deep, 0)} km up`); };

    // ----- 2. one spot in the air: atoms, electrons on the field lines, light -----
    const close = rootOf(), B = V(2.7, 1.75, 1.2), MAX = 74, oxy = s.many('ball', MAX, 'red', { r: 0.13 }), nit = s.many('ball', MAX * 2, 'physics', { r: 0.12 }), hot = s.many('ball', MAX, 'white', { r: 0.2, plain: true, opacity: 0.38 }), elec = s.many('ball', 26, 'yellow', { r: 0.05, plain: true }), flying = s.many('ball', 70, 'white', { r: 0.045, plain: true }); close.add(oxy.mesh, nit.mesh, hot.mesh, elec.mesh, flying.mesh);
    const lines = [-1.9, -0.65, 0.65, 1.9].map((x, i) => s.cyl(0.012, 4.6, 'violet', { plain: true, opacity: 0.5, at: [x, 0, i % 2 ? -0.4 : 0.35] })); close.add(...lines); s.label('magnetic field line', () => close.visible && [-1.9, 1.95, 0.35], { side: 'left', plain: true });
    const mol = Array.from({ length: MAX }, () => ({ x: V(rand.range(-1, 1), rand.range(-1, 1), rand.range(-1, 1)).multiply(B), v: V(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(0.32), u: rand(), spin: rand() * 6, state: 0, t: 0 })), es = Array.from({ length: 26 }, (_, i) => ({ l: i % 4, y: rand.range(-2, 2.4), ph: rand() * 6 })), light = []; let count = { green: 0, red: 0, pink: 0, lost: 0 }, latest = null;
    const d = V(), GLOW = { green: 0.9, red: 6 }; // real: 0.7 and about 110 to 150 seconds
    const robbed = (h) => 9 * 10 ** ((120 - h) / 45); // how often a second a bump takes the slow red energy away, about as in real air: 9 times at 120 km, once in ten seconds at 200 km
    const send = (o, k) => { count[k]++; latest = o; o.flash = 0.35; o.tone = k; for (let i = 0; i < 2; i++) light.push({ x: o.x.clone(), v: V(rand.gauss(), rand.gauss(), rand.gauss() + 0.5).normalize().multiplyScalar(3.2), t: 0, k }); while (light.length > 70) light.shift(); };
    const inside = (dt) => {
      const a = air(p.height), n = Math.round(MAX * a.n), need = Math.max(2, Math.round(n * a.ox));
      let single = 0; for (let i = 0; i < MAX; i++) { const o = mol[i]; o.on = i < n; o.ox = o.on && single < need && (i % Math.max(1, Math.floor(n / need)) === 0 || n - i <= need - single); if (o.ox) single++; }
      for (let i = 0; i < n; i++) { const o = mol[i]; o.x.addScaledVector(o.v, dt); for (const k of ['x', 'y', 'z']) if (Math.abs(o.x[k]) > B[k]) { o.x[k] = Math.sign(o.x[k]) * B[k]; o.v[k] = -Math.sign(o.x[k]) * Math.abs(o.v[k]); } o.flash = Math.max(0, (o.flash || 0) - dt); if (!o.ox) o.state = 0;
        for (let j = i + 1; j < n; j++) { const q = mol[j]; d.subVectors(o.x, q.x); const r = d.length(); if (r > 0.34 || r < 1e-5) continue; d.divideScalar(r); const w = d.dot(o.v) - d.dot(q.v); if (w < 0) { o.v.addScaledVector(d, -w); q.v.addScaledVector(d, w); } for (const h of [o, q]) if (h.state === 2 || (h.state === 1 && rand() < 0.15)) { h.state = 0; count.lost++; } }
        if (o.state === 2 && rand() < robbed(p.height) * dt) { o.state = 0; count.lost++; }
        if (o.state) { o.t -= dt; if (o.t <= 0) { send(o, o.state === 1 ? 'green' : 'red'); o.state = 0; } } }
      es.forEach((e, i) => { e.y -= dt * 2.6; e.ph += dt * 9; if (e.y < -2.1) { e.y = 2.2 + rand() * 0.8; e.l = rand.int ? rand.int(0, 3) : Math.floor(rand() * 4); } const m = lines[e.l].position; e.x = m.x + Math.cos(e.ph) * 0.17; e.z = m.z + Math.sin(e.ph) * 0.17; elec.at(i, e.x, e.y, e.z, Math.abs(e.y) < 2.15 ? 1 : 0.001);
        for (let k = 0; k < n; k++) { const o = mol[k]; if (o.state || o.flash > 0 || Math.abs(o.x.y - e.y) > 0.2 || Math.hypot(o.x.x - e.x, o.x.z - e.z) > (o.ox ? 0.42 : 0.26)) continue; if (o.ox) { o.state = rand() < clamp(0.65 - (p.height - 130) / 220, 0.12, 0.65) ? 1 : 2; o.t = -Math.log(1 - rand() * 0.95) * (o.state === 1 ? GLOW.green : GLOW.red) * 0.8 + 0.2; } else if (rand() < (p.height < 108 ? 0.12 : 0.025)) send(o, 'pink'); } }); elec.done();
      let kO = 0, kN = 0; mol.forEach((o, i) => { if (o.on && o.ox) oxy.at(kO++, o.x.x, o.x.y, o.x.z, 1); if (o.on && !o.ox) { o.spin += dt; const c = Math.cos(o.spin) * 0.09, q = Math.sin(o.spin) * 0.09; nit.at(kN++, o.x.x + c, o.x.y + q, o.x.z, 1); nit.at(kN++, o.x.x - c, o.x.y - q, o.x.z, 1); } if (o.on && (o.state || o.flash > 0)) { hot.at(i, o.x.x, o.x.y, o.x.z, o.flash > 0 ? 1.7 : 1); hot.tint(i, o.flash > 0 ? COL[o.tone] : '#ffffff'); } else hot.hide(i); }); for (let i = kO; i < MAX; i++) oxy.hide(i); for (let i = kN; i < MAX * 2; i++) nit.hide(i); oxy.done(); nit.done(); hot.done();
      for (const o of light) { o.t += dt; o.x.addScaledVector(o.v, dt); } while (light.length && light[0].t > 1.6) light.shift(); for (let i = 0; i < 70; i++) { const o = light[i]; if (o) { flying.at(i, o.x.x, o.x.y, o.x.z, 1); flying.tint(i, COL[o.k]); } else flying.hide(i); } flying.done();
    };
    const tellAtoms = () => { const a = air(p.height); s.read('a', `${fmt(p.height, 0)} km above the ground`); s.read('b', p.height < 108 ? 'Purple and some green' : p.height < 185 ? 'Mostly green' : 'Mostly red'); s.read('c', p.height < 185 ? 'Bumps stop the slow red light' : 'Few bumps: red has time to come out'); s.read('d', `${fmt(a.ox * 100, 0)} % of the air here`); };

    // ----- 3. the shield; Sun on the left, 1 Earth radius = 0.62 (distances from the Earth are squeezed) -----
    const space = rootOf(), RE = 0.62, star = sun(s, { r: 0.9 }), earth = globe(s, { r: RE, real: true, light: star }), tilt = s.group(earth), haze = s.glow('water', RE * 3.4, { opacity: 0.16 }), AXIS = 0.19; tilt.rotation.z = -AXIS; space.add(tilt, haze);
    star.position.set(-9.5, 0, 0); space.add(star); s.label('Sun, not to scale', () => space.visible && [-9.5, -1, 0], { side: 'bottom', plain: true });
    const NW = s.low ? 1000 : 1700, side = () => (rand() < 0.5 ? 0 : Math.PI) + rand.gauss() * 0.4, dash = new THREE.SphereGeometry(0.02, 6, 4).scale(3.6, 1, 1), gust = s.many(dash, NW, '#ffd68a', { plain: true }), parts = Array.from({ length: NW }, () => ({ x: rand.range(-6, 7), a: side(), b: 3.9 * Math.sqrt(rand()), r: 0 })); space.add(gust.mesh);
    const LN = 20, LP = 46, dots = s.many(new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), LN * LP, 'violet', { plain: true, opacity: 0.8 }), was = V(), is = V(), way = V(), lean = new THREE.Quaternion(), rainN = 70, rain = s.many('ball', rainN, 'yellow', { r: 0.03, plain: true, seg: 6 }), drops = Array.from({ length: rainN }, (_, i) => ({ u: i / rainN, lon: rand.range(-0.9, 0.9), n: i % 2 ? 1 : -1 })); space.add(dots.mesh, rain.mesh);
    const lossN = 60, loss = s.many('ball', lossN, '#8fd0ff', { r: 0.03, plain: true, seg: 6 }), leak = Array.from({ length: lossN }, (_, i) => ({ u: i / lossN, a: rand() * 6.283, k: rand.range(0.6, 1.4) })); space.add(loss.mesh);
    const RN = 90, ovals = s.many('ball', RN * 2, COL.green, { r: 0.035, plain: true, seg: 6 }), veils = [1, -1].map(() => { const g = s.glow(COL.green, 1.5, { opacity: 0.3 }); g.material = g.material.clone(); space.add(g); return g; }); space.add(ovals.mesh);
    const faint = s.ball(RE * 1.06, COL.green, { plain: true, opacity: 0.001 }); faint.material = faint.material.clone(); faint.material.transparent = true; space.add(faint);
    const skin = s.lathe(Array.from({ length: 34 }, (_, i) => { const th = Math.PI * 0.76 * (i / 33), r = (2 / (1 + Math.cos(th))) ** 0.56; return [Math.sin(th) * r, -Math.cos(th) * r]; }), 'violet', { plain: true, opacity: 0.09 }); skin.material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, color: s.tone('violet') }); skin.material.opacityNode = T.pow(T.float(1).sub(T.abs(T.normalView.z)), 2.2).mul(0.5).add(0.02); skin.rotation.z = -Math.PI / 2; space.add(skin);
    let far = 10, nose = 2; const near = (x) => 1 + (x - 1) * 0.3; // true distance in Earth radii → drawn
    const wall = (th) => nose * (2 / (1 + Math.cos(Math.min(th, 2.45)))) ** 0.56; // shape of the boundary, angle from the Sun’s direction
    const setShield = () => {
      const b = p.field / 100; far = 10 * (Math.max(b, 1e-4) ** 2 / p.wind) ** (1 / 6); if (far < 1.15) far = 1.05; nose = RE * near(far); const on2 = far > 1.2; skin.visible = on2; skin.scale.setScalar(nose);
      let k = 0; for (let i = 0; i < LN; i++) { const lon = ((i % 10) / 10) * 6.283 + 0.314, L = i < 10 ? 0.86 : 0.55, top = L * near(far) , edge = Math.acos(Math.sqrt(Math.min(1, 1 / Math.max(top, 1.02)))); for (let j = 0; j <= LP; j++) { if (!on2) { if (j) dots.hide(k++); continue; } const la = -edge + (2 * edge * j) / LP, r = RE * top * Math.cos(la) ** 2, c = Math.cos(la) * r; let x = -Math.cos(lon) * c, z = Math.sin(lon) * c; const y = Math.sin(la) * r; const back = Math.max(0, Math.cos(lon)) * -1 + Math.max(0, -Math.cos(lon)); if (back > 0) x *= 1 + back * 0.9 * (r / (RE * top)); else x *= 0.98; is.set(x, y, z); if (j) { const l = way.subVectors(is, was).length() || 1e-6; dots.turn(k++, (x + was.x) / 2, (y + was.y) / 2, (z + was.z) / 2, [0.006 + 0.007 * b, l * 1.03, 0.006 + 0.007 * b], lean.setFromUnitVectors(UP, way.divideScalar(l))); } was.copy(is); } } dots.done();
      const lat = clamp(68 - 11 * Math.log10(p.wind) - (1 - b) * 24, 30, 70) * (Math.PI / 180), glow = on2 ? 0.55 + 0.45 * Math.log10(p.wind) : 0; for (let i = 0; i < RN * 2; i++) { if (!on2) { ovals.hide(i); continue; } const n = i < RN ? 1 : -1, a = ((i % RN) / RN) * 6.283, wob = Math.sin(a * 7) * 0.012, r = RE * 1.03, c = Math.cos(lat + wob) * r; ovals.at(i, Math.cos(a) * c + 0.03, n * Math.sin(lat + wob) * r, Math.sin(a) * c, glow * (0.8 + 0.5 * Math.cos(a))); } ovals.done();
      veils.forEach((g, i) => { g.position.set(0.06, (i ? -1 : 1) * Math.sin(lat) * RE * 1.05, 0); g.scale.setScalar(Math.cos(lat) * RE * 4.4); g.material.opacity = on2 ? 0.3 * glow : 0; }); faint.material.opacity = on2 ? 0.001 : 0.13;
      s.read('a', on2 ? 'Flows around the Earth' : 'Hits the air itself'); s.read('b', on2 ? `Reaches ${fmt(far, 1)} Earth radii towards the Sun` : 'None'); s.read('c', on2 ? 'About 0.5 to 2 kg a second' : 'A similar amount, as on Mars and Venus'); s.read('d', on2 ? `Down to about ${fmt((lat * 180) / Math.PI, 0)}° magnetic latitude` : 'Faint glow everywhere, no ring'); s.lab.redraw();
    };
    const blow = (dt, t) => {
      const sp = 1.5 + 0.5 * Math.log2(p.wind), dens = 0.45 + 0.55 * clamp((p.wind - 1) / 8, 0, 1), on2 = far > 1.2;
      parts.forEach((o, i) => {
        if (i > NW * dens) { gust.hide(i); return; } o.x += sp * dt * (o.r < 0 ? 0.35 : 1); if (o.x > 7) { o.x = -6 - rand(); o.b = 3.9 * Math.sqrt(rand()); o.a = side(); }
        // Streamlines hug the boundary: they are pushed out just enough to stay outside it.
        let r = o.b; const th = Math.atan2(r, -o.x), dist = Math.hypot(o.x, r); let R0 = 0; for (let q = 0; q < 1; q++) { const lim = wall(th); if (o.x < 0 || on2) { const tail = o.x > 0 ? wall(Math.PI / 2) * (1 + 0.1 * Math.min(o.x, 5) / 5) : Math.sqrt(Math.max(0, lim * lim - o.x * o.x)); R0 = dist < lim * 1.02 || o.x > 0 ? tail : 0; } } const inn = o.x > -nose * 1.6 ? clamp((o.x + nose * 1.6) / (nose * 1.6), 0, 1) : 0, wide = on2 ? wall(Math.PI / 2) : RE * 1.02, push = Math.sqrt(r * r + wide * wide * inn * inn * (on2 ? 1 : 0.0)); r = Math.max(push, R0 * 1.02);
        if (!on2 && o.b < RE * 1.02 && o.x > -Math.sqrt(Math.max(0, (RE * 1.05) ** 2 - o.b * o.b))) { gust.hide(i); if (o.x < 0.4) o.x = 7.1; return; }
        const gy = Math.cos(o.a) * r, gz = Math.sin(o.a) * r, eye = s.camera.position; gust.at(i, o.x, gy, gz, clamp((Math.abs(eye.x - o.x) + Math.abs(eye.y - gy) + Math.abs(eye.z - gz)) / 2.4 - 0.6, 0, 1)); // none right in front of the lens
      }); gust.done();
      drops.forEach((o, i) => { o.u += dt * 0.28; if (o.u > 1) o.u -= 1; if (!on2) { rain.hide(i); return; } const top = 0.86 * near(far), edge = Math.acos(Math.sqrt(1 / Math.max(top, 1.02))), la = o.n * edge * (0.08 + 0.92 * o.u), r = RE * top * Math.cos(la) ** 2, c = Math.cos(la) * r, ln = o.lon * 0.8; rain.at(i, Math.cos(ln) * c * (1 + 0.9 * Math.cos(ln) * (r / (RE * top))), Math.sin(la) * r, Math.sin(ln) * c, 1); }); rain.done();
      leak.forEach((o, i) => { o.u += dt * 0.16 * o.k; if (o.u > 1) o.u -= 1; if (on2) { const n = i % 2 ? 1 : -1, x = 0.1 + 4.6 * o.u ** 1.6, y = n * (RE * 1.02 + 1.25 * Math.sqrt(o.u) * near(far) * 0.32); loss.at(i, x, y, Math.sin(o.a) * 0.3 * (0.4 + o.u), 1); } else { const x = -0.2 + 5.2 * o.u ** 1.3, r = RE * (1.03 + 0.35 * o.u) * (x < 0 ? Math.sqrt(Math.max(0.1, 1 - (x / RE) ** 2)) : 1); loss.at(i, x, Math.cos(o.a) * r, Math.sin(o.a) * r, 1); } }); loss.done(); earth.rotation.y = t * 0.12;
    };

    const on = (g, f) => () => g.visible && f(), pick = (test) => mol.find((o) => o.on && test(o) && Math.abs(o.x.x) < 2.3 && Math.abs(o.x.y) < 1.5); let kept = {};
    const hold = (key, test) => { if (!kept[key] || !kept[key].on || !test(kept[key])) kept[key] = pick(test); return kept[key]?.x; };
    s.anchor('curtain', on(night, () => p.deep < 170 && [1.5, heightAt(Math.max(118, p.deep + 14)), -5.2])); s.anchor('top', on(night, () => [-2.6, heightAt(235), -5.4])); s.anchor('hem', on(night, () => [-1.2, heightAt(p.deep + 4), -5]));
    s.anchor('electron', on(close, () => { const e = es.reduce((a, b) => (Math.abs(a.y - 0.6) < Math.abs(b.y - 0.6) ? a : b)); return [lines[2].position.x, 1.1, lines[2].position.z] && [e.x, e.y, e.z]; })); s.anchor('atom', on(close, () => hold('ox', (o) => o.ox))); s.anchor('nitrogen', on(close, () => hold('n', (o) => !o.ox))); s.anchor('glowing', on(close, () => latest?.on && latest.x)); s.anchor('lines', on(close, () => [lines[3].position.x, 1.3, lines[3].position.z]));
    s.anchor('border', on(space, () => far > 1.2 && [-nose * 0.94, nose * 0.42, 0.2])); s.anchor('ring', on(space, () => far > 1.2 && [0.15, Math.sin(1.15) * RE * 1.05, 0.26])); s.anchor('wind', on(space, () => [-3.5, 1.1, 0.3])); s.anchor('tail', on(space, () => far > 1.2 && [2.7, 0.1, 0.2])); s.anchor('airloss', on(space, () => (far > 1.2 ? [1.3, RE * 1.02 + 0.75, 0.1] : [1.5, 0.45, 0.5]))); s.anchor('ground', on(space, () => [-0.18, 0.12, RE * 0.98])); s.anchor('day', on(space, () => far < 1.2 && [-RE * 0.92, 0.3, 0.25]));
    let clock = 0, surge = 0;
    const tell = () => { if (night.visible) paintSky(); if (close.visible) tellAtoms(); if (space.visible) setShield(); };
    const show = () => { const m = p.mode; night.visible = m === 'sky'; close.visible = m === 'atoms'; space.visible = m === 'shield'; s.key.position.set(...(m === 'shield' ? [-9, 1, 2.5] : [4, 6, 8])); s.key.intensity = m === 'sky' ? 0.25 : m === 'shield' ? 3 : 2.2; s.hemi.color.set('#ffffff'); s.hemi.intensity = m === 'sky' ? 0.7 : m === 'shield' ? 0.32 : 1; s.scene.environmentIntensity = m === 'shield' ? 0.06 : 0.16; surge = 0; tell(); };
    return {
      on: { mode: show, deep: () => night.visible && paintSky(), storm: (v) => { uStorm.value = v; }, height() { count = { green: 0, red: 0, pink: 0, lost: 0 }; if (close.visible) tellAtoms(); }, field: () => space.visible && setShield(), wind: () => space.visible && setShield() },
      act: { shoot() { if (p.mode === 'atoms') s.set('mode', 'shield'); surge = 7; }, off() { s.set('mode', 'shield'); s.set('field', p.field > 0 ? 0 : 100); }, reset() { s.set('deep', 100); s.set('storm', 0.55); s.set('height', 120); s.set('field', 100); s.set('wind', 1); surge = 0; count = { green: 0, red: 0, pink: 0, lost: 0 }; show(); } },
      update(dt, t) {
        if (surge > 0) { surge -= dt; const f = Math.sin((Math.PI * clamp(surge, 0, 7)) / 7); if (space.visible) s.set('wind', 1 + 9 * f); if (night.visible) s.set('storm', 0.55 + 0.45 * f); }
        if (night.visible) { uT.value += dt * (0.7 + 1.3 * p.storm); s.hemi.color.copy(G).lerp(MOONLIT, 0.45); s.hemi.intensity = 0.6 + 1.1 * p.storm; } if (close.visible) inside(dt); if (space.visible) blow(dt, t);
        if ((clock += dt) > 0.3) { clock = 0; if (close.visible) s.lab.redraw(); }
      },
      chart(ctx, w, h, c) {
        ctx.font = `11px ${c.sans}`; const L = 14, R = w - 14, text = (x, y, t, k = 'left', col = c.muted) => { ctx.fillStyle = col; ctx.textAlign = k; ctx.fillText(t, x, y); };
        if (p.mode === 'sky') { const y0 = h - 18, X = (km) => L + ((km - 85) / 240) * (R - L); text(L, 12, 'brightness at each height', 'left', c.ink); for (const k of ['green', 'red', 'pink']) { ctx.fillStyle = { green: '#3fbf6a', red: '#d8433f', pink: '#c25fcf' }[k]; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(X(85), y0); for (let q = 85; q <= 325; q += 2) ctx.lineTo(X(q), y0 - shine(q, p.deep)[k] * (y0 - 22)); ctx.lineTo(X(325), y0); ctx.fill(); } ctx.globalAlpha = 1; ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, y0); ctx.lineTo(R, y0); ctx.stroke(); for (const q of [100, 150, 200, 250, 300]) text(X(q), h - 4, `${q} km`, 'center'); return; }
        if (p.mode === 'atoms') { const top = Math.max(8, count.green, count.red, count.pink, count.lost), names = [['green', 'oxygen, green', '#3fbf6a'], ['red', 'oxygen, red', '#d8433f'], ['pink', 'nitrogen, purple', '#c25fcf'], ['lost', 'bumped before it could glow', '#9a9a94']]; text(L, 12, 'flashes of light so far', 'left', c.ink); names.forEach(([k, name, col], i) => { const y = 24 + i * 23, x = L + 165; text(L, y + 11, name); ctx.fillStyle = col; ctx.fillRect(x, y, ((R - x - 34) * count[k]) / top, 14); text(x + ((R - x - 34) * count[k]) / top + 6, y + 11, String(count[k])); }); return; }
        const y = h / 2 + 6, X = (q) => R - 30 - ((q - 1) / 12) * (R - L - 60); text(L, 12, 'how far the shield reaches towards the Sun, in Earth radii', 'left', c.ink); ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(13), y); ctx.lineTo(X(1), y); ctx.stroke(); for (const q of [2, 4, 6, 8, 10, 12]) { ctx.beginPath(); ctx.moveTo(X(q), y - 4); ctx.lineTo(X(q), y + 4); ctx.stroke(); text(X(q), y + 18, String(q), 'center'); } if (far > 1.2) { ctx.fillStyle = 'rgba(140,110,210,.35)'; ctx.fillRect(X(far), y - 14, X(1) - X(far), 28); ctx.fillStyle = '#7a5bc4'; ctx.fillRect(X(far) - 1.5, y - 20, 3, 40); } ctx.fillStyle = '#2f7fb8'; ctx.beginPath(); ctx.arc(X(1) + 9, y, 10, 0, 7); ctx.fill(); ctx.fillStyle = far > 6.6 ? c.good || '#3f9e5a' : c.bad; ctx.beginPath(); ctx.arc(X(6.6), y, 4.5, 0, 7); ctx.fill(); text(X(6.6), y - 24, far > 6.6 ? 'TV satellites: inside the shield' : far > 1.2 ? 'TV satellites: outside!' : 'TV satellites: no shield', 'center', far > 6.6 ? c.muted : c.bad); text(L, y - 24, '← Sun');
      },
    };
  },
};
