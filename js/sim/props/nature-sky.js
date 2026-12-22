// Sun, Earth, Moon, planets and stars. The maps in assets/map come from space probes and are made by
// scripts/assets/maps.py; until a map has arrived the ball shows its average colour.
import * as THREE from '../../vendor/three.js';

const PI = Math.PI, HOME = new URL('../../../assets/map/', import.meta.url), clampTo = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- maps ----------

const charts = new Map();
/** A map as a texture of fixed size, filled in when the file has come. data: numbers, not colours. turn: moves it round by this part of a full turn. */
function chart(name, { w = 1024, h = 512, fill = '#808080', data = false, turn = 0 } = {}) {
  if (charts.has(name)) return charts.get(name);
  const el = document.createElement('canvas'); el.width = w; el.height = h;
  const ctx = el.getContext('2d'); ctx.fillStyle = fill; ctx.fillRect(0, 0, w, h);
  const texture = new THREE.CanvasTexture(el); texture.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; texture.wrapS = THREE.RepeatWrapping; texture.anisotropy = 4;
  const img = new Image(), c = { texture, img, here: false };
  c.ready = new Promise((done) => {
    img.onload = () => { ctx.clearRect(0, 0, w, h); for (const x of turn ? [-turn, 1 - turn] : [0]) ctx.drawImage(img, x * w, 0, w, h); texture.needsUpdate = true; c.here = true; done(); };
    img.onerror = () => done(); // no network: the plain colour stays
  });
  img.src = new URL(`${name}.webp`, HOME).href;
  charts.set(name, c);
  return c;
}
const when = (s, ...list) => { const wait = list.filter((c) => c && !c.here).map((c) => c.ready.then(() => s.lab.redraw())); return Promise.all(wait); };

/** Hills and craters: leans the surface of a ball by the slope of a height map. strength: about 0.5 … 4. */
function hills(map, strength, w = 1024) {
  const T = THREE.TSL, uv = T.uv(), d = 1 / w, at = (x, y) => T.texture(map, uv.add(T.vec2(x, y))).r;
  const n = T.normalize(T.normalGeometry).toVar(), east = T.normalize(T.vec3(n.z.add(1e-4), 0, n.x.negate())).toVar(), north = T.cross(n, east);
  const e = at(d, 0).sub(at(-d, 0)).div(T.max(T.length(n.xz), 0.2)), o = at(0, d * 2).sub(at(0, -d * 2)).mul(0.5);
  return T.transformNormalToView(T.normalize(n.sub(east.mul(e.mul(strength))).sub(north.mul(o.mul(strength)))));
}
/** 0 in the middle of a ball, 1 at its rim. */
const rimOf = () => { const T = THREE.TSL; return T.float(1).sub(T.clamp(T.dot(T.normalView, T.positionViewDirection), 0, 1)); };

/** Direction of the light in the frame of an object, kept up to date by whatever is drawn with it. */
function lightFor(s, mesh, frame, light) {
  const L = THREE.TSL.uniform(new THREE.Vector3(0.5, 0.7, 0.5)), a = new THREE.Vector3(), q = new THREE.Quaternion();
  mesh.onBeforeRender = () => {
    if (light) (light.isObject3D ? light.getWorldPosition(a) : a.set(...light)).sub(frame.getWorldPosition(L.value)); else a.copy(s.key.position).sub(s.key.target.position);
    L.value.copy(a.applyQuaternion(frame.getWorldQuaternion(q).invert()).normalize());
  };
  return L;
}

// ---------- Sun ----------

/** Glowing Sun: a boiling surface that is darker towards the rim. .halo is the glow sprite. */
export function sun(s, { r = 1, name = 'sun' } = {}) {
  const g = new THREE.Group(), ball = s.ball(r, name, { plain: true, seg: s.low ? 48 : 64 });
  g.add(ball); g.ball = ball;
  g.halo = s.glow(name, r * 5, { opacity: 0.55 });
  if (!s.low) {
    const T = THREE.TSL, m = ball.material.clone(), p = T.positionGeometry.div(r), slow = s.calm ? T.float(0) : T.time.mul(0.045), drift = T.vec3(slow, slow.mul(0.6), slow.negate());
    // Granules: bright islands of hot gas with thin darker lanes between them, over larger soft patches.
    const cells = T.mx_worley_noise_float(p.mul(13).add(drift)), patch = T.mx_noise_float(p.mul(2.6).sub(drift)), grain = T.smoothstep(0.05, 0.75, cells);
    const rim = rimOf(), base = T.materialColor, hot = T.mix(base, T.vec3(1, 0.96, 0.8), 0.5), deep = base.mul(T.vec3(0.98, 0.62, 0.34));
    m.colorNode = T.mix(T.mix(hot, base, T.clamp(grain.mul(0.75).add(patch.mul(0.35)), 0, 1)), deep, rim.pow(2.2).mul(0.6));
    ball.material = m;
    const d = T.length(T.uv().sub(0.5)).mul(2), out = T.clamp(d.sub(0.36).div(0.64), 0, 1); // the disc covers the inner 0.4
    g.halo.material.opacityNode = T.float(1).sub(out).pow(3).mul(T.materialOpacity);
  }
  g.add(g.halo);
  return g;
}

// ---------- Earth ----------

let land = null;
/** Coastlines (Natural Earth) as rings of tenths of a degree. */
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

const onMap = (w, h) => (lon, lat) => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];
// Dry land, painted as soft patches of sand: [lon, lat, half width, half height, strength].
const DRY = [[-9, 24, 13, 8, 0.95], [8, 26, 14, 9, 0.95], [25, 25, 13, 9, 0.95], [-11, 18, 6, 4, 0.6], [6, 18, 8, 4, 0.7], [29, 18, 7, 4, 0.7], [47, 24, 9, 9, 0.85], [60, 33, 10, 6, 0.5], [70, 42, 12, 5, 0.45], [88, 40, 11, 4, 0.6], [105, 43, 9, 4, 0.5], [131, -25, 14, 7, 0.75], [20, -23, 6, 7, 0.5], [-70, -24, 3, 9, 0.55], [-68, -44, 3, 7, 0.4], [-111, 34, 8, 7, 0.45]];
// Greenland's ice without its bare coast, and the smaller ice caps of the north.
const NORTH_ICE = [[[-58, 76.5], [-66, 77.6], [-60, 81], [-40, 82.6], [-25, 81.2], [-23, 77], [-25, 72], [-30, 69], [-40, 65.5], [-44.5, 61.5], [-48, 63.5], [-50, 68], [-53, 72]], [[-85, 81], [-80, 82.6], [-68, 82.4], [-74, 80.4]], [[-78, 74.6], [-80, 75.6], [-90, 76.4], [-84, 74.8]], [[14, 78.6], [22, 80], [25, 79.4], [18, 77.6]], [[56, 74], [66, 76.4], [68, 76.2], [58, 73.4]], [[92, 79.6], [98, 81], [104, 79], [98, 78.6]]];

/**
 * Earth globe centred on the origin, north up. Latitude/longitude → point: .at(lat, lon, height).
 * paint(ctx, w, h, rings) may draw extra things on the map (2 : 1, 2048 or more wide) after land and ice.
 * real: true shows the photo map (NASA) with a shiny sea, clouds (.clouds, turn it for wind) and a rim of air;
 * clouds, air: on or off by themselves. relief: mountains and coasts that catch the light.
 */
export function globe(s, { r = 1, ocean = 'water', ground = 'grass', grid = false, ice = true, paint, real = false, clouds = real, air = real, relief = true, light } = {}) {
  const css = (n) => `#${s.tone(n).getHexString()}`, wide = !s.low && r >= 1.5 ? 4096 : 2048, u = wide / 2048, photo = real ? chart('earth', { w: 2048, h: 1024, fill: '#1c3f66' }) : null;
  let rings = null;
  const texture = s.paint(wide, wide / 2, () => {});
  const redraw = () => {
    const el = texture.image, ctx = el.getContext('2d'), w = el.width, h = el.height, xy = onMap(w, h);
    ctx.fillStyle = css(ocean); ctx.fillRect(0, 0, w, h);
    if (photo) ctx.drawImage(photo.texture.image, 0, 0, w, h);
    else if (rings) {
      drawLand(ctx, w, h, rings); ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 9 * u; ctx.stroke(); // shallow water along the coast
      ctx.fillStyle = css(ground); ctx.fill('evenodd');
      if (ground === 'grass') { ctx.clip('evenodd'); const sand = s.tone('sand').lerp(s.tone('rock'), 0.12); for (const [lon, lat, a, b, k] of DRY) { const [x, y] = xy(lon, lat); ctx.save(); ctx.translate(x, y); ctx.scale(a / 360 * w * 1.5, b / 180 * h * 1.5); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1), c = [sand.r, sand.g, sand.b].map((v) => Math.round(new THREE.Color(v, v, v).getHex() & 255)); q.addColorStop(0, `rgba(${c},${k})`); q.addColorStop(0.55, `rgba(${c},${k * 0.85})`); q.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = q; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); } }
      ctx.restore(); drawLand(ctx, w, h, rings); ctx.strokeStyle = 'rgba(40,40,30,.3)'; ctx.lineWidth = 1.4 * u; ctx.lineJoin = 'round'; ctx.stroke();
      if (ice) {
        ctx.save(); ctx.clip('evenodd'); ctx.fillStyle = css('white');
        ctx.fillRect(0, h * 0.83, w, h);
        ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 5 * u;
        for (const cap of NORTH_ICE) { ctx.beginPath(); cap.forEach((p, i) => { const [x, y] = xy(...p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); }
        ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(0, h * 0.8, w, h); ctx.clip(); drawLand(ctx, w, h, rings); ctx.strokeStyle = 'rgba(120,170,200,.55)'; ctx.lineWidth = 3 * u; ctx.stroke(); ctx.restore(); // edge of the ice shelves
      }
    }
    if (grid) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5 * u; for (let i = 0; i <= 24; i++) { ctx.beginPath(); ctx.moveTo((w * i) / 24, 0); ctx.lineTo((w * i) / 24, h); ctx.stroke(); } for (let i = 1; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, (h * i) / 12); ctx.lineTo(w, (h * i) / 12); ctx.stroke(); } }
    paint?.(ctx, w, h, rings);
    texture.needsUpdate = true;
  };
  redraw();
  landRings().then((x) => { rings = x; redraw(); s.lab.redraw(); });
  const g = new THREE.Group(), fine = relief && !s.low, heights = fine ? chart('earth-relief', { w: 2048, h: 1024, data: true }) : null;
  g.ball = s.textured(new THREE.SphereGeometry(r, s.low ? 64 : 96, s.low ? 40 : 60), texture, { rough: 0.85 });
  g.add(g.ball);
  if (fine) {
    const T = THREE.TSL, m = g.ball.material, H = T.texture(heights.texture, T.uv()).r.toVar(), isLand = T.smoothstep(0.46, 0.54, H), high = T.clamp(H.sub(0.573).div(0.427), 0, 1), deep = T.clamp(T.float(0.431).sub(H).div(0.431), 0, 1);
    let c = T.materialColor.mul(real ? 1 : T.mix(T.mix(1.13, 0.92, deep), T.mix(1.03, 0.94, high), isLand));
    if (!real && ice) c = T.mix(c, T.vec3(0.93), T.smoothstep(0.88, 0.97, high).mul(0.55)); // snow on the highest mountains
    if (air) c = T.mix(c, T.vec3(0.42, 0.66, 0.95), rimOf().pow(3).mul(0.55));
    m.colorNode = c; m.roughnessNode = T.mix(real ? 0.42 : 0.6, 0.92, isLand); m.normalNode = hills(heights.texture, real ? 1.5 : 1.1, 2048);
  }
  if (air && !s.low) g.add(g.air = airShell(s, g, r, light));
  if (clouds) g.add(g.clouds = cloudShell(s, r));
  g.ready = when(s, heights);
  if (photo && !photo.here) photo.ready.then(() => { redraw(); s.lab.redraw(); });
  g.redraw = redraw; g.texture = texture;
  g.at = (lat, lon, height = 0) => latLon(lat, lon, r + height);
  return g;
}

/** Thin veil of clouds on a ball a little larger than the Earth. */
function cloudShell(s, r) {
  const T = THREE.TSL, c = chart('earth-clouds', { fill: '#000000', data: true }), m = new THREE.MeshStandardNodeMaterial({ color: '#ffffff', transparent: true, depthWrite: false, roughness: 1 });
  m.opacityNode = T.smoothstep(0.08, 0.95, T.texture(c.texture, T.uv()).r).mul(0.92);
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r * 1.009, 72, 44), m); mesh.renderOrder = 1; mesh.receiveShadow = false;
  when(s, c);
  return mesh;
}

/** The glow of the air around a planet, brightest just above the ground and only where the Sun shines. */
function airShell(s, frame, r, light, { colour = [0.45, 0.7, 1], thick = 1.045, strength = 0.75 } = {}) {
  const T = THREE.TSL, m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false }), mesh = new THREE.Mesh(new THREE.SphereGeometry(r * thick, 64, 40), m), L = lightFor(s, mesh, frame, light);
  const c = T.abs(T.dot(T.normalView, T.positionViewDirection)), low = Math.sqrt(1 - 1 / thick ** 2);
  m.colorNode = T.vec3(...colour);
  m.opacityNode = T.clamp(c.div(low), 0, 1).pow(2).mul(strength).mul(T.smoothstep(-0.25, 0.4, T.dot(T.normalize(T.positionGeometry), L)));
  mesh.renderOrder = 2;
  return mesh;
}

/** Point on a sphere of radius r in the globe's own frame (north = +y, 0° lon = +x, 90°E = −z). */
export function latLon(lat, lon, r = 1) {
  const a = (lat * PI) / 180, o = (lon * PI) / 180;
  return new THREE.Vector3(r * Math.cos(a) * Math.cos(o), r * Math.sin(a), -r * Math.cos(a) * Math.sin(o));
}

// ---------- Moon and planets ----------

/** The real Moon (LRO map and heights). The face that we see from Earth looks along +z. */
export function moon(s, { r = 0.3, bump = 1 } = {}) {
  const map = chart('moon', { w: 2048, h: 1024, fill: '#b5b0a8', turn: 0.25 }), mesh = s.textured(new THREE.SphereGeometry(r, s.low ? 48 : 80, s.low ? 32 : 52), map.texture, { rough: 1 });
  if (!s.low && bump) { const h = chart('moon-relief', { data: true, turn: 0.25 }); mesh.material.normalNode = hills(h.texture, 2.6 * bump); when(s, h); }
  when(s, map);
  return mesh;
}

/** Map, average colour, flattening, tilt of the axis (degrees), real radius (km) and what else a planet needs. */
export const PLANETS = {
  mercury: { fill: '#8d8a83', tilt: 0, km: 2440, rough: 1, hills: 1.4 }, venus: { fill: '#dfc794', tilt: 177.4, km: 6052, rough: 0.8, air: [1, 0.9, 0.66] },
  earth: { tilt: 23.4, km: 6371 }, moon: { tilt: 6.7, km: 1737 }, mars: { fill: '#a9654a', tilt: 25.2, km: 3390, rough: 1, hills: 1, air: [0.95, 0.72, 0.55] },
  jupiter: { fill: '#b99b80', flat: 0.935, tilt: 3.1, km: 69911, rough: 0.85, soft: '#d8c3a6' }, saturn: { fill: '#cdb58c', flat: 0.902, tilt: 26.7, km: 58232, rough: 0.85, soft: '#e6d3a8', ring: [1.24, 2.27] },
  uranus: { fill: '#9fcdd2', flat: 0.977, tilt: 97.8, km: 25362, rough: 0.75, soft: '#c9ecee' }, neptune: { fill: '#7fa9d2', flat: 0.983, tilt: 28.3, km: 24622, rough: 0.75, soft: '#a9cdf0' },
  pluto: { fill: '#9b8377', tilt: 122.5, km: 1188, rough: 1, hills: 1 },
};

/**
 * A member of the Sun's family with its real map: 'sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter',
 * 'saturn', 'uranus', 'neptune' or 'pluto'. The axis points along +y (its real tilt is in PLANETS).
 *   r: radius · map: false for a plain ball, 'venus-surface' for Venus without its clouds (radar) · bump: strength of hills
 *   clouds, ring: on or off · light: an object or [x, y, z] that shines on it (the key light if left out)
 * .ball, .ring, .clouds, .at(lat, lon, height), .ready
 */
export function planet(s, name = 'mars', { r = 1, map = true, bump = 1, clouds = true, ring = true, light } = {}) {
  const P = PLANETS[name];
  if (name === 'sun') return sun(s, { r });
  if (!P) throw new Error(`planet: no "${name}"; there are sun, ${Object.keys(PLANETS).join(', ')}`);
  if (name === 'earth') return globe(s, { r, real: map !== false, clouds: clouds && map !== false, air: map !== false, relief: bump > 0, light });
  const g = new THREE.Group(), T = THREE.TSL;
  g.at = (lat, lon, height = 0) => latLon(lat, lon, r + height);
  if (name === 'moon') { g.ball = moon(s, { r, bump }); g.add(g.ball); g.ready = Promise.resolve(); return g; }
  const c = map === false ? null : chart(typeof map === 'string' ? map : name, { fill: P.fill });
  g.ball = c ? s.textured(new THREE.SphereGeometry(r, s.low ? 48 : 80, s.low ? 32 : 52), c.texture, { rough: P.rough }) : s.mesh(new THREE.SphereGeometry(r, 64, 40), P.fill, { rough: P.rough });
  g.ball.scale.y = P.flat || 1; g.add(g.ball);
  const belt = P.ring && ring ? chart('saturn-ring', { w: 1024, h: 4, fill: '#00000000' }) : null;
  if (c && !s.low) {
    const m = g.ball.material; let col = T.materialColor;
    if (P.soft) col = T.mix(col, T.color(P.soft), rimOf().pow(2.5).mul(0.5)); // deep haze: the bands fade towards the rim
    if (belt) { // the shadow of the rings on the planet
      const L = lightFor(s, g.ball, g, light), p = T.positionGeometry, t = p.y.negate().div(L.y.add(T.select(L.y.lessThan(0), -1e-3, 1e-3))), q = p.add(L.mul(t)), rho = T.length(q.xz).div(r), dense = T.texture(belt.texture, T.vec2(rho.sub(P.ring[0]).div(P.ring[1] - P.ring[0]), 0.5)).a;
      col = col.mul(T.float(1).sub(dense.mul(0.72).mul(T.step(0, t)).mul(T.step(P.ring[0], rho)).mul(T.step(rho, P.ring[1]))));
    }
    m.colorNode = col;
    if (P.hills && bump) m.normalNode = hills(c.texture, P.hills * bump * 0.8);
    if (P.air && map === true) g.add(airShell(s, g, r, light, { colour: P.air, thick: 1.025, strength: name === 'venus' ? 0.5 : 0.35 }));
  }
  if (belt) { g.ring = ringDisc(s, g, r, P, belt.texture, light); g.add(g.ring); }
  g.ready = when(s, c, belt);
  return g;
}

/** Saturn's rings: thousands of bands of ice, see-through where they are thin, with the planet's shadow on them. */
function ringDisc(s, frame, r, P, map, light) {
  const [a, b] = P.ring, geo = new THREE.RingGeometry(r * a, r * b, s.low ? 96 : 180, 1), pos = geo.attributes.position, uv = geo.attributes.uv, T = THREE.TSL;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) / r - a) / (b - a), 0.5);
  geo.rotateX(-PI / 2);
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false }), mesh = new THREE.Mesh(geo, m), L = lightFor(s, mesh, frame, light), tex = T.texture(map, T.uv()), p = T.positionGeometry, along = T.dot(p, L), off = T.length(p.sub(L.mul(along)));
  const night = T.smoothstep(r * 1.0, r * 0.965, off).mul(T.step(along, 0));
  m.colorNode = tex.rgb.mul(1.7).mul(T.mix(1, 0.08, night)); m.opacityNode = tex.a.mul(0.95);
  mesh.renderOrder = 1; mesh.castShadow = false;
  return mesh;
}

// ---------- stars ----------

// Colours of stars from cool to hot, and how common each is among the stars we see.
const STARS = [['#ffc9a0', 0.12], ['#ffe0bd', 0.2], ['#fff3e2', 0.2], ['#ffffff', 0.18], ['#e3ebff', 0.18], ['#c2d3ff', 0.12]];

/**
 * Star background for mood 'night': few bright stars, many faint ones. band: true adds the Milky Way, faint
 * stars and a soft glow along a great circle (band: [x, y, z] sets the pole of that circle).
 */
export function starfield(s, { n = 900, r = 60, seed = 9, size = 0.12, band = false } = {}) {
  const rand = s.rng(seed), extra = band ? Math.round(n * (s.low ? 0.8 : 1.8)) : 0, m = s.many(new THREE.OctahedronGeometry(1, 0), n + extra, '#ffffff', { plain: true, cast: false, receive: false });
  const tints = STARS.map(([c]) => new THREE.Color(c)), pole = new THREE.Vector3(...(Array.isArray(band) ? band : [0.35, 0.8, 0.45])).normalize(), v = new THREE.Vector3(), c = new THREE.Color();
  const tint = () => { let x = rand(); for (let i = 0; i < STARS.length; i++) { x -= STARS[i][1]; if (x < 0) return tints[i]; } return tints[3]; };
  for (let i = 0; i < n + extra; i++) {
    v.set(rand.gauss(), rand.gauss(), rand.gauss()).normalize();
    if (i >= n) v.addScaledVector(pole, -v.dot(pole)).normalize().addScaledVector(pole, rand.gauss() * 0.13).normalize();
    // One magnitude fainter means about three times as many stars.
    const mag = i < n ? clampTo(Math.log(1 + rand() * 80) / Math.log(81), 0.02, 1) : 1, light = i < n ? 1.15 - 0.72 * mag : rand.range(0.14, 0.34);
    v.multiplyScalar(r);
    m.at(i, v.x, v.y, v.z, size * (i < n ? 0.31 + 1 * (1 - mag) ** 1.3 : rand.range(0.2, 0.34))).tint(i, c.copy(tint()).multiplyScalar(Math.min(1, light)));
  }
  m.done();
  if (band) {
    const T = THREE.TSL, sky = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), p = T.normalize(T.positionGeometry), h = T.dot(p, T.vec3(...pole.toArray()));
    const cloud = T.mx_noise_float(p.mul(5)).mul(0.5).add(T.mx_noise_float(p.mul(13)).mul(0.3)).add(0.6), lane = T.exp(h.add(T.mx_noise_float(p.mul(4)).mul(0.05)).pow(2).mul(-900)).mul(T.mx_noise_float(p.mul(8)).add(0.55).clamp(0, 1)); // dark dust in the middle
    sky.colorNode = T.mix(T.vec3(0.5, 0.56, 0.75), T.vec3(0.85, 0.74, 0.6), T.exp(h.pow(2).mul(-120)));
    sky.opacityNode = T.exp(h.pow(2).mul(-38)).mul(cloud).mul(T.float(1).sub(lane.mul(0.65))).mul(0.2).clamp(0, 1);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, 48, 32), sky); dome.frustumCulled = false; dome.renderOrder = -1; m.mesh.add(dome);
  }
  return m.mesh;
}
