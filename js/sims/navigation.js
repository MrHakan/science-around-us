// Finding a place on a ball, three scenes: latitude and longitude with the sky that reveals them, GPS
// satellites at their true height (each delay is a ring on the Earth), and the globe unrolled into a
// Mercator map with the shortest route and the straight line flown side by side. Earth is a perfect ball here.
import { fmt, clamp } from '../kit.js';
import { globe, latLon, ship, plane, satellite, sun } from '../sim/props.js';

const RAD = Math.PI / 180, KM = 6371, C = 299.792; // light: km per millisecond
const km = (v) => `${Math.round(v).toLocaleString('en-US')} km`;
const ROUTES = {
  nyc: { a: [41.3, 28.8, 'Istanbul'], b: [40.6, -73.8, 'New York'] }, lax: { a: [51.5, -0.5, 'London'], b: [33.9, -118.4, 'Los Angeles'] },
  tyo: { a: [51.5, -0.5, 'London'], b: [35.8, 140.4, 'Tokyo'] }, syd: { a: [-26.1, 28.2, 'Johannesburg'], b: [-33.9, 151.2, 'Sydney'] },
};
const deg = (v, pos, neg) => { const a = Math.abs(v); return a < 0.05 ? '0°' : `${fmt(a, 0)}° ${v > 0 ? pos : neg}`; };
const hhmm = (h) => { const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const merc = (lat) => Math.log(Math.tan((45 + lat / 2) * RAD)), unmerc = (y) => (2 * Math.atan(Math.exp(y))) / RAD - 90;
const TOP = 78, BOTTOM = -62, K = 1.27, SHIFT = (merc(TOP) + merc(BOTTOM)) / 2; // the part of the world on the map

export default {
  id: 'navigation',
  label: 'A globe with a ship on it, and lines that show how far north and how far west the ship is',
  shadow: 0,
  camera: { under: true },
  views: {
    home: { from: [1.2, 2.6, 9.4], at: [0, 0.1, 0] },
    ship: { from: [-0.6, 2.8, 6], at: [-0.1, 1.2, 0.8] },
    gps: { from: [0, 3.2, 12.6], at: [0, 0, 0] },
    fix: { from: [0.4, 2.2, 5.2], at: [0.05, 0.35, 0] },
    route: { from: [0, 0.5, 9.9], at: [0, 0, 0] },
    north: { from: [-0.9, 5.4, 6.4], at: [0, 0.35, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'grid', options: [{ value: 'grid', label: 'Your place', view: 'home' }, { value: 'gps', label: 'GPS' }, { value: 'route', label: 'Flight routes' }] },
    lat: { label: 'North or south', min: -80, max: 80, step: 1, value: 38, format: (v) => deg(v, 'north', 'south'), when: (p) => p.mode !== 'route' },
    lon: { label: 'East or west', min: -180, max: 180, step: 1, value: -30, format: (v) => deg(v, 'east', 'west'), when: (p) => p.mode !== 'route' },
    clock: { label: 'Clock in Greenwich', min: 0, max: 24, step: 0.25, value: 14, format: hhmm, when: (p) => p.mode === 'grid' },
    sats: { label: 'Satellites heard', min: 1, max: 4, step: 1, value: 3, when: (p) => p.mode === 'gps' },
    err: { label: 'Your clock is wrong by', min: -4, max: 4, step: 0.1, value: 0, unit: 'ms', digits: 1, when: (p) => p.mode === 'gps' },
    route: { label: 'Route', value: 'nyc', options: [{ value: 'nyc', label: 'Istanbul–New York' }, { value: 'lax', label: 'London–Los Angeles' }, { value: 'tyo', label: 'London–Tokyo' }, { value: 'syd', label: 'Johannesburg–Sydney' }], when: (p) => p.mode === 'route' },
    flat: { label: 'Unroll the globe into a map', min: 0, max: 1, step: 0.01, value: 0, format: (v) => `${Math.round(v * 100)} %`, when: (p) => p.mode === 'route' },
  },
  actions: { race: 'Fly both routes', istanbul: 'Sail to Istanbul', reset: 'Reset' },
  readouts: { a: { grid: 'Place', gps: 'Place', route: 'Flight' }, b: { grid: 'Pole Star', gps: 'Satellites', route: 'The short way' }, c: { grid: 'Sun time', gps: 'Your clock', route: 'In the air' }, d: { grid: 'To Istanbul', gps: 'Distance', route: 'Straight on the map' } },
  notes: {
    pole: { title: 'Toward the Pole Star', text: 'The star is so far away that this direction is the same from everywhere on Earth. Only your horizon tilts.' },
    zero: { title: 'Greenwich', text: 'East and west are counted from this line through London. A conference chose it in 1884.' },
    sat: { title: 'A satellite', text: 'It circles 20,200 km up and keeps calling out where it is and what time it is.' },
    short: { title: 'The shortest way', text: 'A string pulled tight over the globe lies here: part of a circle around the centre of the Earth.' },
  },
  anchors: ['ship', 'latArc', 'lonArc', 'horizon', 'noon', 'ring', 'fixed', 'straight', 'greenland'],

  build(s) {
    const { p, THREE } = s, V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0), R = 2.2;
    // ----- shared Earth: grid lines, coasts and a group that turns the ship to the front -----
    const shiner = s.add(s.group()), world = s.add(s.group()), earth = globe(s, { r: 1, grid: true, real: true, clouds: false, light: shiner }); world.add(earth); // shiner: where the light comes from
    const boat = ship(s, { l: 1, hull: 'red' }); world.add(boat);
    const stand = (o, lat, lon, r, scale, turn = 0) => { const n = latLon(lat, lon, 1); o.position.copy(n).multiplyScalar(r); o.quaternion.setFromUnitVectors(UP, n); o.rotateY(turn); o.scale.setScalar(scale); };

    // ----- 1. latitude, longitude, Pole Star and noon -----
    const grid = s.group(); world.add(grid);
    const rope = (name, n, r) => { const x = s.rope(n, name, { r, plain: true }); grid.add(x.bodies.mesh, x.joints.mesh); return x; };
    const latArc = rope('#58a9f2', 30, 0.032), lonArc = rope('orange', 60, 0.032), eq = rope('white', 96, 0.011), prime = rope('white', 48, 0.02), mine = rope('sun', 48, 0.014), bow = rope('#a888d6', 16, 0.018);
    eq.set(Array.from({ length: 97 }, (_, i) => latLon(0, i * 3.75, R * 1.003))); prime.set(Array.from({ length: 49 }, (_, i) => latLon(-90 + i * 3.75, 0, R * 1.003)));
    const plate = s.group(s.cyl(0.62, 0.012, 'glass', { opacity: 0.55, cast: false }), s.ring(0.62, 0.012, 'physics', { rot: [Math.PI / 2, 0, 0] })); grid.add(plate);
    const ray = s.arrow('#9a72d4', { r: 0.028, plain: true }); grid.add(ray);
    const lamp = s.add(sun(s, { r: 0.3 })), beam = s.arrow('sun', { r: 0.035, plain: true });
    const on = (m, f) => () => p.mode === m && f(), W = (v) => world.localToWorld(v);
    const starAt = () => W(latLon(p.lat, p.lon, R).add(V(0, 1.15, 0)));
    s.label('to the Pole Star', on('grid', () => p.lat > 2 && starAt()), { side: 'top', tone: 'physics' });
    const latTag = s.label('', on('grid', () => Math.abs(p.lat) > 7 && W(latLon(p.lat / 2, p.lon, R * 1.02))), { side: 'left', tone: 'physics' });
    const lonTag = s.label('', on('grid', () => Math.abs(p.lon) > 7 && Math.abs(p.lon) < 130 && W(latLon(0, p.lon / 2, R * 1.02))), { side: 'bottom', tone: 'warn' });
    s.label('noon here', on('grid', () => W(latLon(0, (12 - p.clock) * 15, R * 1.75))), { side: 'bottom', tone: 'warn' });

    // ----- 2. GPS: 24 satellites in 6 tilted orbits, 4.17 Earth radii from the centre -----
    const sky = s.group(), RE = 0.95, RS = RE * 4.17, RN = 190, tracks = s.group(); world.add(sky);
    // 24 copies of one satellite: each part of the model becomes a crowd. A ring in the colour of its signal marks those that you hear.
    const fleet = [], one = satellite(s, { w: 0.62 }).panels(0); one.updateMatrixWorld(true); one.traverse((m) => { if (!m.isMesh) return; const crowd = s.many(m.geometry.clone().applyMatrix4(m.matrixWorld), 24, 'white', { cast: false }); crowd.mesh.material = m.material; sky.add(crowd.mesh); fleet.push(crowd); });
    const marks = s.many(new THREE.TorusGeometry(0.2, 0.016, 10, 40).rotateX(Math.PI / 2), 4, 'white', { plain: true }); sky.add(marks.mesh);
    for (let i = 0; i < 6; i++) { const o = s.ring(RS, 0.006, 'faint', { seg: 96, plain: true }); o.rotation.set(Math.PI / 2, 0, 0); const g = s.group(o); g.quaternion.setFromAxisAngle(UP, (i * Math.PI) / 3).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 55 * RAD)); tracks.add(g); }
    sky.add(tracks); const here = s.ball(0.035, 'red', { plain: true }); sky.add(here);
    const satPos = Array.from({ length: 24 }, () => V()), heard = [0, 1, 2, 3], HUES = ['orange', '#4d8fe0', '#9a72d4', 'green'];
    const ring = s.many('ball', 4 * RN, 'white', { r: 0.015, seg: 1, plain: true }), pulses = s.many('ball', 4 * 9, 'white', { r: 0.035, plain: true }); sky.add(ring.mesh, pulses.mesh);
    for (let k = 0; k < 4; k++) { marks.tint(k, HUES[k]); for (let i = 0; i < RN; i++) ring.tint(k * RN + i, HUES[k]); for (let i = 0; i < 9; i++) pulses.tint(k * 9 + i, HUES[k]); }
    const spin = new THREE.Quaternion(), tilt = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 55 * RAD);
    let orbit = 0.35, picked = false;
    const fly = () => { for (let i = 0; i < 24; i++) { const a = orbit + ((i % 4) * Math.PI) / 2 + Math.floor(i / 4) * 0.26; spin.setFromAxisAngle(UP, (Math.floor(i / 4) * Math.PI) / 3).multiply(tilt); satPos[i].set(Math.cos(a) * RS, 0, -Math.sin(a) * RS).applyQuaternion(spin); } };
    const height = (i, n) => { const d = satPos[i].clone().sub(n.clone().multiplyScalar(RE)).normalize(); return Math.asin(d.dot(n)) / RAD; };
    // Hear four satellites that stand high enough and far apart.
    const pick = (n) => { const up = [...Array(24).keys()].filter((i) => height(i, n) > 28); const got = [up.reduce((a, b) => (height(a, n) > height(b, n) ? a : b))]; while (got.length < 4 && got.length < up.length) got.push(up.filter((i) => !got.includes(i)).reduce((a, b) => { const far = (q) => Math.min(...got.map((g) => satPos[g].distanceTo(satPos[q]))); return far(a) > far(b) ? a : b; })); got.forEach((g, k) => { heard[k] = g; }); picked = true; };

    // ----- 3. globe ↔ map -----
    const map = s.add(s.group()), NX = 120, NY = 72, RG = 2.15, sheetGeo = new THREE.PlaneGeometry(1, 1, NX, NY);
    const at = (lat, lon, h = 0) => { const a = lat * RAD, o = lon * RAD, r = RG + h, f = p.flat; const y = K * (merc(clamp(lat, BOTTOM, TOP)) - SHIFT); return V(r * Math.cos(a) * Math.sin(o) * (1 - f) + K * o * f, r * Math.sin(a) * (1 - f) + y * f, r * Math.cos(a) * Math.cos(o) * (1 - f) + h * f); };
    { const uv = sheetGeo.attributes.uv; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) uv.setXY(j * (NX + 1) + i, i / NX, 1 - j / NY); }
    const sheet = s.textured(sheetGeo, earth.texture, { side: 'double', rough: 0.92 }); map.add(sheet);
    const best = s.rope(64, 'orange', { r: 0.03, plain: true }), line = s.rope(64, 'white', { r: 0.026, plain: true }); map.add(best.bodies.mesh, best.joints.mesh, line.bodies.mesh, line.joints.mesh);
    const jets = ['orange', 'physics'].map((trim) => { const j = plane(s, { l: 0.55, trim }); map.add(j); return j; });
    const pins = [0, 1].map(() => { const b = s.ball(0.06, 'red', { plain: true }); map.add(b); return b; });
    const cities = pins.map((b, i) => s.label('', () => map.visible && b, { side: i ? 'left' : 'right' }));
    let way = {}, trip = 0, clock = 0;
    const plan = () => {
      const { a, b } = ROUTES[p.route], A = latLon(a[0], a[1]), B = latLon(b[0], b[1]), d = A.angleTo(B), y1 = merc(a[0]), y2 = merc(b[0]);
      const dl = (b[1] - a[1]) * RAD, df = (b[0] - a[0]) * RAD, q = Math.abs(y2 - y1) > 1e-6 ? df / (y2 - y1) : Math.cos(a[0] * RAD);
      way = {
        great: (t) => { const v = A.clone().multiplyScalar(Math.sin((1 - t) * d)).addScaledVector(B, Math.sin(t * d)).divideScalar(Math.sin(d)); return [Math.asin(clamp(v.y, -1, 1)) / RAD, Math.atan2(-v.z, v.x) / RAD]; },
        rhumb: (t) => [unmerc(y1 + (y2 - y1) * t), a[1] + (b[1] - a[1]) * t], km: [d * KM, Math.hypot(df, q * dl) * KM],
      };
      cities[0].set(a[2]); cities[1].set(b[2]); trip = 0;
    };
    const roll = () => {
      const q = sheetGeo.attributes.position; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const v = at(90 - (180 * j) / NY, -180 + (360 * i) / NX); q.setXYZ(j * (NX + 1) + i, v.x, v.y, v.z); } q.needsUpdate = true; sheetGeo.computeVertexNormals();
      const pts = (f, h) => Array.from({ length: 65 }, (_, i) => at(...f(i / 64), h)); best.set(pts(way.great, 0.035)); line.set(pts(way.rhumb, 0.03)); pins.forEach((b, i) => b.position.copy(at(...way.great(i), 0.03)));
    };
    const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4();
    const steer = (j, f, t) => { const u = clamp(t, 0, 0.998), a = at(...f(u), 0.16), b = at(...f(u + 0.002), 0.16); X.subVectors(b, a).normalize(); Y.copy(at(...f(u), 0.3)).sub(a).normalize(); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); j.quaternion.setFromRotationMatrix(M); j.position.copy(a); };

    // ----- keep everything in line with the controls -----
    const place = () => {
      const gps = p.mode === 'gps', r = gps ? RE : R; earth.scale.setScalar(r); stand(boat, p.lat, p.lon, r, gps ? 0.075 : 0.17, 2.6);
      world.rotation.y = -Math.PI / 2 - (gps ? p.lon * 0.94 : p.lon * 0.72) * RAD; // the ship stays on the near side
      picked = false; if (gps || p.mode === 'route') return;
      const n = latLon(p.lat, p.lon), steps = (k, f) => Array.from({ length: k + 1 }, (_, i) => f(i / k));
      latArc.set(steps(30, (t) => latLon(p.lat * t, p.lon, R * 1.012))); lonArc.set(steps(60, (t) => latLon(0, p.lon * t, R * 1.012)));
      plate.position.copy(n).multiplyScalar(R + 0.02); plate.quaternion.setFromUnitVectors(UP, n);
      const foot = n.clone().multiplyScalar(R + 0.03); ray.set(foot, foot.clone().add(V(0, 1.15, 0))); ray.visible = p.lat > 2;
      const north = V(0, 1, 0).addScaledVector(n, -n.y).normalize(); bow.set(steps(16, (t) => foot.clone().addScaledVector(north, 0.5 * Math.cos(t * p.lat * RAD)).addScaledVector(n, 0.5 * Math.sin(t * p.lat * RAD)))); bow.show(p.lat > 5);
      const noon = (12 - p.clock) * 15; mine.set(steps(48, (t) => latLon(-90 + 180 * t, noon, R * 1.006)));
      world.updateMatrixWorld(); const dir = W(latLon(0, noon, 1)); lamp.position.copy(dir).multiplyScalar(4.3); beam.set(dir.clone().multiplyScalar(3.85), dir.clone().multiplyScalar(2.4)); s.key.position.copy(dir).multiplyScalar(10); shiner.position.copy(s.key.position);
      latTag.set(deg(p.lat, 'N', 'S')); lonTag.set(deg(p.lon, 'E', 'W'));
      const local = (p.clock + p.lon / 15 + 24) % 24;
      s.read('a', `${deg(p.lat, 'north', 'south')}, ${deg(p.lon, 'east', 'west')}`); s.read('b', p.lat > 0 ? `${fmt(p.lat, 0)}° high` : 'Below the horizon'); s.read('c', `${hhmm(local)} at the ship`); s.read('d', km(latLon(p.lat, p.lon).angleTo(latLon(41, 29)) * KM));
    };
    const show = () => {
      const m = p.mode; world.visible = m !== 'route'; map.visible = m === 'route'; grid.visible = lamp.visible = beam.visible = m === 'grid'; sky.visible = m === 'gps';
      s.key.position.set(...(m === 'gps' ? [4, 6, 9] : [3, 5, 9])); shiner.position.copy(s.key.position); s.hemi.intensity = m === 'grid' ? 0.75 : 1.5; s.key.intensity = m === 'grid' ? 2.8 : 1.9;
      if (m === 'route') { plan(); roll(); } place();
    };
    s.anchor('ship', () => world.visible && boat.getWorldPosition(V())); s.anchor('pole', on('grid', () => p.lat > 2 && W(latLon(p.lat, p.lon, R).add(V(0, 0.8, 0))))); s.anchor('zero', on('grid', () => W(latLon(51.5, 0, R * 1.02))));
    s.anchor('latArc', on('grid', () => W(latLon(p.lat * 0.6, p.lon, R * 1.02)))); s.anchor('lonArc', on('grid', () => W(latLon(0, p.lon * 0.5, R * 1.02)))); s.anchor('noon', on('grid', () => W(latLon(18, (12 - p.clock) * 15, R * 1.02))));
    s.anchor('horizon', on('grid', () => W(plate.localToWorld ? latLon(p.lat, p.lon, R + 0.02).add(V(0, 0, 0)) : V()))); s.anchor('sat', on('gps', () => W(satPos[heard[0]].clone()))); s.anchor('fixed', on('gps', () => W(latLon(p.lat, p.lon, RE * 1.02))));
    s.anchor('ring', on('gps', () => { ring.mesh.getMatrixAt(12, M); return W(V().setFromMatrixPosition(M)); }));
    s.anchor('short', on('route', () => at(...way.great(0.5), 0.05))); s.anchor('straight', on('route', () => at(...way.rhumb(0.55), 0.05))); s.anchor('greenland', on('route', () => at(72, -40, 0.03)));
    const e1 = V(), e2 = V(), q = V(), foot = V();
    return {
      on: { mode: show, lat: place, lon: place, clock: place, sats() { picked = false; }, route() { plan(); roll(); }, flat() { if (way.km) roll(); } },
      act: { race() { s.set('mode', 'route'); trip = 0; }, istanbul() { if (p.mode === 'route') s.set('mode', 'grid'); s.set('lat', 41); s.set('lon', 29); }, reset() { s.set('lat', 38); s.set('lon', -30); s.set('clock', 14); s.set('sats', 3); s.set('err', 0); s.set('flat', 0); trip = 0; } },
      update(dt, t) {
        if (p.mode === 'route') {
          // Both planes fly at 900 km/h; the one with the longer way comes later.
          trip = trip > way.km[1] + 2600 ? 0 : trip + dt * 1150; [way.great, way.rhumb].forEach((f, i) => steer(jets[i], f, trip / way.km[i]));
          if ((clock += dt) < 0.1) return; clock = 0; const [g, r] = way.km;
          s.read('a', `${ROUTES[p.route].a[2]} to ${ROUTES[p.route].b[2]}`); s.read('b', km(g)); s.read('c', `${fmt(Math.min(trip, r) / 900, 1)} hours`); s.read('d', km(r)); return;
        }
        if (p.mode !== 'gps') return;
        orbit += dt * 0.035; fly(); const n = latLon(p.lat, p.lon); foot.copy(n).multiplyScalar(RE);
        if (!picked || heard.some((h) => height(h, n) < 15)) pick(n);
        const near = s.camera.position.length() < 8; tracks.visible = !near; here.position.copy(foot).multiplyScalar(1.01); // keep the close-up free of clutter
        for (let i = 0; i < 24; i++) { const k = heard.indexOf(i), use = k >= 0 && k < p.sats, big = near ? 0 : use ? 1.7 : 0.8; spin.setFromUnitVectors(UP, q.copy(satPos[i]).normalize()); for (const part of fleet) part.turn(i, satPos[i].x, satPos[i].y, satPos[i].z, big, spin); if (k >= 0) marks.turn(k, satPos[i].x, satPos[i].y, satPos[i].z, use ? big : 0, spin); }
        for (const part of [...fleet, marks]) part.done();
        for (let k = 0; k < 4; k++) {
          const S = satPos[heard[k]], use = k < p.sats;
          for (let i = 0; i < 9; i++) { const u = (i / 9 + t * 0.22) % 1; q.lerpVectors(S, foot, u); if (use) pulses.at(k * 9 + i, q.x, q.y, q.z, 0.8); else pulses.hide(k * 9 + i); }
          // Travel time → distance → all places on the Earth that far from the satellite: a ring.
          const d = S.distanceTo(foot) + ((p.sats > 3 ? 0 : p.err) * C * RE) / KM, cos = clamp((RE * RE + RS * RS - d * d) / (2 * RE * RS), -1, 1), sin = Math.sqrt(1 - cos * cos);
          q.copy(S).normalize(); e1.crossVectors(q, UP).normalize(); e2.crossVectors(q, e1);
          for (let i = 0; i < RN; i++) { const a = (i / RN) * Math.PI * 2, r = RE * 1.008; if (use) ring.at(k * RN + i, r * (q.x * cos + sin * (e1.x * Math.cos(a) + e2.x * Math.sin(a))), r * (q.y * cos + sin * (e1.y * Math.cos(a) + e2.y * Math.sin(a))), r * (q.z * cos + sin * (e1.z * Math.cos(a) + e2.z * Math.sin(a)))); else ring.hide(k * RN + i); }
        }
        ring.done(); pulses.done();
        if ((clock += dt) < 0.15) return; clock = 0; const off = p.sats < 4 && Math.abs(p.err) > 0.05;
        s.read('a', p.sats < 2 ? 'Anywhere on one ring' : off ? (p.sats > 2 ? 'The rings no longer meet' : 'Wrong place') : p.sats < 3 ? 'One of two crossings' : 'One place: here'); s.read('b', `${p.sats} heard`);
        s.read('c', p.sats > 3 ? 'Error found and removed' : Math.abs(p.err) < 0.05 ? 'Exactly right' : `Wrong by ${fmt(p.err, 1)} ms`); s.read('d', off ? `Each is wrong by ${km(Math.abs(p.err) * C)}` : `${km((satPos[heard[0]].distanceTo(foot) / RE) * KM)} to the first one`);
      },
    };
  },
};
