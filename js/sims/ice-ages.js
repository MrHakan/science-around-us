// Ice ages. Three scenes: the northern ice sheets on a globe through the last 400,000 years (a small model driven by the
// real changes of the orbit), the Earth on its orbit with the three slow changes, and an ice core with its old air.
import { fmt, clamp, plot, label } from '../kit.js';
import { globe, latLon, landRings, sun, starfield, person, thermometer } from '../sim/props.js';

// Measured series, newest first. Every 2,000 years back to 420,000: sunlight on 21 June at 65° north (W/m², worked out
// from the orbit of Berger & Loutre 1991) and oxygen in sea-floor shells (Lisiecki & Raymo 2005, δ18O × 100).
const SUN = [477,482,492,505,518,526,527,519,505,489,475,466,463,467,474,483,490,495,497,497,497,496,495,495,497,500,504,508,511,512,509,502,490,476,464,455,454,461,475,493,511,524,529,523,511,494,480,472,474,484,501,518,528,527,512,489,463,445,439,448,470,499,527,545,549,539,519,497,477,465,463,468,479,491,501,506,505,500,491,482,475,471,473,481,495,512,528,537,537,526,506,481,459,445,443,454,475,500,521,531,528,513,492,473,463,465,480,503,528,547,553,541,515,483,453,435,432,445,469,497,520,532,531,521,506,493,484,482,485,492,499,504,507,505,501,494,485,476,468,462,463,470,483,501,519,532,535,528,511,491,473,463,463,473,489,505,515,514,504,487,471,461,461,473,492,513,531,539,536,522,501,482,467,461,464,472,483,490,493,492,488,486,488,494,502,509,513,512,507,499,493,490,491,493,495,493,486,477,468,464,466,475,489,503,513,516,513,506,499,494,494];
const SHELLS = [323,323,328,332,339,350,386,428,471,495,495,488,483,475,474,466,460,457,448,447,454,449,442,436,443,438,436,438,436,445,451,455,446,450,444,434,422,407,403,406,392,382,387,406,412,406,397,384,378,384,384,389,388,396,409,406,399,382,361,343,328,318,317,322,366,379,414,466,483,485,489,478,478,478,476,472,464,460,468,470,467,467,469,452,446,451,446,433,439,446,444,444,445,449,442,427,394,389,382,371,354,359,374,379,371,360,362,358,352,371,405,435,437,425,413,418,412,384,361,347,347,367,400,429,435,448,458,449,445,453,450,448,444,448,445,451,446,440,437,433,419,402,386,385,399,409,420,429,428,423,410,404,405,404,390,379,373,369,373,374,359,351,333,325,321,326,335,355,402,427,462,482,478,467,455,464,453,449,453,454,451,451,445,438,438,434,433,428,420,419,417,411,411,405,393,395,394,385,365,350,333,317,315,317,320,322,333,340,350,371,381];
// Every 4,000 years back to 800,000, from the ice of Dome C and other Antarctic cores: carbon dioxide in ppm
// (Bereiter et al. 2015) and temperature against the last 1,000 years in tenths of a degree (Jouzel et al. 2007).
const CO2 = [278,272,261,252,220,190,187,190,193,203,203,208,209,215,215,217,201,205,230,239,230,241,224,233,243,244,245,242,258,274,275,278,274,236,205,196,196,197,201,193,187,200,190,198,193,210,205,215,223,224,245,239,235,247,247,229,207,224,236,246,251,260,222,202,200,206,217,196,191,195,208,228,230,217,211,227,241,237,236,256,246,260,268,273,284,243,219,212,219,209,190,194,206,201,220,230,234,244,259,267,279,279,281,280,272,272,269,256,219,208,201,201,204,202,196,203,200,205,224,238,228,229,236,245,238,231,233,237,237,243,246,238,228,213,196,209,207,207,219,237,234,245,253,250,252,240,211,237,236,227,227,241,254,258,253,246,239,209,198,195,190,194,193,190,195,189,188,179,196,215,228,222,227,239,239,238,233,235,225,215,210,213,211,211,213,187,188,189,196,207,223,223,226,239,243,254,258,256,221,203,200];
const TEMP = [-1,-1,-8,-20,-60,-94,-95,-90,-88,-78,-77,-74,-69,-64,-67,-65,-87,-87,-67,-62,-51,-39,-58,-53,-46,-45,-54,-55,-47,-15,10,19,30,-10,-73,-87,-85,-79,-77,-89,-77,-79,-74,-76,-76,-80,-86,-62,-65,-47,-23,-40,-25,-19,-27,-62,-79,-68,-63,-33,-8,-4,-63,-79,-76,-74,-71,-84,-91,-86,-75,-60,-50,-58,-69,-66,-54,-60,-47,-30,-36,-5,7,18,-3,-68,-88,-80,-77,-87,-82,-74,-75,-62,-70,-53,-52,-50,-42,-12,7,21,22,9,4,-6,-15,-44,-82,-89,-89,-77,-69,-73,-78,-84,-79,-77,-55,-50,-52,-37,-25,-32,-38,-42,-46,-52,-56,-43,-35,-45,-47,-72,-68,-75,-77,-70,-60,-44,-55,-27,-16,-15,-16,-21,-60,-52,-50,-54,-51,-39,-21,-13,-15,-22,-26,-57,-86,-87,-88,-79,-75,-76,-71,-82,-84,-85,-78,-67,-61,-51,-37,-24,-19,-22,-28,-37,-41,-51,-74,-63,-59,-47,-42,-70,-86,-86,-84,-64,-67,-52,-54,-41,-29,-22,-16,-17,-52,-82,-88];
// Depth in metres and age in thousand years at Dome C (time scale EDC3).
const DEPTH = [[0, 0], [50, 1], [100, 2.46], [200, 5.97], [300, 9.61], [400, 13.4], [500, 19.8], [750, 42.2], [1000, 64], [1250, 87.8], [1500, 113.5], [1750, 133.3], [2000, 182], [2250, 234], [2500, 311.5], [2700, 395], [2800, 446], [2900, 527], [3000, 585], [3050, 654], [3100, 699], [3150, 753], [3190, 800]];
const at = (L, step, k) => { const x = clamp(k / step, 0, L.length - 1.001), i = Math.floor(x); return L[i] + (L[i + 1] - L[i]) * (x - i); };
const measured = (k) => Math.max(0, (at(SHELLS, 2, k) - 323) / 172), SEA = 125; // 1 = the last great ice age, 125 m of sea level

/** Ice volume (0–1) for every 1,000 years back to 420,000. With less summer sun it grows, helped by the bright ice and by CO₂. */
function history(help) {
  const V = new Array(421); let v = measured(420), melting = false;
  for (let k = 420; k >= 0; k--) {
    V[k] = v; const x = (at(SUN, 2, k) - 493.4) / 23.7;
    if (!melting && v > 0.786 && x > 0.343) melting = true; else if (melting && (v < 0.03 || x < -0.7)) melting = false; // a very large sheet falls apart quickly
    const goal = melting ? 0 : clamp(0.3 - 0.205 * x + 0.725 * help * v, 0, 1.25); v += (goal - v) / (melting ? 4.96 : goal > v ? 17.2 : 9.6);
  }
  return V;
}
const rad = Math.PI / 180, solar = 1361;
/** Mean sunlight of one day (W/m²) at a latitude. lam: place on the orbit, 0 = spring, 90 = northern summer; near: angle from the closest point to northern summer. */
export function daylight(e, tilt, near, lam = 90, lat = 65) {
  const d = Math.asin(Math.sin(tilt * rad) * Math.sin(lam * rad)), f = lat * rad, x = -Math.tan(f) * Math.tan(d), H = x <= -1 ? Math.PI : x >= 1 ? 0 : Math.acos(x), nu = (near + lam - 90) * rad;
  return (solar / Math.PI) * ((1 + e * Math.cos(nu)) / (1 - e * e)) ** 2 * (H * Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.sin(H));
}
const whole = (n) => Math.round(n).toLocaleString('en-US'), ago = (k) => (k < 0.5 ? 'Today' : `${whole(Math.round(k) * 1000)} years ago`);

export default {
  id: 'ice-ages',
  label: 'A globe with growing and melting ice sheets, the Earth on its slowly changing orbit, and an ice core with old air',
  mood: 'night',
  shadow: 7,
  views: {
    home: { from: [0, 7.6, 7], at: [0, 0.35, 0] },
    ice: { from: [0, 7.6, 7], at: [0, 0.35, 0] },
    close: { from: [-1.6, 6.2, 4.6], at: [-0.5, 1.2, 0.8] },
    orbit: { from: [0, 7, 11.2], at: [0, -0.35, 0] },
    summer: { from: [-6.4, 2.3, 5.4], at: [-4.2, 0.15, 0] },
    core: { from: [1.1, 3.4, 10.4], at: [0.75, 2.6, 0] },
    piece: { from: [3, 2.7, 5.2], at: [2.75, 2.3, 0] },
    top: { from: [0.2, 5.6, 4.6], at: [-0.8, 4.55, 0.2] },
  },
  params: {
    mode: { label: 'Show', value: 'ice', options: [{ value: 'ice', label: 'Ice sheets', view: 'home' }, { value: 'orbit', label: 'Orbit', view: 'orbit' }, { value: 'core', label: 'Ice core', view: 'core' }] },
    time: { label: 'Thousand years ago', min: 0, max: 400, step: 1, value: 21, digits: 0, when: (p) => p.mode === 'ice' },
    mirror: { label: 'Ice reflects sunlight', value: true, when: (p) => p.mode === 'ice' },
    gas: { label: 'Carbon dioxide falls and rises', value: true, when: (p) => p.mode === 'ice' },
    stretch: { label: 'Stretch of the orbit', min: 0, max: 6, step: 0.1, value: 1.7, unit: '%', digits: 1, when: (p) => p.mode === 'orbit' },
    tilt: { label: 'Tilt of the axis', min: 22, max: 24.5, step: 0.1, value: 23.4, unit: '°', digits: 1, when: (p) => p.mode === 'orbit' },
    near: { label: 'Northern summer happens', min: 0, max: 360, step: 1, value: 169, when: (p) => p.mode === 'orbit', format: (v) => (v < 50 || v > 310 ? 'close to the Sun' : v > 130 && v < 230 ? 'far from the Sun' : 'in between') },
    depth: { label: 'Depth in the ice', min: 0, max: 3190, step: 10, value: 500, unit: 'm', digits: 0, when: (p) => p.mode === 'core' },
  },
  actions: { play: { label: 'Run through 400,000 years', primary: true }, cool: 'Cool northern summers', drill: 'Drill down', reset: 'Reset' },
  readouts: { a: 'First', b: 'Second', c: 'Third' },
  notes: {
    sheet: { title: 'Ice sheet', text: 'Up to 3 kilometres thick. It covered Canada and reached as far as where New York stands today.' },
    ring: { title: '65 degrees north', text: 'The land here decides. If snow survives the summer at this latitude, an ice sheet can begin.' },
    axis: { title: 'Earth’s axis', text: 'It leans to one side and points to the same star all year. But over 26,000 years it goes round like a wobbling top.' },
    closest: { title: 'Closest point', text: 'The orbit is not quite a circle. Here the Earth is nearest to the Sun, at present in early January.' },
    piece: { title: 'A piece of the core', text: 'It is as thick as your arm. The real drill brings up about three metres each time.' },
    bore: { title: 'The drill', text: 'It hangs on a cable and cuts a ring round the core. Each trip to the bottom and back takes more than an hour.' },
  },
  anchors: ['west', 'east', 'sunray', 'air', 'june', 'far', 'bubble', 'snow', 'thermo', 'layers', 'bottom'],
  chart: { height: 140, label: 'Summer sunlight and ice volume, sunlight through the year, or carbon dioxide and temperature from the ice core' },

  build(s) {
    const { p } = s; s.add(starfield(s, { n: 420, r: 50 })); const scenes = { ice: sheets(s), orbit: orbit(s), core: core(s) };
    const go = (m) => { if (p.mode !== m) s.set('mode', m); };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; }, mirror: () => scenes.ice.model(), gas: () => scenes.ice.model(), depth: () => scenes.core.place(), stretch: () => scenes.orbit.place(), tilt: () => scenes.orbit.place(), near: () => scenes.orbit.place() },
      act: {
        play() { go('ice'); scenes.ice.play(); }, drill() { go('core'); scenes.core.drill(); }, cool() { go('orbit'); s.set('stretch', 5); s.set('tilt', 22.2); s.set('near', 180); scenes.orbit.june(); },
        reset() { scenes.ice.stop(); scenes.core.stop(); for (const [k, v] of Object.entries({ time: 21, mirror: true, gas: true, stretch: 1.7, tilt: 23.4, near: 169, depth: 500 })) s.set(k, v); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- the ice sheets ----------

// Centre (lat, lon), reach north-south and east-west in degrees of arc: roughly the ice of 21,000 years ago.
const DOMES = [[60, -88, 21, 25], [55, -120, 12, 10], [63, 22, 13, 15], [73, 48, 9, 13], [57, -5, 6, 6], [73, -42, 13, 9, 'now'], [79, -88, 7, 9]];

function sheets(s) {
  const { p, THREE } = s, root = s.add(s.group()), R = 2.5, earth = globe(s, { r: R, ice: true }), turn = s.group(earth); turn.rotation.y = -58 * rad; root.add(turn);
  const ring = s.tube(Array.from({ length: 72 }, (_, i) => latLon(65, i * 5, R * 1.004)), 0.011, 'yellow', { closed: true, plain: true, cast: false }); turn.add(ring);
  const N = 1250, geo = new THREE.SphereGeometry(0.135, 12, 8); geo.scale(1, 0.34, 1); const ice = s.many(geo, N, 'white', { rough: 0.7, cast: false }), UP = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), v = new THREE.Vector3(); turn.add(ice.mesh);
  let P = [], shown = -1; const share = (la, lo) => { let best = 9; for (const [a, b, ns, ew, now] of DOMES) { const x = ((((lo - b + 540) % 360) - 180) * Math.cos(la * rad)) / ew, y = (la - a) / ns, d = Math.hypot(x, y); if (d < 1) best = Math.min(best, now ? d * 0.0001 : 0.06 + 0.9 * d ** 1.5); } return best; };
  landRings().then((rings) => {
    const inside = (la, lo) => { let c = false; const x = lo * 10, y = la * 10; for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
    const M = 9000; for (let i = 0; i < M && P.length < N; i++) { const z = 1 - (2 * i + 1) / M, la = Math.asin(z) / rad; if (la < 38) break; const lo = (((i * 137.50776) % 360) + 540) % 360 - 180, k = share(la, lo), shallow = (la > 52 && la < 66 && lo > -96 && lo < -76) || (la > 53 && la < 66 && lo > -6 && lo < 30) || (la > 68 && la < 81 && lo > 18 && lo < 70); if (k < 5 && (inside(la, lo) || (shallow && k > 0.05))) P.push([la, lo, k]); }
    shown = -1; s.lab.redraw();
  });
  // Rays: sunlight that falls on ice goes back into space, on dark land and sea most of it stays.
  const rays = lines(s, 8, 'yellow', 0.012), dots = s.many('ball', 40, 'yellow', { r: 0.035, cast: false, plain: true }), HITS = [[54, -84], [60, 16], [36, -46], [18, -58]].map(([a, o]) => latLon(a, o, R * 1.03).applyAxisAngle(UP, turn.rotation.y)), S0 = new THREE.Vector3(0.5, 0.72, 0.48).normalize(); root.add(rays, dots.mesh);
  const NG = 60, cloud = s.many('ball', NG, 'orange', { r: 0.034, cast: false }), rand = s.rng(8), GAS = Array.from({ length: NG }, () => [Math.asin(rand.range(-0.5, 0.98)) / rad, rand.range(-160, 60), rand.range(0.16, 0.42)]); turn.add(cloud.mesh);
  let V = history(1), going = 0, T1 = 0; const now = () => clamp(at(V, 1, p.time), 0, 1.1), help = () => (Number(p.mirror) + Number(p.gas)) / 2, ppm = () => (p.gas ? 280 - 92 * now() : 280), warm = () => -5.5 * now() * (0.55 * Number(p.mirror) + 0.45 * Number(p.gas)), on = (f) => () => root.visible && f(), w = new THREE.Vector3(), spot = (la, lo, h = 0.08) => on(() => { w.copy(latLon(la, lo, R + h)); return turn.localToWorld(w); });
  s.anchor('sheet', spot(57, -84, 0.14)); s.anchor('ring', spot(65, -32, 0.02)); s.anchor('west', spot(54, -92, 0.14)); s.anchor('east', spot(62, 18, 0.14)); s.anchor('sunray', on(() => HITS[0].clone().addScaledVector(HITS[0].clone().normalize(), 0.5))); s.anchor('air', spot(20, -75, 0.3)); s.label('65° north', spot(65, -46, 0.03), { side: 'bottom', tone: 'warn' });
  return {
    root, model() { V = history(help()); shown = -1; }, stop() { going = 0; }, play() { going = 1; T1 = 400; s.set('time', 400); },
    update(dt, t) {
      if (going) { T1 = Math.max(0, T1 - dt * 13); if (Math.abs(p.time - T1) > 25) going = 0; else { s.set('time', Math.round(T1)); if (T1 <= 0) going = 0; } }
      const x = now(); if (Math.abs(x - shown) > 0.004) { shown = x; P.forEach(([la, lo, k], i) => { const g = k < 0.01 ? 1 : clamp((x - k) / 0.12, 0, 1); if (!g) { ice.hide(i); return; } v.copy(latLon(la, lo, 1)); const thick = k < 0.01 ? 0.03 : 0.1 * Math.sqrt(clamp(x - k, 0, 1)); ice.turn(i, v.x * (R + thick - 0.02), v.y * (R + thick - 0.02), v.z * (R + thick - 0.02), 0.5 + 0.55 * g, q.setFromUnitVectors(UP, v)); }); for (let i = P.length; i < N; i++) ice.hide(i); ice.done(); }
      let j = 0; HITS.forEach((h, i) => { const n = h.clone().normalize(), a = h.clone().addScaledVector(S0, 1.7), out = S0.clone().negate().reflect(n), white = i < 2 ? clamp(x * 2.2 - [0.3, 0.45][i], 0, 1) : 0, back = p.mirror ? 0.1 + 0.6 * white : 0.1, e = h.clone().addScaledVector(out, 1.3); rays.line(i * 2, [a.x, a.y, a.z], [h.x, h.y, h.z], 0.7); rays.line(i * 2 + 1, [h.x, h.y, h.z], [e.x, e.y, e.z], back * 1.6); for (let k = 0; k < 10; k++) { const u = ((k + t * 0.9) % 10) / 10; if (u < 0.6) { v.lerpVectors(a, h, u / 0.6); dots.at(j, v.x, v.y, v.z, 1); } else if (k < back * 10) { v.lerpVectors(h, e, (u - 0.6) / 0.4); dots.at(j, v.x, v.y, v.z, 1); } else dots.hide(j); j++; } }); rays.done(); dots.done();
      const n = Math.round(ppm() / 5); GAS.forEach(([a, b, h], i) => { if (i >= n) { cloud.hide(i); return; } v.copy(latLon(a + 2 * Math.sin(t * 0.3 + i), b + 3 * Math.sin(t * 0.2 + i * 2), R + h)); cloud.at(i, v.x, v.y, v.z, 1); }); cloud.done();
      s.read('a', `${ago(p.time)}: sea level ${x * SEA < 6 ? 'as today' : `${fmt(x * SEA)} m lower`}`); s.read('b', `Whole Earth: ${warm() > -0.25 ? 'as warm as before 1850' : `${fmt(-warm(), 1)} °C colder than before 1850`}`); s.read('c', `Carbon dioxide: ${fmt(ppm())} ppm`);
    },
    chart(ctx, wd, h, c) {
      const f = (k) => 1.45 + ((at(SUN, 2, k) - 430) / 123) * 0.85, S = [], M = [], O = []; for (let k = 400; k >= 0; k -= 2) { S.push([-k, f(k)]); M.push([-k, V[k]]); O.push([-k, measured(k)]); }
      const { mx, my } = plot(ctx, { x: 24, y: 10, w: wd - 150, h: h - 34, xmin: -400, xmax: 0, ymax: 2.35, c, grid: 0, xlabel: 'years ago', series: [{ data: O, color: c.muted, dash: [3, 3] }, { data: S, color: c.warn }, { data: M, color: c.cold }] });
      for (const [k, n] of [[400, '400,000'], [300, '300,000'], [200, '200,000'], [100, '100,000']]) label(ctx, n, mx(-k), h - 9, { color: c.muted, size: 11, align: k === 400 ? 'left' : 'center' });
      const x = mx(-p.time); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, my(2.35)); ctx.lineTo(x, my(0)); ctx.stroke(); label(ctx, 'summer sun at 65° N', mx(0) + 6, my(1.8) + 4, { color: c.warn, size: 11 }); label(ctx, 'ice in this model', mx(0) + 6, my(0.62) + 4, { color: c.cold, size: 11 }); label(ctx, 'measured (dashed)', mx(0) + 6, my(0.62) + 19, { color: c.muted, size: 11 });
    },
  };
}

// ---------- the orbit ----------
// Stretch and changes of the tilt are drawn four times too large.

function orbit(s) {
  const { p, THREE } = s, root = s.add(s.group()), A = 4.1, star = sun(s, { r: 0.5 }), lamp = new THREE.PointLight('#fff2d8', 60, 0, 1.6); root.add(star, lamp);
  const path = lines(s, 160, 'sky', 0.012), earth = globe(s, { r: 0.72, ice: true }), axis = s.cyl(0.022, 2.35, 'bone', { plain: true, cast: false }), lean = s.group(earth, axis), ring = s.tube(Array.from({ length: 48 }, (_, i) => latLon(65, i * 7.5, 0.728)), 0.014, 'yellow', { closed: true, plain: true, cast: false }), spin = s.group(earth, ring), cone = s.ring(0.4, 0.009, 'violet', { plain: true, cast: false }), ship = s.group(lean, cone); lean.add(spin); root.add(path, ship);
  const near = s.ball(0.075, 'orange', { plain: true, cast: false }), jun = s.ball(0.075, 'yellow', { plain: true, cast: false }), dec = s.ball(0.075, 'sky', { plain: true, cast: false }); root.add(near, jun, dec);
  const e = () => p.stretch / 100, big = () => e() * 4, pos = (nu) => { const E = big(), r = (A * (1 - E * E)) / (1 + E * Math.cos(nu)); return [r * Math.cos(nu), 0, -r * Math.sin(nu)]; };
  // The nearest point lies on the right (+x). Northern summer is at the angle p.near from it.
  const lam = (M) => { const E = e(); let x = M; for (let i = 0; i < 6; i++) x = M + E * Math.sin(x); return 2 * Math.atan2(Math.sqrt(1 + E) * Math.sin(x / 2), Math.sqrt(1 - E) * Math.cos(x / 2)); }; let M = 2.3, seen = 0, rest = 0, year = []; const wrap = (a) => ((a % 360) + 360) % 360, v = new THREE.Vector3(), Z = new THREE.Vector3(0, 1, 0), old = Array.from({ length: 121 }, (_, i) => [i * 3, daylight(0.0172, 23.44, 169, i * 3)]);
  const on = (f) => () => root.visible && f(); s.label('northern summer', on(() => jun.position), { side: 'bottom', tone: 'warn', priority: 2 }); s.label('northern winter', on(() => dec.position), { side: 'bottom', tone: 'cold' });
  const tip = () => { v.set(0, 1.17, 0).applyQuaternion(lean.quaternion).add(ship.position); return v; };
  s.anchor('axis', on(tip)); s.anchor('closest', on(() => near.position)); s.anchor('june', on(() => { v.copy(latLon(65, 0, 0.74)); const u = ship.position.clone().negate().normalize(); return ship.position.clone().addScaledVector(u, 0.45).add(new THREE.Vector3(0, 0.56, 0)); })); s.anchor('far', on(() => pos(Math.PI)));
  const place = () => {
    const P = Array.from({ length: 161 }, (_, i) => pos((i / 160) * 6.28319)); for (let i = 0; i < 160; i++) path.line(i, P[i], P[i + 1]); path.done(); near.position.set(...pos(0)); const n = p.near * rad; jun.position.set(...pos(n)); dec.position.set(...pos(n + Math.PI)); year = Array.from({ length: 121 }, (_, i) => [i * 3, daylight(e(), p.tilt, p.near, i * 3)]);
    // In northern summer the axis leans towards the Sun: that direction stays the same all year.
    const d = new THREE.Vector3(-Math.cos(n), 0, Math.sin(n)), a = (23.44 + (p.tilt - 23.44) * 4) * rad; lean.quaternion.setFromUnitVectors(Z, d.clone().multiplyScalar(Math.sin(a)).add(new THREE.Vector3(0, Math.cos(a), 0)).normalize()); cone.position.set(0, 1.17 * Math.cos(a), 0); cone.scale.setScalar((1.17 * Math.sin(a)) / 0.4); cone.rotation.x = Math.PI / 2;
  };
  place();
  return {
    root, place, june() { M = Math.PI - 0.12; rest = 15; },
    update(dt, t) {
      const nu = lam(M), here = wrap((nu / rad) - p.near + 90), slow = rest > 0 ? 0.02 : Math.abs(here - 90) < 30 ? 0.35 : 1; rest -= dt; M = (M + dt * 0.42 * slow) % 6.28319; ship.position.set(...pos(nu)); spin.rotation.y = t * 1.2; const q = daylight(e(), p.tilt, p.near), d = q - 477; seen = here;
      s.read('a', `Sun at 65° north on 21 June: ${fmt(q)} watts per m²`); s.read('b', `${Math.abs(d) < 3 ? 'As today' : `${fmt(Math.abs(d))} ${d < 0 ? 'less' : 'more'} than today`}`); s.read('c', d < -25 ? 'Cool summers: snow can survive' : d > 30 ? 'Hot summers: ice sheets melt' : 'Not far from the average');
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 48, y: 10, w: w - 150, h: h - 34, xmax: 360, ymax: 600, c, xlabel: 'through the year', series: [{ data: old, color: c.muted, dash: [4, 4] }, { data: year, color: c.warn }] }), x = seen, i = Math.round(x / 3);
      for (const [a, n] of [[0, 'March'], [90, 'June'], [180, 'September']]) label(ctx, n, mx(a), h - 9, { color: c.muted, size: 11, align: a ? 'center' : 'left' }); for (const k of [0, 200, 400]) label(ctx, String(k), 42, my(k) + 4, { color: c.muted, size: 11, align: 'right' });
      ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(mx(x), my(year[i]?.[1] ?? 0), 4.5, 0, 7); ctx.fill(); label(ctx, 'sunlight at 65° N', mx(360) + 6, my(330) + 4, { color: c.warn, size: 11 }); label(ctx, 'today (dashed)', mx(360) + 6, my(330) + 19, { color: c.muted, size: 11 });
    },
  };
}

// ---------- the ice core ----------

const age = (d) => { let i = 1; while (i < DEPTH.length - 1 && d > DEPTH[i][0]) i++; const a = DEPTH[i - 1], b = DEPTH[i]; return b[1] - ((b[0] - d) / (b[0] - a[0])) * (b[1] - a[1]); };

function core(s) {
  const { p, THREE } = s, root = s.add(s.group()), TOP = 4.45, H = 4.2, rand = s.rng(41), y = (d) => TOP - 0.03 - (d / 3200) * H, tones = { cold: new THREE.Color('#2f74bd'), mid: new THREE.Color('#dcecf2'), warm: new THREE.Color('#ef8b3a') }, mix = new THREE.Color();
  const tint = (T) => (T < 0 ? mix.lerpColors(tones.mid, tones.cold, clamp(-T / 9.5, 0, 1)) : mix.lerpColors(tones.mid, tones.warm, clamp(T / 3, 0, 1)));
  const skin = s.paint(256, 1024, (ctx, w, h) => { for (let i = 0; i < h; i++) { ctx.fillStyle = `#${tint(at(TEMP, 4, age((i / h) * 3200)) / 10).getHexString()}`; ctx.fillRect(0, i, w, 1); } ctx.strokeStyle = 'rgba(255,255,255,.28)'; for (let i = 6; i < h; i += 7 + (i % 5)) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i + 2 * Math.sin(i)); ctx.stroke(); } });
  root.add(s.textured(new THREE.BoxGeometry(3.4, H, 1.7), skin, { rough: 0.5 })); root.children[0].position.set(-0.9, TOP - H / 2 - 0.03, 0); root.add(s.box(3.46, 0.07, 1.76, 'white', { at: [-0.9, TOP, 0], r: 0.02 }), s.box(3.46, 0.26, 1.76, 'rock', { at: [-0.9, TOP - H - 0.15, 0] }));
  const X = -0.35, Z = 0.87, hole = s.box(0.09, 1, 0.03, 'black', { at: [X, 3, Z - 0.005], cast: false }), cable = s.cyl(0.008, 1, 'bone', { at: [X, 3, Z + 0.03], plain: true, cast: false }), drill = s.group(s.cyl(0.042, 0.4, 'steel', { at: [0, 0.2, 0] }), s.cone(0.05, 0.09, 'orange', { rot: [Math.PI, 0, 0], at: [0, -0.02, 0] })), mast = s.group(...[[-0.2, 0.1], [0.2, 0.1], [0, -0.25]].map(([a, b]) => s.tube([[a, 0, b], [a * 0.5, 0.4, b * 0.5], [0, 0.8, 0]], 0.014, 'steel')), s.ring(0.06, 0.014, 'orange', { at: [0, 0.78, 0.02] })); mast.position.set(X, TOP + 0.03, 0.72); const you = person(s, { h: 0.5, shirt: 'orange' }); you.position.set(-1.05, TOP + 0.03, 0.4); you.rotation.y = 0.9; const hut = s.group(s.box(0.7, 0.3, 0.42, 'red', { at: [0, 0.17, 0], r: 0.03 }), s.box(0.12, 0.2, 0.02, 'bone', { at: [0.12, 0.12, 0.22] })); hut.position.set(-1.9, TOP + 0.02, -0.25); root.add(hole, cable, drill, mast, you, hut);
  const flakes = s.many('ball', 70, 'white', { r: 0.018, cast: false, plain: true }), FL = Array.from({ length: 70 }, () => [rand.range(-2.6, 0.8), rand.range(0, 1.3), rand.range(-0.8, 0.8)]); root.add(flakes.mesh);
  // The piece of core: grains of snow with open pores near the surface, clear ice with closed bubbles below 100 m.
  const C = [2.75, 2.3, 0], RC = 0.62, HC = 2.5, tube = s.cyl(RC, HC, 'ice', { at: C, seg: 40, opacity: 0.24, cast: false }), NS = 520, snow = s.many('ball', NS, 'white', { r: 0.1, cast: false }), NB = 30, small = s.many('ball', NB, 'white', { r: 0.055, cast: false, opacity: 0.55 }), BB = [0, 0.1, 0.24], RB = 0.32, bubble = s.ball(RB, 'white', { at: [C[0] + BB[0], C[1] + BB[1], C[2] + BB[2]], opacity: 0.26, cast: false }), NC = 46, gas = s.many('ball', NC, 'orange', { r: 0.03, cast: false }), ends = [1, -1].map((k) => s.ring(RC, 0.016, 'ice', { at: [C[0], C[1] + (k * HC) / 2, 0], rot: [Math.PI / 2, 0, 0] })); tube.material = tube.material.clone(); tube.material.depthWrite = false; root.add(tube, snow.mesh, small.mesh, bubble, gas.mesh, ...ends);
  const inCore = (r) => { const a = rand() * 6.283, q = r * Math.sqrt(rand()); return [C[0] + q * Math.cos(a), C[1] + (rand() - 0.5) * (HC - 0.16), C[2] + q * Math.sin(a)]; }, G = Array.from({ length: NS }, () => inCore(RC - 0.07)), B = Array.from({ length: NB }, () => { let b; do b = inCore(RC - 0.08); while (Math.hypot(b[0] - C[0] - BB[0], b[1] - C[1] - BB[1], b[2] - C[2] - BB[2]) < RB + 0.09); return b; }), A = Array.from({ length: NC }, () => ({ x: inCore(RB - 0.06).map((k, i) => (i === 1 ? rand.range(-0.2, 0.2) : k - C[i])), v: [rand.gauss(), rand.gauss(), rand.gauss()], o: inCore(RC - 0.05) }));
  const link = lines(s, 2, 'bone', 0.008), heat = thermometer(s, { h: 2.1 }); heat.position.set(4.05, 1.3, 0); root.add(link, heat);
  const on = (f) => () => root.visible && f(); const lh = s.label('', on(() => [4.05, 3.55, 0]), { side: 'top', tone: 'cold' }), la = s.label('', on(() => [C[0], C[1] + HC / 2 + 0.05, 0]), { side: 'top', tone: 'warn', priority: 3 }), ly = s.label('', on(() => [X + 0.05, y(p.depth), Z]), { side: 'right' });
  s.anchor('piece', on(() => [C[0] + 0.45, C[1] - 0.9, 0.4])); s.anchor('bore', on(() => [X, y(p.depth) + 0.2, Z + 0.05])); s.anchor('bubble', on(() => [C[0] + BB[0] + 0.12, C[1] + BB[1] + 0.12, BB[2] + RB * 0.85])); s.anchor('snow', on(() => [-1.5, TOP + 0.04, 0.7])); s.anchor('thermo', on(() => [4.05, 2.3, 0.15])); s.anchor('layers', on(() => [-1.8, y(1650), 0.86])); s.anchor('bottom', on(() => [-1.6, y(3150), 0.86]));
  let going = 0, d1 = 0; const firn = () => p.depth < 100, co2 = () => (p.depth < 100 ? 425 : at(CO2, 4, age(p.depth))), T = () => at(TEMP, 4, age(p.depth)) / 10;
  const place = () => {
    const Y = y(p.depth), top = TOP - 0.02, L = Math.max(0.02, top - Y); hole.scale.y = L; hole.position.y = top - L / 2; const c1 = TOP + 0.8, c0 = Y + 0.4; cable.scale.y = Math.max(0.02, c1 - c0); cable.position.y = (c1 + c0) / 2; drill.position.set(X, Y + 0.05, Z + 0.03);
    link.line(0, [X + 0.08, Y, Z], [C[0] - RC, C[1] + HC / 2, 0.2]); link.line(1, [X + 0.08, Y, Z], [C[0] - RC, C[1] - HC / 2, 0.2]); link.done();
    const k = clamp(p.depth / 100, 0, 1), white = s.tone('white'); G.forEach((g, i) => (firn() ? snow.at(i, ...g, 0.62 + 0.75 * k).tint(i, white) : snow.hide(i))); snow.done(); B.forEach((b, i) => (firn() ? small.hide(i) : small.at(i, ...b, clamp(1.25 - p.depth / 4200, 0.4, 1.2)))); small.done(); bubble.visible = !firn(); tube.material.color.copy(firn() ? white : tint(T())); tube.material.opacity = firn() ? 0.1 : 0.2; heat.set(clamp((T() + 11) / 16, 0.03, 1));
  };
  place();
  return {
    root, place, stop() { going = 0; }, drill() { going = 1; d1 = 0; s.set('depth', 0); },
    update(dt, t) {
      if (going) { d1 = Math.min(3190, d1 + dt * (d1 < 150 ? 60 : 330)); if (Math.abs(p.depth - d1) > 400) going = 0; else { s.set('depth', Math.round(d1 / 10) * 10); if (d1 >= 3190) going = 0; } }
      FL.forEach((f, i) => { f[1] -= dt * 0.22; f[0] += dt * 0.12; if (f[1] < 0) { f[1] = 1.3; f[0] = rand.range(-2.7, 0.6); } flakes.at(i, f[0], TOP + 0.05 + f[1], f[2]); }); flakes.done();
      const n = Math.round(co2() / 10), far = RB - 0.045; A.forEach((a, i) => { if (i >= n) { gas.hide(i); return; } if (firn()) { a.o[1] += dt * 0.25 * a.v[1]; const e = a.o[1] - C[1]; if (Math.abs(e) > HC / 2 - 0.05) a.o[1] = C[1] - e * 0.96; gas.at(i, a.o[0], a.o[1], a.o[2], 1); return; } for (let k = 0; k < 3; k++) a.x[k] += a.v[k] * dt * 0.16; const l = Math.hypot(...a.x); if (l > far) { const q = a.x.map((k) => k / l), c = a.v[0] * q[0] + a.v[1] * q[1] + a.v[2] * q[2]; for (let k = 0; k < 3; k++) { a.v[k] -= 2 * Math.max(0, c) * q[k]; a.x[k] = q[k] * far; } } gas.at(i, C[0] + BB[0] + a.x[0], C[1] + BB[1] + a.x[1], C[2] + BB[2] + a.x[2], 1); }); gas.done();
      const k = age(p.depth), q = T(), old = k < 1 ? `${whole(Math.round(k * 100) * 10)} years` : `${whole(Math.round(k) * 1000)} years`; la.set(p.depth < 5 ? 'fresh snow' : `${old} old`); ly.set(`${whole(p.depth)} m`); lh.set(Math.abs(q) < 0.8 ? 'as today' : `${fmt(Math.abs(q), 1)} °C ${q < 0 ? 'colder' : 'warmer'}`);
      s.read('a', `Snow fell: ${p.depth < 5 ? 'this year' : `${old} ago`}`); s.read('b', firn() ? 'Air still mixes with today’s air: 425 ppm' : `Carbon dioxide in the bubbles: ${fmt(co2())} ppm`); s.read('c', `Antarctica then: ${Math.abs(q) < 0.8 ? 'as today' : `${fmt(Math.abs(q), 1)} °C ${q < 0 ? 'colder' : 'warmer'}`}`);
    },
    chart(ctx, w, h, c) {
      const A1 = CO2.map((v, i) => [-i * 4, v]), B1 = TEMP.map((v, i) => [-i * 4, 65 + ((v / 10 + 11) / 16) * 105]), { mx, my } = plot(ctx, { x: 48, y: 10, w: w - 150, h: h - 34, xmin: -800, xmax: 0, ymin: 60, ymax: 440, c, grid: 0, xlabel: 'years ago', series: [{ data: B1, color: c.cold }, { data: A1, color: c.warn }, { data: [[-1, 280], [0, 425]], color: c.warn, width: 2.5 }] });
      for (const [k, n] of [[800, '800,000'], [600, '600,000'], [400, '400,000'], [200, '200,000']]) label(ctx, n, mx(-k), h - 9, { color: c.muted, size: 11, align: k === 800 ? 'left' : 'center' }); for (const v of [200, 300, 400]) label(ctx, String(v), 42, my(v) + 4, { color: c.muted, size: 11, align: 'right' });
      const x = mx(-Math.min(800, age(p.depth))); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, my(440)); ctx.lineTo(x, my(60)); ctx.stroke(); label(ctx, 'today: 425 ppm', mx(0) + 6, my(425) + 5, { color: c.warn, size: 11 }); label(ctx, 'CO₂ in ppm', mx(0) + 6, my(265) + 4, { color: c.warn, size: 11 }); label(ctx, 'temperature', mx(0) + 6, my(125) + 4, { color: c.cold, size: 11 });
    },
  };
}

// ---------- helpers ----------

/** Many thin straight rods, set one by one with .line(i, from, to, thickness). */
function lines(s, n, name, r) {
  const { THREE } = s, one = s.mesh(new THREE.CylinderGeometry(r, r, 1, 6, 1, true), name, { plain: true, cast: false }), m = new THREE.InstancedMesh(one.geometry, one.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), k = new THREE.Vector3();
  m.frustumCulled = false;
  m.line = (i, from, to, w = 1) => { a.set(...from); b.set(...to).sub(a); const l = b.length(); if (l < 1e-4) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; } q.setFromUnitVectors(UP, b.multiplyScalar(1 / l)); a.addScaledVector(b, l / 2); m.setMatrixAt(i, M.compose(a, q, k.set(w, l, w))); };
  m.done = () => { m.instanceMatrix.needsUpdate = true; };
  for (let i = 0; i < n; i++) m.line(i, [0, 0, 0], [0, 0, 0]);
  return m;
}
