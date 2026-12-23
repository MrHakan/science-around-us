// Eclipses, three scenes: a real year (2028) of new and full Moons on the tilted orbit, the Moon’s shadow
// crossing the Earth, and the Moon inside Earth’s shadow, lit only by sunlight that came through our air.
// Sun, Moon and node positions follow the usual short series; distances and the drawn tilt are not to scale.
import { fmt, clamp } from '../kit.js';
import { globe, moon, sun, starfield } from '../sim/props.js';

const RAD = Math.PI / 180, STEEP = 4, NEW = 1.5, FULL = 1.02; // how far (degrees) the Moon may be off the line
const sin = (x) => Math.sin(x * RAD), wrap = (x) => ((x % 360) + 540) % 360 - 180;
const N0 = 10226.5; // days from the year 2000 (noon, 1 January) to the start of 2028
const sunLon = (d) => { const n = N0 + d; return 280.46 + 0.9856474 * n + 1.915 * sin(357.528 + 0.9856003 * n); };
const node = (d) => 125.045 - 0.0529538 * (N0 + d);
const moonLon = (d) => { const n = N0 + d, g = 134.963 + 13.064993 * n, e = 297.85 + 12.190749 * n; return 218.316 + 13.176396 * n + 6.289 * sin(g) + 1.274 * sin(2 * e - g) + 0.658 * sin(2 * e) - 0.186 * sin(357.528 + 0.9856003 * n); };
const off = (d, tilt) => Math.asin(sin(tilt) * sin(moonLon(d) - node(d))) / RAD; // degrees above the plane
/** All new and full Moons of the year. */
const EVENTS = [0, 180].flatMap((k) => { const list = []; for (let d = 0, e = wrap(moonLon(0) - sunLon(0) - k); d < 366; d += 0.05) { const f = wrap(moonLon(d + 0.05) - sunLon(d + 0.05) - k); if (e < 0 && f >= 0 && f < 5) list.push({ d: d + 0.05, full: k > 0 }); e = f; } return list; }).sort((a, b) => a.d - b.d);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateOf = (d) => new Date(Date.UTC(2028, 0, 1) + d * 864e5), dateText = (d) => { const t = dateOf(Math.min(d, 365.9)); return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]}`; };
const hours = (v) => (Math.abs(v) < 0.05 ? 'middle' : `${fmt(Math.abs(v), 1)} h ${v < 0 ? 'before' : 'after'}`);

/** The Sun's corona: threads of thin hot gas that reach far out, and a few pink flames at the edge. r: radius of the Sun. */
function corona(s, r) {
  const { THREE, TSL: T } = s, m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const q = T.uv().sub(0.5).mul(7), d = T.length(q), way = q.div(d.max(0.01)), far = T.max(d, 1), n = (k, z) => T.mx_noise_float(T.vec3(way.mul(k), far.mul(0.12).add(z)));
  const rays = n(2.1, 0).mul(0.75).add(n(6, 3).mul(0.35)).add(n(17, 7).mul(0.16)).add(0.62).max(0.05), light = far.pow(-9).mul(1.1).add(far.pow(-2.6).mul(rays).mul(0.85)).mul(T.smoothstep(3.5, 1.6, d));
  const flame = T.smoothstep(0.25, 0.55, n(9, 11)).mul(T.smoothstep(1.13, 1.04, d));
  m.colorNode = T.mix(T.vec3(0.86, 0.91, 1), T.vec3(1, 0.35, 0.45), flame); m.opacityNode = light.add(flame).clamp(0, 1);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(r * 7, r * 7), m); mesh.renderOrder = -1; return mesh;
}

export default {
  id: 'eclipses',
  label: 'The Earth going round the Sun and the Moon going round the Earth on a tilted orbit, with the shadows of both',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.3, 2.2] },
  views: {
    home: { from: [0, 6, 10.2], at: [0, -0.35, 0.2] },
    miss: { from: [2, 1.2, 6.9], at: [-1.75, 0.1, 1.75] },
    hit: { from: [7, 1.2, -1.5], at: [1.62, 0.1, 1.87] },
    solar: { from: [5.6, 2.2, 8.6], at: [0, 0.95, 0] },
    spot: { from: [4.1, 2, 6.8], at: [-0.8, 1.05, 0] },
    lunar: { from: [0.4, 3.2, 10], at: [-0.65, 0.75, 0] },
    moonside: { from: [-2.8, 0.14, 0.02], at: [1.6, 0, 0], fov: 42 },
    rays: { from: [-0.2, 1.9, 7.6], at: [-0.55, 0.25, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'year', options: [{ value: 'year', label: 'One year', view: 'home' }, { value: 'solar', label: 'Eclipse of the Sun' }, { value: 'lunar', label: 'Eclipse of the Moon' }] },
    day: { label: 'Date in 2028', min: 0, max: 366, step: 0.1, value: 100, format: dateText, when: (p) => p.mode === 'year' },
    tilt: { label: 'Tilt of the Moon’s path', min: 0, max: 10, step: 0.1, value: 5.1, unit: '°', digits: 1, when: (p) => p.mode === 'year' },
    hour: { label: 'Time', min: -3, max: 3, step: 0.02, value: -1.6, format: hours, when: (p) => p.mode !== 'year' },
    dist: { label: 'Distance of the Moon', min: 357, max: 406, step: 1, value: 360, unit: 'thousand km', digits: 0, when: (p) => p.mode === 'solar' },
    aside: { label: 'You stand beside the path', min: 0, max: 4000, step: 50, value: 0, unit: 'km', digits: 0, when: (p) => p.mode === 'solar' },
    air: { label: 'Earth has air', value: true, when: (p) => p.mode === 'lunar' },
    dust: { label: 'Dust high in the air', min: 0, max: 1, step: 0.01, value: 0.1, format: (v) => (v < 0.2 ? 'little' : v < 0.6 ? 'some' : 'a lot'), when: (p) => p.mode === 'lunar' && p.air },
    run: { label: 'Let time run', value: true },
  },
  actions: { next: 'Next eclipse', middle: 'Middle of the eclipse', reset: 'Reset' },
  readouts: { a: { year: 'Date', solar: 'Time', lunar: 'Time' }, b: { year: 'The Moon is', solar: 'The Moon is', lunar: 'The Moon is' }, c: 'Eclipse', d: { year: 'In this year', solar: 'Dark spot', lunar: 'Moonlight' } },
  notes: {
    path: { title: 'The Moon’s path', text: 'Half of it lies above the plane of Earth’s orbit (yellow), half below (blue). The tilt is drawn 4 times too steep.' },
    shade: { title: 'The Moon’s shadow', text: 'It always points away from the Sun. Only if it hits the Earth does somebody see an eclipse of the Sun.' },
    spot: { title: 'The dark spot', text: 'Only inside it is the Sun covered completely. It is usually less than 270 km wide and is drawn too large here.' },
    sky: { title: 'What you see', text: 'The Sun in the sky, as it looks from the red pin on the Earth.' },
    dark: { title: 'Earth’s shadow', text: 'It always stretches out behind the Earth, much longer than the way to the Moon.' },
    red: { title: 'The Moon from Earth', text: 'Everybody on the night side of the Earth sees the same picture at the same time.' },
  },
  anchors: ['earth', 'moon', 'half', 'rim', 'cone', 'blue', 'cross'],
  chart: { height: 110, label: 'How far the Moon stands above or below the Sun–Earth line at every new and full Moon of the year' },

  build(s) {
    const { p, THREE, TSL } = s, V = (...a) => new THREE.Vector3(...a);
    s.scene.add(starfield(s, { n: s.low ? 300 : 700, r: 60, size: 0.12 }));
    const lamp = new THREE.PointLight('#fff4e0', 4, 0, 0); s.scene.add(lamp);
    s.key.position.set(10, 0, 0);
    /** A shadow in space: a cone that starts at 0, runs along +x and fades out. It looks densest where the line of sight passes through most of it. */
    const veil = (r1, r2, l, colour, opacity, end = 0.45) => {
      const m = s.cyl(r1, l, colour, { top: r2, open: true, opacity, plain: true, side: 'double' }); m.rotation.z = -Math.PI / 2; m.position.x = l / 2;
      if (!s.low) { m.material = m.material.clone(); m.material.opacityNode = TSL.materialOpacity.mul(TSL.abs(TSL.dot(TSL.normalView, TSL.positionViewDirection)).pow(0.8).mul(1.15).add(0.12)).mul(TSL.mix(1, end, TSL.positionGeometry.y.div(l).add(0.5))); }
      return s.group(m);
    };
    const point = (g, from, dir) => { g.position.copy(from); g.quaternion.setFromUnitVectors(V(1, 0, 0), dir); };

    // ----- 1. a year -----
    const year = s.add(s.group()), R = 3.7, D = 1.02, rE = 0.23, rM = 0.1;
    const C = -135 - (sunLon(114.84) + 180); // turns the scene so that April and July lie in front
    const dir = (a, out = V()) => out.set(Math.cos(a * RAD), 0, -Math.sin(a * RAD));
    year.add(sun(s, { r: 0.45 }), s.ring(R, 0.01, 'faint', { rot: [Math.PI / 2, 0, 0], plain: true, seg: 140 }), s.disc(R + 1.1, 'physics', { opacity: 0.08, plain: true, side: 'double' }));
    const home = globe(s, { r: rE, real: true, light: lamp }), luna = moon(s, { r: rM }); year.add(home, luna);
    const loop = s.group(), hoop = (c, turn) => { const m = s.mesh(new THREE.TorusGeometry(D, 0.011, 6, 60, Math.PI), c, { plain: true }); m.rotation.set(-Math.PI / 2, 0, turn); return m; };
    loop.add(hoop('sun', 0), hoop('blue', Math.PI)); const tip = s.group(loop); year.add(tip);
    const shadeM = veil(rM, 0.02, 1.9, '#c9b8ff', 0.55), shadeE = veil(rE, 0.15, 1.7, '#8fb6ff', 0.2); year.add(shadeM, shadeE);
    for (const [d, t] of [[16, 'January'], [105, 'April'], [197, 'July'], [289, 'October']]) s.label(t, () => year.visible && dir(sunLon(d) + 180 + C).multiplyScalar(R + 1.05), { side: 'center', plain: true });
    const cry = s.label('', () => year.visible && home.position.clone().add(V(0, rE + 0.2, 0)), { side: 'top', tone: 'warn' });
    let count = [0, 0], q = V(), n1 = V(), n2 = V(), hit = null;
    const yearly = () => {
      const d = p.day, s0 = sunLon(d), nd = node(d) + C, u = (moonLon(d) - node(d)) * RAD, t = p.tilt * STEEP * RAD;
      home.position.copy(dir(s0 + 180 + C)).multiplyScalar(R); dir(nd, n1); dir(nd + 90, n2);
      q.copy(n1).multiplyScalar(Math.cos(u)).addScaledVector(n2, Math.sin(u) * Math.cos(t)); q.y += Math.sin(u) * Math.sin(t);
      luna.position.copy(home.position).addScaledVector(q, D); tip.position.copy(home.position); tip.rotation.set(0, nd * RAD, 0); loop.rotation.set(t, 0, 0);
      home.rotation.y = d * 2; point(shadeM, luna.position, luna.position.clone().normalize()); point(shadeE, home.position, home.position.clone().normalize());
      const near = EVENTS.reduce((a, b) => (Math.abs(a.d - d) < Math.abs(b.d - d) ? a : b)), b = off(near.d, p.tilt), ok = Math.abs(b) < (near.full ? FULL : NEW), close = Math.abs(near.d - d) < 1.3;
      hit = ok && close ? near : null; cry.show(close); cry.set(ok ? (near.full ? 'eclipse of the Moon' : 'eclipse of the Sun') : near.full ? 'full Moon, no eclipse' : 'new Moon, no eclipse');
      s.read('a', `${dateText(d)} 2028`); const now = off(d, p.tilt); s.read('b', Math.abs(now) < 0.1 ? 'Level with Earth’s orbit' : `${fmt(Math.abs(now), 1)}° ${now > 0 ? 'above' : 'below'} the plane`);
      s.read('c', close ? (ok ? (near.full ? 'Yes: the Moon is in Earth’s shadow' : 'Yes: the Moon’s shadow hits the Earth') : `No: the shadow passes ${(b > 0) === near.full ? 'below' : 'above'}`) : 'Not today');
    };
    const tally = () => { count = [0, 0]; for (const e of EVENTS) if (Math.abs(off(e.d, p.tilt)) < (e.full ? FULL : NEW)) count[e.full ? 1 : 0]++; s.read('d', `${count[0]} of the Sun, ${count[1]} of the Moon`); };

    const close = () => { const c = s.camera.position; return p.mode === 'lunar' && c.x < -1 && Math.hypot(c.y, c.z) < 1.2; }; // the reader stands on the Moon
    const wideShot = () => s.camera.position.distanceTo(world.position) > 8.6; // the picture from Earth needs room
    // ----- a surface lit from +x that also knows which shadow it lies in -----
    const RIGHT = TSL.cameraViewMatrix.mul(TSL.vec4(1, 0, 0, 0)).xyz;
    const lit = (spot, inner, outer, low, tint, flat, hilly) => {
      const w = flat ? TSL.positionLocal.xy.mul(flat).add(spot.mul(TSL.vec2(-1, 1))) : TSL.vec2(TSL.positionWorld.z, TSL.positionWorld.y).sub(spot);
      const gap = w.length(), light = TSL.smoothstep(inner, outer, gap), sunlit = flat ? TSL.float(1) : TSL.smoothstep(-0.02, 0.35, hilly ? TSL.dot(hilly, RIGHT) : TSL.normalWorld.x).mul(0.97).add(0.03);
      const glow = tint.mul(TSL.mix(0.55, 1.25, gap.div(inner.max(0.05)).clamp(0, 1)));
      return TSL.mix(glow.mul(sunlit.add(0.1)), TSL.vec3(sunlit), TSL.mix(low, TSL.float(1), light));
    };
    const shaded = (map, ...how) => { const m = new THREE.MeshBasicNodeMaterial(); m.colorNode = TSL.texture(map, TSL.uv()).rgb.mul(lit(...how)); return m; };
    const beams = s.group(); s.add(beams);
    const rays = [-1.4, 0, 1.4].map((z) => { const a = s.arrow('sun', { r: 0.035, plain: true }); beams.add(a); return [a, z]; });
    s.label('sunlight', () => beams.visible && !close() && [p.mode === 'solar' ? 3.6 : 3.5, 0.2, -1.4], { side: 'top', plain: true });

    // ----- 2. the Moon’s shadow on the Earth -----
    const solar = s.add(s.group()), rG = 1.5, xG = -2.2, xM = 1.7, Y = 0.55, KM = rG / 6371;
    const spot = TSL.uniform(new THREE.Vector2()), umbra = TSL.uniform(0.05), rest = TSL.uniform(0);
    const earth = globe(s, { r: rG, real: true, light: [1000, 0, 0] }), how = [spot, umbra, TSL.float(3500 * KM), rest, TSL.vec3(0.03, 0.03, 0.05), 0]; earth.position.x = xG; earth.rotation.y = -30 * RAD; solar.add(earth);
    earth.ball.material = shaded(earth.texture, ...how, earth.ball.material.normalNode);
    { const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false }); m.opacityNode = earth.clouds.material.opacityNode; m.colorNode = lit(...how); earth.clouds.material = m; } // the shadow falls on the clouds as well
    const ball = moon(s, { r: 0.41 }); solar.add(ball);
    const core = s.group(), wide = s.group(); solar.add(core, wide);
    const pin = s.group(s.cyl(0.012, 0.26, 'red', { at: [0, 0.13, 0], plain: true }), s.ball(0.05, 'red', { at: [0, 0.28, 0], glow: 0.55 })); solar.add(pin);
    const pic = s.group(); pic.position.set(0.1, 2.6, 0); solar.add(pic);
    const SR = 0.6, face = s.mesh(new THREE.CircleGeometry(SR, 80), 'sun', { plain: true }), cover = s.mesh(new THREE.CircleGeometry(SR, 80), '#0b0d16', { plain: true }), crown = corona(s, SR), warm = s.glow('sun', 2.6, { opacity: 0.35 });
    face.material = face.material.clone(); face.material.colorNode = TSL.mix(TSL.color('#fff2bd'), TSL.color('#f0a02c'), TSL.uv().sub(0.5).length().mul(2).pow(3).mul(0.8)); // the rim of the Sun looks darker
    crown.position.z = -0.02; warm.position.z = -0.7; cover.position.z = 0.01; pic.add(face, cover, crown, warm);
    s.label('from the pin', () => solar.visible && [pic.position.x, pic.position.y - 0.68, 0], { side: 'bottom', plain: true });
    let made = -1;
    const eclipse = () => {
      const z = -p.hour * 3680 * KM, far = p.dist - 6.4, u = 1737 * (1 - far / 375), total = u > 0; // radius of the dark spot in km
      ball.position.set(xM, Y, z); spot.value.set(z, Y); umbra.value = total ? Math.max(u * KM * 3, 0.03) : 0.02; rest.value = total ? 0 : 1 - (375 / far) ** 2;
      if (made !== p.dist) { made = p.dist; for (const g of [core, wide]) for (const c of [...g.children]) { g.remove(c); c.children[0].geometry.dispose(); } const L = xM - xG - 1.3; core.add(veil(0.4, umbra.value, L, '#9a8cff', 0.34)); wide.add(veil(0.41, 3500 * KM * 0.96, L - 0.15, '#c9d2ff', 0.07)); core.rotation.z = wide.rotation.z = Math.PI; }
      core.position.copy(ball.position); wide.position.copy(ball.position);
      const y = Y + p.aside * KM, n = V(Math.sqrt(Math.max(rG * rG - y * y, 0.01)), y, 0).normalize(); pin.position.set(xG, 0, 0).addScaledVector(n, rG); pin.quaternion.setFromUnitVectors(V(0, 1, 0), n);
      const size = 375 / far, dx = (z / KM / 3500) * (1 + size), dy = -(p.aside / 3500) * (1 + size), gap = Math.hypot(dx, dy); // in widths of the Sun
      cover.scale.setScalar(size); cover.position.set(dx * 0.6, dy * 0.6, 0.01); cover.visible = gap < 1 + size;
      const full = gap < size - 1, ring = size < 1 && gap < 1 - size, seen = gap < 1 + size; crown.visible = full; warm.visible = !full;
      const cut = seen ? (gap <= Math.abs(size - 1) ? Math.min(size * size, 1) : (() => { const a = Math.acos(clamp((gap * gap + 1 - size * size) / (2 * gap), -1, 1)), b = Math.acos(clamp((gap * gap + size * size - 1) / (2 * gap * size), -1, 1)); return (a - Math.sin(2 * a) / 2 + size * size * (b - Math.sin(2 * b) / 2)) / Math.PI; })()) : 0;
      s.read('a', p.hour === 0 ? 'Middle of the eclipse' : `${hours(p.hour)} the middle`); s.read('b', `${fmt(p.dist, 0)},000 km away`); s.read('c', full ? 'Total: the Sun is covered' : ring ? 'A ring of Sun is left' : seen ? `${fmt(cut * 100, 0)} % of the Sun is covered` : 'None at the pin'); s.read('d', total ? `${fmt(2 * u, 0)} km wide` : 'None: no place with full cover');
    };

    // ----- 3. the Moon in Earth’s shadow -----
    const lunar = s.add(s.group()), r3 = 1.1, x3 = 1.6, xL = -3.2, rL = 0.3, U = 0.72 * r3, P = 1.27 * r3, OFF = 0.14;
    const place3 = TSL.uniform(new THREE.Vector2()), tint = TSL.uniform(V(0.6, 0.16, 0.05)), zero = TSL.uniform(new THREE.Vector2());
    const world = globe(s, { r: r3, real: true, light: [1000, 0, 0] }); world.position.x = x3; world.rotation.y = -20 * RAD; lunar.add(world);
    // All sunrises and sunsets at once: the ring of air between day and night, where sunlight just passes through.
    const rim = s.ball(r3 * 1.045, '#ff7a3c', { plain: true, opacity: 0.9, seg: 80 }); rim.position.x = x3; lunar.add(rim); rim.material = rim.material.clone();
    { const x = TSL.positionGeometry.x.div(r3), edge = TSL.float(1).sub(TSL.abs(TSL.dot(TSL.normalView, TSL.positionViewDirection))); rim.material.colorNode = TSL.mix(TSL.color('#ff4a1c'), TSL.color('#ffb35c'), TSL.smoothstep(-0.12, 0.1, x)); rim.material.opacityNode = TSL.exp(x.add(0.02).div(0.075).pow(2).negate()).mul(TSL.mix(0.38, 1, edge.pow(2))); }
    const dawn = s.ball(r3 * 1.075, '#ff7a3c', { plain: true, opacity: 0.9, side: 'back', seg: 90 }); dawn.position.x = x3; lunar.add(dawn); dawn.material = dawn.material.clone(); // the same air as somebody on the Moon sees it: a thin burning ring
    { const deep = TSL.clamp(TSL.abs(TSL.dot(TSL.normalView, TSL.positionViewDirection)).div(Math.sqrt(1 - 1 / 1.075 ** 2)), 0, 1); dawn.material.colorNode = TSL.mix(TSL.color('#f0301a'), TSL.color('#ffc27a'), TSL.smoothstep(0.35, 1, deep)); dawn.material.opacityNode = deep.pow(1.4); }

    const blaze = s.glow('#ff6a2c', 5.4, { opacity: 0.6 }); blaze.position.x = x3 + 1.4; lunar.add(blaze);
    const back = s.ball(1.35, 'sun', { plain: true }); back.position.x = 18; lunar.add(back);
    const cone = veil(r3 * 0.99, 0.67 * r3, 6.2, '#6f8fd8', 0.13); cone.position.x = x3; cone.rotation.z = Math.PI; lunar.add(cone); const veils = [world.air, world.clouds].filter(Boolean);
    const small = moon(s, { r: rL }), big = moon(s, { r: 0.8 }); lunar.add(small, big); big.position.set(-2.9, 2.55, 0);
    small.material = shaded(small.material.map, zero, TSL.float(U), TSL.float(U + (P - U) * 0.35), TSL.float(0), tint); big.material = shaded(big.material.map, place3, TSL.float(U), TSL.float(U + (P - U) * 0.35), TSL.float(0), tint, rL / 0.8);
    s.label('from Earth', () => lunar.visible && wideShot() && [big.position.x, big.position.y - 0.85, 0], { side: 'bottom', plain: true });
    const COUNT = 84, rand = s.rng(3), warmth = s.many('ball', COUNT, 'white', { r: 0.034, plain: true }), cold = s.many('ball', COUNT, 'blue', { r: 0.034, plain: true }); lunar.add(warmth.mesh, cold.mesh);
    const light = Array.from({ length: COUNT }, (_, i) => ({ x: rand.range(-5, 5), a: rand.range(0, Math.PI * 2), b: i % 3 ? rand.range(1.005, 1.065) * r3 : rand.range(1.12, 1.5) * r3, k: rand.range(-0.1, 0.8), s: rand.range(-1, 1), aim: i % 2 === 0 }));
    const travel = (dt) => {
      const near = close();
      light.forEach((o, i) => {
        o.x -= dt * 2.1; if (o.x < -4.6) o.x += 9.8; if (near && o.x < 0.2) { warmth.hide(i); cold.hide(i); return; } const c = Math.cos(o.a), z = Math.sin(o.a), t = (x3 - o.x) / (x3 - xL), thin = o.b < r3 * 1.08;
        if (t <= 0 || !thin || !p.air) { if (thin && !p.air && t > 0) o.b = Math.max(o.b, r3 * 1.005); warmth.at(i, o.x, o.b * c, o.b * z, 1); warmth.tint(i, 'white'); cold.hide(i); return; }
        // Through the air: blue is scattered to all sides, red is bent into the shadow.
        const y0 = o.b * c, z0 = o.b * z, y1 = o.aim ? small.position.y : o.k * U * c, z1 = o.aim ? small.position.z : o.k * U * z, gone = o.aim ? t > 0.97 : t > 1.25;
        if (gone || p.dust * 1.1 > (i % 10) / 10 + 0.12) warmth.hide(i); else { warmth.at(i, o.x, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 1.1); warmth.tint(i, '#ff6a3a'); }
        const g = t * 2.6; if (g < 1) cold.at(i, x3 - g * 0.9 * o.s, (o.b + g * 1.3) * c, (o.b + g * 1.3) * z, 1.5 * (1 - g * 0.6)); else cold.hide(i);
      }); warmth.done(); cold.done();
    };
    const shadowed = () => {
      const z = (p.hour * 3680 * r3) / 6371, gap = Math.hypot(z, OFF); small.position.set(xL, OFF, z); place3.value.set(z, OFF); small.rotation.y = Math.PI / 2;
      const k = p.air ? 1 - 0.85 * p.dust : 0; tint.value.set(0.004 + 0.78 * k, 0.004 + 0.2 * k * k, 0.005 + 0.07 * k * k); rim.visible = p.air; for (const m of veils) m.visible = p.air && !(m === world.air && close());
      const inside = gap < U - rL, touch = gap < U + rL; s.read('a', p.hour === 0 ? 'Middle of the eclipse' : `${hours(p.hour)} the middle`); s.read('b', inside ? 'Deep in Earth’s shadow' : touch ? 'Partly in the shadow' : 'Beside the dark shadow');
      s.read('c', inside ? (p.air ? (p.dust > 0.6 ? 'Total, and very dark' : 'Total, and the Moon is red') : 'Total, and the Moon is black') : touch ? 'Partial' : 'Not yet, or already over'); s.read('d', inside ? (p.air ? 'Many thousand times weaker' : 'Gone') : touch ? 'Weaker than usual' : 'Nearly normal');
    };

    const at = (m, f) => () => p.mode === m && f();
    s.anchor('path', at('year', () => tip.localToWorld(V(-0.72, 0.69 * Math.sin(p.tilt * STEEP * RAD), -0.69 * Math.cos(p.tilt * STEEP * RAD)).multiplyScalar(D))));
    s.anchor('cross', at('year', () => tip.localToWorld(V(D, 0, 0)))); s.anchor('shade', at('year', () => shadeM.localToWorld(V(1.35, 0, 0)))); s.anchor('earth', () => (p.mode === 'year' ? home : p.mode === 'solar' ? earth.position.clone().add(V(0.9, -0.6, 1)) : world).getWorldPosition?.(V()) ?? earth.position.clone().add(V(0.9, -0.6, 1)));
    s.anchor('moon', () => (p.mode === 'year' ? luna : p.mode === 'solar' ? ball : small).position.clone()); s.anchor('spot', at('solar', () => { const z = ball.position.z, x = rG * rG - Y * Y - z * z; return x > 0 && [xG + Math.sqrt(x) + 0.02, Y, z]; }));
    s.anchor('half', at('solar', () => { const y = Y - 0.62, z = ball.position.z + 0.1, x = rG * rG - y * y - z * z; return x > 0 && [xG + Math.sqrt(x) + 0.02, y, z]; })); s.anchor('sky', at('solar', () => pic.localToWorld(V(0.42, 0.3, 0)))); s.anchor('red', at('lunar', () => wideShot() && big.localToWorld(V(0.45, 0.2, 0.62))));
    s.anchor('dark', at('lunar', () => !close() && [-0.7, -0.35, 0.8])); s.anchor('rim', at('lunar', () => [x3 - 0.05, r3 * 0.73, r3 * 0.73])); s.anchor('cone', at('lunar', () => [-1.6, 0.3, 0.4])); s.anchor('blue', at('lunar', () => [x3 - 0.1, r3 * 1.45, 0.4]));

    const show = () => {
      const m = p.mode; year.visible = m === 'year'; solar.visible = m === 'solar'; lunar.visible = m === 'lunar'; beams.visible = m !== 'year'; lamp.visible = m === 'year'; cry.show(false);
      s.key.intensity = m === 'year' ? 0 : 3; s.hemi.intensity = m === 'year' ? 0.35 : 0.08; s.scene.environmentIntensity = m === 'year' ? 0.16 : 0.05; for (const [a, z] of rays) { const x = m === 'solar' ? 4.1 : 4; a.set([x, 0, z], [x - 1, 0, z]); }
      all(); if (m === 'year') tally();
    };
    const all = () => (p.mode === 'year' ? yearly() : p.mode === 'solar' ? eclipse() : shadowed());
    let clock = 0;
    return {
      on: { mode: show, day: all, tilt() { if (p.mode === 'year') { yearly(); tally(); } }, hour: all, dist: all, aside: all, air: all, dust: all },
      act: {
        next() { s.set('mode', 'year'); s.set('run', false); const ok = EVENTS.filter((e) => Math.abs(off(e.d, p.tilt)) < (e.full ? FULL : NEW)); s.set('day', (ok.find((e) => e.d > p.day + 0.5) ?? ok[0]).d); },
        middle() { if (p.mode === 'year') s.set('mode', 'lunar'); s.set('run', false); s.set('hour', 0); },
        reset() { s.set('day', 100); s.set('tilt', 5.1); s.set('hour', -1.6); s.set('dist', 360); s.set('aside', 0); s.set('air', true); s.set('dust', 0.1); s.set('run', true); },
      },
      update(dt) {
        if (p.run) { if (p.mode === 'year') s.set('day', (p.day + dt * (hit ? 1.1 : 4.5)) % 366); else s.set('hour', p.hour > 2.95 ? -3 : p.hour + dt * 0.22); }
        if (p.mode === 'solar') pic.lookAt(s.camera.position);
        if (p.mode === 'lunar') { big.lookAt(s.camera.position); travel(dt); const c = close(); blaze.visible = dawn.visible = p.air && c; if (world.air) world.air.visible = p.air && !c; small.visible = cone.visible = !c; big.visible = wideShot(); }
        if ((clock += dt) > 0.12) { clock = 0; s.lab.redraw(); }
      },
      chart(ctx, w, h, c) {
        ctx.font = `11px ${c.sans}`; const L = 14, Rr = w - 12, X = (d) => L + (d / 366) * (Rr - L);
        if (p.mode !== 'year') {
          // Size and place of the shadow against time: when is what covered.
          const mid = h / 2 - 4, k = p.mode === 'solar', T = (t) => L + ((t + 3) / 6) * (Rr - L); ctx.fillStyle = c.muted; ctx.textAlign = 'left'; ctx.fillText(k ? 'the Sun, seen from the pin' : 'the Moon, seen from Earth', L, 12);
          for (let i = 0; i <= 12; i++) { const t = -2.7 + i * 0.45, x = T(t), r = Math.min(13, w / 34); ctx.save(); ctx.beginPath(); ctx.arc(x, mid + 8, r, 0, 7); ctx.fillStyle = k ? '#f4bd3c' : '#cfccc4'; ctx.fill(); ctx.clip(); ctx.beginPath(); if (k) { const size = 375 / (p.dist - 6.4), g = (-t * 3680 / 3500) * (1 + size); ctx.arc(x + g * r, mid + 8 + (p.aside / 3500) * (1 + size) * r, r * size, 0, 7); ctx.fillStyle = '#14161f'; } else { const e = r / rL; ctx.arc(x + (t * 3680 * r3) / 6371 * e, mid + 8 + OFF * e, U * e, 0, 7); ctx.fillStyle = p.air ? `rgb(${150 - 110 * p.dust},${46 - 30 * p.dust},${26 - 14 * p.dust})` : '#14161f'; } ctx.fill(); ctx.restore(); ctx.strokeStyle = c.muted; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, mid + 8, r, 0, 7); ctx.stroke(); }
          ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(T(p.hour), mid - 12); ctx.lineTo(T(p.hour), mid + 28); ctx.stroke(); ctx.fillStyle = c.muted; ctx.textAlign = 'center'; for (const t of [-2, 0, 2]) ctx.fillText(t ? `${Math.abs(t)} h ${t < 0 ? 'before' : 'after'}` : 'middle', T(t), h - 4); return;
        }
        const mid = h / 2 + 2, sc = (h / 2 - 18) / 10; ctx.fillStyle = c.muted; ctx.textAlign = 'left'; ctx.fillText('Moon above the line', L, 11); ctx.fillText('below', L, h - 16);
        ctx.fillStyle = c.accent; for (const [k, a] of [[NEW, 0.16], [FULL, 0.26]]) { ctx.globalAlpha = a; ctx.fillRect(L, mid - k * sc * 1.6, Rr - L, k * sc * 3.2); } ctx.globalAlpha = 1; ctx.textAlign = 'right'; ctx.fillStyle = c.muted; ctx.fillText('inside the band: eclipse (full Moon: inner band)', Rr, 11);
        ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(p.day), 16); ctx.lineTo(X(p.day), h - 14); ctx.stroke();
        for (const e of EVENTS) { const b = off(e.d, p.tilt), y = mid - b * sc * 1.6, ok = Math.abs(b) < (e.full ? FULL : NEW); ctx.beginPath(); ctx.arc(X(e.d), clamp(y, 16, h - 16), ok ? 7 : 4.5, 0, 7); ctx.fillStyle = e.full ? '#e8d9a8' : '#2a2d38'; ctx.fill(); ctx.strokeStyle = ok ? c.bad : c.muted; ctx.lineWidth = ok ? 2.5 : 1; ctx.stroke(); }
        ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].forEach((m, i) => ctx.fillText(m, X(15 + i * 30.5), h - 3));
      },
    };
  },
};
