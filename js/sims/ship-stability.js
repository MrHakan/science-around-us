// A cut-open ship that leans in the sea. At every angle the real underwater shape of the hull is found, its middle is
// where the water pushes, and the ship rolls as these forces tell it. Loose water on the car deck runs to the low side.
import { fmt, clamp, plot, label } from '../kit.js';
import { car } from '../sim/props.js';

const G = 9.81, RHO = 1.025, LEN = 100, DEPTH = 12, DRAFT = 6, KG0 = 6, DECK = 7, U = 0.2, WL = 2.0, DEG = Math.PI / 180, FAST = 3; // metres and tonnes; one unit = 5 metres; time runs three times faster
const box = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// The part of a polygon below the line n·p = c, its area and its middle.
function below(poly, nx, ny, c) { const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], u = nx * a[0] + ny * a[1] - c, v = nx * b[0] + ny * b[1] - c; if (u <= 0) o.push(a); if ((u < 0 && v > 0) || (u > 0 && v < 0)) { const t = u / (u - v); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } } return o; }
function middle(p) { let A = 0, x = 0, y = 0; for (let i = 0; i < p.length; i++) { const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], k = a * d - c * b; A += k; x += (a + c) * k; y += (b + d) * k; } A /= 2; return Math.abs(A) > 1e-9 ? { A: Math.abs(A), x: x / (6 * A), y: y / (6 * A) } : { A: 0, x: 0, y: 0 }; }
function fill(poly, area, th) { // level surface that leaves this area below it, in a frame that leans by th
  const nx = -Math.sin(th), ny = Math.cos(th); let lo = Infinity, hi = -Infinity; for (const [x, y] of poly) { const d = nx * x + ny * y; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  for (let k = 0; k < 34; k++) { const m = (lo + hi) / 2; if (middle(below(poly, nx, ny, m)).A < area) lo = m; else hi = m; } const c = (lo + hi) / 2, sub = below(poly, nx, ny, c); return { c, sub, ...middle(sub) };
}
// The whole ship at one angle: B, G, the loose water and the lever between weight and push (positive: turns back).
function state(q, th) {
  const own = q.beam * DRAFT, kg = (KG0 + q.cargo) / 2, n = q.walls ? 3 : 1, w = q.beam - 1, pools = []; let gx = 0, gy = kg * own, all = own; if (q.flood > 0) for (let i = 0; i < n; i++) { const x0 = -w / 2 + (i * w) / n, f = fill(box(x0, x0 + w / n, DECK, DEPTH), (q.flood / 100) * (w / n), th); pools.push(f.sub); gx += f.x * f.A; gy += f.y * f.A; all += f.A; }
  const g = [gx / all, gy / all], b = fill(box(-q.beam / 2, q.beam / 2, 0, DEPTH), Math.min(all, q.beam * DEPTH * 0.999), th), gz = Math.cos(th) * (b.x - g[0]) + Math.sin(th) * (b.y - g[1]); return { g, b: [b.x, b.y], c: b.c, gz, pools, mass: all };
}

export default {
  id: 'ship-stability',
  label: 'A ship cut open across the middle, floating in the sea, with arrows for its weight and the push of the water',
  mood: 'sky',
  shadow: 0,
  views: {
    home: { from: [2.5, 3.9, 10.4], at: [0, 2.25, -0.6] },
    storm: { from: [4.4, 4.4, 11], at: [0.1, 2.5, -1] },
    face: { from: [0.4, 2.3, 8], at: [0, 1.95, 0] },
    deck: { from: [1.4, 3.6, 8.4], at: [0, 2.15, -0.4] },
  },
  params: {
    mode: { label: 'Show', value: 'lean', options: [{ value: 'lean', label: 'Lean the ship', view: 'home' }, { value: 'storm', label: 'Storm', view: 'storm' }, { value: 'water', label: 'Water on the car deck', view: 'deck' }] },
    heel: { label: 'Lean', min: 0, max: 60, step: 1, value: 20, unit: '°', digits: 0, when: (p) => p.mode === 'lean' },
    waves: { label: 'Height of the waves', min: 0, max: 8, step: 0.5, value: 4, unit: 'm', digits: 1, when: (p) => p.mode === 'storm' },
    cargo: { label: 'Height of the cargo', min: 4, max: 14.5, step: 0.5, value: 8, unit: 'm', digits: 1, when: (p) => p.mode !== 'water' },
    beam: { label: 'Width of the ship', min: 14, max: 26, step: 1, value: 20, unit: 'm', digits: 0, when: (p) => p.mode !== 'water' },
    flood: { label: 'Water on the deck', min: 0, max: 150, step: 10, value: 40, unit: 'cm', digits: 0, when: (p) => p.mode === 'water' },
    walls: { label: 'Walls on the deck', value: false, when: (p) => p.mode === 'water' },
  },
  actions: { go: { label: 'Let the ship go', primary: true }, gust: 'Gust of wind', calm: 'Set it upright' },
  readouts: { a: 'Lean', b: 'Righting lever', c: 'What happens' },
  notes: {
    weight: { title: 'Centre of gravity', text: 'The balance point of ship and cargo together. The whole weight acts as if it hung here.' },
    push: { title: 'Centre of buoyancy', text: 'The middle of the part under water. When the ship leans, this point moves towards the low side.' },
    pool: { title: 'It always runs downhill', text: 'Loose water flows to the low side and pulls it down still further.' },
    crest: { title: 'A slope of water', text: 'A wave tilts the ship because the water itself is tilted.' },
  },
  anchors: ['lever', 'cargo', 'hull', 'bridge', 'low', 'high'],
  chart: { height: 130, label: 'Righting lever at every angle, or the rolling of the ship against time' },

  build(s) {
    const { p } = s, { THREE } = s, L = 6.2, ship = s.group(), hull = s.group(), front = s.group(), inbox = (w, h, d, c, x, y, z, r = 0.01) => s.box(w * U, h * U, d, c, { at: [x * U, y * U, z], r }); s.add(ship); s.add(front); ship.add(hull); const mid = -L / 2;
    // The hull is built for a width of 20 metres and stretched sideways for others.
    hull.add(inbox(20, 0.4, L, 'red', 0, 0.2, mid), inbox(20, 0.25, L, 'steel', 0, 1.5, mid)); for (const k of [-1, 1]) hull.add(inbox(0.4, 6.4, L, 'red', k * 9.8, 3.2, mid), inbox(0.4, 5.6, L, 'ink', k * 9.8, 9.2, mid), inbox(5.2, 0.3, L, 'steel', k * 7.4, 11.9, mid), inbox(0.12, 1.1, L, 'white', k * 9.8, 12.6, mid), inbox(3.6, 3, 1.2, 'iron', k * 7.4, 3.2, -4.8, 0.03)); hull.add(inbox(19.4, 11.6, 0.06, 'sand', 0, 6, -L + 0.05));
    for (let i = -3; i <= 3; i++) hull.add(inbox(0.15, 1.3, L, 'steel', i * 2.8, 0.85, mid)); hull.add(inbox(15, 5.4, 1.3, 'white', 0, 14.8, -5.3, 0.03), inbox(18, 2.6, 0.9, 'white', 0, 18.7, -5.3, 0.03), inbox(16.6, 1.1, 0.03, 'ink', 0, 18.9, -4.84), inbox(2.6, 4, 0.6, 'orange', 0, 21.6, -5.6, 0.05)); for (let i = -3; i <= 3; i++) for (const y of [13.6, 15.9]) hull.add(inbox(1.1, 1, 0.03, 'ink', i * 2, y, -4.64));
    const cargo = s.group(), paints = ['blue', 'orange', 'green', 'yellow', 'red', 'teal']; for (let z = 0; z < 4; z++) for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) cargo.add(inbox(2.55, 2.42, 0.95, paints[(z * 5 + x * 2 + y * 3) % 6], (x - 1) * 2.7, (y - 0.5) * 2.5, -0.55 - z * 1.0, 0.02)); ship.add(cargo);
    const garage = s.group(), cars = []; garage.add(inbox(19.4, 0.25, L - 0.1, 'grey', 0, DECK - 0.12, mid)); for (let i = 0; i < 3; i++) for (let z = 0; z < 2; z++) { const c = car(s, { l: 0.92, name: ['blue', 'yellow', 'white', 'green', 'red', 'orange'][i * 2 + z] }); c.rotation.y = Math.PI / 2; c.position.set((i - 1) * 6 * U, DECK * U, -1.0 - z * 1.7); garage.add(c); cars.push([c, (i - 1) * 6]); } const parts = [-1, 1].map((k) => inbox(0.25, 4.8, L - 0.1, 'white', (k * 19) / 6, DECK + 2.4, mid)); garage.add(...parts); ship.add(garage);
    // Prisms of water: a polygon in the cut plane, drawn out along the ship.
    const water = (tris, opacity, name) => { const g = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(new Float32Array(tris * 9), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(tris * 9), 3)); const m = s.mesh(g, name, { opacity, side: 'double', cast: false, rough: 0.25 }); m.frustumCulled = false; let n = 0; return { m, begin() { n = 0; }, tri(p1, p2, p3) { if (n >= tris) return; a.array.set([...p1, ...p2, ...p3], n * 9); n++; }, quad(p1, p2, p3, p4) { this.tri(p1, p2, p3); this.tri(p1, p3, p4); }, end() { m.material.visible = n > 0; g.setDrawRange(0, n * 3); a.needsUpdate = true; g.computeVertexNormals(); } }; };
    const sea = water(1900, 0.6, 'deep'), pools = water(80, 0.8, 'water'); s.add(sea.m); ship.add(pools.m);
    const ball = (c) => s.group(s.ball(0.1, c), s.ring(0.13, 0.018, 'white')), gBall = ball('hot'), bBall = ball('accent'), down = s.arrow('hot', { r: 0.045 }), up = s.arrow('accent', { r: 0.045 }), bar = s.box(1, 0.1, 0.1, 'good', { cast: false }), bad = s.box(1, 0.1, 0.1, 'bad', { cast: false }), lines = [0, 1].map(() => s.box(0.012, 3.4, 0.012, 'muted', { cast: false })); front.add(gBall, bBall, down, up, bar, bad, ...lines); front.position.z = 0.32;
    let th = 0, om = 0, T = 0, held = true, clock = 1, gone = 0, now = { G: [0, 0], B: [0, 0], gz: 0, pools: [] }, log = [], curveKey = '', table = [], arrive = 0, wind = 0; const show = () => p.mode !== 'storm', setup = () => ({ beam: p.mode === 'water' ? 20 : p.beam, cargo: p.mode === 'water' ? 8 : p.cargo, flood: p.mode === 'water' ? arrive : 0, walls: p.walls });
    const tag = s.label('', () => Math.abs(now.gz) > 0.04 && show() && [(now.G[0] + now.B[0]) / 2, WL + 1.98, 0.32], { side: 'top' }); s.label('weight', () => show() && [now.G[0], now.G[1] - 1.05, 0.32], { side: 'left', tone: 'hot' }); s.label('push of the water', () => show() && [now.B[0], now.B[1] + 1.0, 0.32], { side: 'right', tone: 'accent' }); s.label('three times faster than real', () => !held && [0, WL - 1.95, 0.1], { side: 'bottom', plain: true });
    const comp = () => (p.mode === 'storm' ? [[p.waves * 0.3, 165, 0], [p.waves * 0.18, 110, 1.3], [p.waves * 0.1, 58, 0.4]] : p.mode === 'water' ? [[0.22, 60, 0]] : [[0.05, 40, 0]]), eta = (x) => comp().reduce((y, [a, l, f]) => { const k = (2 * Math.PI) / l; return y + a * Math.sin(k * x - Math.sqrt(G * k) * T + f); }, 0);
    const start = () => { om = 0; gone = 0; log = []; if (p.mode === 'lean') { held = true; th = p.heel * DEG; } else { held = false; th = 0; arrive = p.mode === 'water' ? 0 : arrive; } }, place = (x, y, a) => [Math.cos(-a) * x * U - Math.sin(-a) * y * U, Math.sin(-a) * x * U + Math.cos(-a) * y * U];
    const world = ([x, y]) => { const q = place(x, y, th); return [ship.position.x + q[0], ship.position.y + q[1]]; }, dry = () => { const q = p.mode === 'water' ? { beam: 20, cargo: 8, flood: p.flood, walls: p.walls } : setup(), k = JSON.stringify(q); if (k !== curveKey) { curveKey = k; table = Array.from({ length: 46 }, (_, i) => [i * 2, state(q, i * 2 * DEG).gz]); } return table; };
    s.anchor('weight', () => show() && [now.G[0], now.G[1], 0.45]); s.anchor('push', () => p.mode === 'lean' && [now.B[0], now.B[1], 0.45]); s.anchor('lever', () => show() && [(now.G[0] + now.B[0]) / 2, WL + 1.78, 0.4]); s.anchor('pool', () => p.mode === 'water' && heap && [...world(heap), 0.1]); s.anchor('crest', () => p.mode === 'storm' && [-3.6, WL + eta(-18) * U, 0.05]); s.anchor('cargo', () => p.mode !== 'water' && [...world([3, p.cargo + 1.5]), 0.05]); s.anchor('hull', () => [...world([-setup().beam / 2, 3]), 0.05]); s.anchor('bridge', () => [...world([4, 18.8]), -4.8]); const lee = () => (th < -0.02 ? -1 : 1); s.anchor('low', () => [...world([(lee() * setup().beam) / 2, 10.5]), 0.05]); s.anchor('high', () => [...world([(-lee() * setup().beam) / 2, 10.5]), 0.05]); let heap = null;
    function drawSea(hullPoly) { const W = 9, N = 210, D = 4, Z = L + 1.6, dx = (2 * W) / N; sea.begin(); const col = [], xs = hullPoly.flatMap((c) => [c[0] - 0.002, c[0] + 0.002]).filter((x) => Math.abs(x) < W); for (let i = 0; i <= N; i++) xs.push(-W + i * dx); xs.sort((a, b) => a - b); for (const x of xs) { const top = WL + eta(x / U) * U; let lo = Infinity, hi = -Infinity; for (let j = 0; j < 4; j++) { const a = hullPoly[j], b = hullPoly[(j + 1) % 4]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const y = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); lo = Math.min(lo, y); hi = Math.max(hi, y); } } col.push([x, top, lo, hi]); }
      for (let i = 0; i < col.length - 1; i++) { const a = col[i], b = col[i + 1], f = WL - D, wet = (c) => Math.max(f, Math.min(c[1], c[2])); sea.quad([a[0], f, 0], [b[0], f, 0], [b[0], wet(b), 0], [a[0], wet(a), 0]); const over = a[3] < a[1] && b[3] < b[1] && a[2] < Infinity && b[2] < Infinity; if (over) sea.quad([a[0], a[3], 0], [b[0], b[3], 0], [b[0], b[1], 0], [a[0], a[1], 0]); const free = (c) => c[2] >= c[1] || c[3] <= c[1]; if (free(a) || free(b)) sea.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -L], [a[0], a[1], -L]); sea.quad([a[0], a[1], -L], [b[0], b[1], -L], [b[0], b[1], -Z], [a[0], a[1], -Z]); } sea.end(); }
    const reset = () => start(); start();
    return {
      on: { mode(v) { garage.visible = v === 'water'; cargo.visible = v !== 'water'; start(); }, heel: () => { if (p.mode === 'lean') start(); }, walls: () => { if (p.mode === 'water') start(); }, cargo: () => { if (gone) start(); }, beam: () => { if (gone) start(); }, waves: () => { if (gone) start(); }, flood: () => { if (gone) start(); } },
      act: { go() { if (p.mode === 'lean') { start(); held = false; } else start(); }, gust() { if (gone) reset(); held = false; wind = 1.6; }, calm() { if (p.mode === 'lean') s.set('heel', 0); start(); } },
      update(dt) {
        const h = Math.min(0.1, dt) * FAST; T += h; if (p.mode === 'water') arrive += clamp(p.flood - arrive, -30 * h, 12 * h); const q = setup(), grav = 0.41 * q.beam * Math.sqrt(G) / Math.PI, slope = () => -Math.atan((eta(q.beam / 3) - eta(-q.beam / 3)) / (q.beam / 1.5)); let al = slope(), st = null; wind = Math.max(0, wind - h);
        if (!held) { const n = Math.max(1, Math.ceil(h / 0.06)), d = h / n; for (let i = 0; i < n; i++) { st = state(q, clamp(th - al, -1.75, 1.75)); om += (-(G * st.gz) / grav ** 2 - 0.09 * om - 0.35 * om * Math.abs(om) + (wind > 0 ? 0.045 : 0)) * d; th += om * d; if (Math.abs(th) > 1.62) { th = Math.sign(th) * 1.62; om = 0; } } }
        st = state(q, clamp(th - al, -1.75, 1.75)); if (Math.abs(th) > 1.1 && !held) gone += dt; else gone = 0; if (gone > 5) start(); now.pools = st.pools;
        const ox = -DRAFT * Math.sin(th) * U; ship.position.set(ox, WL + eta(0) * U + (-st.c * U - Math.sin(al) * ox) / Math.cos(al), 0); ship.rotation.z = -th; hull.scale.x = q.beam / 20; cargo.position.y = q.cargo * U; const corners = box(-q.beam / 2, q.beam / 2, 0, DEPTH).map(world); drawSea(corners); now.G = world(st.g); now.B = world(st.b); now.gz = (now.B[0] - now.G[0]) / U * (Math.abs(th) < 0.004 ? 0 : Math.sign(th));
        pools.begin(); heap = null; for (const poly of st.pools) { const f = poly.map(([x, y]) => [x * U, y * U]); for (let i = 1; i < f.length - 1; i++) pools.tri([...f[0], 0.02], [...f[i], 0.02], [...f[i + 1], 0.02]); f.forEach((a, i) => { const b = f[(i + 1) % f.length]; pools.quad([...a, 0.02], [...b, 0.02], [...b, -L + 0.1], [...a, -L + 0.1]); }); const m = middle(poly); if (m.A > 0.3) heap = !heap || m.x * Math.sign(th || 1) > heap[0] * Math.sign(th || 1) ? [m.x, m.y] : heap; } pools.end(); for (const o of parts) o.visible = p.walls; cars.forEach(([c, x]) => { const slip = Math.abs(th) > 0.42 ? clamp((Math.abs(th) - 0.42) * 14, 0, 2.6) * Math.sign(th) : 0; c.position.x = (x + slip) * U; });
        const see = show(); front.visible = see; gBall.position.set(now.G[0], now.G[1], 0); bBall.position.set(now.B[0], now.B[1], 0); down.set([now.G[0], now.G[1], 0], [now.G[0], now.G[1] - 1.1, 0]); up.set([now.B[0], now.B[1], 0], [now.B[0], now.B[1] + 1.1, 0]); const w = Math.abs(now.G[0] - now.B[0]), good = now.gz > 0; bar.visible = good && w > 0.02; bad.visible = !good && w > 0.02; for (const o of [bar, bad]) { o.scale.x = Math.max(0.001, w); o.position.set((now.G[0] + now.B[0]) / 2, WL + 1.78, 0); } lines[0].position.set(now.G[0], WL + 0.2, 0); lines[1].position.set(now.B[0], WL + 0.2, 0); for (const o of lines) o.visible = w > 0.02;
        if (!log.length || T - log.at(-1)[0] > 0.2) { log.push([T, th / DEG]); if (log.length > 420) log.shift(); } if ((clock += dt) < 0.1) return; clock = 0; dry(); tag.set(`${good ? 'turns it back' : 'tips it over'}: ${fmt(Math.abs(now.gz), 2)} m`); const deg = Math.abs(th) / DEG;
        s.read('a', `${fmt(deg)}°`); s.read('b', `${now.gz < -0.005 ? '−' : ''}${fmt(Math.abs(now.gz), 2)} m`); const gm = table[1][1] / Math.sin(2 * DEG); s.read('c', deg > 62 ? 'The ship capsizes' : held ? (deg < 0.5 ? (gm > 0 ? 'Upright and at rest' : 'It will not stay upright') : good ? 'Held here. The forces want to turn it back' : 'Held here. The forces want to tip it over') : gm > 0.15 ? `Rolls to and fro, once in about ${fmt((2 * 0.41 * q.beam) / Math.sqrt(gm))} seconds` : gm > 0 ? 'Barely stable: it rolls very slowly' : 'It cannot float upright: it leans over');
      },
      chart(ctx, w, h, c) {
        if (p.mode === 'storm') { const X1 = Math.max(60, T), X0 = X1 - 60; const { my } = plot(ctx, { x: 48, y: 10, w: w - 62, h: h - 32, c, grid: 2, xmin: X0, xmax: X1, ymin: -60, ymax: 60, series: [{ data: log.filter((d) => d[0] >= X0).map((d) => [d[0], clamp(d[1], -60, 60)]), color: c.accent, width: 2.6 }] }); label(ctx, '60°', 42, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 42, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'rolling, last 60 seconds of ship time →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); return; }
        const t = dry(), top = Math.max(0.6, ...t.map((d) => Math.abs(d[1]))) * 1.15, deg = clamp(Math.abs(th) / DEG, 0, 90), { mx, my } = plot(ctx, { x: 48, y: 10, w: w - 62, h: h - 32, c, grid: 2, xmin: 0, xmax: 90, ymin: -top, ymax: top, series: [{ data: t, color: c.good, width: 2.8 }] }); label(ctx, `${fmt(top, 1)} m`, 42, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 42, my(0) + 4, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'lean, 0 to 90° →', w - 14, h - 6, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'turns back', 56, 24, { color: c.good, size: 12 }); label(ctx, 'tips over', 56, h - 30, { color: c.bad, size: 12 });
        const i = Math.min(44, Math.floor(deg / 2)), y = t[i][1] + ((deg - t[i][0]) / 2) * (t[i + 1][1] - t[i][1]); ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(mx(deg), my(y), 5, 0, 7); ctx.fill();
      },
    };
  },
};
