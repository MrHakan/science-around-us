// Carbon and nitrogen on the move, in four scenes: one carbon atom that hops between air, plants, soil and sea with its true
// chances; the carbon atoms of a person traced back through time; a root nodule cut open; and two fields over six harvests.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { cloud, cow, fish, leaf, person, tree } from '../sim/props.js';

const TAU = Math.PI * 2, ramp = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- where carbon is and how fast it moves ----------

// Stocks in billion tonnes of carbon (IPCC 2021, rounded) and yearly flows between them, balanced as they were before 1750. The 40 down to the deep sea is chosen, so that carbon stays there for some 900 years.
const STOCK = { air: 870, plants: 450, soil: 1700, sea: 900, deep: 37000 }, WHERE = Object.keys(STOCK);
const FLOW = { air: { plants: 113, sea: 54.6 }, plants: { air: 56, soil: 57 }, soil: { air: 56.2, sea: 0.8 }, sea: { air: 55.4, deep: 40 }, deep: { sea: 40 } };
const BACK = Object.fromEntries(WHERE.map((b) => [b, Object.fromEntries(WHERE.filter((a) => FLOW[a][b]).map((a) => [a, FLOW[a][b]]))])); // the same traffic, seen backwards
/** One step of an atom: how many years it stays, and where it goes. */
function hop(rand, at, map) { const out = map[at], all = Object.values(out).reduce((a, b) => a + b, 0), stay = (-Math.log(1 - rand()) * STOCK[at]) / all; let q = rand() * all; for (const [k, v] of Object.entries(out)) { q -= v; if (q <= 0) return [stay, k]; } return [stay, Object.keys(out)[0]]; }
/** Places of one atom of your body, from today backwards: [[years ago, place], …]. */
export function past(rand, years = 1000) { const list = [[0, 'you'], [0.05 + rand() * 0.6, 'plants']]; let t = list[1][0], at = 'plants'; while (t < years) { const [stay, next] = hop(rand, at, BACK); t += stay; at = next; list.push([t, at]); } return list; }

// ---------- nitrogen in two fields ----------

/** Six harvests. beans: every second year beans instead of maize. feed: fertiliser for maize, kg nitrogen per hectare. */
export function harvests(beans, feed) {
  const out = []; let pool = 3000, extra = 0;
  for (let y = 0; y < 6; y++) {
    const bean = beans && y % 2 === 0, soil = pool * 0.02, have = soil + extra + (bean ? 0 : feed * 0.6); extra = 0;
    if (bean) { const grain = 2.4; out.push({ bean, soil, have, grain, air: 110, taken: grain * 36 }); pool += -soil + 20 + 24; extra = 38; } // they fetch about 110 kg from the air and leave some behind
    else { const grain = 8.4 * (1 - Math.exp(-have / 72)); out.push({ bean, soil, have, grain, air: 0, taken: grain * 15 }); pool += -soil + Math.max(0, have - grain * 15) * 0.55; }
  }
  return out;
}

const NAME = { you: 'in you', air: 'in the air', plants: 'in a plant', soil: 'in the soil', sea: 'near the sea surface', deep: 'in the deep sea' };

export default {
  id: 'nutrient-cycles',
  label: 'A block of land and sea with trees, a cow and a factory, between which carbon atoms travel',
  shadow: 8,
  views: {
    home: { from: [0.9, 4.6, 12.4], at: [0, 2.15, 0] },
    land: { from: [3.4, 3.7, 7], at: [2.2, 2.35, 0] },
    sea: { from: [-3.4, 2.9, 6.8], at: [-2.5, 1.3, 0] },
    you: { from: [0.9, 4.6, 12.4], at: [0, 2.15, 0] },
    beans: { from: [0.5, 2.9, 10.4], at: [0.15, 2.1, 0] },
    nodule: { from: [2.6, 2.7, 5.9], at: [2.25, 2.35, 0] },
    field: { from: [0.6, 4.7, 10.6], at: [0, 1.0, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'cycle', options: [{ value: 'cycle', label: 'Follow one atom', view: 'home' }, { value: 'you', label: 'Your atoms, back in time' }, { value: 'beans', label: 'Beans and bacteria' }, { value: 'field', label: 'Two fields' }] },
    burn: { label: 'Burn coal, oil and gas', value: false, when: (p) => p.mode === 'cycle' },
    ago: { label: 'Years ago', min: 0, max: 1000, step: 1, value: 0, digits: 0, when: (p) => p.mode === 'you' },
    week: { label: 'Weeks since sowing', min: 0, max: 8, step: 0.1, value: 6, digits: 1, when: (p) => p.mode === 'beans' },
    guests: { label: 'Bacteria in the soil', value: true, when: (p) => p.mode === 'beans' },
    rich: { label: 'Nitrogen already in the soil', min: 0, max: 100, step: 5, value: 10, unit: '%', when: (p) => p.mode === 'beans' },
    year: { label: 'Harvests', min: 0, max: 6, step: 0.05, value: 1.7, digits: 1, when: (p) => p.mode === 'field' },
    feed: { label: 'Fertiliser for the maize', min: 0, max: 150, step: 5, value: 0, unit: 'kg N per hectare', when: (p) => p.mode === 'field' },
  },
  actions: { play: { label: 'Play', primary: true }, another: 'Follow another atom', start: 'Start again' },
  readouts: { a: 'Now', b: 'Counted', c: 'Result' },
  notes: {
    atom: { title: 'One carbon atom', text: 'It cannot be made or destroyed here. It only changes places. How long it stays is chance, with realistic odds for each place.' },
    body: { title: 'You', text: 'Nearly a fifth of your weight is carbon, all of it from food. One dot stands for a huge number of atoms.' },
    knob: { title: 'A root nodule', text: 'A small room that the bean builds for its guests. Inside it is pink, from a substance much like the one in your blood.' },
    plot: { title: 'Maize after maize', text: 'Every harvest carries nitrogen away. The soil gives a little less each year.' },
  },
  anchors: ['leafy', 'ground', 'deepSea', 'stack', 'cloudy', 'splitter', 'sugar', 'pale', 'beansAt', 'better'],
  chart: { height: 145, label: 'Where the atom has been, where your atoms were, nitrogen in the bean plant, or harvests of two fields' },

  build(s) {
    const { p } = s; s.ground(-0.02);
    const world = land(s), scenes = { cycle: world, you: world, beans: beans(s), field: fields(s) }, KEY = { you: ['ago', 1000], beans: ['week', 8, 0.9], field: ['year', 6, 0.5] };
    let auto = false, mine = false; const put = (v) => { mine = true; s.set(KEY[p.mode][0], v); mine = false; }, stop = () => { if (!mine) auto = false; };
    return {
      on: { mode(v) { for (const m of new Set(Object.values(scenes))) m.root.visible = scenes[v] === m; auto = false; }, ago: stop, week: stop, year: stop, feed() { scenes.field.renew(); } },
      act: { play() { const k = KEY[p.mode]; if (!k) { world.again(); return; } if (p[k[0]] >= k[1]) put(0); auto = true; }, another() { s.set('mode', 'cycle'); world.again(); }, start() { auto = false; if (KEY[p.mode]) put(0); else world.again(); } },
      update(dt, t) { if (auto) { const [k, max, v] = KEY[p.mode]; put(Math.min(max, p[k] + dt * (v ?? 2 + p[k] * 0.35))); if (p[k] >= max) auto = false; } scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

const show = (root, m) => { root.add(m.mesh || m); return m; };

// ---------- 1 and 2. a block of land and sea ----------

function land(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(18), low = s.low, G = 2.1, S = 1.92, ZF = 1.35, ZB = -1.75, D = ZF - ZB, ZM = (ZF + ZB) / 2, XS = -0.35, XL = -4.9, XR = 4.9;
  root.add(s.box(10.2, 0.14, 3.5, 'darkwood', { at: [0, 0.05, ZM] }));
  // Rock with a seam of coal, soil on top; the sea bed slopes away to the left.
  const slab = (pts, name, opts) => { const m = s.extrude(pts, D, name, { rough: 0.95, ...opts }); m.position.z = ZM; root.add(m); return m; }; const bed = [[XL, 0.42], [-3.2, 0.5], [-1.9, 0.75], [-1.0, 1.3], [XS, S - 0.02]];
  slab([[XL, 0.12], ...bed, [0.1, G - 0.55], [2.2, G - 0.62], [XR, G - 0.55], [XR, 0.12]], 'rock'); slab([[XS, S - 0.03], [-0.1, G - 0.02], [XR, G], [XR, G - 0.58], [2.2, G - 0.65], [0.1, G - 0.58]], 'soil'); root.add(s.box(XR + 0.1, 0.05, D, 'grass', { at: [(XR - 0.1) / 2, G + 0.01, ZM] })); const seam = s.extrude([[0.8, 0.62], [2.4, 0.74], [4.88, 0.6], [4.88, 0.86], [2.4, 1.0], [0.9, 0.84]], D + 0.02, 'black', { rough: 0.6 }); seam.position.z = ZM; root.add(seam);
  const water = (y0, y1, name, op) => { const pts = [[XL, y0], [XL, y1]], xAt = (y) => { for (let i = 1; i < bed.length; i++) if (y <= bed[i][1]) return lerp(bed[i - 1][0], bed[i][0], (y - bed[i - 1][1]) / (bed[i][1] - bed[i - 1][1])); return XS; }; pts.push([xAt(y1), y1]); for (let i = bed.length - 1; i >= 0; i--) if (bed[i][1] < y1 && bed[i][1] > y0) pts.push(bed[i]); pts.push([xAt(y0), y0]); const m = s.extrude(pts, D - 0.02, name, { opacity: op, rough: 0.1, cast: false }); m.position.z = ZM; m.renderOrder = 3; root.add(m); return m; }; water(0.42, 1.52, 'deep', 0.72); water(1.52, S, 'water', 0.5);
  for (const [x, z, h, kind, seed] of [[0.75, -1.1, 1.7, 'round', 1], [1.6, -1.35, 1.95, 'round', 3], [0.95, -0.2, 1.35, 'round', 2], [2.35, -0.95, 1.7, 'pine', 1], [1.75, -0.35, 1.2, 'pine', 2]]) { const q = tree(s, { h, kind, seed }); q.position.set(x, G + 0.03, z); root.add(q); } const bossy = cow(s, { h: 0.55 }); bossy.position.set(1.55, G + 0.03, 0.75); bossy.rotation.y = 0.3; root.add(bossy);
  // A power station above the coal.
  const mill = s.group(s.box(0.95, 0.5, 0.65, 'bricks', { at: [0, 0.25, 0] }), s.extrude([[-0.5, 0], [0.5, 0], [0.5, 0.05], [0.25, 0.22], [0, 0.05], [-0.25, 0.22], [-0.5, 0.05]], 0.7, 'concrete', { at: [0, 0.5, 0] }), s.cyl(0.11, 1.25, 'bricks', { top: 0.075, at: [0.66, 0.62, -0.1] }), s.ring(0.08, 0.012, 'white', { at: [0.66, 1.2, -0.1], rot: [Math.PI / 2, 0, 0] })); for (let i = 0; i < 4; i++) mill.add(s.box(0.13, 0.2, 0.02, 'night', { at: [-0.33 + i * 0.22, 0.25, 0.33] })); mill.position.set(3.95, G + 0.03, -0.7); root.add(mill); const shaft = s.group(s.box(0.12, 1.25, 0.12, 'iron', { at: [0, 0, 0] })); shaft.position.set(3.6, G - 0.62, ZF - 0.02); root.add(shaft);
  const you = person(s, { h: 1.15, shirt: 'accent' }); you.position.set(-0.02, G + 0.02, 0.75); you.rotation.y = 0.2; root.add(you); const swim = [fish(s, { size: 0.34 }), fish(s, { size: 0.26, name: 'steel' }), fish(s, { size: 0.24, name: 'steel' })]; swim.forEach((f) => root.add(f)); const sky = [cloud(s, { size: 1.5, opacity: 0.85 }), cloud(s, { size: 1.1, opacity: 0.85, seed: 3 })]; sky[0].position.set(-2.9, 4.35, -1); sky[1].position.set(2.6, 4.55, -1.2); root.add(...sky);
  // Where atoms sit in each place. Seats are spread out so that they can be counted by eye.
  const FOLK = 300, r2 = s.rng(77), crowns = [[0.75, 3.15, -1.1], [1.6, 3.3, -1.35], [0.95, 2.9, -0.2], [2.35, 2.9, -0.95], [1.75, 2.75, -0.35]], seat = { you: () => { const y = r2.range(0.05, 1.08); const wide = y > 0.92 ? 0.07 : y > 0.55 ? 0.15 : 0.1; return [-0.02 + r2.range(-wide, wide), G + y, 0.75 + r2.range(0.06, 0.12)]; }, air: () => [r2.range(XL + 0.2, XR - 0.2), r2.range(3.75, 4.75), r2.range(-1.2, 1.2)], plants: () => { const c = r2.pick(crowns); return [c[0] + r2.gauss() * 0.2, c[1] + r2.gauss() * 0.2, c[2] + 0.3 + 0.12 * r2.gauss()]; }, soil: () => [r2.range(0.15, XR - 0.15), r2.range(G - 0.5, G - 0.08), ZF + 0.03], sea: () => [r2.range(XL + 0.2, -0.85), r2.range(1.58, S - 0.05), ZF + 0.02], deep: () => { const y = r2.range(0.55, 1.45), x = r2.range(XL + 0.15, lerp(-3.0, -1.1, (y - 0.5) / 1)); return [x, y, ZF + 0.02]; } }, atoms = Array.from({ length: FOLK }, () => ({ path: past(r2), seats: Object.fromEntries(Object.entries(seat).map(([k, f]) => [k, f()])), now: null, w: r2() * TAU }));
  const dots = show(root, s.many('ball', FOLK, 'black', { r: 0.055, rough: 0.4, cast: false })), tint = { you: 'accent', air: 'orange', plants: 'accent', soil: 'sand', sea: 'ice', deep: 'violet' }, tones = Object.fromEntries(Object.entries(tint).map(([k, v]) => [k, s.tone(v)])); tones.you = s.tone('yellow');
  // Traffic between the places: streams of dots, as dense as the real flows.
  const STREAM = [['air', 'plants', 113, [2.5, 4.2, -0.4], [1.8, 3.25, -0.6]], ['plants', 'air', 56, [0.7, 3.4, -0.6], [0.35, 4.3, -0.4]], ['plants', 'soil', 57, [1.2, 2.5, 0.2], [1.1, 1.85, ZF]], ['soil', 'air', 56, [2.9, 2.05, 0.7], [3.1, 4.1, 0.4]], ['air', 'sea', 55, [-3.6, 4.0, 0.4], [-3.7, 1.95, 0.6]], ['sea', 'air', 55, [-2.0, 1.95, 0.6], [-1.8, 4.0, 0.4]], ['sea', 'deep', 40, [-4.3, 1.6, ZF], [-4.3, 0.95, ZF]], ['deep', 'sea', 40, [-2.6, 0.95, ZF], [-2.5, 1.6, ZF]]], per = 0.16, total = STREAM.reduce((a, q) => a + Math.round(q[2] * per), 0), flow = show(root, s.many('ball', total + 26, 'orange', { r: 0.034, cast: false })); const FL = STREAM.flatMap(([, , v, a, b], k) => Array.from({ length: Math.round(v * per) }, (_, i) => ({ k, a, b, u: (i + r2() * 0.6) / Math.round(v * per), w: r2() * TAU }))); FL.forEach((q, i) => flow.tint(i, q.k === 2 || q.k > 5 ? 'grey' : 'orange')); for (let i = 0; i < 26; i++) flow.tint(total + i, 'black');
  const hero = s.ball(0.15, 'black', { rough: 0.3 }), halo = s.glow('warn', 1.1, { opacity: 0.7 }), trail = show(root, s.many('ball', 60, 'warn', { r: 0.035, cast: false, plain: true })), TR = []; root.add(hero, halo);
  // The one atom that is followed: it waits as long as chance decides, then moves on.
  let at = 'air', years = 0, log = [], from = [0, 4, 0], to = [0, 4, 0], move = 1, due = 0, next = 'plants', smoke = 0, clock = 1, count = {};
  const again = () => { years = 0; TR.length = 0; at = p.burn ? 'air' : r2.pick(['air', 'plants', 'soil']); log = [[0, at]]; to = seat[at](); from = [...to]; move = 1; smoke = 0; [due, next] = hop(r2, at, FLOW); };
  again();
  for (const [t, x, y, z] of [['air 870', -0.6, 4.95, 0], ['plants 450', 3.05, 3.15, 0], ['soil 1,700', 4.3, G - 0.3, ZF + 0.1], ['sea surface 900', -3.9, S + 0.12, ZF], ['deep sea 37,000', -3.75, 0.72, ZF + 0.05]]) { const l = s.label(t, () => root.visible && [x, y, z], { side: 'center' }); if (t.startsWith('air')) count.tag = l; } s.label('coal, oil, gas', () => root.visible && p.mode === 'cycle' && [2.6, 0.86, ZF + 0.1], { side: 'center', plain: true });
  s.anchor('atom', () => root.visible && p.mode === 'cycle' && [hero.position.x + 0.1, hero.position.y + 0.13, hero.position.z + 0.1]); s.anchor('body', () => root.visible && [0.1, G + 0.78, 0.9]); s.anchor('leafy', () => root.visible && [1.0, 3.05, 0.05]); s.anchor('ground', () => root.visible && [2.4, G - 0.25, ZF + 0.05]); s.anchor('deepSea', () => root.visible && [-3.0, 1.0, ZF + 0.05]); s.anchor('stack', () => root.visible && [4.61, G + 1.3, -0.8]); s.anchor('cloudy', () => root.visible && [-1.4, 4.3, 0.3]);
  const place = (a, T0) => { let k = a.path[0]; for (const q of a.path) { if (q[0] > T0) break; k = q; } return k[1]; };
  return {
    root, again,
    update(dt, t) {
      const back = p.mode === 'you'; hero.visible = halo.visible = trail.mesh.visible = !back; dots.mesh.visible = back; swim.forEach((f, i) => { const u = (t * (0.05 + 0.012 * i) + i * 0.37) % 1, right = Math.floor(t * (0.05 + 0.012 * i) + i * 0.37) % 2; f.position.set(lerp(-4.4, -1.7, right ? 1 - u : u), [1.15, 1.72, 1.36][i], [0.4, -0.3, -0.8][i]); f.rotation.y = right ? Math.PI : 0; f.swim(t * 5 + i); }); sky.forEach((c, i) => { c.position.x += Math.sin(t * 0.1 + i) * dt * 0.05; });
      const v = new T.Vector3(); FL.forEach((q, i) => { const u = (q.u + t * 0.09) % 1, on = Math.min(1, u * 7, (1 - u) * 7) * (back ? 0.55 : 1); flow.at(i, lerp(q.a[0], q.b[0], u) + 0.16 * Math.sin(u * 5 + q.w), lerp(q.a[1], q.b[1], u), lerp(q.a[2], q.b[2], u) + 0.12 * Math.cos(u * 4 + q.w), on); });
      if (p.burn && !back) smoke += dt; for (let i = 0; i < 26; i++) { const u = (t * 0.16 + i / 26) % 1; flow.at(total + i, 4.61 - u * 1.1 + 0.18 * Math.sin(u * 7 + i), G + 1.3 + u * 1.6, -0.8 + 0.2 * Math.sin(i * 3) * u, p.burn && !back ? Math.min(1, u * 8, (1 - u) * 5) * (1.1 + u) : 0); } flow.done();
      if (back) {
        const n = { you: 0, air: 0, plants: 0, soil: 0, sea: 0, deep: 0 }; atoms.forEach((a, i) => { const k = place(a, p.ago), g = a.seats[k]; n[k]++; a.now ??= [...g]; const f = Math.min(1, dt * 3.2); for (let j = 0; j < 3; j++) a.now[j] += (g[j] - a.now[j]) * f; const bob = 0.015 * Math.sin(t * 1.5 + a.w); dots.at(i, a.now[0], a.now[1] + bob, a.now[2], k === 'you' ? 0.72 : 1).tint(i, tones[k]); }); dots.done(); count.n = n;
      } else {
        // Two years per second; long waits in the deep sea are cut short, so that something happens.
        const rush = due > 40 ? due / 5 : 2.2; if (move < 1) { move = Math.min(1, move + dt * 0.55); } else { years += dt * rush; due -= dt * rush; if (due <= 0) { from = [...to]; at = next; to = seat[at](); move = 0; log.push([years, at]); if (log.length > 60) log.shift(); [due, next] = hop(r2, at, FLOW); } } const u = ramp(move, 0, 1); for (let j = 0; j < 3; j++) v.setComponent(j, lerp(from[j], to[j], u)); v.y += Math.sin(Math.PI * u) * 0.35; v.z = Math.max(v.z, lerp(v.z, ZF + 0.25, Math.sin(Math.PI * u))); hero.position.copy(v); hero.position.y += 0.02 * Math.sin(t * 2); halo.position.copy(v); if (move < 1 && dt > 0) { TR.push([v.x, v.y, v.z]); if (TR.length > 60) TR.shift(); } for (let i = 0; i < 60; i++) if (TR[i]) trail.at(i, ...TR[i], 0.3 + (0.7 * i) / 60); else trail.hide(i); trail.done();
      }
      if ((clock += dt) < 0.12) return; clock = 0; const gas = 870 + (p.burn ? smoke * 2.2 * 5.1 : 0); count.tag.set(`air ${fmt(gas, 0)} billion tonnes`);
      if (back) { const n = count.n, pc = (k) => Math.round((n[k] / FOLK) * 100); s.read('a', p.ago < 1 ? 'Today: all of them are in you' : `${fmt(p.ago, 0)} years ago`); s.read('b', p.ago < 1 ? '300 dots for all your carbon' : `Air ${pc('air')} %, plants ${pc('plants')} %, soil ${pc('soil')} %, sea ${pc('sea') + pc('deep')} %`); s.read('c', pc('deep') > 50 ? 'Most of you was in the deep sea' : pc('soil') > 25 ? 'Much of you was in the soil' : p.ago < 1 ? 'Eaten in the last months' : 'On the way back through air and leaves'); } else { s.read('a', `The atom is ${NAME[at]}`); s.read('b', `${fmt(years, 0)} years, ${log.length - 1} ${log.length === 2 ? 'move' : 'moves'}`); s.read('c', p.burn ? 'Air gains about 5 of the 10 billion tonnes burned per year' : 'As much goes in as comes out: balance'); }
    },
    chart(ctx, w, h, c) {
      const rows = [['air', 'air', c.warn], ['plants', 'plants', c.good], ['soil', 'soil', c.dark ? '#c8a878' : '#8a6b4c'], ['sea', 'sea surface', c.cold], ['deep', 'deep sea', c.dark ? '#a888d6' : '#7450a8']], x0 = 96, W = w - x0 - 24, H = (h - 34) / 5;
      if (p.mode === 'you') { // share of the dots in every place against years ago, on a scale that gives early years more room
        const TS = Array.from({ length: 60 }, (_, i) => 1000 ** (i / 59) - 1 + i * 0.02), X = (y) => x0 + (Math.log10(y + 1) / 3) * W; count.curve ??= TS.map((y) => { const n = {}; atoms.forEach((a) => { const k = place(a, y); n[k] = (n[k] || 0) + 1 / FOLK; }); return [y, n]; }); let base = count.curve.map(() => 0); const names = [], tag2 = (k, lo, hi) => { let i = 6; for (let j = 6; j < lo.length - 3; j++) if (hi[j] - lo[j] > hi[i] - lo[i]) i = j; if (hi[i] - lo[i] > 0.12) names.push([rows.find((r) => r[0] === k)[1], X(count.curve[Math.min(i, 52)][0]), 14 + (h - 38) * (1 - (hi[Math.min(i, 52)] + lo[Math.min(i, 52)]) / 2)]); }; for (const [k, , col] of rows) { ctx.fillStyle = col; ctx.globalAlpha = 0.72; ctx.beginPath(); count.curve.forEach(([y], i) => { const Y = 10 + (h - 38) * (1 - base[i]); if (i) ctx.lineTo(X(y), Y); else ctx.moveTo(X(y), Y); }); const top = base.map((b, i) => b + (count.curve[i][1][k] || 0)); for (let i = count.curve.length - 1; i >= 0; i--) ctx.lineTo(X(count.curve[i][0]), 10 + (h - 38) * (1 - top[i])); ctx.fill(); tag2(k, base, top); base = top; ctx.globalAlpha = 1; }
        for (const y of [0, 10, 100, 1000]) label(ctx, w < 520 ? y.toLocaleString('en') : y ? `${y.toLocaleString('en')} years ago` : 'today', X(y), h - 10, { color: c.muted, size: 10.5, align: y === 1000 ? 'right' : y ? 'center' : 'left' }); if (w < 520) label(ctx, 'years ago', x0 - 8, h - 10, { color: c.muted, size: 10.5, align: 'right' }); for (const [t, x, y] of names) label(ctx, t, clamp(x, x0 + 34, x0 + W - 34), y, { color: '#ffffff', size: 12, weight: 700, align: 'center' }); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(X(p.ago), 8); ctx.lineTo(X(p.ago), h - 26); ctx.stroke(); ctx.setLineDash([]); return;
      }
      const X1 = Math.max(40, years), X0 = Math.max(0, X1 - 400); rows.forEach(([, t], i) => { label(ctx, t, x0 - 8, 8 + H * (i + 0.68), { color: c.muted, size: 11, align: 'right' }); ctx.fillStyle = c.rule; ctx.globalAlpha = 0.35; ctx.fillRect(x0, 8 + H * i + 2, W, H - 4); ctx.globalAlpha = 1; }); log.forEach(([y, k], i) => { const y2 = log[i + 1]?.[0] ?? years, i2 = rows.findIndex((r) => r[0] === k), a = x0 + ((Math.max(y, X0) - X0) / (X1 - X0)) * W, b = x0 + ((y2 - X0) / (X1 - X0)) * W; if (y2 < X0) return; ctx.fillStyle = rows[i2][2]; ctx.fillRect(a, 8 + H * i2 + 2, Math.max(2, b - a), H - 4); }); label(ctx, `years ${fmt(X0, 0)} to ${fmt(X1, 0)}`, x0 + W, h - 8, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- 3. beans and their guests ----------

/** Nitrogen (as a share of what a healthy plant needs) from the soil and from the air, by week. */
const diet = (week, guests, rich) => { const grown = ramp(week, 0.5, 8), soil = grown * Math.min(1, 0.14 + (rich / 100) * 0.95), need = Math.max(0, 1 - (0.14 + (rich / 100) * 0.95)), air = guests ? ramp(week, 2.2, 8) * need * 0.96 : 0; return [soil, air]; };

function beans(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(44), low = s.low, G = 2.35, Q = new T.Quaternion(), E = new T.Euler(), up = new T.Vector3(0, 1, 0);
  root.add(s.box(5.3, 0.16, 2.6, 'wood', { at: [-2.05, 0.08, -0.1] })); const soil = s.box(4.9, G - 0.16, 1.5, 'soil', { at: [-2.05, (G + 0.16) / 2, -0.7] }); root.add(soil, s.box(4.9, 0.04, 1.5, 'grass', { at: [-2.05, G + 0.01, -0.72] })); const grit = show(root, s.many(s.blob(0.06, 'rock', { bump: 0.3, flat: true, seg: 1 }).geometry, 70, 'rock', { rough: 1 })); for (let i = 0; i < 70; i++) grit.at(i, -2.05 + rand.range(-2.35, 2.35), rand.range(0.3, G - 0.1), 0.05, rand.range(0.4, 1.3)); grit.done();
  // Two plants: stem, leaves of three, roots spread in front of the cut face.
  const plants = [-3.15, -1.05].map((x, k) => {
    const g = s.group(), r = s.rng(5 + k * 9), mat = s.mat('leaf', { rough: 0.6 }).clone(), stem = s.tube([[0, 0, 0], [0.05, 0.6, 0], [-0.04, 1.25, 0.03], [0.02, 1.8, 0]], 0.035, 'leaf', { seg: 24 }); stem.material = mat; g.add(stem); const twigs = [];
    for (let i = 0; i < 7; i++) { const h = s.group(), arm = s.tube([[0, 0, 0], [0.22, 0.12, 0], [0.42, 0.14, 0]], 0.016, 'leaf', { seg: 8 }); arm.material = mat; h.add(arm); for (const a of [-1.1, 0, 1.1]) { const l = leaf(s, { size: 0.5 }); l.scale.z *= 1.5; l.position.set(0.42, 0.14, 0); l.rotation.set(0, a, -0.15); l.traverse((q) => { if (q.isMesh) q.material = mat; }); h.add(l); } h.position.y = 0.42 + i * 0.22; h.rotation.y = i * 2.4 + k; g.add(h); twigs.push(h); }
    for (const [y, a] of [[0.85, 0.6], [1.1, 2.4], [1.3, 4.2]]) { const pod = s.loft([{ at: [0, 0, 0], r: 0.015 }, { at: [0.08, -0.1, 0], r: [0.05, 0.032] }, { at: [0.14, -0.3, 0], r: [0.055, 0.035] }, { at: [0.12, -0.52, 0], r: [0.045, 0.03] }, { at: [0.06, -0.64, 0], r: 0.008 }], 'grass', { seg: 14 }); const h = s.group(pod); h.position.set(0.03, y, 0.02); h.rotation.y = a; g.add(h); g[`pod${y}`] = h; } g.position.set(x, G, 0.1); root.add(g);
    // Roots: a main one and many side roots, in the plane of the cut.
    const paths = [[[0, 0, 0], [0.04, -0.5, 0.02], [-0.03, -1.1, 0], [0.02, -1.75, 0.02]]]; for (let i = 0; i < 12; i++) { const y = -0.15 - i * 0.115, side = i % 2 ? 1 : -1, L = r.range(0.45, 0.95) * (1 - i * 0.035); paths.push([[0.02 * side, y, 0.01], [side * L * 0.35, y - 0.05, 0.02], [side * L * 0.7, y - 0.16 - r() * 0.1, 0.01], [side * L, y - 0.3 - r() * 0.15, 0.0]]); } const roots = s.group(); roots.position.set(x, G - 0.02, 0.09); const lines = paths.map((q, i) => { const m = s.tube(q, i ? 0.013 : 0.03, 'sand', { seg: 24, rough: 0.8 }); roots.add(m); return new T.CatmullRomCurve3(q.map((w) => new T.Vector3(...w))); }); root.add(roots);
    const knots = []; for (let i = 0; i < 26; i++) { const j = 1 + (i % 12), u = r.range(0.12, 0.9), v = lines[j].getPoint(u); knots.push([x + v.x + r.range(-0.02, 0.02), G - 0.02 + v.y - 0.035, 0.115, r.range(0.7, 1.25)]); } return { x, g, mat, twigs, roots, knots, mine: k === 0 };
  });
  const knob = show(root, s.many(s.sculpt([{ ball: [0, 0, 0], r: 0.062 }, { ball: [0.035, 0.02, 0], r: 0.042 }], 'pink', { cell: 0.018, melt: 0.03 }).geometry, 52, 'pink', { rough: 0.5 })); const germs = show(root, s.many(new T.CapsuleGeometry(0.014, 0.03, 3, 7), 120, 'teal', { cast: false })), GM = Array.from({ length: 120 }, () => [-2.05 + rand.range(-2.35, 2.35), rand.range(0.5, G - 0.12), rand() * TAU]);
  // A nodule in a round window: guests in their rooms, nitrogen in, ammonia out, sugar as wages.
  const L = [2.35, 2.35], R = 1.95; root.add(s.ring(R, 0.045, 'muted', { at: [L[0], L[1], -0.32] }), s.cyl(R, 0.05, s.tone('sand').lerp(s.tone('white'), s.c.dark ? 0 : 0.5), { at: [L[0], L[1], -0.62], rot: [Math.PI / 2, 0, 0], cast: false })); const pointer = s.rope(2, 'muted', { r: 0.008 }); root.add(pointer.bodies.mesh, pointer.joints.mesh);
  const flesh = s.sculpt([{ ball: [0, 0, 0], r: [1.42, 1.3, 0.42] }, { limb: [[-1.2, 0.35, 0], [-1.75, 0.55, 0]], r: [0.42, 0.34] }, { ball: [0, 0, 1.36], r: [3.4, 3.4, 1.3], cut: true, melt: 0.02 }], s.tone('pink').lerp(s.tone('sand'), 0.35), { cell: low ? 0.1 : 0.06, melt: 0.25, rough: 0.6 }); flesh.position.set(L[0] + 0.12, L[1], -0.32); root.add(flesh); const ROOM = Array.from({ length: 19 }, (_, i) => { if (!i) return [0, 0]; const ring = i < 7 ? 1 : 2, n = ring === 1 ? 6 : 12, a = ((i - (ring === 1 ? 1 : 7)) / n) * TAU + ring * 0.3; return [Math.cos(a) * 0.5 * ring, Math.sin(a) * 0.46 * ring]; }), walls = show(root, s.many(new T.CylinderGeometry(0.235, 0.235, 0.05, 6).rotateX(Math.PI / 2), 19, 'pink', { rough: 0.6 })); ROOM.forEach(([x, y], i) => walls.at(i, L[0] + 0.12 + x, L[1] + y, -0.22).tint(i, s.tone('muscle').lerp(s.tone('pink'), 0.45 + 0.2 * (i % 3)))); walls.done();
  const BR = 19 * 5, rods = show(root, s.many(new T.CapsuleGeometry(0.034, 0.1, 4, 9), BR, 'teal', { rough: 0.4 })), MOL = 16, balls = show(root, s.many('ball', MOL * 8 + 40, 'blue', { r: 0.05, cast: false })), M = Array.from({ length: MOL }, (_, i) => ({ u: i / MOL, room: rand.int(0, 18), a: rand.range(-0.7, 0.9), w: rand() * TAU })); let made = 0, clock = 1; const RD = Array.from({ length: BR }, (_, i) => { const [x, y] = ROOM[i % 19], a = i * 2.1, r = 0.12; return [L[0] + 0.12 + x + Math.cos(a) * r, L[1] + y + Math.sin(a) * r, a]; });
  s.label('with bacteria', () => root.visible && p.guests && [plants[0].x, 0.5, 0.2], { side: 'center' }); s.label('without', () => root.visible && [plants[1].x, 0.5, 0.2], { side: 'center' }); s.label('nitrogen from the air', () => root.visible && p.guests && [L[0] + 1.1, L[1] + 1.62, 0.2], { side: 'top', plain: true }); s.label('ammonia for the plant', () => root.visible && p.guests && [L[0] - 1.0, L[1] + 1.35, 0.2], { side: 'top', plain: true }); s.label('sugar for the guests', () => root.visible && p.guests && [L[0] - 1.1, L[1] - 1.55, 0.2], { side: 'bottom', plain: true });
  s.anchor('knob', () => { const f = 0.25 + 0.75 * ramp(p.week, 0, 7), [x, y] = plants[0].knots[0]; return root.visible && [plants[0].x + (x - plants[0].x) * f, G + (y - G) * f, 0.2]; }); s.anchor('splitter', () => root.visible && [RD[0][0], RD[0][1], 0.0]); s.anchor('sugar', () => root.visible && [L[0] - 1.05, L[1] - 0.12, 0.1]); s.anchor('pale', () => root.visible && [plants[1].x + 0.1, G + 1.0 * clamp(p.week / 8, 0.2, 1), 0.3]);
  const size = (k) => { const [a, b] = diet(p.week, k === 0 && p.guests, p.rich); return a + b; };
  return {
    root, renew() {},
    update(dt, t) {
      const age = ramp(p.week, 0, 7), work = p.guests ? ramp(p.week, 1.3, 3.8) * clamp(1.15 - p.rich / 90, 0, 1) : 0; plants.forEach((q, k) => { const n = size(k), lack = clamp(1 - n / Math.max(0.05, ramp(p.week, 0.5, 8)), 0, 1), h = Math.max(0.06, age * (1 - 0.52 * lack)); q.g.scale.setScalar(h); q.roots.scale.setScalar(Math.max(0.1, 0.25 + 0.75 * age)); q.mat.color.copy(s.tone('leaf')).lerp(s.tone('yellow'), 0.72 * lack * ramp(p.week, 1.5, 4)); q.twigs.forEach((g, i) => { g.visible = i < 2 + 6 * age * (1 - 0.45 * lack); g.rotation.z = -0.35 * lack + 0.03 * Math.sin(t * 1.1 + i); }); for (const y of [0.85, 1.1, 1.3]) q.g[`pod${y}`].scale.setScalar(Math.max(0.01, ramp(p.week, 5.5, 8) * (1 - 0.8 * lack))); });
      let n = 0; plants.forEach((q, k) => q.knots.forEach(([x, y, z, r], i) => { const on = k === 0 ? work * ramp(p.week, 1 + (i % 9) * 0.25, 2.8 + (i % 9) * 0.3) : 0, f = 0.25 + 0.75 * age; knob.at(n++, q.x + (x - q.x) * f, G + (y - G) * f, z, on * r * 1.15); })); knob.done(); GM.forEach(([x, y, a], i) => { E.set(0, 0, a + t * 0.2); Q.setFromEuler(E); germs.turn(i, x + 0.02 * Math.sin(t * 0.8 + i), y, 0.07, p.guests && x < -2.0 ? 1 : 0, Q); }); germs.done(); pointer.set([[plants[0].knots[2][0] + 0.06, G + (plants[0].knots[2][1] - G) * (0.25 + 0.75 * age), 0.16], [-0.1, 1.7, 0.45], [L[0] - R + 0.04, L[1] - 0.25, -0.3]]).show(work > 0.05);
      RD.forEach(([x, y, a], i) => { E.set(0, 0, a); Q.setFromEuler(E); rods.turn(i, x + 0.008 * Math.sin(t * 3 + i), y, -0.12, work > 0.02 ? 1 : 0, Q); }); rods.done(); walls.mesh.visible = flesh.visible = true;
      // Each N₂ comes in on the right, is torn apart by a guest, and leaves on the left as two NH₃.
      let k = 0; const put = (x, y, z, r, c) => { balls.at(k, x, y, z, r).tint(k++, c); }; M.forEach((m, i) => { m.u += dt * 0.085 * (0.25 + 0.75 * work); if (m.u > 1) { m.u -= 1; m.room = rand.int(0, 18); m.a = rand.range(-0.6, 0.95); } const [rx, ry] = ROOM[m.room], cx = L[0] + 0.12 + rx, cy = L[1] + ry, on = work > 0.05 ? 1 : 0; if (m.u < 0.5) { const f = ramp(m.u, 0, 0.5), x = lerp(L[0] + Math.cos(m.a) * R * 0.98, cx, f), y = lerp(L[1] + Math.sin(m.a) * R * 0.98, cy, f), a = t * 1.5 + m.w, g = on * Math.min(1, m.u * 14); put(x + Math.cos(a) * 0.045, y + Math.sin(a) * 0.045, 0.02, g, 'blue'); put(x - Math.cos(a) * 0.045, y - Math.sin(a) * 0.045, 0.02, g, 'blue'); if (m.u + dt * 0.085 * work >= 0.5) made++; } else { const f = ramp(m.u, 0.5, 1), g = on * Math.min(1, (1 - m.u) * 14); for (const q of [-1, 1]) { const x = lerp(cx, L[0] - 1.55, f) + q * 0.13 * (1 - f * 0.4), y = lerp(cy, L[1] + 0.6, f) + q * 0.07, a = t + m.w; put(x, y, 0.02, g, 'blue'); for (let j = 0; j < 3; j++) put(x + Math.cos(a + j * 2.09) * 0.062, y + Math.sin(a + j * 2.09) * 0.062, 0.045, g * 0.58, 'white'); } } void i; });
      for (let i = 0; i < 18; i++) { const u = (t * 0.07 + i / 18) % 1, [rx, ry] = ROOM[(i * 7) % 19], g = work > 0.05 ? Math.min(1, u * 9, (1 - u) * 9) : 0; put(lerp(L[0] - 1.7, L[0] + 0.12 + rx, u), lerp(L[1] + 0.35, L[1] + ry, u) - 0.75 * Math.sin(Math.PI * u) * (1 - u), 0.03, g * 1.25, 'yellow'); } while (k < MOL * 8 + 40) balls.hide(k++); balls.done();
      if ((clock += dt) < 0.12) return; clock = 0; const [a, b] = diet(p.week, p.guests, p.rich), [a2] = diet(p.week, false, p.rich); s.read('a', !p.guests ? 'No guests: both plants go hungry' : p.week < 2 ? 'The bacteria are moving in' : p.rich > 75 ? 'Enough nitrogen in the soil: few nodules' : 'Nodules at work'); s.read('b', `From the soil ${fmt(a * 100, 0)} %, from the air ${fmt(b * 100, 0)} % of what it needs`); s.read('c', a + b > a2 * 1.25 ? `${fmt((a + b) / Math.max(0.01, a2), 1)} times as much nitrogen as its neighbour` : 'No difference between the two');
    },
    chart(ctx, w, h, c) {
      const D = Array.from({ length: 41 }, (_, i) => i / 5), { mx, my } = plot(ctx, { x: 62, y: 12, w: w - 210, h: h - 38, xmin: 0, xmax: 8, ymin: 0, ymax: 1.05, grid: 2, c, xlabel: 'weeks since sowing, 0 to 8', series: [{ data: D.map((x) => [x, diet(x, false, p.rich)[0]]), color: c.muted, width: 2 }, { data: D.map((x) => { const [a, b] = diet(x, p.guests, p.rich); return [x, a + b]; }), color: c.accent, width: 2.7 }] }), [a, b] = diet(8, p.guests, p.rich), far = Math.abs(b) > 0.12; label(ctx, 'enough', 56, my(1) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, 'none', 56, my(0) + 4, { color: c.muted, size: 10, align: 'right' }); label(ctx, p.guests ? 'with bacteria' : 'both plants', mx(8) + 8, my(a + b) + 4, { color: c.accent, size: 11 }); if (far) label(ctx, 'without', mx(8) + 8, my(a) + 4, { color: c.muted, size: 11 }); label(ctx, 'nitrogen in the plant', 70, 26, { color: c.muted, size: 11 }); const [x, y] = diet(p.week, p.guests, p.rich); ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(mx(p.week), my(x + y), 5, 0, TAU); ctx.fill();
    },
  };
}

// ---------- 4. two fields ----------

function fields(s) {
  const { p, THREE: T } = s, root = s.add(s.group()), rand = s.rng(81), low = s.low, Q = new T.Quaternion(), E = new T.Euler(), XS = [-2.55, 2.55];
  const earth = XS.map((x) => { const m = s.box(4.7, 0.5, 4.2, 'soil', { at: [x, 0.25, -0.3] }); m.material = m.material.clone(); root.add(m); for (let i = 0; i < 6; i++) root.add(s.capsule(0.12, 3.9, 'soil', { at: [x - 1.95 + i * 0.78, 0.48, -0.3], rot: [Math.PI / 2, 0, 0], seg: 10 })); return m; }); root.add(s.box(0.42, 0.42, 4.2, 'grass', { at: [0, 0.21, -0.3] }));
  // Maize: a stalk with arching leaves, a cob and a tassel, all in one net; beans: a low bush with pods.
  const net = (list) => { const P = [], N = [], C = []; for (const [geo, tone] of list) { const g = geo.index ? geo.toNonIndexed() : geo, c = s.tone(tone); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); } const g = new T.BufferGeometry(); for (const [k, A] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new T.Float32BufferAttribute(A, 3)); return g; }, blade = (y, a, L, w) => { const g = new T.PlaneGeometry(1, 1, low ? 5 : 9, 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) + 0.5, v = q.getY(i) * 2, wide = w * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) ** 0.6 * (1 - 0.4 * u); q.setXYZ(i, u * L * 0.8, y + 0.62 * L * u - 0.95 * L * u * u + 0.12 * wide * Math.abs(v) * 4, v * wide); } g.rotateY(a); g.computeVertexNormals(); return g; };
  const maize = net([[new T.CylinderGeometry(0.012, 0.022, 1, 7).translate(0, 0.5, 0), 'grass'], ...Array.from({ length: 9 }, (_, i) => [blade(0.14 + i * 0.09, i * 2.55, 0.5 - i * 0.022, 0.034), i % 2 ? 'leaf' : 'grass']), [new T.CylinderGeometry(0.024, 0.034, 0.17, 9).rotateZ(-0.35).translate(0.06, 0.52, 0), 'yellow'], ...[0, 1, 2, 3].map((i) => [new T.CylinderGeometry(0.004, 0.006, 0.17, 4).translate(0, 0.08, 0).rotateZ(0.35).rotateY(i * 1.57).translate(0, 0.97, 0), 'sand'])]), oval = (r) => new T.SphereGeometry(1, 7, 5).scale(r, r * 0.22, r * 0.72), bush = net([[new T.CylinderGeometry(0.012, 0.018, 0.3, 6).translate(0, 0.15, 0), 'grass'], ...Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, h = 0.12 + (i % 5) * 0.055; return [oval(0.075).rotateZ(-0.3).translate(0.1 + (i % 3) * 0.03, h, 0).rotateY(a), i % 3 ? 'leaf' : 'grass']; }), ...[0.5, 2.6, 4.4].map((a) => [new T.CapsuleGeometry(0.013, 0.1, 3, 6).translate(0.08, 0.1, 0).rotateY(a), 'yellow'])]);
  const N = 6 * 9, corn = show(root, s.many(maize, N * 2, 'white', { vertexColors: true, side: 'double', rough: 0.7 })), pulse = show(root, s.many(bush, N, 'white', { vertexColors: true, rough: 0.7 })), SEAT = Array.from({ length: N }, (_, i) => [-1.95 + (i % 6) * 0.78 + rand.range(-0.05, 0.05), -1.95 + Math.floor(i / 6) * 0.43 + rand.range(-0.06, 0.06), rand() * TAU, rand.range(0.9, 1.1)]), pale = new T.Color('#fff2a8'), white = new T.Color('#ffffff'), col = new T.Color();
  // The harvest in sacks (one sack: one tonne per hectare), and nitrogen as blue dots in the soil.
  const sack = s.sculpt([{ ball: [0, 0.17, 0], r: [0.17, 0.18, 0.13] }, { ball: [0, 0.33, 0], r: [0.1, 0.05, 0.08] }, { ball: [0, 0.4, 0], r: [0.12, 0.035, 0.09] }], 'sand', { cell: low ? 0.05 : 0.026, melt: 0.06, tex: 'fabric', rough: 0.95 }), sacks = XS.map((x) => Array.from({ length: 9 }, (_, i) => { const m = sack.clone(); m.position.set(x - 1.95 + i * 0.44, 0, 2.25 + (i % 2) * 0.12); m.rotation.y = rand.range(-0.4, 0.4); root.add(m); return m; })), DN = 130, dots = show(root, s.many('ball', DN * 2, 'blue', { r: 0.035, cast: false })), DT = Array.from({ length: DN }, () => [rand.range(-2.25, 2.25), rand.range(0.06, 0.42)]);
  let data = [[], []], clock = 1; const renew = () => { data = [harvests(false, p.feed), harvests(true, p.feed)]; }; renew(); const farmer = person(s, { h: 1.35, shirt: 'orange', trousers: '#46506a', hairstyle: 'short' }); farmer.position.set(0, 0.42, 1.0); root.add(farmer);
  const tag = XS.map((x, i) => s.label(i ? 'beans and maize in turn' : 'maize every year', () => root.visible && [x, 2.15, -1.6], { side: 'top' })); void tag; const now = () => { const u = clamp(p.year, 0, 5.999), i = Math.floor(u); return [i, p.year >= 6 ? 1 : u - i]; };
  s.anchor('plot', () => root.visible && [XS[0] - 0.4, 1.0, 1.0]); s.anchor('beansAt', () => root.visible && [XS[1] - 0.5, 0.78, 1.2]); s.anchor('better', () => root.visible && [XS[1] + 0.6, 1.2, 1.0]);
  return {
    root, renew,
    update(dt, t) {
      const [i, f] = now(), grow = ramp(f, 0.03, 0.72), cut = ramp(f, 0.9, 0.97); let a = 0, b = 0; for (const side of [0, 1]) { const d = data[side][i], good = clamp(d.grain / 8.4, 0.25, 1); for (const [x, z, w, k] of SEAT) { const sway = 0.04 * Math.sin(t * 1.4 + w + x); E.set(sway, w, sway); Q.setFromEuler(E); const h = grow * (1 - cut) * k; if (d.bean) pulse.turn(b++, XS[side] + x, 0.56, z - 0.3, Math.max(0.001, h * 1.45), Q); else { corn.turn(a, XS[side] + x, 0.56, z - 0.3, Math.max(0.001, h * lerp(0.7, 1.6, clamp((good - 0.4) / 0.45, 0, 1))), Q); corn.tint(a++, col.copy(white).lerp(pale, (1 - ramp(good, 0.35, 0.8)) * 0.75)); } } const got = f > 0.9 || p.year >= 6 ? d.grain : i ? data[side][i - 1].grain : 0; sacks[side].forEach((m, j) => { const full = clamp(got - j, 0, 1); m.visible = full > 0.04; m.scale.setScalar(0.55 + 0.45 * full); }); const n = Math.round(clamp((d.have + (d.bean ? d.air * f * 0.6 : 0)) * (1 - 0.72 * grow * (d.bean ? 0 : 1)) / 1.4, 4, DN)); DT.forEach(([x, y], j) => dots.at(side * DN + j, XS[side] + x + 0.01 * Math.sin(t + j), y, 1.815, j < n ? 1 : 0)); } corn.show(a).done(); pulse.show(b).done(); dots.done();
      if ((clock += dt) < 0.12) return; clock = 0; const [A, B] = [data[0][i], data[1][i]], sum = (q, k) => data[q].slice(0, p.year >= 6 ? 6 : i + (f > 0.95 ? 1 : 0)).reduce((x, y) => x + (y.bean === k ? y.grain : 0), 0); s.read('a', `Year ${i + 1}: maize on the left, ${B.bean ? 'beans' : 'maize'} on the right`); s.read('b', `Maize ${fmt(A.grain, 1)} t against ${B.bean ? `${fmt(B.grain, 1)} t of beans` : `${fmt(B.grain, 1)} t of maize`} per hectare`); s.read('c', B.bean ? `Beans take ${B.air} kg of nitrogen out of the air` : `After beans: ${fmt((B.grain / A.grain - 1) * 100, 0)} % more maize`); void sum;
    },
    chart(ctx, w, h, c) {
      const thin = w < 520, x0 = thin ? 42 : 70, W = w - x0 - (thin ? 142 : 170), H = h - 40, my = (v) => 12 + H * (1 - v / 9), bw = W / 6; ctx.strokeStyle = c.rule; for (const v of [0, 3, 6, 9]) { ctx.beginPath(); ctx.moveTo(x0, my(v)); ctx.lineTo(x0 + W, my(v)); ctx.stroke(); label(ctx, `${v} t`, x0 - 8, my(v) + 4, { color: c.muted, size: 10, align: 'right' }); }
      const done = p.year; for (let i = 0; i < 6; i++) { const on = done >= i + 0.9; [0, 1].forEach((side) => { const d = data[side][i], x = x0 + bw * i + bw * (side ? 0.52 : 0.14); ctx.globalAlpha = on ? 1 : 0.22; ctx.fillStyle = d.bean ? c.good : side ? c.accent : c.muted; if (d.bean) { ctx.fillStyle = c.warn; } ctx.fillRect(x, my(d.grain), bw * 0.34, my(0) - my(d.grain)); ctx.globalAlpha = 1; }); label(ctx, thin ? `${i + 1}` : `year ${i + 1}`, x0 + bw * (i + 0.5), h - 10, { color: c.muted, size: 10.5, align: 'center' }); }
      [['maize after maize', c.muted], ['maize after beans', c.accent], ['beans', c.warn]].forEach(([t, col2], i) => { ctx.fillStyle = col2; ctx.fillRect(x0 + W + 16, 22 + i * 22, 11, 11); label(ctx, t, x0 + W + 33, 32 + i * 22, { color: c.ink, size: 11 }); });
    },
  };
}
