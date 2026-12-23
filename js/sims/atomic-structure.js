// Three scenes about what is inside an atom: an atom you build from protons, neutrons and electrons
// (hydrogen to uranium, real shell filling and real stable isotopes), a metal in white light (measured
// reflectivity), and the atoms of a shoe pressed onto the atoms of a floor.
import { fmt, clamp } from '../kit.js';
import { person, table } from '../sim/props.js';
import { byZ, bySymbol } from '../data/elements.js';

// Neutron numbers of the stable nuclides for Z = 1–82 (half-life above 10¹⁵ years counts as stable). Source: IAEA Live Chart; xenon-124: XENON1T 2019 (arXiv:1904.11002).
const STABLE = '0 1|1 2|3 4|5|5 6|6 7|7 8|8 9 10|10|10 11 12|12|12 13 14|14|14 15 16|16|16 17 18 20|18 20|18 20 22|20 22|20 22 23 24 26 28|24|24 25 26 27 28|27 28|26 28 29 30|30|28 30 31 32|32|30 32 33 34 36|34 36|34 36 37 38 40|38 40|38 40 41 42 44|42|40 42 43 44 46 48|44 46|42 44 46 47 48 50|48|46 48 49 50|50|50 51 52 54 56|52|50 52 53 54 55 56 58||52 54 55 56 57 58 60|58|56 58 59 60 62 64|60 62|58 60 62 63 64 65 66 68|64|62 64 65 66 67 68 69 70 72 74|70 72|68 70 71 72 73 74 76 78|74|70 72 74 75 76 77 78 80 82|78|74 76 78 79 80 81 82|82|78 80 82 84|82|82 83 84 85 86 88 90||82 86 87 88 90 92|88 90|90 91 92 93 94 96|94|90 92 94 95 96 97 98|98|94 96 98 99 100 102|100|98 100 101 102 103 104 106|104|102 104 105 106 107 108|108|106 108 109 110 112|110|110 111 112 113 114 116|114 116|114 116 117 118 120|118|116 118 119 120 121 122 124|122 124|122 124 125 126'.split('|').map((x) => x.split(' ').filter(Boolean).map(Number));
const stable = (z, n) => STABLE[z - 1]?.includes(n) || (z === 83 && n === 126);

/** Electrons per shell for a neutral atom, read from its configuration in the element table. */
function shellsOf(z) {
  const out = [];
  const add = (cfg) => { const core = cfg.match(/\[(\w+)\]/); if (core) add(bySymbol(core[1]).config); for (const [, n, , k] of cfg.matchAll(/(\d)([spdf])(\d+)/g)) out[n - 1] = (out[n - 1] || 0) + Number(k); };
  if (z > 0) add(byZ(Math.min(z, 118)).config);
  return out;
}
/** An ion loses its outermost electrons first; a negative ion fills up like the next neutral atom. */
function shells(z, e) {
  if (e >= z) return shellsOf(e);
  const out = shellsOf(z);
  for (let k = z - e; k > 0; k--) { while (out.length && !out[out.length - 1]) out.pop(); out[out.length - 1] -= 1; }
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}

export default {
  id: 'atomic-structure',
  label: 'A cut-open atom: a nucleus of red and grey balls with electrons moving on shells around it',
  views: {
    home: { from: [4.6, 3.6, 9.4], at: [0, 0, 0], tall: true },
    nucleus: { from: [1.7, 1.3, 4.1], at: [0, 0, 0], tall: true },
    light: { from: [0.8, 3.1, 10.6], at: [0, 1.95, 0] },
    shoe: { from: [1.6, 2.6, 16.6], at: [0.1, 1.35, 0] },
    touch: { from: [2.9, 2.9, 10.4], at: [1.9, 1.35, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'build', options: [{ value: 'build', label: 'Build an atom', view: 'home' }, { value: 'colour', label: 'Metal in light', view: 'light' }, { value: 'floor', label: 'Shoe on a floor', view: 'shoe' }] },
    protons: { label: 'Protons', min: 1, max: 92, step: 1, value: 6, when: (p) => p.mode === 'build' },
    neutrons: { label: 'Neutrons', min: 0, max: 146, step: 1, value: 6, when: (p) => p.mode === 'build' },
    electrons: { label: 'Electrons', min: 0, max: 92, step: 1, value: 6, when: (p) => p.mode === 'build' },
    cloud: { label: 'Electrons as clouds', value: false, when: (p) => p.mode === 'build' },
    metal: { label: 'Metal', value: 'gold', options: [{ value: 'gold', label: 'Gold' }, { value: 'silver', label: 'Silver' }, { value: 'lead', label: 'Lead' }], when: (p) => p.mode === 'colour' },
    press: { label: 'People standing on this shoe', min: 0, max: 6.3, step: 0.1, value: 0, format: (v) => fmt(10 ** v).replace(/\B(?=(\d{3})+$)/g, ','), when: (p) => p.mode === 'floor' },
    rule: { label: 'Electrons refuse to share a place', value: true, when: (p) => p.mode === 'floor' },
  },
  actions: { add: { label: '+ Proton', primary: true }, carbon: 'Carbon', c14: 'Carbon-14', sodium: 'Sodium ion', gold: 'Gold', lead: 'Lead' },
  readouts: { a: 'This is', b: { build: 'Nucleus', colour: 'Nucleus', floor: 'Their centres' }, c: { build: 'Electrons', colour: 'Blue light', floor: 'Their clouds' }, d: { build: 'Charge', colour: 'Red light', floor: 'Push back' } },
  notes: {
    nucleus: { title: 'The nucleus', text: 'Protons (red) and neutrons (grey). It holds almost all the mass. Really it is far smaller than drawn here.' },
    electron: { title: 'An electron', text: 'It stays on its shell, but not on a fixed track. Only the outermost ones meet other atoms.' },
    metal: { title: 'A smooth metal', text: 'Each dot is a bit of light. The metal throws some colours back better than others; the rest warms it a little.' },
    gap: { title: 'Where the clouds overlap', text: 'Red marks the overlap. The more people stand here, the more the electron clouds overlap, and the harder they push back.' },
  },
  anchors: ['name', 'shell', 'lamp', 'eye', 'swallowed', 'sole', 'boards', 'person'],

  build(s) {
    const { p } = s;
    const scenes = { build: atom(s), colour: colour(s), floor: floor(s) };
    const ground = s.ground(-3.95);
    const make = (z, n, e) => () => { s.set('mode', 'build'); s.set('protons', z); s.set('neutrons', n); s.set('electrons', e); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; ground.visible = v !== 'floor'; scenes[v].start(); } },
      act: { add() { s.set('mode', 'build'); s.set('protons', p.protons + 1); }, carbon: make(6, 6, 6), c14: make(6, 8, 6), sodium: make(11, 12, 10), gold: make(79, 118, 79), lead: make(82, 126, 82) },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- 1. protons, neutrons, electrons ----------

function atom(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(5);
  const R = 0.165, MAX = 270, DOTS = s.low ? 1100 : 2200;
  // Places in the nucleus: close packing around a point, nearest first.
  const sites = [], d = R * 1.86;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) for (let k = -6; k <= 6; k++) if ((i + j + k) % 2 === 0) sites.push([(i * d) / Math.SQRT2 + 0.05, (j * d) / Math.SQRT2 + 0.03, (k * d) / Math.SQRT2 - 0.04]);
  sites.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  const balls = s.many('ball', MAX, 'hot', { r: R, seg: 2, rough: 0.5 }), dots = s.many('ball', 110, 'cold', { r: 0.085, seg: 2, rough: 0.4 });
  const mist = s.many('ball', DOTS, 'cold', { r: 0.038, seg: 0, cast: false });
  root.add(balls.mesh, dots.mesh, mist.mesh);
  // Shells: open bowls, so one can look inside.
  const bowls = Array.from({ length: 7 }, (_, i) => { const m = s.mesh(new THREE.SphereGeometry(1, 48, 28, 2.5, 3.6, 0.0, Math.PI), i % 2 ? 'accent' : 'cold', { opacity: 0.13, side: 'double', cast: false, receive: false, rough: 0.9 }); m.renderOrder = 7 - i; root.add(m); return { m, r: 2 }; });
  const red = s.tone('hot'), grey = s.tone(s.c.dark ? 'steel' : 'stone');
  const core = [], gone = [], cloud = [], left = [], q = new THREE.Quaternion(), v = new THREE.Vector3(), axis = new THREE.Vector3();
  const tag = s.label('Carbon', () => root.visible && [0, outer + 0.15, 0], { side: 'top' });
  let outer = 2.6, count = [], clock = 0;
  const random = () => { const y = rand.range(-1, 1), a = rand() * 6.283, h = Math.sqrt(1 - y * y); return [h * Math.cos(a), y, h * Math.sin(a)]; };
  const nucleusR = () => R * 1.12 * Math.cbrt(core.length / 0.74);
  const shellR = (i) => { const m = Math.max(1, count.length), in0 = Math.max(1.15, nucleusR() + 0.45), out = Math.max(in0 + 0.24 * (m - 1), Math.min(2.9, 1.9 + 0.3 * m)); return m === 1 ? in0 + 0.5 : in0 + ((out - in0) * i) / (m - 1); };
  function balance() {
    for (const [kind, want] of [[1, p.protons], [0, p.neutrons]]) {
      let have = core.reduce((n, c) => n + (c.kind === kind ? 1 : 0), 0);
      // Mix the two kinds: new ones go in at a random place in the list.
      for (; have < want; have++) { const u = random(); core.splice(rand.int(0, core.length), 0, { kind, at: u.map((x) => x * (core.length > 3 ? 4.2 : 0.4)) }); }
      for (let i = core.length - 1; i >= 0 && have > want; i--) if (core[i].kind === kind) { const c = core.splice(i, 1)[0], l = Math.hypot(...c.at) || 1; gone.push({ ...c, vel: c.at.map((x) => (x / l) * 5), age: 0 }); have -= 1; }
    }
    count = shells(p.protons, p.electrons);
    let k = 0;
    count.forEach((n, i) => { for (let j = 0; j < n; j++, k++) { const e = (cloud[k] ??= { u: new THREE.Vector3(...random()), axis: new THREE.Vector3(...random()), w: rand.range(0.5, 1), r: 5 }); e.shell = i; } });
    while (cloud.length > k) { const e = cloud.pop(); left.push({ at: e.u.clone().multiplyScalar(e.r), u: e.u.clone(), age: 0 }); }
  }
  const drops = Array.from({ length: DOTS }, () => ({ u: random(), g: rand.gauss(), e: rand(), age: rand() }));
  s.anchor('nucleus', () => root.visible && [nucleusR() * 0.6, nucleusR() * 0.45, nucleusR() * 0.65]);
  s.anchor('electron', () => root.visible && cloud.length && !p.cloud && cloud[cloud.length - 1].u.clone().multiplyScalar(cloud[cloud.length - 1].r));
  s.anchor('shell', () => root.visible && [-outer * 0.72, outer * 0.62, outer * 0.3]);
  s.anchor('name', () => root.visible && [0, outer + 0.1, 0]);
  return {
    root,
    start() { gone.length = left.length = 0; core.length = 0; balance(); core.forEach((c, i) => { c.at = [...sites[i]]; }); cloud.forEach((e) => { e.r = shellR(e.shell); }); outer = shellR(count.length - 1); },
    update(dt, t) {
      balance();
      const ok = stable(p.protons, p.neutrons), k = Math.min(1, dt * 5);
      let n = 0;
      core.forEach((c, i) => {
        const to = sites[i], shake = ok ? 0.012 : 0.05;
        for (let j = 0; j < 3; j++) c.at[j] += (to[j] - c.at[j]) * k;
        balls.at(n, c.at[0] + Math.sin(t * 9 + i * 1.7) * shake, c.at[1] + Math.sin(t * 11 + i * 2.3) * shake, c.at[2] + Math.cos(t * 10 + i) * shake).tint(n++, c.kind ? red : grey);
      });
      for (let i = gone.length - 1; i >= 0; i--) { const c = gone[i]; c.age += dt; for (let j = 0; j < 3; j++) c.at[j] += c.vel[j] * dt; if (c.age > 1.6 || n >= MAX) gone.splice(i, 1); else balls.at(n, ...c.at, Math.min(1, 3.2 - c.age * 2)).tint(n++, c.kind ? red : grey); }
      while (n < MAX) balls.hide(n++);
      balls.done();
      outer += ((count.length ? shellR(count.length - 1) : nucleusR() + 0.2) - outer) * k;
      bowls.forEach((b, i) => { const on = i < count.length; b.r += ((on ? shellR(i) : outer) - b.r) * k; b.m.visible = on; b.m.scale.setScalar(b.r); });
      let m = 0;
      cloud.forEach((e) => {
        axis.set(Math.sin(t * 0.31 + e.w * 9) * 0.5, 0, Math.cos(t * 0.23 + e.w * 5) * 0.5).add(e.axis).normalize();
        e.u.applyQuaternion(q.setFromAxisAngle(axis, dt * e.w * 1.3)).normalize();
        e.r += (shellR(e.shell) - e.r) * k;
        if (p.cloud) dots.hide(m++); else dots.at(m++, e.u.x * e.r, e.u.y * e.r, e.u.z * e.r);
      });
      for (let i = left.length - 1; i >= 0; i--) { const e = left[i]; e.age += dt; e.at.addScaledVector(e.u, dt * 4); if (e.age > 1.2 || m >= 110) left.splice(i, 1); else dots.at(m++, e.at.x, e.at.y, e.at.z, Math.min(1, 2.4 - e.age * 2)); }
      while (m < 110) dots.hide(m++);
      dots.done();
      mist.mesh.visible = p.cloud && cloud.length > 0;
      if (mist.mesh.visible) {
        // Each dot is one possible place of an electron; places keep changing, the cloud stays.
        drops.forEach((o, i) => {
          if ((o.age += dt * 2.2) > 1) { o.age = 0; o.u = random(); o.g = rand.gauss(); o.e = rand(); }
          const e = cloud[Math.floor(o.e * cloud.length)], r = Math.max(0.02, e.r * (1 + o.g * 0.2));
          mist.at(i, o.u[0] * r, o.u[1] * r, o.u[2] * r, Math.sin(o.age * Math.PI));
        });
        mist.done();
      }
      if ((clock += dt) < 0.1) return; clock = 0;
      const el = byZ(p.protons), q0 = p.protons - p.electrons, A = p.protons + p.neutrons;
      tag.set(`${el.name}-${A}${q0 ? ` <sup>${Math.abs(q0) > 1 ? Math.abs(q0) : ''}${q0 > 0 ? '+' : '−'}</sup>` : ''}`);
      s.read('a', `${el.name === 'Aluminum' ? 'Aluminium' : el.name} (${el.symbol})`); s.read('b', `${p.protons} protons + ${p.neutrons} neutrons: ${ok ? 'stable' : p.protons === 92 && p.neutrons > 142 ? 'decays, but very slowly' : 'unstable'}`);
      s.read('c', count.length ? `${p.electrons} on shells of ${count.map((x) => x || 0).join(', ')}` : 'none'); s.read('d', q0 ? `${q0 > 0 ? '+' : '−'}${Math.abs(q0)}: an ion` : 'None: a neutral atom');
    },
  };
}

// ---------- 2. why gold is yellow ----------

// Share of light thrown back at each colour (nm), for smooth metal; from published optical constants.
const COLOURS = [[450, '#4a63d8'], [490, '#35a5c8'], [530, '#4faf52'], [580, '#e2c22f'], [610, '#e88a2c'], [660, '#d0402f']];
const BACK = { gold: [0.38, 0.48, 0.73, 0.91, 0.95, 0.97], silver: [0.97, 0.98, 0.98, 0.98, 0.98, 0.98], lead: [0.62, 0.62, 0.62, 0.62, 0.62, 0.63] };

function colour(s) {
  const { p, THREE } = s, root = s.add(s.group(), 0, 0, 0), rand = s.rng(8);
  root.add(table(s, { w: 9.6, d: 4.4, h: 0.16, y: -0.02, legs: 3.77 }));
  // A cast bar: a rounded block that narrows towards the top, with the stamp of the foundry.
  const shape = s.box(3.5, 0.88, 2, 'gold', { r: 0.13, at: [0, 0.42, 0] }), sp = shape.geometry.attributes.position, sn = shape.geometry.attributes.normal, stamp = s.group();
  for (let i = 0; i < sp.count; i++) { const k = 1 - 0.2 * (sp.getY(i) / 0.88 + 0.5), nx = sn.getX(i), nz = sn.getZ(i), side = Math.max(Math.abs(nx) * 0.4, Math.abs(nz) * 0.23), ny = sn.getY(i) + side, l = Math.hypot(nx, ny, nz); sp.setXYZ(i, sp.getX(i) * k, sp.getY(i) - 0.035 * Math.max(0, ny - 0.8) * 5 * Math.max(0, 1 - (sp.getX(i) / 1.3) ** 2) * Math.max(0, 1 - (sp.getZ(i) / 0.7) ** 2), sp.getZ(i) * k); sn.setXYZ(i, nx / l, ny / l, nz / l); }
  shape.material = shape.material.clone(); root.add(shape);
  stamp.add(s.ring(0.2, 0.016, 'gold', { seg: 40 }), s.ring(0.11, 0.013, 'gold', { arc: 4.4, rot: [0, 0, 0.9], seg: 30 }), ...[0, 1, 2, 3, 4].map((i) => s.box(0.035, i % 2 ? 0.13 : 0.18, 0.02, 'gold', { at: [0.42 + i * 0.085, 0, 0], r: 0.008 })), s.box(0.5, 0.03, 0.02, 'gold', { at: [0.59, -0.16, 0], r: 0.008 })); stamp.traverse((m) => { if (m.isMesh) m.material = shape.material; }); stamp.position.set(-0.9, 0.43, 0.955); stamp.rotation.x = -0.23; root.add(stamp);
  // Spotlight on a stand: an enamelled shade, white inside, with a round bulb.
  const lamp = s.group(s.lathe([[0.001, 0.44], [0.13, 0.43], [0.16, 0.38], [0.17, 0.25], [0.3, 0.14], [0.46, -0.12], [0.54, -0.4], [0.565, -0.41]], 'teal', { rough: 0.35 }), s.lathe([[0.001, 0.2], [0.14, 0.2], [0.28, 0.1], [0.44, -0.13], [0.53, -0.4]], 'white', { rough: 0.5, cast: false }), s.ball(0.22, 'sun', { at: [0, -0.2, 0], glow: 0.9, cast: false }), s.cyl(0.05, 0.16, 'iron', { at: [0, 0.5, 0] })); lamp.position.set(-3.4, 4, 0); lamp.rotation.z = 0.82; root.add(lamp);
  root.add(s.tube([[-3.76, 4.42, -0.02], [-3.98, 4.5, -0.1], [-4.18, 4.3, -0.3], [-4.24, 3.9, -0.42]], 0.045, 'iron'), s.cyl(0.045, 3.95, 'iron', { at: [-4.24, 1.95, -0.42] }), s.lathe([[0.001, 0], [0.56, 0], [0.58, 0.04], [0.52, 0.1], [0.14, 0.15], [0.07, 0.24], [0.045, 0.34]], 'iron', { at: [-4.24, -0.02, -0.42], side: undefined }), s.cyl(0.075, 0.14, 'black', { rot: [Math.PI / 2, 0, 0], at: [-4.24, 3.88, -0.34] }));
  // The eye looks at the bar from the right: a model with a painted iris between two lids.
  const iris = s.paint(256, 256, (ctx) => { const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, '#8a6a34'); g.addColorStop(0.3, '#3f8f86'); g.addColorStop(0.8, '#2a6d6c'); g.addColorStop(1, '#173c42'); ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256); for (let i = 0; i < 150; i++) { const a = i * 0.0419 + 0.02 * Math.sin(i * 5); ctx.strokeStyle = i % 3 ? 'rgba(214,235,214,.26)' : 'rgba(10,40,44,.35)'; ctx.lineWidth = 1 + (i % 4) * 0.6; ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * 44, 128 + Math.sin(a) * 44); ctx.lineTo(128 + Math.cos(a + 0.03) * (96 + (i * 13) % 28), 128 + Math.sin(a + 0.03) * (96 + (i * 13) % 28)); ctx.stroke(); } });
  const lid = (up) => { const g = new THREE.SphereGeometry(0.52, 48, 14), q = g.attributes.position; // skin all round, with an almond-shaped opening at the front
    for (let i = 0; i < q.count; i++) { const v = Math.floor(i / 49) / 14, a = ((i % 49) / 48) * Math.PI * 2, f = Math.max(0, Math.cos(a)) ** 0.7, end = Math.PI / 2 - (up ? 0.46 : 0.56) * f, th = up ? v * end : Math.PI - v * end, r = 0.52 + 0.022 * f * v ** 6; q.setXYZ(i, Math.sin(a) * Math.sin(th) * r, Math.cos(th) * r, Math.cos(a) * Math.sin(th) * r); }
    if (!up) { const n = g.index.array; for (let i = 0; i < n.length; i += 3) [n[i], n[i + 1]] = [n[i + 1], n[i]]; } g.computeVertexNormals(); return s.mesh(g, 'skin', { side: 'double', texSize: 0.3 }); }, lash = (up, i) => { const a = (i / 12 - 0.5) * 2.1, y = up ? 0.23 * Math.cos(a * 0.95) + 0.03 : -0.26 * Math.cos(a * 0.95), r0 = Math.sqrt(0.525 ** 2 - y * y), x = Math.sin(a) * r0, z = Math.cos(a) * r0, k = up ? 0.14 : 0.07; return s.tube([[x, y, z], [x * 1.12, y + (up ? 0.03 : -0.04), z + k * 0.8], [x * 1.25, y + (up ? 0.12 : -0.08), z + k]], 0.007, 'black', { seg: 6, cast: false }); };
  const pupil = s.textured(new THREE.SphereGeometry(0.487, 36, 12, 0, Math.PI * 2, 0, 0.5), iris, { rough: 0.12 }), uv = pupil.geometry.attributes.uv, pp = pupil.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + pp.getX(i) / 0.47, 0.5 + pp.getZ(i) / 0.47); pupil.rotation.x = Math.PI / 2;
  const upper = lid(true), lower = lid(false); const eye = s.group(s.ball(0.48, 'white', { rough: 0.16 }), pupil, s.mesh(new THREE.SphereGeometry(0.493, 28, 8, 0, Math.PI * 2, 0, 0.2), 'black', { rot: [Math.PI / 2, 0, 0], rough: 0.1 }), upper, lower, ...(s.low ? [] : Array.from({ length: 13 }, (_, i) => lash(true, i))), ...(s.low ? [] : [1, 3, 5, 7, 9, 11].map((i) => lash(false, i)))); eye.position.set(3.4, 3.9, 0); eye.lookAt(-0.4, 1.6, 5); eye.scale.setScalar(1.12); root.add(eye);
  const N = 150, light = s.many('ball', N, 'white', { r: 0.075, seg: 2, plain: true }); root.add(light.mesh);
  const SHINE = { gold: [0.26, 0.9], silver: [0.16, 0.95], lead: [0.5, 0.6] }; // rough, metal
  const A = [-3.05, 3.65, 0], B = [0, 1.03, 0], C = [3.1, 3.55, 0], tones = COLOURS.map(([, c]) => new THREE.Color(c));
  const list = Array.from({ length: N }, (_, i) => ({ k: i % 6, u: -i / N, on: true, z: 0, x: 0 }));
  const flash = s.many('ball', 24, 'blue', { r: 0.09, cast: false, opacity: 0.6 }); root.add(flash.mesh);
  const glow = Array.from({ length: 24 }, () => ({ age: 9 })); let g = 0, seen = [0, 0, 0, 0, 0, 0], clock = 0;
  s.anchor('lamp', [-3.1, 3.7, 0]); s.anchor('eye', [3.2, 3.95, 0.3]); s.anchor('metal', () => root.visible && [0.85, 0.6, 1]); s.anchor('swallowed', [-0.2, 0.96, 0.3]);
  s.label('white light', () => root.visible && [-2.35, 2.5, 0], { side: 'left', plain: true }); s.label('what comes back', () => root.visible && [2.35, 2.5, 0], { side: 'right', plain: true });
  return {
    root,
    start() { shape.material.color.copy(s.tone({ gold: 'gold', silver: 'zinc', lead: 'iron' }[p.metal])); },
    update(dt) {
      shape.material.color.lerp(s.tone({ gold: 'gold', silver: 'zinc', lead: 'iron' }[p.metal]), Math.min(1, dt * 5)); shape.material.roughness = SHINE[p.metal][0]; if (!s.low) shape.material.metalness = SHINE[p.metal][1];
      list.forEach((o, i) => {
        const was = o.u; o.u += dt * 0.32;
        if (o.u > 1) { if (o.on) seen[o.k] += 1; o.u -= 1; o.on = true; o.x = rand.range(-0.55, 0.55); o.z = rand.range(-0.45, 0.45); }
        if (was < 0.5 && o.u >= 0.5 && o.on && rand() > BACK[p.metal][o.k]) { o.on = false; Object.assign(glow[g++ % 24], { age: 0, x: B[0] + o.x, z: o.z, k: o.k }); }
        if (o.u < 0 || !o.on) { light.hide(i); return; }
        const [P, Q, f] = o.u < 0.5 ? [A, B, o.u * 2] : [B, C, o.u * 2 - 1], w = o.u < 0.5 ? f : 1 - f;
        light.at(i, P[0] + (Q[0] - P[0]) * f + o.x * w, P[1] + (Q[1] - P[1]) * f, o.z * w).tint(i, tones[o.k]);
      });
      light.done();
      // Swallowed light sinks into the metal and becomes a little heat.
      glow.forEach((o, i) => { o.age += dt; if (o.age > 0.7) flash.hide(i); else flash.at(i, o.x, 1 - o.age * 0.7, o.z, 1.6 - o.age * 1.6).tint(i, tones[o.k]); }); flash.done();
      if ((clock += dt) < 0.2) return; clock = 0; for (let i = 0; i < 6; i++) seen[i] *= 0.98;
      const el = { gold: 79, silver: 47, lead: 82 }[p.metal], b = BACK[p.metal];
      s.read('a', `${byZ(el).name}, a metal in white light`); s.read('b', `${el} protons`); s.read('c', `${fmt(b[0] * 100)} % comes back`); s.read('d', `${fmt(b[5] * 100)} % comes back`);
    },
  };
}

// ---------- 3. shoe atoms on floor atoms ----------

// 1 unit = 0.15 nm. Push between two atoms facing each other, in nN, at distance d in nm: a steep
// exponential from the overlapping clouds against a weak attraction (typical values for a solid).
const push = (d) => 0.9 * (Math.exp(-(d - 0.3) / 0.03) - (0.3 / d) ** 7);
const gapFor = (f) => { let a = 0.2, b = 0.3; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (push(m) > f) a = m; else b = m; } return a; };

function floor(s) {
  const { p } = s, root = s.add(s.group(), 0, 0, 0), rand = s.rng(12);
  const NM = 1 / 0.15, a = 0.3 * NM;
  const low = [], up = [];
  for (let i = -2; i <= 2; i++) for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) low.push([i * a, -j * a, -k * a]);
  for (let i = -1; i <= 1; i++) for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) up.push([i * a, j * a, -k * a]);
  const n = low.length + up.length, PER = s.low ? 24 : 44;
  const box = s.group(); box.position.set(1.6, 0.6, 0.9); root.add(box);
  const skin = s.many('ball', n, 'cold', { r: a * 0.52, seg: 4, opacity: 0.26, cast: false, receive: false, rough: 0.9 }), dot = s.many('ball', n, 'ink', { r: 0.05, seg: 1, cast: false }), mist = s.many('ball', n * PER, 'cold', { r: 0.03, seg: 0, cast: false }), lens = s.many('ball', 6, 'hot', { r: 1, seg: 3, opacity: 0.55, cast: false });
  skin.mesh.renderOrder = 3; lens.mesh.renderOrder = 4;
  box.add(skin.mesh, dot.mesh, mist.mesh, lens.mesh);
  for (let i = 0; i < n; i++) { const c = s.tone(i < low.length ? 'wood' : 'accent'); skin.tint(i, c); for (let k = 0; k < PER; k++) mist.tint(i * PER + k, c); }
  const drops = Array.from({ length: n * PER }, () => ({ age: rand(), v: [0, 0, 0] }));
  const again = (o) => { const y = rand.range(-1, 1), q = rand() * 6.283, h = Math.sqrt(1 - y * y), r = a * 0.5 * Math.min(1.15, 0.28 * -Math.log((rand() + 1e-4) * (rand() + 1e-4) * (rand() + 1e-4)) * 0.75); o.v = [h * Math.cos(q) * r, y * r, h * Math.sin(q) * r]; };
  drops.forEach(again);
  const arrows = [0, 1, 2].map(() => { const x = s.arrow('good', { r: 0.055 }); box.add(x); return x; }), load = s.arrow('hot', { r: 0.075 }); box.add(load);
  // The everyday size next to it: a person, the boards, and lines that lead to the enlarged spot.
  const who = person(s, { h: 3.9, shirt: 'accent' }); who.position.set(-5.2, -0.42, 0); who.rotation.y = 0.5; root.add(who);
  for (let i = 0; i < 5; i++) root.add(s.box(3.4, 0.14, 0.51, 'wood', { at: [-5.2 + (i % 2) * 0.05, -0.49, -1.04 + i * 0.52], r: 0.02, texSize: 1.9 + (i % 3) * 0.4 }));
  for (const x of [-6.4, -5.2, -4.0]) root.add(s.box(0.2, 0.34, 2.55, 'darkwood', { at: [x, -0.73, 0] })); const under = s.ground(-0.9, { size: 4.6 }); under.position.x = -5.2; root.add(under);
  for (const y of [3.9, -2.2]) root.add(s.cyl(0.012, 1, 'faint', { seg: 6, cast: false }));
  const lines = root.children.slice(-2); const spot = new s.THREE.Vector3(-4.95, -0.32, 0.4);
  [[-1.9, 4], [-3.6, -1.9]].forEach(([x, y], i) => { const to = new s.THREE.Vector3(1.6 + x + 0.1, y + 0.2, 0.9), d = to.clone().sub(spot); lines[i].position.copy(spot).addScaledVector(d, 0.5); lines[i].scale.y = d.length(); lines[i].quaternion.setFromUnitVectors(new s.THREE.Vector3(0, 1, 0), d.normalize()); });
  let gap = a, shrink = 1, clock = 0;
  s.anchor('gap', () => root.visible && [1.6 + a * shrink, 0.6 + gap / 2, 0.9 + 0.35]); s.anchor('sole', () => root.visible && [1.6 - a * shrink, 0.6 + gap + a * shrink, 0.9 + a * 0.45]); s.anchor('boards', () => root.visible && [1.6 - 1.7 * a * shrink, 0.6 - 0.2 * a, 0.9 + a * 0.42]); s.anchor('person', [-4.95, -0.3, 0.45]);
  s.label('sole of the shoe', () => root.visible && [1.6, 0.6 + gap + a * 1.62 * shrink, 0.9], { side: 'top' }); s.label('floor', () => root.visible && [1.6, 0.6 - a * shrink - 0.62 * a, 0.9], { side: 'bottom' });
  const force = () => (23e3 * 10 ** p.press * 0.09e-18) * 1e9; // nN on one atom: 23 kPa under one person's shoes
  return {
    root,
    start() { gap = p.rule ? gapFor(force()) * NM : a * 0.25; shrink = p.rule ? 1 : 0.5; },
    update(dt, t) {
      const f = force(), want = p.rule ? gapFor(f) * NM : a * 0.2, k = Math.min(1, dt * 2.5);
      gap += (want - gap) * k; shrink += ((p.rule ? 1 : 0.5) - shrink) * k;
      const jig = 0.02;
      for (let i = 0; i < n; i++) {
        const top = i >= low.length, [x, y, z] = top ? up[i - low.length] : low[i];
        const X = x * shrink + Math.sin(t * 7 + i * 2) * jig, Y = y * shrink + (top ? gap : 0) + Math.sin(t * 8 + i * 3) * jig, Z = z * shrink;
        skin.at(i, X, Y, Z); dot.at(i, X, Y, Z);
        for (let j = 0; j < PER; j++) { const o = drops[i * PER + j]; if ((o.age += dt * 1.8) > 1) { o.age -= 1; again(o); } mist.at(i * PER + j, X + o.v[0], Y + o.v[1], Z + o.v[2], Math.sin(o.age * Math.PI)); }
      }
      skin.done(); dot.done(); mist.done();
      // Where two clouds overlap: a lens whose size follows from the two spheres.
      const R = a * 0.52, h = Math.max(0, R - gap / 2), c = Math.sqrt(Math.max(0, R * R - (gap / 2) ** 2)), id = new s.THREE.Quaternion();
      for (let i = 0; i < 6; i++) { const [x, , z] = up[i * 2]; if (p.rule && h > 0.01) lens.turn(i, x * shrink, gap / 2, z * shrink, [c, h, c], id); else lens.hide(i); } lens.done();
      const L = p.rule ? 0.25 + 0.95 * clamp(p.press / 6.3, 0, 1) : 0;
      arrows.forEach((q, i) => { const x = (i - 1) * a * shrink; q.set([x, gap / 2 + 0.1, 1.15], [x, gap / 2 + 0.1 + L, 1.15]); });
      load.set([-1.45 * a, gap + a * 1.1 + 0.35 + L * 1.2, 0], [-1.45 * a, gap + a * 1.1, 0]); if (!p.rule) load.visible = false;
      if ((clock += dt) < 0.1) return; clock = 0;
      const nm = gap / NM, bar = f / 0.09;
      s.read('a', 'Atoms of a shoe on atoms of a floor'); s.read('b', `${fmt(nm, 3)} nm apart`); s.read('c', !p.rule ? 'Allowed to share a place (never in nature)' : 1 - nm / 0.3 < 5e-5 ? 'Pushed closer by almost nothing' : `Pushed ${fmt((1 - nm / 0.3) * 100, bar > 0.05 ? 0 : 3)} % closer`); s.read('d', !p.rule ? 'None: the shoe sinks in' : `As strong as the load: ${bar < 1e-3 ? `${fmt(bar * 1e6)} kPa` : bar < 1 ? `${fmt(bar * 1000)} MPa` : `${fmt(bar)} GPa`}`);
    },
  };
}
