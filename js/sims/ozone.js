// The ozone layer: sunlight of four kinds coming down through the air to a person and to the DNA in a skin cell;
// one chlorine atom eating ozone; and the hole over Antarctica from 1970 to 2070, with and without the treaty.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { ATOM, dna, flower, globe, person, tree } from '../sim/props.js';

const sm = (u) => u * u * (3 - 2 * u), TAU = 6.2832;
// Sunlight above the air (W per m² and nm) and how strongly one ozone molecule blocks it (cm²), every 10 nm from 240 to 400 nm.
const SUN = [0.05, 0.06, 0.11, 0.22, 0.2, 0.52, 0.5, 0.66, 0.75, 1.02, 1, 1, 1.03, 1.15, 1.12, 1.13, 1.5], BLOCK = [8e-18, 1.11e-17, 1.06e-17, 7.8e-18, 3.9e-18, 1.35e-18, 3.6e-19, 9e-20, 2.4e-20, 5e-21, 1.2e-21, 3e-22, 1e-23, 1e-24, 1e-24, 1e-24, 1e-24];
const mix = (L, l, log) => { const i = Math.min(15, Math.floor((l - 240) / 10)), u = (l - 240) / 10 - i; return log ? L[i] ** (1 - u) * L[i + 1] ** u : lerp(L[i], L[i + 1], u); }, through = (l, mm) => Math.exp(-mix(BLOCK, l, true) * mm * 2.96e18) / (1 + 0.42 * 8.8e-3 * (l / 1000) ** -4.05) * (l < 242 ? 0 : 1);
const burn = (l) => (l <= 298 ? 1 : l <= 328 ? 10 ** (0.094 * (298 - l)) : 10 ** (0.015 * (140 - l))); // how strongly light of each wavelength reddens skin
/** Shares of UV-C, UV-B and UV-A that reach the ground through `mm` of ozone, and the UV index with the Sun high up. */
const shine = (mm) => { const a = [0, 0, 0], b = [0, 0, 0]; let e = 0; for (let l = 240; l <= 400; l++) { const k = l < 280 ? 0 : l < 315 ? 1 : 2, I = mix(SUN, l), t = through(l, mm); a[k] += I; b[k] += I * t; e += I * t * burn(l) * 36.4; } return { c: b[0] / a[0], b: b[1] / a[1], a: b[2] / a[2], index: e }; };
// Mean size of the ozone hole from 7 September to 13 October in million km², 1979 to 2026 (NASA Ozone Watch; 1995 is missing and filled in; 2026 is the mean of the daily values).
// After that a smooth line from 20.6, the mean of the last ten years, to zero in 2066.
const AREA = [0.1, 1.4, 0.6, 4.8, 7.9, 10.1, 14.2, 11.3, 19.3, 10, 18.7, 19.2, 18.8, 22.3, 24.2, 23.6, 23.2, 22.8, 22.1, 25.9, 23.3, 24.8, 25, 12, 25.8, 19.5, 24.4, 26.6, 22, 25.2, 22, 19.4, 24.7, 17.8, 21, 20.9, 25.6, 20.7, 17.4, 22.9, 9.3, 23.5, 23.3, 23.2, 23.1, 19.6, 18.7, 24.9];
const LAST = 2026, later = (y) => 20.6 * Math.max(0, 1 - ((y - LAST) / 40) ** 1.3);
const hole = (y) => { if (y <= 1979) return 0; if (y <= LAST) { const i = Math.floor(y - 1979), u = y - 1979 - i; return lerp(AREA[i], AREA[Math.min(LAST - 1979, i + 1)], u); } return y < LAST + 1 ? lerp(AREA[LAST - 1979], later(LAST + 1), y - LAST) : later(y); }, worse = (y) => (y <= 1980 ? 0 : 0.17 * ((y - 1980) / 40) ** 1.82); // share of all ozone lost without the treaty: 17 % by 2020, 67 % by 2065

export default {
  id: 'ozone',
  label: 'Sunlight falls through the ozone layer onto a person, with enlarged views of an ozone molecule and of DNA in the skin',
  mood: 'sky',
  shadow: 7,
  views: {
    home: { from: [0.3, 3.1, 11.4], at: [0.1, 2.72, 0] },
    layer: { from: [-1.6, 4.0, 5.4], at: [-1.75, 3.65, 0] },
    molecule: { from: [2.3, 4.1, 4.6], at: [2.3, 4.0, 0] },
    dna: { from: [2.3, 1.6, 4.8], at: [2.3, 1.35, 0] },
    ground: { from: [-1.2, 1.9, 5.2], at: [-1.75, 1.15, 0] },
    cycle: { from: [0.2, 2.9, 10.4], at: [0, 2.45, 0] },
    gas: { from: [-2.0, 2.4, 7], at: [-2.2, 1.85, 0] },
    hunt: { from: [1.35, 2.8, 7], at: [1.35, 2.6, 0] },
    hole: { from: [0, 3, 9.4], at: [0, 2.45, 0] },
    pole: { from: [0.5, 2.9, 6.6], at: [0, 2.15, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'shield', options: [{ value: 'shield', label: 'The shield', view: 'home' }, { value: 'cycle', label: 'Chlorine', view: 'cycle' }, { value: 'hole', label: 'The hole', view: 'hole' }] },
    ozone: { label: 'Ozone above you', min: 0, max: 5, step: 0.1, value: 3, unit: 'mm', digits: 1, hint: 'How thick it would be if all of it were pressed into one layer of pure gas at the ground.', when: (p) => p.mode === 'shield' },
    year: { label: 'Year', min: 1970, max: 2070, step: 1, value: LAST, format: (v) => String(Math.round(v)), when: (p) => p.mode === 'hole' },
    treaty: { label: 'With the treaty of 1987', value: true, when: (p) => p.mode === 'hole' },
  },
  actions: { again: { label: 'Start again', primary: true } },
  readouts: { a: 'Ozone', b: { shield: 'Gets through', cycle: 'Now', hole: 'The hole' }, c: { shield: 'Pale skin', cycle: 'One chlorine atom', hole: 'Compare' }, d: { shield: 'The Sun', cycle: 'Oxygen atoms', hole: 'How we know' } },
  chart: { height: 128, label: 'Sunlight above the air and at the ground, ozone left in the window, or the size of the ozone hole over the years' },
  notes: {
    layer: { title: 'The ozone layer', text: 'Most ozone floats 15 to 35 kilometres up, higher than airliners fly. Even there it is very rare.' },
    key: { title: 'Three kinds of ultraviolet', text: 'Violet is UV-C, pink is UV-B, blue is UV-A. Yellow stands for the light we can see.' },
    dna: { title: 'DNA in a skin cell', text: 'The red parts are the letter T. Two of them side by side are the weak spot.' },
    gas: { title: 'Where the chlorine came from', text: 'Fridges and spray cans of the 1970s were filled with gases called CFCs.' },
    window: { title: 'High up in the air', text: 'Three red atoms with a blue halo are ozone, two are ordinary oxygen. The gas is really far thinner.' },
    pole: { title: 'Antarctica in spring', text: 'The coloured skin is the ozone, drawn far too thick. Where it sinks and turns violet, little is left.' },
  },
  anchors: ['person', 'strong', 'photon', 'split', 'link', 'fix', 'cfc', 'chlorine', 'ozone', 'edge', 'far'],

  build(s) {
    const { p } = s;
    s.ground(-0.01);
    const scenes = { shield: shield(s), cycle: cycle(s), hole: earth(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: { again() { scenes[p.mode].again(); } },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

/** Round window for an enlarged view, with a line to the place it shows. */
function lens(s, root, L, R, from, tone) {
  root.add(s.ring(R, 0.045, 'gold', { at: [L[0], L[1], -0.5] }), s.cyl(R, 0.05, tone, { at: [L[0], L[1], -0.75], rot: [Math.PI / 2, 0, 0], cast: false })); if (from) root.add(s.tube([from, [L[0] - R, L[1], -0.4]], 0.012, 'muted', { cast: false }));
}

// ---------- 1. the shield ----------

/** A round piece of meadow, cut out of the ground: turf, earth, stones, flowers. */
function meadow(s, root, X) {
  const { THREE } = s, g = s.group(), r = s.rng(12); g.position.x = X; root.add(g);
  const wob = (m, k) => { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i), d = Math.hypot(x, z), a = Math.atan2(z, x), q = 1 + (0.035 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 7) + k * 0.03 * Math.sin(a * 11 + y * 9)) * Math.min(1, d / 1.2); P.setX(i, x * q); P.setZ(i, z * q); } m.geometry.computeVertexNormals(); return m; };
  g.add(wob(s.lathe([[1.9, -0.02], [1.94, 0.02], [1.9, 0.06], [1.4, 0.07], [0.7, 0.07], [0.001, 0.07]], 'grass', { side: undefined, seg: 90 }), 0), wob(s.lathe([[0.001, -0.36], [0.7, -0.34], [1.35, -0.26], [1.75, -0.12], [1.9, 0.0]], 'soil', { side: undefined, seg: 90 }), 1));
  for (const [x, z, k] of [[1.25, 0.9, 0.13], [1.42, 0.68, 0.08], [-0.45, 1.35, 0.1]]) g.add(s.blob(k, 'stone', { tex: 'stone', seg: 3, seed: x * 9, bump: 0.25, squash: [1.3, 0.8, 1], at: [x, 0.09, z] }));
  for (const [x, z, h, c] of [[-0.35, 0.95, 0.24, 'red'], [-0.15, 1.15, 0.2, 'yellow'], [1.05, 1.15, 0.22, 'pink'], [-1.3, 0.75, 0.24, 'white'], [-1.05, 0.98, 0.2, 'yellow']]) { const f = flower(s, { h, petal: c }); f.position.set(x, 0.06, z); g.add(f); }
  const m = s.many(new THREE.ConeGeometry(0.008, 1, 3).translate(0, 0.5, 0), 420, 'leaf', { side: 'double', cast: false }), q = new THREE.Quaternion(), e = new THREE.Euler(), c = s.tone('leaf'), c2 = s.tone('grass'); g.add(m.mesh);
  for (let i = 0; i < 420; i++) { const n = Math.floor(i / 7), a = n * 2.39996, d = 0.5 + 1.3 * Math.sqrt((n + 0.5) / 60); m.turn(i, Math.cos(a) * d + r.range(-0.04, 0.04), 0.06, Math.sin(a) * d + r.range(-0.04, 0.04), [1, r.range(0.05, 0.13), 1], q.setFromEuler(e.set(r.range(-0.45, 0.45), 0, r.range(-0.45, 0.45)))).tint(i, c.clone().lerp(c2, r())); } m.done();
}

function shield(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(8), X = -1.75, W = 1.55, Y0 = 3.15, Y1 = 4.15, TOP = 5.3, LA = [2.3, 4.0, 0], LB = [2.3, 1.35, 0], R = 1.18;
  meadow(s, root, X); const one = person(s, { h: 1.25, shirt: 'teal' }); one.position.set(X + 0.45, 0.07, 0.35); one.rotation.y = 0.35; root.add(one); const oak = tree(s, { h: 1.5 }); oak.position.set(X - 0.95, 0.07, -0.5); root.add(oak);
  const band = s.cyl(1.85, Y1 - Y0, 'blue', { at: [X, (Y0 + Y1) / 2, 0], opacity: 0.16, cast: false }); root.add(band);
  // Molecules of ozone in the layer: their number follows the slider.
  const NM = 110, mol = s.many('ball', NM * 3, ATOM.O[0], { r: 0.052, seg: 2, cast: false }), ML = Array.from({ length: NM }, (_, i) => { const a = i * 0.7549 * TAU, r = Math.sqrt(rand()) * 1.72; return [X + Math.cos(a) * r, Y0 + 0.1 + ((i * 0.5698) % 1) * (Y1 - Y0 - 0.2), Math.sin(a) * r, rand() * 6, rand.range(0.4, 1)]; }); root.add(mol.mesh);
  // Light: short waves of four kinds, falling.
  const wave = (turns, len, amp) => { class C extends THREE.Curve { getPoint(u, o = new THREE.Vector3()) { return o.set(Math.sin(u * turns * TAU) * amp, (u - 0.5) * len, 0); } } return new THREE.TubeGeometry(new C(), turns * 12, 0.02, 6); };
  const KIND = [['violet', 5, 0.42, 0.045], ['pink', 4, 0.44, 0.055], ['blue', 3, 0.46, 0.065], ['yellow', 2, 0.48, 0.075]], N = [9, 14, 14, 16], light = KIND.map(([c, a, b, d], k) => { const m = s.many(wave(a, b, d), N[k], c, { cast: false }); m.mesh.material.emissive = s.tone(c); m.mesh.material.emissiveIntensity = 0.55; root.add(m.mesh); return m; });
  const rays = N.map((n, k) => Array.from({ length: n }, (_, i) => ({ y: Y0 - 1 + ((i * 0.618) % 1) * 6, x: 0, z: 0, stop: 0, k, fresh: true }))), flash = s.many('ball', 24, 'yellow', { r: 0.1, opacity: 0.7, cast: false }), FL = Array.from({ length: 24 }, () => [0, 0, 0, 0]); let fi = 0; root.add(flash.mesh); const still = new THREE.Quaternion();
  let now = shine(3), mm = 3; const share = () => [now.c, now.b, now.a, 0.95], start = (r) => { const a = rand() * TAU, q = Math.sqrt(rand()) * W; r.x = X + Math.cos(a) * q; r.z = Math.sin(a) * q; const pass = rand() < share()[r.k] / (r.k > 1 ? 0.82 : 1); r.stop = pass ? (Math.hypot(r.x - X - 0.45, r.z - 0.35) < 0.22 ? 1.3 : 0.1) : lerp(Y0, Y1, r.k === 0 ? clamp(1 - rand() * 0.5 * 3 / Math.max(mm, 0.5), 0, 1) : rand()) + 0.1; r.hit = !pass; };
  // Enlarged: one ozone molecule catches UV, falls apart, and forms again.
  lens(s, root, LA, R, [X + 1.6, 3.65, 0.2], 'ice'); const atoms = [0, 1, 2].map(() => { const b = s.ball(0.27, ATOM.O[0], { rough: 0.5, seg: 24 }); root.add(b); return b; }), ray = s.mesh(wave(4, 0.62, 0.08), 'pink'), warm = s.glow('orange', 2.2, { opacity: 0 }); ray.material = ray.material.clone(); ray.material.emissive = s.tone('pink'); ray.material.emissiveIntensity = 0.5; root.add(ray, warm); let film = 0;
  // Enlarged: DNA with three weak spots, each a pair of neighbouring Ts.
  lens(s, root, LB, R, [X + 0.62, 0.95, 0.45], 'skin'); const SEQ = 'GTTCATTAGTTC', helix = dna(s, { pairs: 12, r: 0.5, rise: 0.2, turn: 0.6, seq: SEQ }); helix.rotation.set(0, 0, -Math.PI / 2); helix.position.set(LB[0], LB[1] - 0.08, 0); helix.scale.setScalar(0.88); root.add(helix); const SPOT = [1, 5, 9].map((i) => { const a = (i + 0.5) * 0.6, r = 0.29, link = s.ball(0.085, 'yellow', { seg: 18 }); link.scale.y = 1.7; link.position.set(Math.cos(a) * r, -1.1 + (i + 0.5) * 0.2, Math.sin(a) * r); link.visible = false; helix.add(link); return { i, link, hurt: 0, fix: 0 }; }); const helper = s.blob(0.24, 'green', { bump: 0.12, seed: 4 }); root.add(helper); helper.visible = false;
  const bad = s.mesh(wave(4, 0.5, 0.06), 'pink'); bad.material = ray.material; root.add(bad); let shot = null, wait = 1, job = null, clock = 1, hits = 0; const place = (q, up = 0) => { const v = q.link.position; return [LB[0] + v.y * 0.88, LB[1] - 0.08 - v.x * 0.88 + up, v.z * 0.88]; };
  s.label('UV-C', () => root.visible && [X - 1.2, TOP + 0.05, 0.4], { plain: true, side: 'top' }); s.label('UV-B', () => root.visible && [X - 0.4, TOP + 0.05, 0.4], { plain: true, side: 'top' }); s.label('UV-A', () => root.visible && [X + 0.4, TOP + 0.05, 0.4], { plain: true, side: 'top' }); s.label('visible', () => root.visible && [X + 1.2, TOP + 0.05, 0.4], { plain: true, side: 'top' });
  root.add(...['violet', 'pink', 'blue', 'yellow'].map((c, i) => s.ball(0.07, c, { at: [X - 1.2 + i * 0.8, TOP - 0.05, 0.4], cast: false })));
  s.anchor('layer', () => root.visible && [X - 1.15, Y1 - 0.15, 0.9]); s.anchor('key', () => root.visible && [X - 0.4, TOP - 0.05, 0.4]); s.anchor('strong', () => root.visible && [X - 1.2, TOP - 0.05, 0.4]); s.anchor('person', () => root.visible && [X + 0.45, 1.2, 0.45]); s.anchor('split', () => root.visible && [atoms[2].position.x, atoms[2].position.y, 0.25]); s.anchor('dna', () => root.visible && place(SPOT[1])); s.anchor('link', () => { const q = SPOT.find((o) => o.hurt > 0); return root.visible && place(q || SPOT[1]); }); s.anchor('fix', () => root.visible && (job ? [helper.position.x, helper.position.y + 0.15, 0.3] : place(SPOT[1]))); s.anchor('photon', () => root.visible && [X + 0.1, Y0 + 0.3, 1.2]);
  return {
    root, again() { film = 0; wait = 0.5; for (const q of SPOT) { q.hurt = 0; q.link.visible = false; } hits = 0; },
    update(dt, t) {
      if (Math.abs(p.ozone - mm) > 1e-3) { mm += clamp(p.ozone - mm, -dt * 3, dt * 3); now = shine(mm); } band.material.opacity = 0.03 + 0.045 * mm;
      const nm = Math.round((mm / 5) * NM); ML.forEach((q, i) => { if (i >= nm) { for (let j = 0; j < 3; j++) mol.hide(i * 3 + j); return; } const a = q[3] + t * q[4] * 0.6, x = q[0] + Math.sin(t * q[4] * 0.5 + q[3]) * 0.07, y = q[1] + Math.cos(t * q[4] * 0.4 + q[3]) * 0.05, cx = Math.cos(a) * 0.075, sy = Math.sin(a) * 0.075; mol.at(i * 3, x, y, q[2]).at(i * 3 + 1, x + cx - sy * 0.55, y + sy + cx * 0.55, q[2]).at(i * 3 + 2, x - cx - sy * 0.55, y - sy + cx * 0.55, q[2]); }); mol.done();
      rays.forEach((list, k) => { list.forEach((r, i) => { if (r.fresh) { start(r); r.fresh = false; if (r.y < r.stop) r.y = r.stop + rand() * 2; } r.y -= dt * 1.7; if (r.y < r.stop + 0.2) { if (r.hit) { FL[fi] = [r.x, r.stop, r.z, 1]; fi = (fi + 1) % 24; } start(r); r.y = TOP + rand() * 1.2; } if (r.y > TOP) light[k].hide(i); else light[k].turn(i, r.x, r.y, r.z, 1, still); }); light[k].done(); }); FL.forEach((f, i) => { if (f[3] > 0) { f[3] -= dt * 2.2; flash.at(i, f[0], f[1], f[2], Math.max(0.01, f[3])); } else flash.hide(i); }); flash.done();
      // ozone film: 0–2.2 the ray comes, 2.2–4.5 apart, 4.5–6 together again and warm
      film = (film + dt) % 9; const go = film < 2.2 ? 0 : film < 4.2 ? sm((film - 2.2) / 2) : film < 5.8 ? 1 - sm((film - 4.2) / 1.6) : 0, heat = film > 5.6 ? clamp(1 - (film - 5.6) / 2.4, 0, 1) : 0, jig = (0.012 + heat * 0.05) * Math.sin(t * 34); atoms[0].position.set(LA[0] - 0.05 - go * 0.36 + jig, LA[1] + 0.16 + go * 0.08, 0); atoms[1].position.set(LA[0] - 0.38 - go * 0.36 - jig, LA[1] - 0.14 + go * 0.0, 0); atoms[2].position.set(LA[0] + 0.3 + go * 0.42, LA[1] - 0.12 - go * 0.38 + jig, 0.02); ray.visible = film < 2.2 && film > 0.2; const u = clamp((film - 0.2) / 2, 0, 1); ray.position.set(LA[0] - 0.05, lerp(LA[1] + 0.95, LA[1] + 0.45, u), 0.1); warm.position.set(LA[0], LA[1], -0.2); warm.material.opacity = heat * 0.75;
      // DNA film: hits come as often as UV-B reaches the ground
      wait -= dt * clamp(now.b / 0.12, 0, 6); if (!shot && wait < 0) { const free = SPOT.filter((q) => !q.hurt); wait = 6; if (free.length) shot = { q: hits === 0 && !SPOT[1].hurt ? SPOT[1] : free[rand.int(0, free.length - 1)], y: 1 }; } bad.visible = !!shot; if (shot) { shot.y -= dt * 1.1; const v = place(shot.q); bad.position.set(v[0], v[1] + 0.3 + Math.max(0, shot.y) * 0.55, v[2] + 0.1); if (shot.y <= 0) { shot.q.hurt = 0.01; hits++; shot = null; } }
      if (!job) { const q = SPOT.find((o) => o.hurt > 7); if (q) job = { q, u: 0 }; } if (job) { job.u += dt / 4; const v = place(job.q), a = sm(clamp(job.u * 2.4, 0, 1)), b = sm(clamp(job.u * 2.4 - 1.4, 0, 1)); helper.position.set(lerp(LB[0] - 0.75, v[0], a) + b * 0.5, lerp(LB[1] + 0.75, v[1] + 0.1, a) + b * 0.75, v[2] + 0.2); helper.scale.setScalar(clamp(job.u * 8, 0.01, 1) * clamp((1 - job.u) * 6, 0.01, 1)); if (job.u > 0.55) { job.q.hurt = 0; } if (job.u >= 1) job = null; } helper.visible = !!job;
      for (const q of SPOT) { if (q.hurt) q.hurt += dt; q.link.visible = q.hurt > 0; const k = q.hurt ? clamp(q.hurt * 3, 0, 1) : 0; [q.i, q.i + 1].forEach((i, j) => { const a = i * 0.6, b = (q.i + 0.5) * 0.6, x = lerp(Math.cos(a), Math.cos(b), k * 0.45), z = lerp(Math.sin(a), Math.sin(b), k * 0.45); helix.rungs[i][0].position.set(x * 0.255, -1.1 + i * 0.2 + (j ? -1 : 1) * k * 0.045, z * 0.255); }); }
      if ((clock += dt) < 0.12) return; clock = 0; s.read('a', `${fmt(mm, 1)} mm, as pure gas at the ground`); s.read('b', `${now.b * 100 < 1 ? 'under 1' : fmt(now.b * 100, 0)} % of the UV-B${now.c > 0.002 ? `, ${fmt(now.c * 100, 0)} % of the UV-C` : ', no UV-C'}`); const min = 250 / (0.025 * now.index) / 60; s.read('c', `Burns after ${min < 1 ? 'less than a minute' : `${fmt(min, 0)} minutes`}`); s.read('d', `High in the sky, UV index ${fmt(now.index, 0)}`);
    },
    chart(ctx, w, h, c) { const D = Array.from({ length: 81 }, (_, i) => 240 + i * 2), hi = D.map((l) => [l, mix(SUN, l)]), lo = D.map((l) => [l, mix(SUN, l) * through(l, mm)]), { mx, my } = plot(ctx, { x: 20, y: 18, w: w - 150, h: h - 44, xmin: 240, xmax: 400, ymin: 0, ymax: 1.5, c, xlabel: 'wavelength, 240 to 400 nm', series: [{ data: hi, color: c.muted, dash: [4, 4], width: 1.5 }, { data: lo, color: c.accent, width: 2.5 }] }); ctx.strokeStyle = c.rule; for (const [l, name, a] of [[280, 'UV-C', 260], [315, 'UV-B', 297.5], [400, 'UV-A', 357]]) { ctx.beginPath(); ctx.moveTo(mx(l), my(0)); ctx.lineTo(mx(l), my(1.5)); ctx.stroke(); label(ctx, name, mx(a), 12, { color: c.muted, size: 11, align: 'center' }); } label(ctx, 'above the air', mx(400) + 6, my(1.4), { color: c.muted, size: 11 }); label(ctx, 'at the ground', mx(400) + 6, my(1.0), { color: c.accent, size: 11 }); },
  };
}

// ---------- 2. one chlorine atom ----------

/** A kitchen corner of the 1970s: fridge with round shoulders, the black coil on its back, and a spray can. */
function seventies(s, root, F, C) {
  const g = s.group(), door = { r: 0.085, rough: 0.28 }, tone = '#e9dfc0'; g.position.set(...F); root.add(g, s.box(3.1, 0.08, 2.5, '#cdbf9f', { tex: 'tiles', texSize: 1.4, at: [-2.55, -0.045, 0.2] }));
  g.add(s.box(1.15, 1.84, 0.82, tone, { r: 0.1, at: [0, 1.0, -0.06], rough: 0.3 }), s.box(1.13, 0.5, 0.13, tone, { ...door, r: 0.06, at: [0, 1.64, 0.41] }), s.box(1.13, 1.27, 0.13, tone, { ...door, r: 0.06, at: [0, 0.74, 0.41] }), s.box(1.04, 1.74, 0.03, '#6d675a', { at: [0, 0.99, 0.345] }), s.box(1.0, 0.1, 0.5, 'black', { at: [0, 0.06, 0] }));
  const grip = (y, h) => g.add(s.tube([[0.44, y - h / 2, 0.46], [0.44, y - h / 2 + 0.03, 0.55], [0.44, y + h / 2 - 0.03, 0.55], [0.44, y + h / 2, 0.46]], 0.024, 'steel', { seg: 40, tension: 0.12 })); grip(1.62, 0.32); grip(1.08, 0.46);
  g.add(s.box(0.3, 0.05, 0.015, 'steel', { r: 0.006, at: [-0.33, 1.74, 0.48] }), s.box(1.0, 0.03, 0.01, 'steel', { r: 0.004, at: [0, 0.2, 0.477] })); for (const x of [-0.42, 0.42]) g.add(s.cyl(0.05, 0.07, 'black', { at: [x, 0.03, 0.28] }));
  const pts = []; for (let i = 0; i < 9; i++) { const k = i % 2 ? 1 : -1; pts.push([k * 0.46, 0.4 + i * 0.16, -0.56], [-k * 0.46, 0.4 + i * 0.16, -0.56]); } g.add(s.tube(pts, 0.02, 'black', { seg: 200, tension: 0.05 }), s.cyl(0.17, 0.26, 'black', { at: [0.15, 0.2, -0.56] })); for (let i = 0; i < 9; i++) g.add(s.cyl(0.008, 1.5, 'black', { at: [-0.4 + i * 0.1, 1.02, -0.58], seg: 6, r: 0 }));
  // Spray can: crimped rims, printed bands, valve and button.
  root.add(s.lathe([[0.001, 0.02], [0.17, 0.02], [0.2, 0], [0.212, 0.02], [0.2, 0.045], [0.2, 0.74], [0.21, 0.76], [0.205, 0.78], [0.17, 0.84], [0.11, 0.885], [0.1, 0.9], [0.1, 0.92], [0.06, 0.93], [0.035, 0.93], [0.035, 0.97]], 'steel', { at: C, rough: 0.25 }), s.cyl(0.2025, 0.66, 'orange', { open: true, r: 0, at: [C[0], 0.4, C[2]], rough: 0.4 }), ...[[0.2, 0.05, '#7a4a21'], [0.27, 0.05, 'yellow'], [0.56, 0.12, 'white']].map(([y, h, c]) => s.cyl(0.2045, h, c, { open: true, r: 0, at: [C[0], y, C[2]], cast: false })), s.lathe([[0.001, 1.04], [0.045, 1.03], [0.06, 1.0], [0.065, 0.95], [0.04, 0.94]], 'white', { at: C, rough: 0.4 }), s.cyl(0.014, 0.02, 'black', { at: [C[0] + 0.02, 1.0, C[2] + 0.06], rot: [Math.PI / 2, 0, 0], seg: 12 }));
}

function cycle(s) {
  const { THREE } = s, root = s.add(s.group()), rand = s.rng(15), L = [1.35, 2.6, 0], R = 2.35;
  // A fridge and a spray can of the 1970s.
  const F = [-3.1, 0, -0.3], C = [-1.75, 0, 0.75]; seventies(s, root, F, C);
  const puff = s.many('ball', 40, ATOM.Cl[0], { r: 0.05, seg: 2, cast: false }); root.add(puff.mesh); lens(s, root, L, R, null, 'ice'); const spot = (r = R - 0.4) => { const a = rand() * TAU, q = Math.sqrt(rand()) * r; return [L[0] + Math.cos(a) * q, L[1] + Math.sin(a) * q, rand.range(-0.25, 0.25)]; };
  // Oxygen atoms keep their identity: 16 ozone, 16 single atoms and 5 ordinary oxygen molecules hold 74 atoms, at the start and at the end.
  const N3 = 16, N1 = 16, N2 = 5, NA = N3 * 3 + N1 + N2 * 2, halos = s.many('ball', N3, 'blue', { r: 0.34, opacity: 0.22, cast: false }), balls = s.many('ball', NA, ATOM.O[0], { r: 0.115, seg: 3, rough: 0.5 }), pos = Array.from({ length: NA }, () => new THREE.Vector3()); root.add(balls.mesh, halos.mesh); const SHAPE = { O3: [[0, 0.07], [-0.15, -0.05], [0.15, -0.05]], O2: [[-0.08, 0], [0.08, 0]], O: [[0, 0]] }; let mols = [];
  const make = (kind, ids, at, v) => ({ kind, ids, x: at[0], y: at[1], z: at[2], vx: v?.[0] ?? rand.range(-0.3, 0.3), vy: v?.[1] ?? rand.range(-0.3, 0.3), a: rand() * 6, w: rand.range(-1.2, 1.2) });
  const atom = (e, k = 0.42) => { const b = s.ball(ATOM[e][1] * k, ATOM[e][0], { rough: 0.5, seg: 22 }); root.add(b); return b; }, cl = atom('Cl', 0.5), rest = [atom('C'), atom('Cl', 0.5), atom('F'), atom('F')], halo = s.glow('green', 1.3, { opacity: 0.5 }), wave = s.arrow('violet', { r: 0.035 }); root.add(halo, wave); // the CFC is CCl2F2
  let time = 0, eaten = 0, load = null, aim = null, clock = 1, log = [[0, N3]], shake = 0; const c = { x: 0, y: 0, z: 0.1 }, G = { x: 0, y: 0 }, ozone = () => mols.filter((m) => m.kind === 'O3').length;
  const reset = () => { mols = []; let n = 0; const seats = []; for (let k = 0; seats.length < N3 + N1 + N2 && k < 9000; k++) { const q = spot(R - 0.28); if (Math.hypot(q[0] - L[0] + 1.2, q[1] - L[1] - 0.9) > 0.6 && seats.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 0.46 - k * 3e-5)) seats.push(q); } for (let i = 0; i < N3; i++) mols.push(make('O3', [n++, n++, n++], seats[i])); for (let i = 0; i < N1; i++) mols.push(make('O', [n++], seats[N3 + i])); for (let i = 0; i < N2; i++) mols.push(make('O2', [n++, n++], seats[N3 + N1 + i])); time = 0; eaten = 0; load = null; aim = null; log = [[0, N3]]; for (const m of mols) seat(m, 1); }, seat = (m, k) => { const cs = Math.cos(m.a), sn = Math.sin(m.a); SHAPE[m.kind].forEach(([x, y], j) => { const q = pos[m.ids[j]]; q.x += (m.x + x * cs - y * sn - q.x) * k; q.y += (m.y + x * sn + y * cs - q.y) * k; q.z += (m.z - q.z) * k; }); }; reset();
  const badge = s.label('ozone destroyed: 0', () => root.visible && time > 5 && [L[0], L[1] - R + 0.3, 0.5], { side: 'top' });
  s.anchor('gas', () => root.visible && [F[0] - 0.2, 1.75, F[2] + 0.5]); s.anchor('window', () => root.visible && [L[0] + 1.1, L[1] + 1.55, -0.4]); s.anchor('cfc', () => root.visible && [G.x, G.y + 0.1, 0.25]); s.anchor('chlorine', () => root.visible && [c.x, c.y + 0.08, 0.25]); s.anchor('ozone', () => { const m = mols.find((o) => o.kind === 'O3' && o !== aim); return root.visible && (m ? [m.x, m.y, 0.25] : [L[0], L[1], 0.2]); });
  return {
    root, again() { reset(); },
    update(dt, t) {
      time += dt; const io = sm(clamp(time / 2.6, 0, 1)), H = [L[0] - 1.2, L[1] + 0.9], free = time > 4.6, off = sm(clamp((time - 4.6) / 3, 0, 1)); G.x = lerp(-1.75, H[0], io) - off * 0.45; G.y = lerp(1.6, H[1], io) + off * 0.45; const a = t * 0.5, tet = [[0, 0, 0], [0.2, -0.12, 0.1], [-0.2, 0.1, 0.1], [0, 0.22, -0.08]]; rest.forEach((b, i) => { const q = tet[i]; b.position.set(G.x + q[0] * Math.cos(a) - q[2] * Math.sin(a), G.y + q[1], 0.1 + q[0] * Math.sin(a) + q[2] * Math.cos(a)); });
      const hit = time > 3.2 && time < 4.8; wave.visible = hit; if (hit) { const u = clamp((time - 3.2) / 1.2, 0, 1); wave.set([G.x - 0.55 + u * 0.3, G.y + 1.0 - u * 0.4, 0.15], [G.x - 0.25 + u * 0.12, G.y + 0.55 - u * 0.25, 0.12]); }
      if (!free) { c.x = G.x + 0.2; c.y = G.y - 0.2; } else { // hunt: first an ozone molecule, then a single oxygen atom
        if (!aim || !mols.includes(aim)) { const want = load === null ? 'O3' : 'O'; aim = mols.filter((m) => m.kind === want).sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y))[0] || null; }
        if (aim) { const dx = aim.x - c.x, dy = aim.y - c.y, d = Math.hypot(dx, dy) || 1, v = Math.min(d, dt * 1.15); c.x += (dx / d) * v; c.y += (dy / d) * v; c.z += (aim.z + 0.05 - c.z) * dt * 3; if (d < 0.26) { mols.splice(mols.indexOf(aim), 1); if (load === null) { load = aim.ids[2]; mols.push(make('O2', aim.ids.slice(0, 2), [aim.x, aim.y, aim.z], [(dx / d) * 0.7, (dy / d) * 0.7])); eaten++; log.push([time, ozone()]); } else { mols.push(make('O2', [load, aim.ids[0]], [aim.x, aim.y, aim.z], [(dx / d) * 0.6, (dy / d) * 0.6])); load = null; } shake = 1; aim = null; } } else { c.x += Math.sin(t * 0.7) * dt * 0.2; c.y += Math.cos(t * 0.6) * dt * 0.2; } } cl.position.set(c.x, c.y, c.z + 0.05); shake = Math.max(0, shake - dt * 2); halo.position.set(c.x, c.y, c.z - 0.1); halo.material.opacity = free ? 0.35 + shake * 0.5 : 0; if (load !== null) { const q = pos[load]; q.x += (c.x + 0.16 - q.x) * Math.min(1, dt * 9); q.y += (c.y + 0.13 - q.y) * Math.min(1, dt * 9); q.z += (c.z + 0.05 - q.z) * Math.min(1, dt * 9); }
      for (let i = 0; i < mols.length; i++) for (let j = i + 1; j < mols.length; j++) { const a = mols[i], b = mols[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 0.5) { const k = ((0.5 - d) / d) * dt * 2.5; a.vx += dx * k; a.vy += dy * k; b.vx -= dx * k; b.vy -= dy * k; } } let nh = 0; for (const m of mols) if (m.kind === 'O3') halos.at(nh++, m.x, m.y, m.z); for (; nh < N3; nh++) halos.hide(nh); halos.done();
      for (const m of mols) { m.x += m.vx * dt; m.y += m.vy * dt; m.a += m.w * dt; const x = m.x - L[0], y = m.y - L[1], r = Math.hypot(x, y); if (r > R - 0.38) { const k = (m.vx * x + m.vy * y) / r / r; if (k > 0) { m.vx -= 2 * k * x; m.vy -= 2 * k * y; } } const sp = Math.hypot(m.vx, m.vy); if (sp > 0.4) { m.vx *= 1 - dt; m.vy *= 1 - dt; } seat(m, Math.min(1, dt * 10)); } pos.forEach((q, i) => balls.at(i, q.x, q.y, q.z)); balls.done();
      for (let i = 0; i < 40; i++) { const u = (t * 0.16 + i * 0.618) % 1, can = i % 2, b = can ? [C[0], 1.05, C[2]] : [F[0] + 0.3, 1.95, F[2]]; puff.at(i, b[0] + Math.sin(i * 5.3 + t * 0.4) * (0.06 + u * 0.55) + u * (can ? 0.1 : 0.4), b[1] + u * 2.9, b[2] + Math.cos(i * 3.1) * (0.05 + u * 0.4), clamp(u * 8, 0, 1) * clamp((1 - u) * 4, 0, 1)); } puff.done();
      if ((clock += dt) < 0.12) return; clock = 0; badge.set?.(`ozone destroyed: ${eaten}`); s.read('a', `${ozone()} of ${N3} molecules left`); s.read('b', !free ? (time < 3.2 ? 'A CFC molecule drifts up' : 'Ultraviolet cuts off a chlorine atom') : load === null ? (ozone() ? 'Chlorine looks for ozone' : 'No ozone left') : 'Chlorine carries an oxygen atom'); s.read('c', `Has destroyed ${eaten} molecule${eaten === 1 ? '' : 's'} of ozone`); s.read('d', `Still ${mols.reduce((n, m) => n + m.ids.length, 0) + (load === null ? 0 : 1)}, as at first`);
    },
    chart(ctx, w, h, k) { const end = Math.max(45, time), D = log.flatMap(([a, b], i) => (i ? [[a, log[i - 1][1]], [a, b]] : [[a, b]])); D.push([time, ozone()]); const { mx, my } = plot(ctx, { x: 40, y: 14, w: w - 150, h: h - 40, xmax: end, ymin: 0, ymax: N3 + 1, c: k, xlabel: 'time', series: [{ data: D, color: k.accent, width: 2.5 }] }); label(ctx, 'ozone', mx(end) + 6, my(ozone()) + 4, { color: k.accent, size: 11 }); label(ctx, '16', 34, my(16) + 4, { color: k.muted, size: 11, align: 'right' }); label(ctx, '0', 34, my(0), { color: k.muted, size: 11, align: 'right' }); label(ctx, 'chlorine: always 1', mx(end) + 6, my(ozone() < 6 ? 9 : 1), { color: k.good || k.muted, size: 11 }); },
  };
}

// ---------- 3. the hole ----------

function earth(s) {
  const { p, THREE } = s, root = s.add(s.group()), RG = 1.62, O = [0, 2.45, 0], ball = globe(s, { r: RG, real: true, clouds: false, air: false }), tilt = s.group(ball); tilt.position.set(...O); tilt.rotation.x = -1.02; root.add(tilt);
  // The ozone as a skin around the Earth. Its height and colour follow the amount, in units of 0.01 mm.
  const U = 120, V = s.low ? 70 : 110, g = new THREE.SphereGeometry(1, U, V), q = g.attributes.position, dir = Array.from({ length: q.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(q, i).normalize()), colat = dir.map((d) => (Math.acos(clamp(-d.y, -1, 1)) * 180) / Math.PI), lon = dir.map((d) => Math.atan2(-d.z, d.x)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.count * 3), 3)); const skin = s.mesh(g, 'white', { opacity: 0.7, rough: 0.6, cast: false }); skin.material = skin.material.clone(); skin.material.color.set('#ffffff'); skin.material.vertexColors = true; ball.add(skin);
  const SCALE = [[60, '#4a2a86'], [130, '#7a4fc0'], [200, '#7f8fe0'], [235, '#6fc0dc'], [290, '#79c98c'], [340, '#d9d36a'], [400, '#eebb55']].map(([v, k]) => [v, s.tone(k)]), col = new THREE.Color(), paint = (d) => { let i = 1; while (i < SCALE.length - 1 && d > SCALE[i][0]) i++; const [a, A] = SCALE[i - 1], [b, B] = SCALE[i]; return col.lerpColors(A, B, clamp((d - a) / (b - a), 0, 1)); };
  const area = (y, ok) => (ok || y < 1987 ? hole(y) : Math.min(29, lerp(19, 29, clamp((y - 1987) / 20, 0, 1)))), low = (a) => (a < 1 ? lerp(300, 220, a) : 225 - 5 * a), amount = (th, a, f) => { const edge = a > 0.2 ? (Math.acos(1 - a / 255) * 180) / Math.PI : 0, m = low(a), ring = 345, w = Math.max(30, edge + 14); let d; if (th < edge) d = m + (220 - m) * (th / edge) ** 2; else if (th < w) d = lerp(edge ? 220 : 300, ring, sm((th - edge) / (w - edge))); else if (th < w + 22) d = lerp(ring, 300, sm((th - w) / 22)); else if (th < 90) d = lerp(300, 262, sm((th - w - 22) / (68 - w))); else d = lerp(262, 340, sm((th - 90) / 90)); const z = Math.cos((th * Math.PI) / 180) ** 2, late = clamp((f - 0.45) / 0.2, 0, 1); return d * (1 - Math.min(0.85, f * lerp(0.4 + 1.8 * z, 1, late))); };
  const loss = (y, ok) => (ok ? 0.04 * clamp((y - 1978) / 15, 0, 1) * clamp((2045 - y) / 40, 0, 1) : worse(y)), size = (y, ok) => { const a = area(y, ok), f = loss(y, ok); let sum = 0; for (let t = 0.5; t < 180; t++) if (amount(t, a, f) < 220) sum += Math.sin((t * Math.PI) / 180); return ok ? a : (sum * 255 * Math.PI) / 180; }; let key = '', clock = 1, yr = LAST, ok = true;
  const lift = (d) => RG * (1.012 + 0.34 * (d / 340) ** 1.4), draw = (t) => { const a = area(yr, ok), f = loss(yr, ok), c = g.attributes.color; for (let i = 0; i < q.count; i++) { const wob = colat[i] < 70 ? 1 + 0.1 * Math.cos(2 * lon[i] + t * 0.25) + 0.05 * Math.cos(3 * lon[i] - t * 0.18) : 1, d = amount(colat[i] * wob, a, f), v = dir[i], r = lift(d); q.setXYZ(i, v.x * r, v.y * r, v.z * r); paint(d).toArray(c.array, i * 3); } q.needsUpdate = true; c.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }; const pick = (th, wx, wy) => { let best = null, top = -1e9; const h = lift(amount(th, area(yr, ok), loss(yr, ok))) + 0.02; for (let i = 0; i < 24; i++) { const v = at(th, (i / 24) * TAU, h), m = v.x * wx + v.y * wy + (v.z < 0.5 ? -9 : 0); if (m > top) { top = m; best = v; } } return best; }, at = (th, lo, k) => { const v = new THREE.Vector3(Math.sin((th * Math.PI) / 180) * Math.cos(lo), -Math.cos((th * Math.PI) / 180), -Math.sin((th * Math.PI) / 180) * Math.sin(lo)).multiplyScalar(k); return ball.localToWorld(v); };
  const big = s.label(String(LAST), () => root.visible && [O[0] - 2.35, O[1] + 1.15, 0], { side: 'top' });
  s.anchor('pole', () => root.visible && pick(14, -0.6, -1)); s.anchor('edge', () => { const a = area(yr, ok), e = a > 0.2 ? (Math.acos(1 - a / 255) * 180) / Math.PI : 12; return root.visible && pick(e, 0.7, 1); }); s.anchor('far', () => root.visible && pick(62, 1, 0.6));
  return {
    root, again() { s.set('year', 1970); },
    update(dt, t) {
      yr += clamp(p.year - yr, -dt * 30, dt * 30); ok = p.treaty; ball.rotation.y = t * 0.03; const now = `${yr.toFixed(1)} ${ok} ${s.calm ? 0 : Math.floor(t * 8)}`; if (now !== key) { key = now; draw(s.calm ? 0 : t); }
      if ((clock += dt) < 0.12) return; clock = 0; const a = size(yr, ok), y = Math.round(yr), min = amount(0, area(yr, ok), loss(yr, ok)); big.set(String(y)); s.read('a', `${fmt(min / 100, 1)} mm over the South Pole in spring`); s.read('b', a < 0.3 ? 'None' : a > 180 ? 'Too thin almost everywhere' : `Covers ${fmt(a, 0)} million km²`); s.read('c', a < 0.3 ? 'Normal protection' : a > 60 ? 'Too thin far beyond Antarctica' : `${fmt(a / 14, 1)} times the size of Antarctica`); s.read('d', y > LAST ? 'A forecast' : ok || y < 1988 ? 'Measured by satellites' : 'A world that did not happen');
    },
    chart(ctx, w, h, c) { const Y = Array.from({ length: 101 }, (_, i) => 1970 + i), end = Y.find((y) => size(y, false) > 58) || 2060, { mx, my } = plot(ctx, { x: 46, y: 14, w: w - 172, h: h - 40, xmin: 1970, xmax: 2070, ymin: 0, ymax: 60, grid: 3, c, xlabel: 'years, 1970 to 2070', series: [{ data: [[1970, 14], [2070, 14]], color: c.cold, dash: [2, 4], width: 1.2 }, { data: Y.map((y) => [y, size(y, false)]).filter((o) => o[0] >= 1987 && o[1] <= 60), color: c.hot, dash: [5, 4], width: ok ? 1.3 : 2.5 }, { data: Y.filter((y) => y <= LAST).map((y) => [y, hole(y)]), color: c.accent, width: 2 }, { data: Y.filter((y) => y >= LAST).map((y) => [y, hole(y)]), color: c.accent, dash: [5, 4], width: 2 }] }); label(ctx, 'size of Antarctica', mx(2070) + 6, my(14) + 4, { color: c.cold, size: 11 }); label(ctx, 'without the treaty', mx(end) + 8, my(42), { color: c.hot, size: 11 }); label(ctx, 'the hole', mx(2044), my(19), { color: c.accent, size: 11 }); for (const v of [0, 20, 40, 60]) label(ctx, String(v), 40, my(v) + 4, { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = ok ? c.accent : c.hot; ctx.beginPath(); ctx.arc(mx(yr), my(Math.min(59, size(yr, ok))), 5, 0, 7); ctx.fill(); },
  };
}
