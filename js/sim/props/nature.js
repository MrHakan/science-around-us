// Sun, Earth, Moon and stars; atoms and molecules; water. Part of the shared models: see ../props.js.
import * as THREE from '../../vendor/three.js';

const PI = Math.PI;

// ---------- sky ----------

/** Glowing Sun. .halo is the glow sprite. */
export function sun(s, { r = 1, name = 'sun' } = {}) {
  const g = new THREE.Group();
  g.add(s.ball(r, name, { plain: true, seg: 48 }));
  g.halo = s.glow(name, r * 5, { opacity: 0.55 });
  g.add(g.halo);
  return g;
}

/** Earth texture (equirectangular) drawn from Natural Earth coastlines: needs `await earthReady()` before build, or call globe() and it paints itself when ready. */
let land = null;
export const landRings = async () => (land ??= (await import('../../vendor/land.js')).default);
export function drawLand(ctx, w, h, rings) {
  ctx.beginPath();
  for (const ring of rings) {
    // Follow each coast across the date line instead of jumping to the other edge of the map.
    const pts = [];
    for (let i = 0, shift = 0; i < ring.length; i += 2) {
      if (i) { const d = ring[i] - ring[i - 2]; if (d > 1800) shift -= 3600; else if (d < -1800) shift += 3600; }
      pts.push([ring[i] + shift, ring[i + 1]]);
    }
    const [first, last] = [pts[0], pts.at(-1)];
    if (Math.abs(last[0] - first[0]) > 1800) pts.push([last[0], -900], [first[0], -900]); // Antarctica goes all the way round
    const lons = pts.map((p) => p[0]), min = Math.min(...lons), max = Math.max(...lons);
    for (const turn of [-3600, 0, 3600]) {
      if (max + turn < -1800 || min + turn > 1800) continue;
      pts.forEach(([lon, lat], i) => { const x = ((lon + turn) / 3600 + 0.5) * w, y = ((900 - lat) / 1800) * h; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.closePath();
    }
  }
}

/**
 * Earth globe centred on the origin, north up. Latitude/longitude → point: .at(lat, lon, height).
 * paint(ctx, w, h, rings) may draw extra things on the 2048 × 1024 map after land and ice.
 */
export function globe(s, { r = 1, ocean = 'water', ground = 'grass', grid = false, ice = true, paint } = {}) {
  const css = (n) => `#${s.tone(n).getHexString()}`;
  let rings = null;
  const texture = s.paint(2048, 1024, () => {});
  const redraw = () => {
    const el = texture.image, ctx = el.getContext('2d'), w = el.width, h = el.height;
    ctx.fillStyle = css(ocean); ctx.fillRect(0, 0, w, h);
    if (rings) { drawLand(ctx, w, h, rings); ctx.fillStyle = css(ground); ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(40,40,30,.25)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (ice && rings) { ctx.save(); drawLand(ctx, w, h, rings); ctx.clip('evenodd'); ctx.fillStyle = css('white'); ctx.fillRect(0, h * 0.86, w, h); ctx.beginPath(); ctx.ellipse(w * 0.385, h * 0.09, w * 0.05, h * 0.09, 0, 0, 7); ctx.fill(); ctx.restore(); }
    if (grid) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; for (let i = 0; i <= 24; i++) { ctx.beginPath(); ctx.moveTo((w * i) / 24, 0); ctx.lineTo((w * i) / 24, h); ctx.stroke(); } for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, (h * i) / 12); ctx.lineTo(w, (h * i) / 12); ctx.stroke(); } }
    paint?.(ctx, w, h, rings);
    texture.needsUpdate = true;
  };
  redraw();
  landRings().then((x) => { rings = x; redraw(); s.lab.redraw(); });
  const g = new THREE.Group();
  g.ball = s.textured(new THREE.SphereGeometry(r, 64, 40), texture, { rough: 0.85 });
  g.add(g.ball);
  g.redraw = redraw; g.texture = texture;
  g.at = (lat, lon, height = 0) => latLon(lat, lon, r + height);
  return g;
}
/** Point on a sphere of radius r in the globe's own frame (north = +y, 0° lon = +x, 90°E = −z). */
export function latLon(lat, lon, r = 1) {
  const a = (lat * PI) / 180, o = (lon * PI) / 180;
  return new THREE.Vector3(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o));
}

/** Moon with maria and craters. The dark "face" looks along +z. */
export function moon(s, { r = 0.3, seed = 4 } = {}) {
  const rand = s.rng(seed);
  const tex = s.paint(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cfccc4'; ctx.fillRect(0, 0, w, h);
    const spot = (x, y, a, col) => { const g = ctx.createRadialGradient(x, y, 0, x, y, a); g.addColorStop(0, col); g.addColorStop(0.7, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, a, 0, 7); ctx.fill(); };
    for (const [x, y, a] of [[0.2, 0.36, 60], [0.27, 0.34, 44], [0.3, 0.44, 40], [0.17, 0.5, 66], [0.33, 0.4, 26], [0.24, 0.58, 34]]) spot(x * w, y * h, a, 'rgba(120,118,115,.75)');
    for (let i = 0; i < 260; i++) { const x = rand() * w, y = rand.range(0.06, 0.94) * h, a = 2 + rand() ** 4 * 16; spot(x, y, a, 'rgba(150,147,140,.55)'); spot(x - a * 0.2, y - a * 0.2, a * 0.6, 'rgba(228,225,216,.5)'); }
  });
  return s.textured(new THREE.SphereGeometry(r, 48, 32), tex, { rough: 1 });
}

/** Star background for mood 'night'. */
export function starfield(s, { n = 900, r = 60, seed = 9, size = 0.12 } = {}) {
  const rand = s.rng(seed);
  const m = s.many(new THREE.OctahedronGeometry(1, 0), n, '#ffffff', { plain: true, cast: false, receive: false });
  const tints = ['#ffffff', '#cfe0ff', '#fff0d2', '#ffd9b8'].map((x) => new THREE.Color(x));
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(rand.gauss(), rand.gauss(), rand.gauss()).normalize().multiplyScalar(r);
    m.at(i, v.x, v.y, v.z, size * (0.25 + rand() ** 3)).tint(i, rand.pick(tints).clone().multiplyScalar(rand.range(0.35, 1)));
  }
  m.done();
  return m.mesh;
}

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
};
/** Ball-and-stick molecule. spec: a name above or { atoms, bonds }. fill: true draws space-filling balls. */
export function molecule(s, spec, { size = 1, fill = false } = {}) {
  const m = typeof spec === 'string' ? MOLECULES[spec] : spec;
  const g = new THREE.Group();
  g.atoms = m.atoms.map(([el, x, y, z]) => { const [col, r] = ATOM[el] || ATOM.X; const b = s.ball(r * (fill ? 2.6 : 1), col, { at: [x, y, z], seg: 24, rough: 0.5 }); g.add(b); return b; });
  if (!fill) for (const [i, j, order = 1] of m.bonds || []) {
    const a = g.atoms[i].position, b = g.atoms[j].position, d = b.clone().sub(a), len = d.length();
    const side = new THREE.Vector3(0, 0, 1).cross(d).normalize(); if (side.lengthSq() < 0.5) side.set(1, 0, 0);
    for (let k = 0; k < order; k++) {
      const st = s.cyl(order > 1 ? 0.05 : 0.085, len, 'grey', { seg: 12 });
      st.position.copy(a).addScaledVector(d, 0.5).addScaledVector(side, (k - (order - 1) / 2) * 0.17);
      st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      g.add(st);
    }
  }
  g.scale.setScalar(size);
  return g;
}

// ---------- water ----------

/**
 * Block of see-through water seen as a cutaway: w × d wide, from y = 0 down to −h. .set((x, z) => y)
 * shapes the surface (call it every frame for waves), .level(y) moves a flat surface. Things inside
 * stay visible. Draws last, so add solid objects freely.
 */
export function water(s, { w = 8, d = 5, h = 4, nx = 40, nz = 16, name = 'water', deep = 'deep', opacity = 0.42 } = {}) {
  const g = new THREE.Group();
  const top = s.surface(nx, nz, w, d, name, { opacity: Math.min(0.9, opacity + 0.16), rough: 0.25, cast: false, receive: false });
  g.add(top);
  const mix = s.tone(name).lerp(s.tone(deep), 0.15);
  const walls = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(([ax, az]) => {
    const n = ax ? nz : nx, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3));
    const nrm = new Float32Array((n + 1) * 6), index = [];
    for (let i = 0; i <= n; i++) { for (const k of [0, 3]) nrm.set([ax, 0, az], i * 6 + k); if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); geo.setIndex(index);
    const m = s.mesh(geo, mix, { opacity: opacity * 0.62, side: 'double', plain: true });
    m.frustumCulled = false; g.add(m);
    return { m, ax, az, n };
  });
  g.add(s.plane(w, d, mix, { at: [0, -h, 0], opacity: opacity * 0.8, plain: true, side: 'double' }));
  g.traverse((o) => { o.renderOrder = 4; });
  top.renderOrder = 5;
  g.set = (fn) => {
    top.set(fn);
    for (const { m, ax, az, n } of walls) {
      const p = m.geometry.attributes.position;
      for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5, x = ax ? (ax * w) / 2 : u * w, z = az ? (az * d) / 2 : u * d;
        p.setXYZ(i * 2, x, fn(x, z), z); p.setXYZ(i * 2 + 1, x, -h, z);
      }
      p.needsUpdate = true;
    }
    return g;
  };
  g.level = (y) => g.set(() => y);
  g.level(0);
  return g;
}
