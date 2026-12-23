// Orbits, three scenes: a satellite launched sideways (integrated in the real pull of the Earth), the year of a planet
// with Kepler's equal areas, and a flight to Mars on the cheapest path, with the real planets' positions.
import { fmt, clamp } from '../kit.js';
import { globe, planet, satellite, starfield, sun } from '../sim/props.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
// Earth: km and seconds. Height, pace of the model (s per second), scene units for one Earth radius, tilt of the axis out of the picture.
const GM = 398600.44, RE = 6371, DAY = 86164;
const HEIGHTS = { low: { h: 400, pace: 420, R: 2, lean: 0.35, way: -1 }, gps: { h: 20200, pace: 2600, R: 0.84, lean: 0.95, way: -1 }, tv: { h: 35786, pace: 5000, R: 0.6, lean: Math.PI / 2, way: 1 } };
const circular = (h) => Math.sqrt(GM / (RE + h));
// Sun: astronomical units and days. L: place in the year 2000, n: degrees per day.
const GS = 0.0002959122, AU = 149.598, KMS = 1731.457, EARTH = { a: 1, L: 100.46, n: 0.985609 }, MARS = { a: 1.5237, L: 355.43, n: 0.524033 };
const START = 9497, date = (d) => new Date(Date.UTC(2000, 0, 1) + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); // START: 1 January 2026
const ahead = (d) => (((MARS.L - EARTH.L + (MARS.n - EARTH.n) * d) % 360) + 360) % 360, WINDOW = 319; // Mars is 44° ahead 319 days after START
const E0 = 0.0167, YEAR = 365.256;
const big = (n) => Math.round(n).toLocaleString('en-GB');

/** Mean anomaly → eccentric anomaly (Kepler's equation). */
const kepler = (m, e) => { let E = m + e * Math.sin(m); for (let i = 0; i < 9; i++) E -= (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); return E; };
/** Angle at the Sun → mean anomaly, 0 … 2π. */
const meanOf = (f, e) => { const E = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(f / 2), Math.sqrt(1 + e) * Math.cos(f / 2)); return (((E - e * Math.sin(E)) % TAU) + TAU) % TAU; };

export default {
  id: 'orbits',
  label: 'A satellite circling the Earth, the path of the Earth around the Sun with equal areas, and a flight to Mars',
  mood: 'night',
  shadow: 0,
  camera: { under: true, zoom: [0.35, 2.4] },
  views: {
    home: { from: [0, 0.5, 9.7], at: [0, 0, 0] },
    top: { from: [1.3, 2.5, 4.9], at: [0.95, 1.55, 0] },
    drop: { from: [0.42, 2.42, 2.15], at: [0.16, 2.02, 0] },
    wide: { from: [0, -1.5, 18.6], at: [0, -2.45, 0] },
    mid: { from: [0, -4, 13.4], at: [0, 0, 0] },
    tv: { from: [0, -8.2, 11.4], at: [0, -0.2, 0] },
    dish: { from: [2.6, -3.6, 4.6], at: [0.7, 0.1, 0.2] },
    year: { from: [0, 6.7, 9], at: [0, -0.15, 0.1] },
    above: { from: [0, 14.4, 1], at: [0, 0, 0.1] },
    near: { from: [4.7, 2.3, 4.9], at: [2.35, -0.1, 0] },
    mars: { from: [0, 10.6, 7], at: [0, 0, 0.15] },
  },
  params: {
    mode: { label: 'Show', value: 'launch', options: [{ value: 'launch', label: 'A satellite', view: 'home' }, { value: 'year', label: 'The Earth’s year' }, { value: 'mars', label: 'Flight to Mars' }] },
    speed: { label: 'Launch speed', min: 0, max: 12, step: 0.01, value: 7.67, unit: 'km/s', digits: 2, when: (p) => p.mode === 'launch' },
    height: { label: 'Height above the ground', value: 'low', options: [{ value: 'low', label: '400 km', view: 'home' }, { value: 'gps', label: '20,200 km', view: 'mid' }, { value: 'tv', label: '35,786 km', view: 'tv' }], when: (p) => p.mode === 'launch' },
    falls: { label: 'Show each fall', value: true, when: (p) => p.mode === 'launch' },
    stretch: { label: 'How stretched the path is', min: 0, max: 0.65, step: 0.0001, value: E0, format: (v) => (v < 0.0005 ? '0, a circle' : Math.abs(v - E0) < 0.0006 ? '0.017, as in reality' : fmt(v, v < 0.1 ? 3 : 2)), when: (p) => p.mode === 'year' },
    areas: { label: 'Colour', value: 'month', options: [{ value: 'month', label: 'Two times 30 days' }, { value: 'half', label: 'Winter and summer half' }], when: (p) => p.mode === 'year' },
    arrows: { label: 'Show pull and speed', value: false, when: (p) => p.mode === 'year' },
    day: { label: 'Day of departure', min: 0, max: 1120, step: 1, value: WINDOW, format: (v) => date(START + v), when: (p) => p.mode === 'mars' },
    boost: { label: 'Faster than the Earth by', min: 0, max: 6, step: 0.005, value: 2.94, unit: 'km/s', digits: 2, when: (p) => p.mode === 'mars' },
  },
  actions: { launch: { label: 'Launch', primary: true }, circle: 'Speed for a circle', january: 'Go to January', july: 'Go to July', window: 'Find a good day for Mars', reset: 'Reset' },
  readouts: { a: 'Speed', b: { launch: 'Height', year: 'From the Sun', mars: 'To Mars' }, c: 'Time', d: { launch: 'The Earth pulls', year: 'Counted', mars: 'What happens' } },
  notes: {
    craft: { title: 'Always falling', text: 'The only force on it is the pull of the Earth. Its engine is off. Drawn about 100,000 times too big.' },
    fall: { title: 'One fall', text: 'White: where it would go without the pull. Red: how far it has fallen towards the Earth by the next point.' },
    earth: { title: 'Earth', text: 'It moves at about 30 kilometres per second. Size of Earth and Sun are exaggerated, the shape of the path is not.' },
    january: { title: 'Closest in January', text: 'A thirty-day slice near the Sun is short but wide. It covers the same area as the slice in July.' },
    probe: { title: 'The spacecraft', text: 'After a push of a few minutes the engine is off. Then only the Sun pulls, for eight and a half months.' },
    target: { title: 'Mars on arrival day', text: 'The pale ball shows where Mars will be when the spacecraft gets there.' },
  },
  anchors: ['ground', 'start', 'antenna', 'july', 'sunAt', 'marsNow', 'angle', 'farEnd', 'equinox', 'halfway', 'lands'],
  chart: { height: 118, label: 'Height against time, speed through the year, or the distance between spacecraft and Mars' },

  build(s) {
    const { p } = s;
    s.scene.add(starfield(s, { n: s.low ? 350 : 800, r: 90, size: 0.17, band: true }));
    s.key.position.set(5, 4.5, 8);
    const scenes = { launch: launch(s), year: year(s), mars: mars(s) };
    const now = () => scenes[p.mode], tell = () => { now().tell(); s.lab.redraw(); };
    let clock = 0;
    return {
      on: {
        mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; s.key.intensity = v === 'launch' ? 2.8 : 0; s.hemi.intensity = v === 'launch' ? 0.35 : 0.22; now().show?.(); tell(); },
        height(v) { scenes.launch.place(); s.set('speed', Number(circular(HEIGHTS[v].h).toFixed(2))); scenes.launch.go(); }, speed() { scenes.launch.go(); }, falls() { scenes.launch.marks(); },
        stretch() { scenes.year.shape(); }, areas() { scenes.year.shape(); }, arrows() { scenes.year.show(); },
        day() { scenes.mars.wait(); }, boost() { scenes.mars.wait(); },
      },
      act: {
        launch() { if (p.mode === 'year') s.set('mode', 'launch'); now().go(); },
        circle() { s.set('mode', 'launch'); s.set('speed', Number(circular(HEIGHTS[p.height].h).toFixed(2))); scenes.launch.go(); },
        january() { s.set('mode', 'year'); scenes.year.jump(-34); }, july() { s.set('mode', 'year'); scenes.year.jump(YEAR / 2 - 34); },
        window() { s.set('mode', 'mars'); s.set('boost', 2.94); s.set('day', p.day > WINDOW + 1 && p.day < WINDOW + 780 ? WINDOW + 780 : WINDOW); scenes.mars.wait(); },
        reset() { s.set('height', 'low'); s.set('speed', 7.67); s.set('falls', true); s.set('stretch', E0); s.set('areas', 'month'); s.set('arrows', false); s.set('day', WINDOW); s.set('boost', 2.94); scenes.year.jump(-34); now().go?.(); tell(); },
      },
      update(dt, t) { now().update(dt, t); if ((clock += dt) < 0.1) return; clock = 0; tell(); },
      chart(ctx, w, h, c) { ctx.font = `11px ${c.sans}`; ctx.textAlign = 'left'; ctx.lineWidth = 1; now().chart(ctx, w, h, c); },
    };
  },
};

// ---------- small tools ----------

/** A thin line whose shape is replaced now and then. */
function wire(s, root, r, name, opts = {}) {
  const m = s.mesh(new s.THREE.BufferGeometry(), name, { plain: true, ...opts }); root.add(m);
  m.draw = (points, closed = false) => { m.geometry.dispose(); m.geometry = new s.THREE.TubeGeometry(new s.THREE.CatmullRomCurve3(points, closed), points.length * 2, r, 6, closed); return m; };
  return m;
}
/** Flat fan between a centre and a curve. */
function fan(s, root, name, opacity) {
  const m = s.mesh(new s.THREE.BufferGeometry(), name, { plain: true, opacity, side: 'double' }); root.add(m);
  m.draw = (centre, points) => { const P = []; for (let i = 1; i < points.length; i++) P.push(...centre.toArray(), ...points[i - 1].toArray(), ...points[i].toArray()); m.geometry.dispose(); m.geometry = new s.THREE.BufferGeometry(); m.geometry.setAttribute('position', new s.THREE.Float32BufferAttribute(P, 3)); m.renderOrder = 1; };
  return m;
}
const frame = (ctx, w, h, c, L = 48) => { ctx.strokeStyle = c.rule; ctx.beginPath(); ctx.moveTo(L, 18); ctx.lineTo(L, h - 18); ctx.lineTo(w - 12, h - 18); ctx.stroke(); return { L, R: w - 12, T: 18, B: h - 18 }; };

// ---------- 1. a satellite ----------

function launch(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a);
  const lean = s.group(), earth = globe(s, { r: 1, real: true }), world = s.group(lean); lean.add(earth); root.add(world);
  const craft = satellite(s, { w: 0.62 }); root.add(craft);
  const path = wire(s, root, 0.008, '#9fb4d8', { opacity: 0.55 }), trail = s.rope(200, 'sun', { r: 0.017, plain: true }); root.add(trail.bodies.mesh, trail.joints.mesh);
  const pull = s.arrow('hot', { r: 0.03 }), go = s.arrow('#7fc4ff', { r: 0.03 }); root.add(pull, go);
  pull.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.depthTest = false; o.renderOrder = 6; } }); // it points into the globe: draw it on top
  const N = 12, falls = Array.from({ length: N }, () => { const a = s.arrow('hot', { r: 0.024 }), l = s.rope(1, 'white', { r: 0.009, plain: true }); root.add(a, l.bodies.mesh, l.joints.mesh); return { a, l }; });
  const spark = s.glow('#ffb45e', 1, { opacity: 0.9 }), scar = s.ring(0.1, 0.012, 'hot', { plain: true }); root.add(spark, scar);
  // A dish on the ground that looks at the television satellite.
  const LAT = 41, LON = 29, site = s.group(), bowl = s.lathe([[0, 0], [0.05, 0.006], [0.1, 0.026], [0.14, 0.055]], 'white', { seg: 28, rough: 0.5 }), horn = s.cyl(0.006, 0.09, 'steel', { at: [0, 0.05, 0] }), head = s.group(bowl, horn, s.ball(0.014, 'steel', { at: [0, 0.095, 0] }));
  head.position.y = 0.13; site.add(s.cyl(0.016, 0.13, 'steel', { top: 0.011, at: [0, 0.065, 0] }), s.cyl(0.05, 0.016, 'concrete', { at: [0, 0.008, 0] }), head); earth.add(site);
  site.position.copy(earth.at(LAT, LON)); site.quaternion.setFromUnitVectors(V(0, 1, 0), site.position.clone().normalize());
  const beam = s.rope(1, '#ffe08a', { r: 0.008, plain: true, opacity: 0.7 }); root.add(beam.bodies.mesh, beam.joints.mesh);

  let q = [0, 0], v = [0, 0], t = 0, turn = 0, state = 'fly', pts = [], shown = 0, track = [], mark = 0, last = null, period = 0, crash = false, k = 1, H = HEIGHTS.low, flash = 0, lastAdd = 0, line = [];
  const accel = (x, y) => { const r = Math.hypot(x, y), f = -GM / (r * r * r); return [f * x, f * y]; };
  /** One step of the motion (velocity Verlet). x, y in km, dt in s. */
  const advance = (P, U, dt) => { const a = accel(...P); U[0] += (a[0] * dt) / 2; U[1] += (a[1] * dt) / 2; P[0] += U[0] * dt; P[1] += U[1] * dt; const b = accel(...P); U[0] += (b[0] * dt) / 2; U[1] += (b[1] * dt) / 2; };
  const at = (P, z = 0) => V(P[0] * k, P[1] * k, z);
  const born = () => { const c = circular(H.h); return [[0, RE + H.h], [-H.way * (Math.abs(p.speed - c) < 0.005 ? c : p.speed), 0]]; }; // the slider has two digits: next to the circle, take the exact speed
  const place = () => { H = HEIGHTS[p.height]; k = H.R / RE; world.scale.setScalar(H.R); lean.rotation.x = H.lean; const tv = p.height === 'tv'; site.visible = tv; };
  const go2 = () => {
    [q, v] = born(); t = 0; turn = H.way > 0 ? (90 - LON) * RAD : 0.4; // the dish stands under its satellite
    state = 'fly'; pts = [at(q)]; lastAdd = 0; last = null; mark = 0; shown = 0; flash = 0;
    // The whole path in advance: until it closes, hits the ground or has left the picture.
    const P = [...q], U = [...v], T0 = TAU * Math.sqrt((RE + H.h) ** 3 / GM), far = 14 / k; track = [at(P)]; crash = false; line = [[0, H.h]]; let sum = 0, was = Math.atan2(P[1], P[0]), time = 0;
    for (let i = 0; i < 4000 && sum < TAU; i++) {
      const r = Math.hypot(...P), dt = clamp(0.012 * TAU * Math.sqrt(r ** 3 / GM), T0 / 400, T0 / 12); advance(P, U, dt); time += dt; const a = Math.atan2(P[1], P[0]); let d = a - was; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; sum += Math.abs(d); was = a;
      track.push(at(P)); line.push([time, Math.hypot(...P) - RE]); crash = Math.hypot(...P) < RE; if (crash || Math.hypot(...P) > far) break;
    }
    const a = 1 / (2 / (RE + H.h) - v[0] ** 2 / GM); period = a > 0 && !crash ? TAU * Math.sqrt(a ** 3 / GM) : 0; // half the length of the oval, and from it the time for one round
    const closed = sum >= TAU; if (closed) { track.pop(); line[line.length - 1] = [period, H.h]; }
    path.visible = track.length > 3; if (path.visible) path.draw(track, closed);
    marks(); draw();
  };
  const step = () => Math.min(TAU * Math.sqrt((RE + H.h) ** 3 / GM) / N, period || p.speed > 7.5 ? Infinity : line.at(-1)[0] / 3.02); // time between two marks: a twelfth of a round on the circle, less if it crashes
  function marks() { const on = p.falls && track.length > 3; falls.forEach((f, i) => { const see = on && i < shown; if (!see) f.a.visible = false; f.l.show(see); }); }
  const addMark = () => {
    if (last) { const f = falls[shown], to = V(last.q[0] + last.v[0] * step(), last.q[1] + last.v[1] * step(), 0).multiplyScalar(k), from = at(last.q); if (f && shown < N) { f.l.set([from, to]); f.a.set(to, at(q)); f.a.big = f.a.visible; shown++; } }
    last = { q: [...q], v: [...v] }; marks();
  };
  const u = V(), e1 = V();
  function draw() {
    const r = Math.hypot(...q), pos = at(q), out = pos.clone().normalize(), sp = Math.hypot(...v), g = GM / (r * r);
    craft.scale.setScalar(clamp(s.camera.position.distanceTo(pos) * 0.026, 0.05, 0.4)); craft.position.copy(pos); craft.rotation.set(0, 0, Math.atan2(out.y, out.x) - Math.PI / 2); craft.visible = state !== 'hit'; // the dish looks at the ground
    if (state !== 'hit') { const len = (0.32 + 0.62 * Math.sqrt(g / 0.0087)) * clamp(s.camera.position.distanceTo(pos) / 7.5, 0.2, 1); pull.set(u.copy(pos).addScaledVector(out, -0.12), e1.copy(pos).addScaledVector(out, -0.12 - len)); if (sp > 0.05 && p.speed > 0.5) go.set(u.set(pos.x + (v[0] / sp) * 0.3, pos.y + (v[1] / sp) * 0.3, 0), e1.set(pos.x + (v[0] / sp) * (0.3 + sp * 0.085), pos.y + (v[1] / sp) * (0.3 + sp * 0.085), 0)); else go.visible = false; } else pull.visible = go.visible = false;
    trail.set(pts.length > 1 ? [...pts, pos] : [pos, pos]); trail.show(state !== 'hit' || pts.length > 1);
    spark.visible = scar.visible = state === 'hit'; if (state === 'hit') { spark.position.copy(pos).addScaledVector(out, 0.05); spark.scale.setScalar(0.35 + 0.6 * flash); spark.material.opacity = 0.35 + 0.55 * flash; scar.position.copy(pos).addScaledVector(out, 0.02); scar.quaternion.setFromUnitVectors(V(0, 0, 1), out); }
    earth.rotation.y = turn; const tv = p.height === 'tv' && state === 'fly'; beam.show(tv); root.updateWorldMatrix(true, true); if (tv) { head.getWorldPosition(u); beam.set([u, pos]); site.updateWorldMatrix(true, true); const l = site.worldToLocal(e1.copy(pos)).sub(head.position).normalize(); head.quaternion.setFromUnitVectors(V(0, 1, 0), l); }
  }
  const on = (f) => () => root.visible && f(), alive = on(() => state !== 'hit' && e1.copy(craft.position).addScaledVector(u.set(craft.position.y, -craft.position.x, 0).normalize(), craft.scale.x * 1.4));
  s.anchor('craft', alive); s.anchor('start', on(() => at([0, RE + H.h]))); s.anchor('fall', on(() => p.falls && falls[1].a.visible && falls[1].a.tip.clone().add(falls[1].a.position).multiplyScalar(0.5)));
  s.anchor('ground', on(() => [0, H.R * 0.97, 0.2])); s.anchor('antenna', on(() => site.visible && head.getWorldPosition(V()))); s.anchor('farEnd', on(() => track.reduce((a, b) => (b.lengthSq() > a.lengthSq() ? b : a)))); s.anchor('lands', on(() => state === 'hit' && at(q)));
  s.label('pull of the Earth', on(() => pull.visible && p.height === 'low' && u.copy(pull.position).lerp(pull.tip, 0.7)), { side: 'left', tone: 'hot' }); s.label('speed', on(() => go.visible && go.tip), { side: 'right', tone: 'cold' });
  s.label('dish at home', on(() => site.visible && head.getWorldPosition(V())), { side: 'bottom', plain: true });
  return {
    root, place, go: go2, marks,
    show() { place(); go2(); },
    update(dt) {
      flash = Math.max(0, flash - dt * 0.6); turn += (dt * H.pace * TAU) / DAY; earth.clouds && (earth.clouds.rotation.y += dt * 0.004);
      if (state === 'fly') {
        if (!last) addMark();
        let left = dt * H.pace; const big = step() / 60;
        while (left > 0 && state === 'fly') {
          const d = Math.min(left, big, (mark + 1) * step() - t); advance(q, v, d); t += d; left -= d;
          if (t >= (mark + 1) * step() - 1e-6) { mark++; if (shown < N) addMark(); }
          if (Math.hypot(...q) <= RE) { state = 'hit'; flash = 1; const f = RE / Math.hypot(...q); q = [q[0] * f, q[1] * f]; pts.push(at(q)); s.announce('It hits the ground.'); }
          if (Math.hypot(...q) * k > 40) state = 'gone';
        }
        if (t - lastAdd > step() / 13) { lastAdd = t; pts.push(at(q)); if (pts.length > 190) pts.shift(); }
      }
      draw();
    },
    tell() {
      const r = Math.hypot(...q), h = r - RE, g = (GM / (r * r)) * 1000;
      s.read('a', state === 'hit' ? '0 km/s' : `${fmt(Math.hypot(...v), 2)} km/s`); s.read('b', `${big(Math.max(0, h))} km`);
      s.read('c', crash ? `${fmt((state === 'hit' ? t : line.at(-1)[0]) / 60, 0)} min from start to crash` : period ? `One round in ${period < 36000 ? `${fmt(period / 60, 0)} min` : period < 172800 ? `${fmt(period / 3600, 1)} hours` : period < 8.64e6 ? `${fmt(period / 86400, 0)} days` : 'more than 100 days'}` : 'It never comes back');
      s.read('d', `With ${fmt((g / 9.82) * 100, 0)} % of the pull on the ground (${fmt(g, 1)} m/s²)`);
    },
    chart(ctx, w, h, c) {
      const { L, R, T, B } = frame(ctx, w, h, c), tm = line.at(-1)[0], top = Math.max(600, ...line.map((x) => x[1])) * 1.12, X = (a) => L + (a / tm) * (R - L), Y = (b) => B - (clamp(b, 0, top) / top) * (B - T);
      ctx.fillStyle = c.muted; ctx.fillText('height above the ground (km)', L, 12); ctx.textAlign = 'right'; ctx.fillText(big(top / 1.12), L - 5, Y(top / 1.12) + 4); ctx.fillText('0', L - 5, B + 3); ctx.fillText(`${tm < 36000 ? `${fmt(tm / 60, 0)} min` : `${fmt(tm / 3600, 0)} hours`} →`, R, h - 4);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); line.forEach(([a, b], i) => (i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b)))); ctx.stroke();
      const x = Math.min(period ? t % period : t, tm); ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(x), Y(Math.hypot(...q) - RE), 4.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 2. the year of a planet ----------

function year(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), A = 3.7;
  const star = sun(s, { r: 0.33 }), lamp = new THREE.PointLight('#fff4e0', 3.4, 0, 0); star.add(lamp); root.add(star);
  const tilt = s.group(), earth = globe(s, { r: 0.28, real: true, light: star }); tilt.rotation.z = -23.4 * RAD; tilt.add(earth); root.add(tilt);
  const path = wire(s, root, 0.011, '#9fb4d8', { opacity: 0.8 }), one = fan(s, root, '#ffab52', 0.42), two = fan(s, root, '#5fa8ff', 0.42);
  const pull = s.arrow('hot', { r: 0.03 }), go = s.arrow('#7fc4ff', { r: 0.03 }), posts = s.many('ball', 4, 'white', { r: 0.045, plain: true }); root.add(pull, go, posts.mesh);
  // Angle at the Sun counted from the closest point: equinoxes and solstices of the real Earth.
  const MARKS = [['20 March', 77.06], ['21 June', 167.06], ['23 September', 257.06], ['21 December', 347.06]].map(([n, d]) => [n, d * RAD]);
  let m = -34 / YEAR, e = E0;
  const spot = (f, y = 0, out = V()) => { const r = (A * (1 - e * e)) / (1 + e * Math.cos(f)); return out.set(A * e + r * Math.cos(f), y, -r * Math.sin(f)); };
  const angle = (part) => { const E = kepler((((part % 1) + 1) % 1) * TAU, e); return 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)); };
  const slice = (a, b, y) => Array.from({ length: 61 }, (_, i) => spot(angle(a + ((b - a) * i) / 60), y));
  const speed = (part) => { const r = distance(part); return Math.sqrt(GS * (2 / r - 1)) * KMS; }, distance = (part) => { const E = kepler((((part % 1) + 1) % 1) * TAU, e); return 1 - e * Math.cos(E); };
  const halves = () => { const a = meanOf(MARKS[0][1], e) / TAU, b = meanOf(MARKS[2][1], e) / TAU; return { from: b - 1, to: a, winter: (1 - b + a) * YEAR }; };
  const shape = () => {
    e = p.stretch; star.position.set(A * e, 0, 0); const c = V(A * e, -0.012, 0), H = halves();
    path.draw(Array.from({ length: 180 }, (_, i) => { const E = (i / 180) * TAU; return V(A * Math.cos(E), 0, -A * Math.sqrt(1 - e * e) * Math.sin(E)); }), true);
    const w = p.areas === 'half' ? [H.from, H.to] : [-15 / YEAR, 15 / YEAR], q = p.areas === 'half' ? [H.to, H.from + 1] : [0.5 - 15 / YEAR, 0.5 + 15 / YEAR];
    const half = p.areas === 'half'; (half ? two : one).draw(c, slice(...w, -0.012)); (half ? one : two).draw(c, slice(...q, -0.012)); // summer half warm, winter half cool
    posts.mesh.visible = p.areas === 'half'; MARKS.forEach(([, f], i) => { const v = spot(f); posts.at(i, v.x, v.y, v.z, 1); }); posts.done(); draw();
  };
  const u = V(), w = V();
  function draw() {
    const f = angle(m), r = distance(m), v = speed(m); spot(f, 0, tilt.position);
    const a = p.arrows; if (a) {
      u.copy(star.position).sub(tilt.position).normalize(); pull.set(w.copy(tilt.position).addScaledVector(u, 0.3), V().copy(tilt.position).addScaledVector(u, 0.3 + 0.75 / (r * r)));
      const k = Math.sqrt(1 / (1 - e * e)); w.set(-Math.sin(f) * k, 0, -(e + Math.cos(f)) * k).normalize(); go.set(V().copy(tilt.position).addScaledVector(w, 0.3), V().copy(tilt.position).addScaledVector(w, 0.3 + v * 0.03));
    } else pull.visible = go.visible = false;
  }
  const on = (g) => () => root.visible && g();
  s.anchor('earth', on(() => tilt.position)); s.anchor('january', on(() => spot(0).lerp(star.position, 0.35))); s.anchor('july', on(() => spot(Math.PI).lerp(star.position, 0.35))); s.anchor('sunAt', on(() => star.position)); s.anchor('equinox', on(() => p.areas === 'half' && spot(MARKS[0][1]))); s.anchor('halfway', on(() => pull.visible && pull.tip));
  s.label('30 days around<br>3 January', on(() => p.areas === 'month' && spot(0)), { side: 'right', tone: 'warn' }); s.label('30 days around<br>5 July', on(() => p.areas === 'month' && spot(Math.PI)), { side: 'left', tone: 'cold' });
  MARKS.forEach(([name, f], i) => s.label(name, on(() => p.areas === 'half' && spot(f)), { side: ['top', 'left', 'bottom', 'right'][i], plain: true }));
  s.label('pull of the Sun', on(() => pull.visible && pull.tip), { side: 'bottom', tone: 'hot' }); s.label('speed', on(() => go.visible && go.tip), { side: 'right', tone: 'cold' });
  const day = (part) => new Date(Date.UTC(2026, 0, 3, 12) + ((((part % 1) + 1) % 1) * YEAR) * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  return {
    root, shape, show: draw, jump(d) { m = d / YEAR; draw(); }, go() { m = -34 / YEAR; draw(); },
    update(dt) { m += (dt * 22) / YEAR; earth.rotation.y += dt * 2.2; draw(); }, // 22 days a second; the turning of the Earth is slowed down
    tell() {
      const H = halves(); s.read('a', `${fmt(speed(m), 1)} km/s`); s.read('b', `${fmt(distance(m) * AU, 1)} million km`); s.read('c', day(m));
      s.read('d', p.areas === 'half' ? `Winter half ${fmt(H.winter, 0)} days, summer half ${fmt(YEAR - H.winter, 0)} days` : `Both slices: ${fmt((30 / YEAR) * 100, 1)} % of the whole area`);
    },
    chart(ctx, w2, h, c) {
      const { L, R, T, B } = frame(ctx, w2, h, c), hi = speed(0), lo = speed(0.5), pad = Math.max(0.25, (hi - lo) * 0.15), X = (a) => L + a * (R - L), Y = (b) => B - ((b - lo + pad) / (hi - lo + 2 * pad)) * (B - T), s0 = -3.5 / YEAR;
      ctx.fillStyle = c.muted; ctx.fillText('speed (km/s) through the year', L, 12); ctx.textAlign = 'right'; ctx.fillText(fmt(hi, 1), L - 5, Y(hi) + 4); ctx.fillText(fmt(lo, 1), L - 5, Y(lo) + 4);
      ctx.textAlign = 'center'; ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'].forEach((n, i) => ctx.fillText(n, X((i * 2 + 0.5) / 12), h - 4));
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 120; i++) ctx[i ? 'lineTo' : 'moveTo'](X(i / 120), Y(speed(i / 120 + s0))); ctx.stroke();
      const x = (((m - s0) % 1) + 1) % 1; ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(x), Y(speed(m)), 4.5, 0, 7); ctx.fill();
    },
  };
}

// ---------- 3. a flight to Mars ----------

function mars(s) {
  const { p, THREE } = s, root = s.add(s.group()), V = (...a) => new THREE.Vector3(...a), U = 2.25; // scene units per astronomical unit
  const star = sun(s, { r: 0.3 }), lamp = new THREE.PointLight('#fff4e0', 3.4, 0, 0); star.add(lamp); root.add(star);
  const earth = globe(s, { r: 0.25, real: true, light: star }), red = planet(s, 'mars', { r: 0.19, light: star }), ghost = s.ball(0.19, '#d98a68', { opacity: 0.38, plain: true }); root.add(earth, red, ghost);
  const place = (a, r, out = V()) => out.set(r * U * Math.cos(a), 0, -r * U * Math.sin(a)), at = (P, d, out) => place((P.L + P.n * d) * RAD, P.a, out);
  for (const [P, c] of [[EARTH, '#6fa3dd'], [MARS, '#d07a55']]) root.add(s.ring(P.a * U, 0.008, c, { rot: [Math.PI / 2, 0, 0], plain: true, opacity: 0.75, seg: 160 }));
  const probe = satellite(s, { w: 0.46 }); root.add(probe);
  const plan = wire(s, root, 0.007, '#ffe2a8', { opacity: 0.55 }), trail = s.rope(200, 'sun', { r: 0.017, plain: true }); root.add(trail.bodies.mesh, trail.joints.mesh);
  const wedge = fan(s, root, '#ffd166', 0.3); wedge.position.y = -0.01; const wTag = s.label('', () => root.visible && wedge.visible && mid, { side: 'center', tone: 'warn', priority: 3 }); const mid = V();
  let d0 = START + p.day, t = 0, q = [0, 0], v = [0, 0], state = 'wait', pts = [], miss = 0, arrive = 259, log = [], gap = 0, orbit = 0, tellGap = 0;
  const pull = (P, W, dt) => { const f = () => { const r = Math.hypot(...P); return -GS / r ** 3; }; let a = f(); W[0] += (a * P[0] * dt) / 2; W[1] += (a * P[1] * dt) / 2; P[0] += W[0] * dt; P[1] += W[1] * dt; a = f(); W[0] += (a * P[0] * dt) / 2; W[1] += (a * P[1] * dt) / 2; };
  const begin = () => { const a = (EARTH.L + EARTH.n * d0) * RAD, k = Math.sqrt(GS) + p.boost / KMS; return [[Math.cos(a), Math.sin(a)], [-Math.sin(a) * k, Math.cos(a) * k]]; };
  const from = (P, d) => { const a = (MARS.L + MARS.n * d) * RAD; return Math.hypot(P[0] - MARS.a * Math.cos(a), P[1] - MARS.a * Math.sin(a)); };
  const wait = () => {
    d0 = START + p.day; t = 0; state = 'wait'; [q, v] = begin(); pts = []; log = []; orbit = 0;
    // The whole way in advance: where does it first reach the path of Mars (or its farthest point)?
    const P = [...q], W = [...v], line = [V(P[0] * U, 0, -P[1] * U)]; let day = 0, was = 1; arrive = 0;
    while (day < 700 && !arrive) { pull(P, W, 0.5); day += 0.5; const r = Math.hypot(...P); if (day % 4 === 0) line.push(V(P[0] * U, 0, -P[1] * U)); if (r >= MARS.a - 2e-4 || r < was) arrive = day; was = r; }
    miss = from(P, d0 + arrive); // how far away Mars is at that moment
    if (p.boost > 0.05 && line.length > 3) { plan.visible = true; plan.draw(line); } else plan.visible = false;
    at(MARS, d0 + arrive, ghost.position); draw(); tell();
  };
  const go = () => { wait(); state = 'fly'; };
  function draw() {
    at(EARTH, d0 + t, earth.position); at(MARS, d0 + t, red.position); gap = from(q, d0 + t);
    if (state === 'home') { orbit += 0.05; probe.position.copy(red.position).add(V(0.32 * Math.cos(orbit), 0.06 * Math.sin(orbit), -0.32 * Math.sin(orbit))); } else probe.position.set(q[0] * U, t < 12 ? 0.3 * (1 - t / 12) + 0.02 : 0.02, -q[1] * U);
    probe.rotation.set(0, Math.atan2(v[1], v[0]), 0); trail.set(pts.length > 1 ? pts : [probe.position, probe.position]); trail.show(pts.length > 1);
    wedge.visible = t < 6; if (wedge.visible) { const a = (EARTH.L + EARTH.n * d0) * RAD, g = ahead(d0) * RAD, r = 0.95; wedge.draw(V(), Array.from({ length: 41 }, (_, i) => place(a + (g * i) / 40, r))); place(a + g / 2, r * 0.68, mid); wTag.set(`${fmt(ahead(d0), 0)}°`); }
    ghost.visible = state !== 'home' && p.boost > 0.05;
  }
  const on = (f) => () => root.visible && f();
  s.anchor('probe', on(() => probe.position)); s.anchor('target', on(() => ghost.visible && ghost.position)); s.anchor('marsNow', on(() => red.position)); s.anchor('angle', on(() => wedge.visible && mid));
  s.label('Earth', on(() => earth.position), { side: 'bottom', plain: true }); s.label('Mars', on(() => red.position), { side: 'top', plain: true }); s.label('Mars on arrival day', on(() => ghost.visible && red.position.distanceTo(ghost.position) > 0.5 && ghost.position), { side: 'top', tone: 'warn' });
  function tell() {
    const km = gap * AU; s.read('a', `${fmt(Math.hypot(...v) * KMS, 1)} km/s around the Sun`); s.read('b', state === 'home' ? 'Arrived' : `${fmt(km, 0)} million km`); s.read('c', `${date(d0 + t)}${t ? `, day ${fmt(t, 0)}` : ''}`);
    s.read('d', state === 'wait' ? `Mars is ${fmt(ahead(d0), 0)}° ahead of the Earth` : state === 'home' ? `Arrived after ${fmt(arrive, 0)} days` : t > arrive + 3 ? `Missed Mars by ${fmt(miss * AU, 0)} million km` : 'On the way, engine off');
  }
  return {
    root, wait, go, tell, show() { go(); },
    update(dt) {
      earth.rotation.y += dt * 2.2; red.rotation.y += dt * 2;
      if (state === 'wait') return draw();
      let left = dt * 25; tellGap += left; // 25 days a second
      while (left > 1e-6) {
        const d = Math.min(left, 0.25); t += d; left -= d; if (state !== 'fly') continue;
        pull(q, v, d); const g = from(q, d0 + t);
        if (g < 0.03 && Math.abs(t - arrive) < 5) { state = t >= arrive - 0.3 ? 'home' : state; if (state === 'home') s.announce('The spacecraft has reached Mars.'); }
      }
      if (tellGap > 3 && t < 780) { tellGap = 0; if (state === 'fly') { pts.push(V(q[0] * U, 0.02, -q[1] * U)); log.push([t, from(q, d0 + t)]); } }
      draw();
    },
    chart(ctx, w, h, c) {
      const { L, R, T, B } = frame(ctx, w, h, c), tm = 520, top = 2.6, X = (a) => L + (a / tm) * (R - L), Y = (b) => B - (b / top) * (B - T);
      ctx.fillStyle = c.muted; ctx.fillText('from the spacecraft to Mars (million km)', L, 12); ctx.textAlign = 'right'; ctx.fillText('300', L - 5, Y(300 / AU) + 4); ctx.fillText('0', L - 5, B + 3); ctx.fillText('days of flight →', R, h - 4); ctx.textAlign = 'center'; for (const k of w < 480 ? [100, 200] : [100, 200, 300, 400]) ctx.fillText(String(k), X(k), h - 4);
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2; ctx.beginPath(); log.forEach(([a, b], i) => { if (a < tm) ctx[i ? 'lineTo' : 'moveTo'](X(a), Y(b)); }); ctx.stroke();
      if (t < tm) { ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(X(state === 'home' ? arrive : t), Y(state === 'home' ? 0 : gap), 4.5, 0, 7); ctx.fill(); }
    },
  };
}
