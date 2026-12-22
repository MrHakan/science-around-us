// Why there are seasons. Three scenes that share one calendar and one leaning Earth: the year seen
// from above the Sun, the lit globe from close by, and the sky as a person on the ground sees it.
// Day number → Sun’s direction (Kepler orbit, 23.44° lean) → day length, height of the Sun, energy.
import { fmt, clamp } from '../kit.js';
import { globe, latLon, person, starfield, sun, tree } from '../sim/props.js';
import { wobble } from '../sim/shapes.js';

const RAD = Math.PI / 180, ECC = 0.0167, TILT = 23.44 * RAD;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LENGTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const dateOf = (d) => { let n = Math.round(d), m = 0; while (m < 11 && n > LENGTH[m]) n -= LENGTH[m++]; return `${n} ${MONTHS[m]}`; };
const latText = (v) => (Math.abs(v) < 0.5 ? 'Equator' : `${Math.round(Math.abs(v))}° ${v > 0 ? 'north' : 'south'}`);

/** Where the Sun stands on a day: a = angle since the June solstice, dec = declination, km = distance. */
function sunOn(day, tilt) {
  const M = (2 * Math.PI * (day - 3)) / 365.25, nu = M + 2 * ECC * Math.sin(M) + 1.25 * ECC * ECC * Math.sin(2 * M);
  const a = nu + (283 - 90) * RAD;
  return { a, dec: Math.asin(Math.sin(tilt) * Math.cos(a)), km: (149.6 * (1 - ECC * ECC)) / (1 + ECC * Math.cos(nu)) };
}
/** Half the length of the day as an angle (0 = polar night, π = midnight sun). */
const halfDay = (lat, dec) => Math.acos(clamp(-Math.tan(clamp(lat, -89.9, 89.9) * RAD) * Math.tan(dec), -1, 1));
const energy = (lat, dec, km) => { const H = halfDay(lat, dec), f = lat * RAD; return (1361 / Math.PI) * (149.6 / km) ** 2 * (H * Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.sin(H)); };

/** A round piece of meadow cut out of the ground: grass on top, dark topsoil, subsoil and stones in the cut. */
function meadow(s, R, up) {
  const { THREE } = s, SEG = s.low ? 60 : 120, g = s.group();
  const net = (rows, at) => { // closed strip around the disc; at(row, angle) → [radius, y]
    const P = [], I = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= SEG; i++) { const a = (i / SEG) * Math.PI * 2, [r, y] = at(j / rows, a); P.push(Math.cos(a) * r, y, Math.sin(a) * r); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < SEG; i++) { const k = j * (SEG + 1) + i; I.push(k, k + SEG + 1, k + 1, k + 1, k + SEG + 1, k + SEG + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals(); return geo;
  };
  const edge = (a) => R * (1 + 0.012 * wobble(Math.cos(a) * 6, Math.sin(a) * 6, 2)), high = (r, a) => up(Math.cos(a) * r, Math.sin(a) * r);
  g.add(s.mesh(net(s.low ? 14 : 30, (v, a) => [edge(a) * (1 - v), high(edge(a) * (1 - v), a) - 0.05 * Math.max(0, 1 - v * 18) ** 2]), 'grass'));
  const rough = (a, y) => 0.05 * wobble(Math.cos(a) * 5, y * 9, Math.sin(a) * 5) + 0.025 * wobble(Math.cos(a) * 13, y * 22, Math.sin(a) * 13);
  let top = -0.03; for (const [low, name, tex] of [[-0.12, '#5f4732', 'soil'], [-0.27, '#94724c', 'soil'], [-0.5, '#8c857b', 'rock']]) {
    const y0 = top, wave = (a, y) => (y > -0.04 ? 0 : 0.025 * wobble(Math.cos(a) * 2.4, y * 3, Math.sin(a) * 2.4));
    g.add(s.mesh(net(6, (v, a) => { const y = y0 + (low - y0) * v, r = edge(a) * (1 - 0.35 * Math.max(0, -y - 0.1) ** 1.5) - 0.02 + rough(a, y); return [v === 1 && low < -0.4 ? 0 : r, y + wave(a, y) + (y > -0.04 ? high(edge(a), a) : 0)]; }), name, { tex, texSize: 1.1, side: 'double' })); top = low;
  }
  return g;
}

export default {
  id: 'seasons',
  label: 'The leaning Earth travelling around the Sun, with day on one side and night on the other',
  mood: 'night',
  shadow: 4,
  camera: { under: true },
  views: {
    home: { from: [0, 5, 10.6], at: [0, -0.15, 0] },
    june: { from: [-2.2, 1.3, 6], at: [-2.75, 0, 0] },
    globe: { from: [1.6, 2.6, 10.6], at: [0.6, 0.72, 0] },
    north: { from: [1.6, 6.2, 6.6], at: [0.2, 0.3, 0] },
    sky: { from: [5, 3.9, 9.2], at: [0, 0.8, 0] },
    patch: { from: [3, 2.9, 6.4], at: [-0.3, 0.55, 0] },
    horizon: { from: [-7.6, 1.7, 5.4], at: [0.5, 0.6, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'orbit', options: [{ value: 'orbit', label: 'The year' }, { value: 'globe', label: 'The globe' }, { value: 'sky', label: 'The sky' }] },
    day: { label: 'Day of the year', min: 1, max: 365, step: 1, value: 100, format: dateOf },
    lat: { label: 'How far north', min: -90, max: 90, step: 1, value: 50, format: latText, when: (p) => p.mode !== 'orbit' },
    lean: { label: 'Earth leans', value: true },
    run: { label: 'Let the year run', value: true },
  },
  actions: { june: '21 June', december: '21 December', noon: 'Stop at noon', midnight: 'Stop at midnight', spin: 'Let the day run', reset: 'Reset' },
  readouts: { a: 'Daylight', b: 'Sun at noon', c: 'Sunlight in a whole day', d: 'Distance to the Sun' },
  notes: {
    axis: { title: 'The axis', text: 'Earth spins around this line. It leans by 23.4 degrees and points at the same star all year.' },
    place: { title: 'You are here', text: '“How far north” moves this person. Everybody equally far north gets the same day.' },
    ring: { title: 'Day and night on one ring', text: 'Yellow is in sunlight, blue in the dark. The share of yellow is the share of the 24 hours that is day.' },
    patch: { title: 'One beam of sunlight', text: 'The beam is always equally wide. The lower the Sun, the more ground it has to warm.' },
  },
  anchors: ['sun', 'near', 'far', 'top', 'sunNow', 'horizon', 'night'],
  chart: { height: 130, label: 'Hours of daylight through the year at the chosen place' },

  build(s) {
    const { p, THREE, TSL } = s;
    const day = TSL.uniform(0); // backdrop: night in space, blue by day in the ground scene
    s.scene.backgroundNode = TSL.mix(TSL.mix(TSL.color('#070a14'), TSL.color('#141a2b'), TSL.screenUV.y), TSL.mix(TSL.color('#2c5f8e'), TSL.color('#6d9cba'), TSL.screenUV.y), day);
    const stars = s.add(starfield(s, { n: s.low ? 300 : 700, r: 60, size: 0.12 }));
    const tilt = () => (p.lean ? TILT : 0);
    const lamp = new THREE.PointLight('#fff4e0', 4, 0, 0); s.scene.add(lamp); // the Sun lights the orbit scene
    const V = (...a) => new THREE.Vector3(...a), shiner = s.add(s.group()); // stands where the light comes from, for the rim of air

    // ----- one Earth, used by the first two scenes -----
    const earth = globe(s, { r: 1, real: true, light: shiner });
    const lean = s.group(earth), frame = s.group(lean); s.add(frame);
    lean.add(s.cyl(0.014, 2.9, 'white', { plain: true }), s.ball(0.035, 'red', { plain: true, at: [0, 1.45, 0] }));
    const equator = s.ring(1.004, 0.004, 'white', { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.6, seg: 120 }); lean.add(equator);
    // The ring of one latitude, coloured by day and night, and a person standing on it.
    const RING = 132, band = s.group(), ring = ['sun', 'blue'].map((name) => { const x = s.rope(RING, name, { r: 0.016, plain: true }); band.add(x.bodies.mesh, x.joints.mesh); return x; }); lean.add(band);
    ring[1].tint(s.tone('blue').clone().lerp(s.tone('white'), 0.15));
    const you = person(s, { h: 0.2, shirt: 'red' }); lean.add(you);

    // ----- the year -----
    const year = s.add(s.group()), R = 4;
    const star = sun(s, { r: 0.62 }); year.add(star);
    const orbitAt = (d) => { const q = sunOn(d, TILT), r = (R * q.km) / 149.6; return V(-r * Math.cos(q.a), 0, r * Math.sin(q.a)); };
    year.add(s.tube(Array.from({ length: 73 }, (_, i) => orbitAt((i * 365.25) / 73 + 1)), 0.012, 'faint', { closed: true, plain: true, seg: 160 }));
    const stops = [[80, 'March'], [172, 'June'], [266, 'September'], [355, 'December']].map(([d, name]) => {
      const b = new THREE.Mesh(earth.ball.geometry, earth.ball.material), veil = new THREE.Mesh(earth.clouds.geometry, earth.clouds.material), g = s.group(b, veil, s.cyl(0.022, 3, 'white', { plain: true })); b.rotation.y = veil.rotation.y = d * 0.9;
      g.scale.setScalar(0.4); g.position.copy(orbitAt(d)); year.add(g);
      const tag = s.label(name, () => year.visible && [g.position.x, -0.62, g.position.z], { side: 'bottom', plain: true });
      return { g, tag };
    });

    // ----- the globe from close by: sunlight always comes from the right -----
    const beams = s.group(); s.add(beams);
    for (const y of [-1.8, -0.9, 0, 0.9, 1.8]) { const a = s.arrow('sun', { r: 0.035, plain: true }); beams.add(a); a.set([4.6, y, 0], [Math.sqrt(4.84 - y * y) + 0.35, y, 0]); }
    s.label('sunlight', () => beams.visible && [4, 2.15, 0], { side: 'top', plain: true });

    // ----- the sky over one place: x = north, z = east, y = up -----
    const sky = s.add(s.group()), D = 3;
    // The ground is flat where the beam lands and at the horizon, so that the Sun rises and sets where the numbers say.
    const land = (x, z) => 0.012 - 0.03 * Math.min(1, Math.max(0, Math.hypot(x + 0.2, z - 0.2) - 1)) * (0.6 + 0.5 * wobble(x * 0.9, 1, z * 0.9)); sky.add(meadow(s, D + 0.28, land));
    // Trees and a fence of the right height for the person: their shadows tell how high the Sun is.
    for (const [x, z, h, kind, seed] of [[1.75, -1.95, 1.25, 'round', 1], [2.35, -1.35, 0.95, 'round', 2], [-2.05, -1.75, 1.35, 'pine', 1], [-1.55, -2.35, 1.05, 'pine', 2]]) { const t = tree(s, { h, kind, seed }); t.position.set(x, land(x, z) - 0.02, z); sky.add(t); }
    const posts = [-0.95, -0.5, -0.05, 0.4, 0.85].map((x) => [x, -2.3 - 0.12 * Math.abs(x)]); posts.forEach(([x, z], i) => { sky.add(s.cyl(0.024, 0.32, 'bark', { at: [x, 0.13, z], top: 0.02, seg: 10 })); const n = posts[i + 1]; if (n) for (const y of [0.13, 0.23]) sky.add(s.tube([[x - 0.03, y, z + 0.02], [(x + n[0]) / 2, y - 0.006, (z + n[1]) / 2 + 0.02], [n[0] + 0.03, y, n[1] + 0.02]], 0.011, 'wood', { seg: 8 })); });
    { // tufts of longer grass
      const rand = s.rng(6), blade = new THREE.BufferGeometry(), P = [], N = s.low ? 160 : 620; for (let i = 0; i < 6; i++) { const a = i * 1.05, b = a + 1.6, l = 0.045 + 0.016 * (i % 3), out = 0.03, c = [Math.cos(b) * 0.006, 0, Math.sin(b) * 0.006], d = [-c[0], 0, -c[2]], e = [Math.cos(a) * out, l, Math.sin(a) * out]; P.push(...c, ...d, ...e, ...d, ...c, ...e); }
      blade.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); blade.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const tufts = s.many(blade, N, 'grass', { tex: false, cast: false }), pale = s.tone('grass').lerp(s.tone('yellow'), 0.3), shade = s.tone('leaf');
      for (let i = 0; i < N; i++) { const a = rand() * 6.283, r = D * Math.sqrt(rand.range(0.02, 1)), x = Math.cos(a) * r, z = Math.sin(a) * r, k = Math.hypot(x + 0.2, z - 0.2) < 0.75 ? 0 : rand.range(0.6, 1.3); tufts.at(i, x, land(x, z) - 0.004, z, k).tint(i, pale.clone().lerp(shade, rand() * 0.6)); } tufts.done(); sky.add(tufts.mesh);
    }
    sky.add(s.mesh(new THREE.SphereGeometry(D, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), 'sky', { opacity: 0.1, side: 'back', plain: true }));
    sky.add(s.ring(D, 0.012, 'white', { rot: [Math.PI / 2, 0, 0], at: [0, 0.03, 0], plain: true }));
    const viewer = person(s, { h: 0.62, shirt: 'red' }); viewer.position.set(-0.2, land(-0.2, -1.15), -1.15); viewer.rotation.y = -1.1; sky.add(viewer);
    for (const [t, x, z] of [['North', D + 0.5, 0], ['South', -D - 0.5, 0], ['East', 0, D + 0.5]]) s.label(t, () => sky.visible && [x, 0, z], { side: 'center', plain: true });
    const path = s.many('ball', 288, 'sun', { r: 0.022, plain: true }); sky.add(path.mesh);
    const disc = sun(s, { r: 0.15 }); sky.add(disc);
    // One beam of sunlight, always equally wide, and the patch of ground it has to warm.
    const beam = s.mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3)), 'sun', { opacity: 0.24, side: 'double', plain: true });
    beam.geometry.setIndex([0, 1, 4, 1, 5, 4, 1, 2, 5, 2, 6, 5, 2, 3, 6, 3, 7, 6, 3, 0, 7, 0, 4, 7]); beam.frustumCulled = false; sky.add(beam);
    const patch = s.mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)), 'sun', { side: 'double', plain: true });
    patch.geometry.setIndex([0, 1, 2, 0, 2, 3]); patch.material = patch.material.clone(); patch.frustumCulled = false; sky.add(patch);
    const clockTag = s.label('', () => sky.visible && disc, { side: 'top', tone: 'warn' });

    let hour = 9, free = true, slow = 0, slowly = 0, now = sunOn(p.day, tilt());
    const local = V(); // direction to the Sun in the leaning frame
    /** Unit vector to the Sun in the sky scene for an hour angle H (0 = noon). */
    const skyDir = (H, out = V()) => { const f = p.lat * RAD, d = now.dec; return out.set(Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.sin(f) * Math.cos(H), Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), -Math.cos(d) * Math.sin(H)); };
    const dir = V(), u = V(), v = V(), q = V();

    const calendar = () => {
      now = sunOn(p.day, tilt());
      const t = tilt(); local.set(Math.cos(t) * Math.cos(now.a), Math.sin(t) * Math.cos(now.a), -Math.sin(now.a));
      lean.rotation.z = -t; for (const { g } of stops) g.rotation.z = -t;
      if (p.mode === 'orbit') { frame.position.copy(orbitAt(p.day)); frame.rotation.y = 0; } else { frame.position.set(0, 0, 0); frame.rotation.y = -now.a; }
      const day0 = s.tone('sun'), night0 = s.tone('blue').clone().lerp(s.tone('white'), 0.15);
      // The lit part of the ring lies evenly on both sides of noon.
      const noon = Math.atan2(-local.z, local.x), H = halfDay(p.lat, now.dec), part = (a, b) => { const n = Math.max(1, Math.round(((b - a) / (Math.PI * 2)) * RING)); return Array.from({ length: n + 1 }, (_, i) => latLon(p.lat, (a + ((b - a) * i) / n) / RAD, 1.012)); };
      ring[0].show(H > 0.01); ring[1].show(H < Math.PI - 0.01); if (H > 0.01) ring[0].set(part(noon - H, noon + H)); if (H < Math.PI - 0.01) ring[1].set(part(noon + H, noon + Math.PI * 2 - H));
      if (p.mode === 'sky') { for (let i = 0; i < 288; i++) { skyDir((i / 288) * Math.PI * 2, q); path.at(i, q.x * D, q.y * D, q.z * D, i % 12 ? 0.8 : 1.9); path.tint(i, q.y > 0 ? day0 : night0); } path.done(); }
      s.read('a', `${fmt((halfDay(p.lat, now.dec) / Math.PI) * 24, 1)} hours`);
      const top = 90 - Math.abs(p.lat - now.dec / RAD); s.read('b', top > 0 ? `${fmt(top, 0)}° high` : 'below the horizon');
      s.read('c', `${fmt(energy(p.lat, now.dec, now.km), 0)} W/m² on average`); s.read('d', `${fmt(now.km, 1)} million km`);
    };
    const show = () => {
      const m = p.mode; year.visible = lamp.visible = m === 'orbit'; beams.visible = m === 'globe'; sky.visible = m === 'sky'; stars.visible = true; frame.visible = m !== 'sky'; shiner.position.set(m === 'orbit' ? 0 : 100, 0, 0);
      frame.scale.setScalar(m === 'globe' ? 2.2 : 0.62); band.visible = you.visible = equator.visible = m === 'globe';
      s.key.castShadow = m === 'sky'; s.hemi.intensity = m === 'sky' ? 0.9 : 0.1; s.scene.environmentIntensity = m === 'sky' ? 0.3 : 0.04; if (m !== 'sky') day.value = 0; // in space nothing lights the night side
      s.key.visible = m !== 'orbit'; s.key.intensity = 4.2; s.key.position.set(10, 0, 0);
      calendar();
    };
    const tip = V();
    s.anchor('axis', () => p.mode !== 'sky' && lean.localToWorld(tip.set(0, 1.45, 0)));
    s.anchor('place', () => (p.mode === 'globe' ? you : p.mode === 'sky' && [-0.2, 0.62, -1.15]));
    s.anchor('sun', () => p.mode === 'orbit' && [0.3, 0.45, 0.3]);
    s.anchor('near', () => p.mode === 'orbit' && orbitAt(3)); s.anchor('far', () => p.mode === 'orbit' && orbitAt(185));
    s.anchor('ring', () => p.mode === 'globe' && lean.localToWorld(tip.copy(latLon(p.lat, (now.a / RAD) + 62, 1.02))));
    s.anchor('night', () => p.mode === 'globe' && lean.localToWorld(tip.copy(latLon(p.lat, now.a / RAD + 180, 1.02))));
    s.anchor('top', () => p.mode === 'sky' && skyDir(0, tip).multiplyScalar(D)); s.anchor('sunNow', () => p.mode === 'sky' && disc);
    s.anchor('patch', () => p.mode === 'sky' && [-0.2, 0.03, 0.2]); s.anchor('horizon', () => p.mode === 'sky' && [D, 0.05, 0]);
    const to = (d) => () => { s.set('run', false); s.set('day', d); };
    const stopAt = (h) => () => { s.set('mode', 'sky'); hour = h; free = false; };
    return {
      on: { mode: show, day: calendar, lat: calendar, lean: calendar },
      act: { june: to(172), december: to(355), noon: stopAt(12), midnight: stopAt(0), spin() { free = true; }, reset() { s.set('lat', 50); s.set('lean', true); s.set('run', false); s.set('day', 172); free = true; hour = 9; } },
      update(dt) {
        if (p.run) { slow += dt * 9; if (slow >= 1) { const n = Math.floor(slow); slow -= n; s.set('day', ((p.day - 1 + n) % 365) + 1); } }
        if (free) hour = (hour + dt * (p.mode === 'sky' ? 1.5 : 2)) % 24;
        const H = ((hour - 12) / 12) * Math.PI;
        // Spin: the person’s meridian faces the Sun at noon.
        earth.rotation.y = Math.atan2(-local.z, local.x) + H; earth.clouds.rotation.y = slowly += dt * 0.02;
        const w = latLon(p.lat, 0, 1).applyAxisAngle(V(0, 1, 0), earth.rotation.y); you.position.copy(w); you.quaternion.setFromUnitVectors(V(0, 1, 0), w);
        if (p.mode === 'orbit') { frame.position.copy(orbitAt(p.day)); for (const { g } of stops) g.visible = g.position.distanceTo(frame.position) > 1; return; }
        if (p.mode !== 'sky') return;
        skyDir(H, dir); disc.position.copy(dir).multiplyScalar(D);
        const up = clamp(dir.y * 5 + 0.25, 0, 1); day.value = up; stars.visible = up < 0.15;
        s.key.position.copy(dir).multiplyScalar(10); s.key.intensity = 3 * clamp(dir.y * 8, 0, 1); s.hemi.intensity = 0.35 + 0.75 * up;
        clockTag.set(`${String(Math.floor(hour)).padStart(2, '0')}:00`);
        const on = dir.y > 0.12; beam.visible = patch.visible = on; if (!on) return;
        u.set(-dir.z, 0, dir.x).normalize(); v.crossVectors(dir, u).normalize();
        const B = beam.geometry.attributes.position, P = patch.geometry.attributes.position, h = 0.34;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], n) => {
          q.set(-0.2, 0, 0.2).addScaledVector(u, i * h).addScaledVector(v, j * h); const far = q.clone().addScaledVector(dir, 2.4);
          q.addScaledVector(dir, (0.03 - q.y) / dir.y); B.setXYZ(n, q.x, q.y, q.z); B.setXYZ(n + 4, far.x, far.y, far.z); P.setXYZ(n, q.x, q.y, q.z);
        });
        B.needsUpdate = P.needsUpdate = true;
        patch.material.color.copy(s.tone('soil')).lerp(s.tone('sun'), 0.15 + 0.85 * dir.y); // same light, wider patch, less warmth
      },
      chart(ctx, w, h, c) {
        const X = (d) => 40 + ((d - 1) / 364) * (w - 54), Y = (v) => h - 24 - (v / 24) * (h - 40);
        ctx.font = '12px Inter, system-ui, sans-serif'; ctx.fillStyle = c.muted; ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
        for (const v of [0, 12, 24]) { ctx.beginPath(); ctx.moveTo(40, Y(v)); ctx.lineTo(w - 14, Y(v)); ctx.stroke(); ctx.fillText(`${v} h`, 8, Y(v) + 4); }
        ctx.textAlign = 'center'; for (const [d, n] of [[15, 'Jan'], [105, 'Apr'], [196, 'Jul'], [288, 'Oct']]) ctx.fillText(n, X(d), h - 6); ctx.textAlign = 'left';
        ctx.strokeStyle = c.accent; ctx.lineWidth = 2.4; ctx.beginPath();
        for (let d = 1; d <= 365; d += 2) { const y = Y((halfDay(p.lat, sunOn(d, tilt()).dec) / Math.PI) * 24); ctx[d === 1 ? 'moveTo' : 'lineTo'](X(d), y); } ctx.stroke();
        ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(X(p.day), Y((halfDay(p.lat, now.dec) / Math.PI) * 24), 5.5, 0, 7); ctx.fill();
        ctx.fillStyle = c.muted; ctx.fillText(`daylight at ${latText(p.lat).toLowerCase().replace('equator', 'the Equator')}`, 48, Y(24) + 14);
      },
    };
  },
};
