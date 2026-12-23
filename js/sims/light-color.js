// Light is a wave whose length is its colour. Four scenes: a dome of sky painted from the real scattering
// law, the path of sunlight through the air, sunlight sinking into the sea, and the wave itself beside
// things of its own size. Colours are computed: Planck sunlight → scattering or absorption → eye response.
import { fmt, clamp } from '../kit.js';
import { person, tree, house, vessel, table, fish, cup, bloodCell, virus, molecule, starfield, water } from '../sim/props.js';

const NM = Array.from({ length: 37 }, (_, i) => 380 + i * 10);
const SUN = NM.map((l) => ((500 / l) ** 5 * (Math.exp(2490 / 500) - 1)) / (Math.exp(2490 / l) - 1)); // 5778 K
// CIE 1931 eye response (Wyman, Sloan and Shirley 2013).
const bump = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2);
const EYE = NM.map((l) => [1.056 * bump(l, 599.8, 0.0264, 0.0323) + 0.362 * bump(l, 442, 0.0624, 0.0374) - 0.065 * bump(l, 501.1, 0.049, 0.0382), 0.821 * bump(l, 568.8, 0.0213, 0.0247) + 0.286 * bump(l, 530.9, 0.0613, 0.0322), 1.217 * bump(l, 437, 0.0845, 0.0278) + 0.681 * bump(l, 459, 0.0385, 0.0725)]);
const WHITE = [0, 1, 2].map((k) => SUN.reduce((n, v, i) => n + v * EYE[i][k], 0));
/** Linear RGB of a spectrum (list over NM, 1 = all of the sunlight), sunlight itself being white. */
const rgb = (f) => {
  const [X, Y, Z] = [0.9505, 1, 1.089].map((w, k) => (w * SUN.reduce((n, v, i) => n + v * f[i] * EYE[i][k], 0)) / WHITE[k]);
  return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((v) => Math.max(0, v));
};
const TAU = NM.map((l) => 0.095 * (550 / l) ** 4); // how much clear air removes from a vertical beam
const OZONE = NM.map((l) => 0.042 * Math.exp(-(((l - 600) / 55) ** 2))); // ozone takes some yellow out; it matters at dusk
const HAZE = NM.map((l) => 0.07 * (550 / l) ** 1.4); // a little dust and moisture, as on a clear day
const ozoneMass = (rad) => 1.0035 / Math.sqrt(Math.sin(rad) ** 2 + 0.0069);
const tau = (l) => 0.095 * (550 / l) ** 4;
/** Air crossed compared with straight up (Kasten and Young 1989). */
const airMass = (deg) => 1 / (Math.sin((deg * Math.PI) / 180) + 0.50572 * (deg + 6.07995) ** -1.6364);
// Pure water: share absorbed per metre (Pope and Fry 1997), every 50 nm from 400; then what algae add.
const PF = [0.0066, 0.0092, 0.0204, 0.0565, 0.2224, 0.34, 0.624, 2.4];
const inWater = (l, algae) => { const u = clamp((l - 400) / 50, 0, 6.99), i = Math.floor(u); return PF[i] * (PF[i + 1] / PF[i]) ** (u - i) + (algae ? 1 : 0.012) * (0.35 * Math.exp(-(((l - 440) / 35) ** 2)) + 0.14 * Math.exp(-(((l - 675) / 14) ** 2)) + 0.25 * Math.exp(-0.014 * (l - 440))); };
const BANDS = [[450, '#3f6fe0', 'blue'], [490, '#2fb0c4', 'blue-green'], [530, '#46a84c', 'green'], [590, '#ecb42e', 'yellow'], [650, '#d8402c', 'red']];

const KINDS = {
  radio: ['Radio', '3 m', 'taller than a person', '100 million'], micro: ['Microwave', '12 cm', 'a little longer than a mug is high', '2.5 billion'],
  infra: ['Infrared', '0.01 mm', 'about one blood cell', '30 trillion'], visible: ['Visible light', '', 'five times a virus', ''], xray: ['X-rays', '0.1 nm', 'the size of an atom', '3 billion billion'],
};

export default {
  id: 'light-color',
  label: 'A person under a dome of blue sky, with coloured bits of sunlight streaming in and bouncing off air',
  shadow: 7,
  camera: { under: true },
  views: {
    home: { from: [3.4, 3.2, 13], at: [0, 1.75, 0] },
    look: { from: [1.6, 1.6, 5.4], at: [-0.5, 2, -1.6], fov: 44 },
    molecule: { from: [2.3, 2.7, 4.4], at: [1, 2.45, 1] },
    path: { from: [0, 1.7, 12.4], at: [-0.5, 0.95, 0] },
    beam: { from: [-1.2, 1.4, 7.4], at: [-1.9, 0.7, 0] },
    glass: { from: [4.9, 1.2, 3.7], at: [3.8, 0.38, 0.2] },
    sea: { from: [2.6, 1.7, 12.4], at: [0.55, -1.75, 0] },
    beams: { from: [-0.4, -1, 8.6], at: [-0.5, -2, 0] },
    plate: { from: [2.6, -0.4, 7.4], at: [0.5, -2, 0] },
    wave: { from: [2.8, 1.7, 11.4], at: [0, -0.3, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'sky', options: [{ value: 'sky', label: 'The sky' }, { value: 'path', label: 'Path through the air' }, { value: 'sea', label: 'Into the sea' }, { value: 'wave', label: 'The wave' }] },
    sun: { label: 'Height of the Sun', min: 0, max: 90, step: 1, value: 50, unit: '°', when: (p) => p.mode === 'sky' || p.mode === 'path' },
    air: { label: 'Air', value: true, when: (p) => p.mode === 'sky' },
    depth: { label: 'Depth of the plate and the fish', min: 0.1, max: 20, step: 0.1, value: 2, unit: 'm', digits: 1, when: (p) => p.mode === 'sea' },
    algae: { label: 'Add tiny green algae', value: false, when: (p) => p.mode === 'sea' },
    kind: { label: 'Kind of light', value: 'visible', options: Object.entries(KINDS).map(([value, [label]]) => ({ value, label })), when: (p) => p.mode === 'wave' },
    nm: { label: 'Wavelength', min: 390, max: 720, step: 5, value: 550, unit: 'nm', when: (p) => p.mode === 'wave' && p.kind === 'visible' },
  },
  actions: { noon: 'Midday', sunset: 'Sunset', moon: 'No air (Moon)', reset: 'Reset' },
  readouts: { a: { sky: 'Now', path: 'Now', sea: 'Now', wave: 'One wave' }, b: { sky: 'Blue light left', path: 'Blue light left', sea: 'Blue light left', wave: 'Compare' }, c: { sky: 'Red light left', path: 'Red light left', sea: 'Red light left', wave: 'Can you see it?' }, d: { sky: 'The sky', path: 'The beam', sea: 'A red fish', wave: 'Waves per second' } },
  notes: {
    sun: { title: 'Sunlight', text: 'It looks white, but it holds every colour at once. Here five of them fly as coloured balls.' },
    molecule: { title: 'A molecule of air', text: 'Far smaller than a light wave. It throws blue light sideways four to six times as often as red.' },
    blueBeam: { title: 'Light that lasts', text: 'The width of each shaft shows how much of that colour is left at this depth.' },
    waves: { title: 'One wavelength', text: 'From crest to crest. It decides whether we call it radio, green light or an X-ray.' },
  },
  anchors: ['eye', 'zenith', 'horizon', 'top', 'beamEnd', 'side', 'glass', 'redBeam', 'plate', 'fish', 'surface', 'back', 'shake', 'thing'],

  build(s) {
    const { p } = s;
    const ground = s.ground(-0.02);
    const scenes = { sky: skyScene(s), path: pathScene(s), sea: seaScene(s), wave: waveScene(s) };
    const key = { pos: s.key.position.clone(), color: s.key.color.clone(), power: s.key.intensity, hemi: s.hemi.intensity };
    const sea = () => p.mode === 'sea' && scenes.sea.refresh(), wave = () => p.mode === 'wave' && scenes.wave.refresh();
    const go = (sun, air) => { if (p.mode !== 'path') s.set('mode', 'sky'); s.set('sun', sun); s.set('air', air); };
    return {
      on: {
        mode(v) {
          for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v;
          s.key.position.copy(key.pos); s.key.color.copy(key.color); s.key.intensity = key.power; s.hemi.intensity = key.hemi;
          ground.position.y = v === 'sea' ? -4.8 : v === 'wave' ? -1.7 : -0.02; ground.visible = v !== 'path';
          scenes[v].refresh();
        },
        sun: () => scenes[p.mode].refresh(), air: () => scenes[p.mode].refresh(), algae: () => sea(), depth: () => sea(), kind: () => wave(), nm: () => wave(),
      },
      act: { noon: () => go(60, true), sunset: () => go(2, true), moon: () => { s.set('mode', 'sky'); s.set('air', false); }, reset: () => { s.set('sun', 50); s.set('air', true); s.set('depth', 2); s.set('algae', false); s.set('kind', 'visible'); s.set('nm', 550); s.set('mode', 'sky'); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

const left = (s, m) => { const f = (l) => `${fmt(100 * Math.exp(-tau(l) * m), 0)} %`; s.read('b', f(450)); s.read('c', f(650)); };

// ---------- 1. the dome of the sky ----------

function skyScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), R = 4.6;
  root.add(s.disc(R, 'grass', { rough: 0.95 }), s.cyl(R, 0.16, 'soil', { at: [0, -0.09, 0], seg: 64 }));
  const who = person(s, { h: 1.35, shirt: 'orange' }); who.position.set(0, 0, 0.5); who.rotation.y = Math.PI - 0.5; who.joints.head.rotation.x = -0.35;
  const home = house(s, { w: 1.2, h: 0.7, d: 0.9 }); home.position.set(2.6, 0, -1.7); home.rotation.y = -0.6;
  root.add(who, home); for (const [x, z, h, kind, seed] of [[-2.8, -1.2, 1.7, 'round', 1], [-1.5, -3.3, 1.5, 'pine', 2], [-2.1, -3.0, 1.15, 'pine', 3], [3.7, -0.9, 1.3, 'round', 4], [0.9, -3.8, 1.2, 'round', 2]]) { const g = tree(s, { h, kind, seed }); g.position.set(x, 0, z); root.add(g); }
  // A garden path from the door to the reader, and a hedge beside the house.
  root.add(s.loft([[2.36, -1.3], [2.0, -0.7], [1.75, 0.1], [1.9, 1.1], [2.5, 2.4], [2.9, 3.4]].map(([x, z], i) => ({ at: [x, 0.0, z], r: [0.013, 0.16 + 0.02 * i] })), 'sand', { tex: 'sand', seg: 12 }), ...[0, 1, 2, 3].map((i) => s.blob(0.17, 'leaf', { seed: i + 2, bump: 0.2, squash: [1.1, 0.95, 0.9], at: [3.42 + i * 0.05, 0.13, -1.95 + i * 0.28] })));
  // The back half of the sky, seen from inside; every point gets the colour the person sees there.
  const g = new THREE.SphereGeometry(R, 44, 22, Math.PI, Math.PI, 0, Math.PI / 2);
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
  const dome = s.mesh(g, '#ffffff', { plain: true, side: 'double', vertexColors: true }); root.add(dome);
  const disc = s.ball(0.3, '#ffffff', { plain: true }); disc.material = disc.material.clone();
  const halo = s.glow('sun', 1.9, { opacity: 0.6 }); root.add(disc, halo);
  const MOL = 34, mols = s.many(new THREE.CapsuleGeometry(0.05, 0.07, 4, 10), MOL, 'white', { cast: false }); root.add(mols.mesh);
  const spots = Array.from({ length: MOL }, (_, i) => { for (;;) { const q = new THREE.Vector3(rand.range(-3.4, 3.4), rand.range(0.9, 3.9), rand.range(-2.6, 2.4)); if (i === 0) q.set(1, 2.45, 1); if (q.length() < 4.1) return { q, r: new THREE.Quaternion(rand.gauss(), rand.gauss(), rand.gauss(), rand.gauss()).normalize() }; } });
  const N = 190, dots = s.many('ball', N, 'white', { r: 0.05, cast: false }); root.add(dots.mesh);
  const tones = BANDS.map(([, c]) => new THREE.Color(c)), eye = new THREE.Vector3(0, 1.22, 0.4), d = new THREE.Vector3(), turn = new THREE.Quaternion();
  const F = Array.from({ length: N }, () => ({ q: new THREE.Vector3(), v: new THREE.Vector3(), hit: -1, age: 0, life: 0 }));
  let through = BANDS.map(() => 1), clock = 0;
  const pick = () => { let u = rand() * through.reduce((a, b) => a + b, 0); for (let i = 0; i < 5; i++) if ((u -= through[i]) <= 0) return i; return 4; };
  const launch = (f, i, fresh) => {
    const b = pick(), chance = p.air ? clamp(tau(BANDS[b][0]) * 1.4, 0, 0.6) : 0;
    f.hit = rand() < chance ? (rand() < 0.3 ? 0 : rand.int(0, MOL - 1)) : -1;
    if (f.hit >= 0) f.q.copy(spots[f.hit].q); else f.q.set(rand.range(-3.2, 3.2), 0, rand.range(-2.4, 3)).multiplyScalar(0.95);
    f.v.copy(d).multiplyScalar(-3.2); f.life = 6.4 / 3.2; f.q.addScaledVector(f.v, -f.life); f.age = 0; f.done = false;
    if (fresh) { const k = rand() * f.life; f.age = k; f.q.addScaledVector(f.v, k); }
    dots.tint(i, tones[b]);
  };
  s.anchor('sun', () => (p.mode === 'path' ? sunAt() : root.visible && disc));
  s.anchor('molecule', () => root.visible && p.air && spots[0].q);
  s.anchor('eye', () => root.visible && eye); s.anchor('zenith', () => root.visible && [0.9, 4.3, -1.2]); s.anchor('horizon', () => root.visible && [-2.2, 0.45, -3.95]);
  let sunAt = () => [0, 0, 0];
  root.link = (f) => { sunAt = f; };
  return {
    root,
    refresh() {
      const e = (p.sun * Math.PI) / 180, az = 2.55; // the Sun sets behind the scene, a little to the left
      d.set(-Math.cos(e) * Math.sin(az) * 0.62, Math.sin(e), Math.cos(e) * Math.cos(az)).normalize();
      disc.position.copy(d).multiplyScalar(R - 0.12); halo.position.copy(disc.position);
      const ms = airMass(p.sun), mo = ozoneMass(e), hz = Math.min(ms, 16), pos = g.attributes.position, col = g.attributes.color, v = new THREE.Vector3(), f = new Array(NM.length);
      const T = NM.map((_, i) => (p.air ? Math.exp(-TAU[i] * ms) : 1)); through = BANDS.map(([l]) => (p.air ? Math.exp(-tau(l) * ms) : 1) + 0.015);
      // Single scattering: sunlight dimmed on the way in, scattered once, dimmed on the way to the eye.
      const see = (x, y, z) => {
        v.set(x, y, z).normalize(); const mv = airMass(Math.asin(clamp(v.y, 0.002, 1)) * 57.296), c = v.dot(d), ph = 0.75 * (1 + c * c), gap = Math.abs(mv - ms) < 0.02 ? 0.02 : mv - ms;
        for (let i = 0; i < f.length; i++) f[i] = p.air ? ph * (mv / gap) * (Math.exp(-TAU[i] * ms) - Math.exp(-TAU[i] * (ms + gap))) * Math.exp(-OZONE[i] * mo - HAZE[i] * hz * Math.min(mv, 14) / 16) : 0;
        return rgb(f);
      };
      // The eye adapts: dim evening skies are shown brighter, as you would see them.
      const zen = see(0.2, 1, -0.4), glow = 0.42 / Math.max(1e-4, (zen[0] + zen[1] + zen[2]) / 3 + 0.02);
      for (let i = 0; i < pos.count; i++) { let c = see(pos.getX(i), pos.getY(i), pos.getZ(i)); const Y = 0.21 * c[0] + 0.72 * c[1] + 0.07 * c[2] + 1e-6, m = (1 - Math.exp(-Y * glow)) / Y; c = c.map((k) => Math.min(1, k * m)); col.setXYZ(i, p.air ? c[0] : 0.004, p.air ? c[1] : 0.004, p.air ? c[2] : 0.008); }
      col.needsUpdate = true;
      const S = rgb(T.map((v, i) => (p.air ? v * Math.exp(-HAZE[i] * hz) : 1))), top = Math.max(...S); disc.material.color.setRGB(...S.map((k) => k / top)); halo.material.color.copy(disc.material.color);
      s.key.position.copy(d).multiplyScalar(20); s.key.position.y = Math.max(1.4, s.key.position.y); s.key.color.copy(disc.material.color).lerp(new THREE.Color('#ffffff'), 0.35);
      s.key.intensity = 1.1 + 1.4 * Math.sin(e); s.hemi.intensity = (s.c.dark ? 0.9 : 1.2) + (p.air ? 0.5 * Math.sin(e) : -0.4);
      spots.forEach(({ q, r }, i) => { if (p.air) mols.turn(i, q.x, q.y, q.z, 1, r); else mols.hide(i); }); mols.done();
      F.forEach((q, i) => { launch(q, i, true); if (!p.air) dots.hide(i); }); dots.done(); halo.visible = p.air;
      s.read('a', p.air ? `Sun ${fmt(p.sun, 0)}° up: light crosses ${fmt(ms, ms < 3 ? 1 : 0)} × the air overhead` : `Sun ${fmt(p.sun, 0)}° up, no air`); s.read('d', !p.air ? 'Black, with the Sun up' : p.sun < 8 ? 'Red and orange near the Sun' : 'Blue from every side'); if (p.air) left(s, ms); else { s.read('b', '100 %'); s.read('c', '100 %'); }
    },
    update(dt, t) {
      if (!p.air) return; // nothing to scatter light: the sky stays empty
      for (let i = 0; i < N; i++) {
        const f = F[i]; f.age += dt; f.q.addScaledVector(f.v, dt);
        if (f.hit >= 0 && !f.done && f.age >= f.life) { // thrown off course; many are shown on their way to the eye
          f.done = true; f.q.copy(spots[f.hit].q);
          if (rand() < 0.55) f.v.subVectors(eye, f.q); else f.v.set(rand.gauss(), rand.gauss() + 0.3, rand.gauss());
          f.v.normalize().multiplyScalar(3.2); f.life += 2.2;
        }
        if (f.q.y < 0 || f.age > f.life || (f.done && f.q.distanceTo(eye) < 0.12)) launch(f, i);
        const out = f.q.length() > R + 0.6 && f.q.z < 0;
        if (out) dots.hide(i); else dots.at(i, f.q.x, f.q.y, f.q.z);
      }
      dots.done();
      if (p.air && (clock += dt) > 0.05) { clock = 0; spots.forEach(({ q, r }, i) => { r.multiply(turn.setFromAxisAngle(eye.clone().normalize(), 0.05)); mols.turn(i, q.x, q.y + Math.sin(t + i) * 0.03, q.z, 1, r); }); mols.done(); }
    },
  };
}

// ---------- 2. short and long ways through the air ----------

function pathScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(9), R = 9, H = 1.35;
  // A slice of the round Earth with its layer of air, in front of black space.
  const slice = (r0, r1, a, depth, name, o = {}) => { const pts = []; for (let i = 0; i <= 40; i++) { const q = -a + (i / 20) * a; pts.push([r1 * Math.sin(q), r1 * Math.cos(q) - R]); } for (let i = 40; i >= 0; i--) { const q = -a + (i / 20) * a; pts.push([r0 * Math.sin(q), r0 * Math.cos(q) - R]); } root.add(s.extrude(pts, depth, name, o)); };
  slice(R - 7, R - 0.95, 0.8, 2.36, 'rock', { texSize: 2.6 }); slice(R - 0.95, R - 0.12, 0.8, 2.4, 'soil', {}); slice(R - 0.12, R, 0.8, 2.42, 'grass', {});
  // Air thins out upwards: six shells, each paler than the one below.
  for (let k = 0; k < 6; k++) slice(R + (H * k) / 6, R + (H * (k + 1)) / 6, 0.8, 0.8, '#6fb1ea', { opacity: 0.46 * 0.64 ** k, plain: true, at: [0, 0, -0.78] }); // behind the people and houses, so that these stay clear
  root.add(s.ball(70, '#0b1022', { side: 'back', plain: true, cast: false }), starfield(s, { n: 420, r: 45, size: 0.16 }));
  // Small things to stand on the round ground: q is the angle from the top.
  const plant = (o, q, z) => { o.position.set(R * Math.sin(q), R * Math.cos(q) - R - 0.01, z); o.rotation.z = -q; root.add(o); }; plant(house(s, { w: 0.62, h: 0.42, d: 0.5 }), 0.25, 0.1); [[0.14, -0.1, 0.6, 1], [0.35, 0.3, 0.62, 2], [0.42, -0.1, 0.5, 3], [0.5, 0.5, 0.55, 4], [-0.24, -0.2, 0.36, 2], [-0.5, 0.2, 0.42, 3], [-0.56, -0.1, 0.5, 1]].forEach(([q, z, h, seed]) => plant(tree(s, { h, seed }), q, z));
  const who = person(s, { h: 0.68, shirt: 'orange' }); who.rotation.y = -Math.PI / 2; who.position.z = 0.1; root.add(who);
  const SEG = 26, beam = s.many(new THREE.CylinderGeometry(0.13, 0.13, 1, 14), SEG + 8, 'white', { plain: true, opacity: 0.98 }); root.add(beam.mesh); beam.mesh.renderOrder = 6;
  const N = 120, dots = s.many('ball', N, 'white', { r: 0.05, cast: false, plain: true, opacity: 0.98 }); root.add(dots.mesh); dots.mesh.renderOrder = 7;
  const sun = s.ball(0.42, '#fff3cf', { plain: true }), halo = s.glow('sun', 2, { opacity: 0.6 }); root.add(sun, halo);
  const tones = BANDS.map(([, c]) => new THREE.Color(c)), d = new THREE.Vector3(), end = new THREE.Vector3(0, 0.56, 0), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), tint = new THREE.Color();
  const F = Array.from({ length: N }, () => ({ q: new THREE.Vector3(), v: new THREE.Vector3(), age: 9, life: 0 }));
  let L = 3, m = 1;
  root.visible = false;
  s.anchor('top', () => root.visible && at.copy(end).addScaledVector(d, L)); s.anchor('beamEnd', () => root.visible && at.copy(end).addScaledVector(d, 0.7)); s.anchor('side', () => root.visible && at.copy(end).addScaledVector(d, L * 0.5).add(new THREE.Vector3(0, 0.45, 0.4)));
  s.label('air', () => root.visible && [3.9, 0.05, 1.2], { side: 'center' }); s.label('space', () => root.visible && [4.6, 3.6, -1.3], { side: 'center' });
  return {
    root, sunAt: () => sun,
    refresh() {
      const e = (p.sun * Math.PI) / 180;
      d.set(-Math.cos(e), Math.sin(e), 0); m = airMass(p.sun);
      // Length of the beam inside the drawn shell. The colours use the real amount of air, not this one.
      const h = R + end.y; L = -h * Math.sin(e) + Math.sqrt((R + H) ** 2 - (h * Math.cos(e)) ** 2);
      q.setFromUnitVectors(up, d);
      for (let i = 0; i < SEG + 8; i++) {
        const f = (i + 0.5) / SEG, len = f * L;
        at.copy(end).addScaledVector(d, len); beam.turn(i, at.x, at.y, at.z, [1, (L / SEG) * 1.02, 1], q);
        const c = rgb(NM.map((_, k) => Math.exp(-TAU[k] * m * clamp(1 - f, 0, 1)))), top = Math.max(...c);
        beam.tint(i, tint.setRGB(...c.map((v) => v / top)));
      }
      beam.done();
      sun.position.copy(end).addScaledVector(d, L * (1 + 8 / SEG) + 0.4); halo.position.copy(sun.position);
      s.read('a', `Sun ${fmt(p.sun, 0)}° up: ${fmt(m, m < 3 ? 1 : 0)} × the air overhead`); s.read('d', p.sun < 8 ? 'Orange at the end of the way' : p.sun < 20 ? 'Yellowish at the end of the way' : 'Still nearly white'); left(s, m);
    },
    update(dt) {
      for (let i = 0; i < N; i++) {
        const f = F[i]; f.age += dt; f.q.addScaledVector(f.v, dt);
        if (f.age > f.life) {
          // Light lost from the beam, colour by colour, at the depth where it is lost.
          const b = rand.int(0, 4), way = -Math.log(1 - rand()) / (tau(BANDS[b][0]) * m);
          f.age = 0; f.life = 0.3 + rand() * 0.6;
          if (way < 1) { f.life = 1.5; f.q.copy(end).addScaledVector(d, L * (1 - way)); f.v.set(rand.gauss(), rand.gauss(), rand.gauss()).addScaledVector(d, 0).normalize().multiplyScalar(1.25); dots.tint(i, tones[b]); } else f.q.set(0, -99, 0);
        }
        dots.at(i, f.q.x, f.q.y, f.q.z, clamp((f.life - f.age) * 3, 0, 1));
      }
      dots.done();
    },
  };
}

// ---------- 3. sunlight going down into the sea ----------

function seaScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(12), H = 4.6, M = H / 21; // 21 m of water
  root.visible = false;
  const sea = water(s, { w: 5.6, d: 2.8, h: H, opacity: 0.5 }); sea.position.x = -0.5; root.add(sea);
  sea.traverse((o) => { if (o.material) o.material = o.material.clone(); });
  root.add(s.box(5.7, 0.16, 2.9, 'sand', { at: [-0.5, -H - 0.11, 0], tex: 'sand' }));
  // Stones and weeds on the sea floor.
  root.add(...[[1.7, -0.75, 0.3, 3], [1.25, -0.95, 0.2, 5], [2.0, -0.3, 0.17, 7], [-3.0, 0.9, 0.16, 9]].map(([x, z, r, seed]) => s.blob(r, 'rock', { seed, bump: 0.28, squash: [1.2, 0.75, 1], at: [x, -H + r * 0.3, z] })), ...[[1.45, -0.7, 0.9], [1.6, -1.0, 1.15], [1.9, -0.9, 0.75], [0.95, -1.05, 0.7]].map(([x, z, h], i) => s.tube([0, 0.25, 0.5, 0.75, 1].map((u) => [x + 0.07 * Math.sin(u * 7 + i), -H - 0.02 + u * h, z + 0.05 * Math.cos(u * 6 + i)]), 0.03, 'leaf')));
  for (let i = 0; i <= 4; i++) { const y = -i * 5 * M; root.add(s.box(0.16, 0.02, 0.02, 'ink', { at: [2.4, y, 1.42] })); s.label(i ? `${i * 5} m` : 'surface', () => root.visible && [2.45, y, 1.42], { side: 'right', plain: true }); }
  const late = s.group(); late.renderOrder = 6; root.add(late); // drawn after the water, so its tint does not count twice
  // Five shafts of sunlight at the back: the width shows how much of each colour is left.
  const shafts = BANDS.map(([, c], i) => { const g = s.lathe([[0.2, 0], [0.2, 1]], c, { plain: true, opacity: 0.9, at: [-2.75 + i * 0.56, 0, -0.7] }); late.add(g); return g; });
  const N = 150, dots = s.many('ball', N, 'white', { r: 0.05, cast: false, opacity: 0.98 }); late.add(dots.mesh);
  const tones = BANDS.map(([, c]) => new THREE.Color(c));
  const F = Array.from({ length: N }, () => ({ x: 0, z: 0, y: 0, dir: -1, turn: 0, left: 0, b: 0, wait: rand() * 4 }));
  // A white plate and a red fish on a line.
  const plate = s.cyl(0.42, 0.05, '#ffffff', { plain: true, seg: 48 }); plate.material = plate.material.clone(); plate.material.transparent = true;
  const red = fish(s, { size: 0.85, name: '#d32a1e' }), skin = s.mat('#d32a1e', { plain: true }).clone(); skin.transparent = true; red.children.slice(0, 3).forEach((o) => o.traverse((k) => { if (k.isMesh) k.material = skin; }));
  const dinghy = s.group(s.group(s.ring(0.34, 0.085, 'orange', { rough: 0.4 }), s.disc(0.33, 'black', { rot: [0, 0, 0], at: [0, 0, -0.03], side: 'double' })), ...[-0.13, 0.17].map((x) => s.capsule(0.045, 0.34, 'orange', { at: [x, 0.03, 0], rot: [Math.PI / 2, 0, 0], rough: 0.4 })), s.tube([[-0.42, 0.1, 0.1], [-0.1, 0.13, 0.4], [0.05, 0.05, 0.62]], 0.012, 'wood', { seg: 8 })); dinghy.children[0].rotation.x = -Math.PI / 2;
  const line = s.cyl(0.012, 1, 'black', { seg: 6 }); red.renderOrder = 6; late.add(plate, red); root.add(line, dinghy);
  // A rubber dinghy holds the line.
  dinghy.children[0].scale.set(1.15, 0.72, 1); dinghy.position.set(1.02, 0.07, 0.55);
  // The glass of water on dry land.
  root.add(table(s, { w: 1.25, d: 1.1, h: 0.07, y: 0, legs: 0.45 }).translateX(3.95).translateZ(0.2), s.box(1.76, 0.14, 1.9, 'concrete', { at: [3.95, -0.59, 0.1] }), s.box(1.66, 4.0, 1.8, 'stone', { at: [3.95, -2.66, 0.1], tex: 'stone' })); // a quay of stone

  const glass = vessel(s, { kind: 'glass', r: 0.3, h: 0.85, level: 0.8, liquid: 'white' }); glass.position.set(3.85, 0, 0.35); root.add(glass);
  glass.liquid.material.opacity = 0.2;
  const lemon = s.ball(0.17, 'yellow', { at: [3.75, 0.17, -0.25] }); lemon.scale.set(1.25, 1, 1); root.add(lemon);
  // One water molecule, drawn enormous in front of the tank, shaking along its bonds.
  const h2o = molecule(s, 'H2O', { size: 0.5 }), rest = h2o.atoms.map((o) => o.position.clone()); h2o.position.set(0.05, -2.75, 1.75); root.add(h2o);
  s.label('water molecule', () => root.visible && [0.05, -3.2, 1.75], { side: 'bottom' }); s.anchor('shake', () => root.visible && h2o);
  s.anchor('glass', () => root.visible && [3.92, 0.5, 0.6]); s.anchor('redBeam', () => root.visible && [-0.51, -3 * M, -0.5]); s.anchor('blueBeam', () => root.visible && [-2.75, -14 * M, -0.5]);
  s.anchor('plate', () => root.visible && [0.75, -p.depth * M, 0.8]); s.anchor('fish', () => root.visible && red); s.anchor('surface', () => root.visible && [-1.6, 0.02, 0.9]); s.anchor('back', () => root.visible && back);
  const back = new THREE.Vector3(-1, -0.6, 0.6), a = new Array(NM.length), waterCol = new THREE.Color();
  const share = (l, m) => Math.exp(-inWater(l, p.algae) * m);
  return {
    root,
    refresh() {
      NM.forEach((l, i) => { a[i] = inWater(l, p.algae); });
      shafts.forEach((m, i) => { const pts = []; for (let k = 0; k <= 30; k++) pts.push(new THREE.Vector2(0.21 * share(BANDS[i][0], (k / 30) * 21), -(k / 30) * H)); m.geometry.dispose(); m.geometry = new THREE.LatheGeometry(pts.reverse(), 24); });
      // What comes back up from deep water: scattered a little everywhere, absorbed on the way.
      const deep = rgb(NM.map((l, i) => { const b = 0.0011 * (500 / l) ** 4.3 + (p.algae ? 0.006 : 0.0002); return b / (a[i] + b); })), k = 0.42 / Math.max(...deep);
      waterCol.setRGB(...deep.map((v) => v * k)).lerp(s.tone(p.algae ? 'leaf' : 'water'), 0.45); sea.children.forEach((o, i) => { o.material.color.copy(waterCol).multiplyScalar(i ? 1 : 1.8).lerp(new THREE.Color('#ffffff'), i ? 0.02 : 0.12); });
      // Plate and fish seen from above: the light has gone down and come up again.
      const bright = Math.exp(p.depth * (p.algae ? 0.09 : 0.055)), see = (f) => new THREE.Color().setRGB(...rgb(NM.map((l) => f(l) * share(l, 2 * p.depth))).map((v) => clamp(v * bright, 0, 1)));
      plate.material.color.copy(see(() => 0.92)); skin.color.copy(see((l) => 0.03 + 0.85 / (1 + Math.exp(-(l - 610) / 9))));
      const y = -p.depth * M; plate.position.set(0.75, y, 0.55); red.position.set(1.62, y, 0.6); line.scale.y = -y + 0.1; line.position.set(0.95, y / 2 + 0.05, 0.55);
      s.read('a', `${fmt(p.depth, 1)} m deep`); s.read('b', `${fmt(100 * share(450, p.depth), 0)} %`); s.read('c', `${fmt(100 * share(650, p.depth), p.depth > 9 ? 1 : 0)} %`); const lit = share(650, p.depth); s.read('d', lit > 0.6 ? 'Still looks red' : lit > 0.06 ? 'Looks dull and brownish' : 'Looks nearly black');
    },
    update(dt, t) {
      sea.set((x, z) => 0.045 * Math.sin(x * 1.5 + t * 1.3) + 0.03 * Math.sin(z * 2.4 - t * 1.1 + x));
      red.children[1].rotation.y = Math.sin(t * 5) * 0.5; const jolt = 0.12 * Math.sin(t * 26) * (0.35 + 0.65 * Math.exp(-(t % 1.6) * 1.8)); [1, 2].forEach((i) => h2o.atoms[i].position.copy(rest[i]).sub(rest[0]).multiplyScalar(1 + (i === 1 ? jolt : -jolt)).add(rest[0])); let shown = false;
      for (let i = 0; i < N; i++) {
        const f = F[i];
        if (f.wait > 0) { f.wait -= dt; dots.hide(i); if (f.wait <= 0) { f.b = i % 5; f.x = rand.range(-3.1, 0.3); f.z = rand.range(0.2, 1.2); f.y = 0.9; f.dir = -1; f.turn = -rand.range(3, 19); f.left = -Math.log(1 - rand()) / inWater(BANDS[f.b][0], p.algae); dots.tint(i, tones[f.b]); } continue; }
        const step = 1.5 * dt; f.y += f.dir * step;
        if (f.y < 0) f.left -= step / M; // metres of water it can still cross before a molecule soaks it up
        if (f.dir < 0 && f.y < f.turn * M) f.dir = 1;
        if (f.left < 0 || f.y > 1.1) f.wait = rand() * 0.8;
        else { dots.at(i, f.x, f.y, f.z, clamp(f.left * 0.8, 0.2, 1)); if (f.dir > 0 && f.y < 0.4 && !shown) { shown = true; back.lerp(new THREE.Vector3(f.x, f.y, f.z), f.y > -0.4 ? 0 : 1); } }
      }
      dots.done();
    },
  };
}

// ---------- 4. the wave itself ----------

function waveScene(s) {
  const { p, THREE } = s, root = s.add(s.group()), N = 61, W = 8, LAM = 2.4, A = 1;
  root.visible = false;
  const e = s.rope(N, 'accent', { r: 0.045 }), b = s.rope(N, 'muted', { r: 0.028 }); root.add(e.bodies.mesh, e.joints.mesh, b.bodies.mesh, b.joints.mesh);
  const ups = Array.from({ length: 21 }, () => { const a = s.arrow('accent', { r: 0.022 }); a.children.forEach((o) => { o.material = o.material.clone(); }); root.add(a); return a; }), sides = Array.from({ length: 21 }, () => { const a = s.arrow('muted', { r: 0.016 }); root.add(a); return a; });
  root.add(s.cyl(0.012, W, 'faint', { rot: [0, 0, Math.PI / 2] }));
  // Things of about the same size, drawn to the scale at which every wave here has the same length.
  const mug = cup(s, { r: 0.8, h: 1.9 }), man = person(s, { h: 1.36, shirt: 'orange' }), cell = bloodCell(s, { r: 0.96 }), germ = virus(s, { r: 0.17 }), h2o = molecule(s, 'H2O', { size: 2.4 });
  const things = { radio: man, micro: mug, infra: cell, visible: germ, xray: h2o };
  for (const [k, o] of Object.entries(things)) { root.add(o); o.position.set(0, k === 'radio' || k === 'micro' ? -1.68 : k === 'xray' ? -1.45 : k === 'infra' ? -1.3 : -1, k === 'visible' ? 1.5 : 1.8); }
  cell.rotation.x = 0.7; man.rotation.y = 0.4;
  const tag = { radio: 'person', micro: 'mug', infra: 'red blood cell', visible: 'virus', xray: 'water molecule' };
  const what = s.label('', () => root.visible && [p.kind === 'radio' ? 0.4 : p.kind === 'visible' ? 0.35 : 1.4, p.kind === 'visible' ? -1 : -1.3, 2.2], { side: 'right' }), span = s.arrow('ink', { r: 0.02 }), span2 = s.arrow('ink', { r: 0.02 }); root.add(span, span2);
  const len = s.label('', () => root.visible && mid, { side: 'top' }), mid = new THREE.Vector3(0, 1.4, 0), col = new THREE.Color();
  s.label('electric', () => root.visible && [-3.9, 0.9, 0], { side: 'top', plain: true }); s.label('magnetic', () => root.visible && [-3.9, 0, 0.95], { side: 'bottom', plain: true });
  s.anchor('waves', () => root.visible && [mid.x, 1.12, 0]); s.anchor('thing', () => root.visible && things[p.kind].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, p.kind === 'radio' ? 0.8 : p.kind === 'micro' ? 1 : 0, 0)));
  let lam = LAM, phase = 0;
  return {
    root,
    refresh() {
      const seen = p.kind === 'visible'; lam = seen ? (LAM * p.nm) / 550 : LAM;
      for (const [k, o] of Object.entries(things)) o.visible = k === p.kind;
      if (seen) { const c = rgb(NM.map((l) => Math.exp(-(((l - p.nm) / 14) ** 2)))), top = Math.max(...c); col.setRGB(...c.map((v) => (v / top) * 0.85)); } else col.copy(s.tone('accent'));
      e.tint(col); ups.forEach((a) => a.children.forEach((o) => o.material.color.copy(col)));
      const [, size, like, beats] = KINDS[p.kind];
      what.set(tag[p.kind]); len.set(seen ? `${fmt(p.nm, 0)} nm` : size);
      s.read('a', seen ? `${fmt(p.nm, 0)} millionths of a millimetre` : size); s.read('b', like); s.read('c', seen ? 'Yes' : 'No'); s.read('d', seen ? `${fmt(299792 / p.nm, 0)} trillion` : beats);
    },
    update(dt) {
      phase += dt * 1.1; // every kind moves at the same speed
      const f = (x) => Math.sin(((x - phase) / lam) * Math.PI * 2) * A, X = (i, n) => -W / 2 + (i / n) * W;
      e.set(Array.from({ length: N }, (_, i) => [X(i, N - 1), f(X(i, N - 1)), 0])); b.set(Array.from({ length: N }, (_, i) => [X(i, N - 1), 0, f(X(i, N - 1))]));
      ups.forEach((a, i) => { const x = X(i, 20); a.set([x, 0, 0], [x, f(x), 0]); }); sides.forEach((a, i) => { const x = X(i, 20); a.set([x, 0, 0], [x, 0, f(x)]); });
      // Mark one wavelength, crest to crest, and let it travel along.
      const c0 = phase + lam / 4, k = Math.floor((c0 + lam * 0.9) / lam), x0 = c0 - k * lam;
      span.set([x0 + lam / 2, 1.22, 0], [x0, 1.22, 0]); span2.set([x0 + lam / 2, 1.22, 0], [x0 + lam, 1.22, 0]); mid.set(x0 + lam / 2, 1.3, 0);
    },
  };
}
