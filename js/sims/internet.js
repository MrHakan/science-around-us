// How a message crosses the world. A small network of routers that pass on a picture in pieces, the ways to another
// continent drawn to scale (cable on the sea floor or satellite), a cable cut open, and the store of a video player.
import { fmt, clamp, lerp, plot, label } from '../kit.js';
import { globe, phone, satellite, starfield, house, tree } from '../sim/props.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180, EARTH = 6371;
const own = (s) => { const root = s.add(s.group()); return { root, on: (f) => () => root.visible && f(), take: (o, x, y, z) => { if (x !== undefined) o.position.set(x, y, z); root.add(o.mesh || o); return o; } }; };
const SLACK = 1.12; // a real cable is about a tenth longer than a line through the points below: it is laid with slack and round shallows
const GLASS = 2.0e5, SPACE = 3.0e5; // kilometres a second: light in a glass fibre and light in space

export default {
  id: 'internet',
  label: 'A phone sends a picture in coloured pieces through a web of routers and cables to a computer on the other side',
  mood: 'night',
  shadow: 7,
  views: {
    home: { from: [0.2, 5.6, 10.6], at: [0, 0.9, 0] },
    net: { from: [0.2, 5.6, 10.6], at: [0, 0.9, 0] },
    routers: { from: [0.4, 3.0, 5.0], at: [0.1, 0.3, -0.1] },
    goal: { from: [2.6, 2.6, 5.4], at: [3.5, 1.1, 0] },
    cable: { from: [0, 1.6, 7.6], at: [0, 0.15, 0] },
    orbit: { from: [3.6, 2.4, 25], at: [4.3, 0.4, 0] },
    inside: { from: [0.6, 3.6, 9.0], at: [0.1, 0.9, 0] },
    fibres: { from: [3.4, 2.2, 4.0], at: [2.4, 1.0, 0] },
    video: { from: [0.1, 3.0, 9.6], at: [-0.1, 2.0, 0] },
    store: { from: [-1.4, 2.6, 5.6], at: [-0.7, 1.7, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'net', options: [{ value: 'net', label: 'A picture in pieces' }, { value: 'cable', label: 'To another continent' }, { value: 'inside', label: 'A sea cable cut open' }, { value: 'video', label: 'A film on your phone' }] },
    cut: { label: 'Cables cut', value: '0', options: [{ value: '0', label: 'None' }, { value: '1', label: 'One' }, { value: '2', label: 'Two' }], when: (p) => p.mode === 'net' },
    loss: { label: 'Pieces lost on the way', min: 0, max: 30, step: 5, value: 0, unit: 'in 100', digits: 0, when: (p) => p.mode === 'net' },
    goal: { label: 'From London to', value: 'ny', options: [{ value: 'ny', label: 'New York' }, { value: 'cape', label: 'Cape Town' }, { value: 'sing', label: 'Singapore' }], when: (p) => p.mode === 'cable' },
    by: { label: 'By', value: 'sea', options: [{ value: 'sea', label: 'Sea cable', view: 'cable' }, { value: 'geo', label: 'High satellite', view: 'orbit' }, { value: 'low', label: 'Low satellites', view: 'cable' }], when: (p) => p.mode === 'cable' },
    pairs: { label: 'Pairs of glass fibres', min: 2, max: 24, step: 2, value: 12, digits: 0, when: (p) => p.mode === 'inside' },
    shore: { label: 'Near the shore: armoured', value: false, when: (p) => p.mode === 'inside' },
    line: { label: 'Your line delivers', min: 1, max: 25, step: 1, value: 8, unit: 'Mbit/s', digits: 0, when: (p) => p.mode === 'video' },
    film: { label: 'Picture quality', value: 'hd', options: [{ value: 'small', label: 'Small' }, { value: 'hd', label: 'Full HD' }, { value: 'uhd', label: '4K' }], when: (p) => p.mode === 'video' },
    gaps: { label: 'The line has gaps', value: false, when: (p) => p.mode === 'video' },
    smart: { label: 'The player lowers the quality', value: false, when: (p) => p.mode === 'video' },
  },
  actions: { send: { label: 'Send the picture', primary: true }, play: 'Start the film', again: 'Start again' },
  readouts: {
    a: { net: 'Pieces arrived', cable: 'Length of the way', inside: 'The cable is', video: 'The line delivers' },
    b: { net: 'Way through the net', cable: 'There and back takes', inside: 'Light runs in', video: 'The film needs' },
    c: { net: 'Lost and sent again', cable: 'Of that, up and down', inside: 'It can carry', video: 'In store' },
    d: { net: 'Time since the start', cable: 'In a phone call', inside: 'Enough at once for', video: 'On the screen' },
  },
  notes: {
    phone: { title: 'Your phone', text: 'It cuts the picture into 24 pieces and writes the address and a number on each.' },
    router: { title: 'A router', text: 'It reads the address on a piece, looks up the best next cable, and passes the piece on.' },
    server: { title: 'The other side', text: 'It puts the pieces in order by their numbers and asks again for those that are missing.' },
    pulse: { title: 'A flash of light', text: 'Drawn forty times slower than in life, on every way the same.' },
    far: { title: 'A satellite that stands still', text: 'Only at 36,000 kilometres does a satellite circle as slowly as the Earth turns.' },
    coin: { title: 'For comparison', text: 'A one-euro coin, 23 millimetres across.' },
    glass: { title: 'Fibres like hairs', text: 'The light stays inside the glass. One fibre leads there, another one back.' },
    stock: { title: 'The store', text: 'Each block is one second of film that has arrived but has not been shown yet.' },
    screen: { title: 'The screen', text: 'It takes one block a second. If there is none, the picture stops.' },
  },
  anchors: ['middle', 'cutspot', 'tray', 'shoreEnd', 'copper', 'steel', 'coat', 'pipe', 'bottom'],
  chart: { height: 150, label: 'When each piece was sent and arrived, how long each way takes, or how full the store is' },

  build(s) {
    const { p } = s, scenes = { net: network(s), cable: ocean(s), inside: cutaway(s), video: player(s) };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; } },
      act: {
        send() { if (p.mode !== 'net') s.set('mode', 'net'); scenes.net.start(); },
        play() { if (p.mode !== 'video') s.set('mode', 'video'); scenes.video.start(); },
        again() { for (const [k, v] of Object.entries({ cut: '0', loss: 0, goal: 'ny', by: 'sea', pairs: 12, shore: false, line: 8, film: 'hd', gaps: false, smart: false })) s.set(k, v); for (const m of Object.values(scenes)) m.start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
      chart(ctx, w, h, c) { scenes[p.mode].chart(ctx, w, h, c); },
    };
  },
};

// ---------- a web of routers ----------

// One unit is 400 km of cable, so 2 thousandths of a second. Everything runs 200 times slower than in life.
const SLOW = 200, UNIT_MS = 2, HOP_MS = 0.3; // a router needs a fraction of a millisecond to pass a piece on (chosen)
const COLS = 6, ROWS = 4, N = COLS * ROWS, GAP_MS = 1.2; // 24 pieces of 1,500 bytes; on a line of 10 megabits a second one leaves every 1.2 ms
const NODES = [[-4.0, 0.7], [-2.7, 0.2], [-1.3, -1.6], [-1.4, 1.5], [-0.1, -0.2], [0.4, -2.2], [0.5, 1.9], [1.5, -1.0], [1.7, 0.8], [2.9, 0.0], [4.0, 0.7]];
const LINKS = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [2, 5], [4, 7], [4, 8], [5, 7], [3, 6], [6, 8], [7, 8], [7, 9], [8, 9], [9, 10]];
const LAST = NODES.length - 1, reach = ([a, b]) => Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
/** For every node the next node on the fastest way to the goal, without the cables in `dead`. Dijkstra's rule, backwards from the goal. */
function routes(dead) {
  const far = NODES.map(() => Infinity), next = NODES.map(() => -1), open = new Set(NODES.keys()); far[LAST] = 0;
  while (open.size) { let u = -1; for (const i of open) if (u < 0 || far[i] < far[u]) u = i; open.delete(u); if (far[u] === Infinity) break;
    LINKS.forEach((l, k) => { if (dead.includes(k) || !l.includes(u)) return; const v = l[0] === u ? l[1] : l[0], d = far[u] + reach(l) * UNIT_MS + HOP_MS; if (d < far[v]) { far[v] = d; next[v] = u; } }); }
  return { far, next };
}
const wayOf = (next) => { const w = [0]; while (w.at(-1) !== LAST && w.length < 20) w.push(next[w.at(-1)]); return w; };
const linkOf = (a, b) => LINKS.findIndex((l) => l.includes(a) && l.includes(b));
/** The cable in the middle of the way that is in use is the one that gets cut. */
const middleOf = (dead) => { const w = wayOf(routes(dead).next), k = Math.max(1, Math.floor(w.length / 2) - 1); return linkOf(w[k], w[k + 1]); };
const CUTS = [middleOf([])]; CUTS.push(middleOf(CUTS));

/** The picture that travels: a sailing boat at sunset, painted piece by piece; pieces that are not there stay empty. */
function paintTiles(ctx, W, H, has, frame) {
  ctx.fillStyle = '#232a36'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < N; i++) { const cx = i % COLS, cy = Math.floor(i / COLS), w = W / COLS, h = H / ROWS; if (!has(i)) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(cx * w, cy * h, w, h); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, '#3d6ea8'); g.addColorStop(1, '#f3b56b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.62);
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(W * 0.76, H * 0.46, H * 0.11, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1f5f7a'; ctx.fillRect(0, H * 0.62, W, H * 0.38); ctx.fillStyle = '#2f7f97'; for (let k = 0; k < 7; k++) ctx.fillRect((k * 53) % W, H * (0.68 + 0.045 * k), W * 0.16, 3);
    ctx.fillStyle = '#7b3b26'; ctx.beginPath(); ctx.moveTo(W * 0.24, H * 0.64); ctx.lineTo(W * 0.62, H * 0.64); ctx.lineTo(W * 0.55, H * 0.76); ctx.lineTo(W * 0.3, H * 0.76); ctx.fill();
    ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(W * 0.44, H * 0.1); ctx.lineTo(W * 0.44, H * 0.6); ctx.lineTo(W * 0.63, H * 0.6); ctx.fill(); ctx.fillStyle = '#d9533c'; ctx.beginPath(); ctx.moveTo(W * 0.42, H * 0.18); ctx.lineTo(W * 0.42, H * 0.6); ctx.lineTo(W * 0.27, H * 0.6); ctx.fill();
    ctx.restore(); }
  if (frame) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; for (let i = 1; i < COLS; i++) { ctx.beginPath(); ctx.moveTo((i * W) / COLS, 0); ctx.lineTo((i * W) / COLS, H); ctx.stroke(); } for (let i = 1; i < ROWS; i++) { ctx.beginPath(); ctx.moveTo(0, (i * H) / ROWS); ctx.lineTo(W, (i * H) / ROWS); ctx.stroke(); } }
}

function network(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(5), Y = 0.16;
  take(s.disc(7.5, '#31473a', { rough: 1, tex: 'grass', texSize: 2 }), 0, 0, 0);
  for (const [x, z, k] of [[-3.2, -2.0, 1], [3.4, -2.3, 2], [-0.4, 3.0, 3], [2.6, 2.6, 4], [-2.9, 2.6, 5], [-0.3, -3.4, 6], [-5.0, -1.3, 7], [5.2, -0.9, 8]]) take(tree(s, { h: 0.7 + 0.1 * (k % 3), kind: k % 2 ? 'pine' : 'round', seed: k }), x, 0, z);
  for (const [x, z, a] of [[-2.1, -2.6, 0.4], [1.0, 3.0, -0.5], [2.3, -2.4, 0.2]]) { const h = take(house(s, { w: 0.6, h: 0.42, d: 0.5 }), x, 0, z); h.rotation.y = a; }
  // Cables. The two that can be cut are made of two halves with a gap between them.
  const P = (i) => new THREE.Vector3(NODES[i][0], Y - 0.06, NODES[i][1]), wires = LINKS.map(([a, b], k) => {
    const A = P(a), B = P(b), g = s.group(), piece = (u, v) => s.tube([A.clone().lerp(B, u), A.clone().lerp(B, (u + v) / 2).add(new THREE.Vector3(0, 0.015, 0)), A.clone().lerp(B, v)], 0.03, '#5c6b7d', { cast: false });
    const n = CUTS.indexOf(k); if (n >= 0) { const mid = piece(0.42, 0.58); g.add(piece(0, 0.42), mid, piece(0.58, 1)); g.mid = mid; } else g.add(piece(0, 1)); take(g); return g; });
  for (let i = 1; i < LAST; i++) { take(s.box(0.46, 0.05, 0.36, 'concrete', { r: 0.01 }), NODES[i][0], 0.025, NODES[i][1]); take(s.box(0.4, 0.15, 0.3, '#2c333d', { r: 0.02, rough: 0.5 }), NODES[i][0], 0.125, NODES[i][1]); }
  const lamps = take(s.many('ball', (LAST - 1) * 3, 'good', { r: 0.022, glow: 0.8, cast: false }));
  const mobile = take(phone(s, { h: 1.0 }), NODES[0][0], 0.02, NODES[0][1] - 0.1); mobile.rotation.set(-0.2, 0.25, 0);
  const rack = take(s.group(s.box(0.7, 1.1, 0.5, '#2a3038', { at: [0, 0.55, 0], r: 0.02 }), ...[0.2, 0.4, 0.6, 0.8, 1.0].map((y) => s.box(0.6, 0.12, 0.03, '#46505d', { at: [0, y, 0.25], r: 0.01 }))), NODES[LAST][0], 0, NODES[LAST][1] - 0.1); rack.rotation.y = -0.2;
  // Two boards: the picture as it leaves and as it arrives.
  const board = (x, z, turn) => { const tex = s.paint(300, 200, () => {}), g = s.group(s.box(1.72, 1.2, 0.05, 'darkwood', { at: [0, 0, -0.03], r: 0.02 }), s.textured(new THREE.PlaneGeometry(1.6, 1.08), tex, { rough: 0.7, plain: true })); take(g, x, 1.95, z); g.rotation.y = turn; for (const q of [-0.6, 0.6]) g.add(s.cyl(0.03, 1.4, 'darkwood', { at: [q, -1.28, -0.05] })); return tex; };
  const from = board(-4.0, -0.75, 0.25), to = board(4.0, -0.75, -0.25);
  const DUP = 60, boxes = take(s.many(new THREE.BoxGeometry(0.2, 0.12, 0.14), N + DUP, 'white', { rough: 0.5 })), hue = Array.from({ length: N }, (_, i) => new THREE.Color().setHSL((i / N) * 0.86, 0.95, 0.55)), grey = new THREE.Color('#6d7480');
  let flight = [], due = [], sentAt = [], gotAt = [], twice = 0, now = 0, idle = 0, clock = 0, table = routes([]), known = '0', learn = 0, painted = '', dead = [];
  s.label('the picture', on(() => [-4.0, 2.62, -0.75]), { side: 'top' }); s.label('what has arrived', on(() => [4.0, 2.62, -0.75]), { side: 'top' });
  const cutAt = (n) => { const [a, b] = LINKS[CUTS[n]]; return P(a).lerp(P(b), 0.5).add(new THREE.Vector3(0, 0.08, 0)); };
  s.label('cut', on(() => dead.length > 0 && cutAt(0)), { side: 'top', tone: 'hot' }); s.label('cut', on(() => dead.length > 1 && cutAt(1)), { side: 'top', tone: 'hot' });
  s.anchor('phone', on(() => [NODES[0][0], 0.6, NODES[0][1] + 0.05])); s.anchor('router', on(() => [NODES[4][0], 0.24, NODES[4][1]])); s.anchor('server', on(() => [NODES[LAST][0], 0.9, NODES[LAST][1] + 0.2])); s.anchor('cutspot', on(() => cutAt(p.cut === '2' ? 1 : 0))); s.anchor('tray', on(() => [4.0, 1.7, -0.7]));
  const got = (i) => gotAt[i] !== undefined;
  const start = () => { flight = []; due = Array.from({ length: N }, (_, i) => ({ i, at: i * GAP_MS })); sentAt = []; gotAt = []; twice = 0; now = 0; idle = 0; learn = 0; known = String(Math.max(0, +p.cut - 1)); table = routes(CUTS.slice(0, +known)); };
  const STRIKE = 13; // the last chosen cut happens 13 ms after the start, when the pieces are on their way
  start();
  return {
    root, start,
    update(dt, t) {
      const ms = (dt * 1000) / SLOW; now += ms; const struck = now > STRIKE ? p.cut : String(Math.max(0, +p.cut - 1)); dead = CUTS.slice(0, +struck); wires.forEach((g, k) => { if (g.mid) g.mid.visible = !dead.includes(k); });
      // After a cut the routers need a moment to tell each other; until then pieces run into the gap.
      if (known !== struck) { learn += dt; if (learn > 1.4) { known = struck; learn = 0; table = routes(dead); } }
      while (due.length && due[0].at <= now) { const { i } = due.shift(); if (got(i)) continue; if (sentAt[i] !== undefined) twice += 1; else sentAt[i] = now; flight.push({ i, a: 0, b: table.next[0], u: 0, wait: 0, fall: -1, doomed: rand() * 100 < p.loss ? rand.int(1, 3) : -1, hops: 0 }); }
      let k = 0;
      for (const f of flight) {
        if (f.fall >= 0) { f.fall += dt; const A = P(f.a).lerp(P(f.b), f.u); boxes.at(k, A.x, Y + 0.1 + 0.5 * f.fall * (1 - f.fall * 1.6), A.z + 0.25 * f.fall, Math.max(0.01, 1 - f.fall)).tint(k++, grey); continue; }
        if (f.wait > 0) f.wait -= ms; else f.u += ms / (reach(LINKS[linkOf(f.a, f.b)]) * UNIT_MS);
        const gone = dead.includes(linkOf(f.a, f.b)) && f.u > 0.4 && f.u < 0.6;
        if (gone || (f.doomed === f.hops && f.u > 0.5)) { f.fall = 0; due.push({ i: f.i, at: now + 1.3 * table.far[0] }); due.sort((x, y) => x.at - y.at); } // the other side misses the piece and asks for it again
        else if (f.u >= 1) { f.hops += 1; if (f.b === LAST) { if (!got(f.i)) gotAt[f.i] = now; f.done = true; continue; } f.a = f.b; f.b = table.next[f.a]; f.u = 0; f.wait = HOP_MS; }
        const A = P(f.a).lerp(P(f.b), clamp(f.u, 0, 1)); if (k < N + DUP) boxes.at(k, A.x, Y + 0.12, A.z, 1).tint(k++, hue[f.i]);
      }
      flight = flight.filter((f) => !f.done && !(f.fall > 0.9)); boxes.show(k).done();
      const have = gotAt.filter((x) => x !== undefined).length; if (have === N && !flight.length) idle += dt; if (idle > 9) start();
      let q = 0; for (let i = 1; i < LAST; i++) for (let j = 0; j < 3; j++) { const busy = flight.some((f) => f.a === i || f.b === i); lamps.at(q++, NODES[i][0] - 0.1 + j * 0.1, 0.17, NODES[i][1] + 0.155, busy && Math.sin(t * (9 + j * 2) + i) > 0 ? 1.2 : 0.55); } lamps.show(q).done();
      const key = `${have}|${sentAt.filter((x) => x !== undefined).length}`; if (key !== painted) { painted = key; paintTiles(from.image.getContext('2d'), 300, 200, (i) => sentAt[i] === undefined, true); from.needsUpdate = true; paintTiles(to.image.getContext('2d'), 300, 200, got, have < N); to.needsUpdate = true; }
      if ((clock -= dt) < 0) { clock = 0.12; const w = wayOf(table.next), end = have === N ? Math.max(...gotAt) : now;
        s.read('a', `${have} of ${N}${have === N ? ': complete' : ''}`); s.read('b', known !== struck ? 'the routers look for a new one' : `${w.length - 2} routers, ${fmt(table.far[0], 1)} thousandths of a second`); s.read('c', twice ? `${twice} ${twice === 1 ? 'piece' : 'pieces'}` : 'none so far'); s.read('d', `${fmt(end)} thousandths of a second`); }
    },
    chart(ctx, w, h, c) {
      const X = 58, W = w - X - 24, span = Math.max(60, now), mx = (v) => X + (Math.min(v, span) / span) * W, my = (i) => 14 + (i / (N - 1)) * (h - 50);
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, 8); ctx.lineTo(X, h - 28); ctx.lineTo(X + W, h - 28); ctx.stroke();
      for (let i = 0; i < N; i++) { if (sentAt[i] === undefined) continue; const y = my(i), a = mx(sentAt[i]), b = mx(gotAt[i] ?? now); ctx.strokeStyle = got(i) ? c.faint : c.hot; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = c.muted; ctx.fillRect(a - 1.5, y - 1.5, 3, 3); if (got(i)) { ctx.fillStyle = `#${hue[i].getHexString()}`; ctx.beginPath(); ctx.arc(b, y, 3, 0, TAU); ctx.fill(); } }
      label(ctx, 'piece 1', X - 6, 18, { color: c.muted, size: 11, align: 'right' }); label(ctx, `piece ${N}`, X - 6, h - 32, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', X, h - 10, { color: c.muted, size: 11 });
      label(ctx, w < 520 ? `${fmt(span)} ms; dots: arrived` : `square: sent, dot: arrived · ${fmt(span)} thousandths of a second`, X + W, h - 10, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- to another continent ----------

const R = 1.7, K = R / EARTH, SLOWER = 40; // one unit is 3,750 km, the same for the globe and the satellites
const LON = [51.5, -0.1];
// Points at sea that a cable passes, roughly as on public cable maps.
const GOALS = {
  ny: { at: [40.7, -74], sea: [[50.6, -4.9], [49.5, -14], [47, -32], [42.5, -52], [40.2, -67]] },
  cape: { at: [-33.9, 18.4], sea: [[50, -5.8], [44, -11], [36, -12], [27.5, -17], [15, -19], [6, -13], [2, -2], [-6, 8], [-20, 10]] },
  sing: { at: [1.3, 103.8], sea: [[50, -5.8], [43.5, -11], [36, -8.5], [36.2, -3], [38, 9.5], [35.5, 18], [32.2, 30], [29.6, 32.7], [20, 38.6], [12.7, 43.3], [12.2, 52], [6, 79], [5.8, 94.5], [3.5, 99.8]] },
};
const HIGH = 35786, LOW = 550;
const unit = ([la, lo]) => { const a = la * DEG, b = lo * DEG; return [Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)]; };
const angle = (a, b) => { const u = unit(a), v = unit(b); return Math.acos(clamp(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1)); };
const slant = (h, psi) => Math.sqrt(EARTH ** 2 + (EARTH + h) ** 2 - 2 * EARTH * (EARTH + h) * Math.cos(psi)); // from the ground to a satellite at height h, psi degrees away
/** Length of a way in kilometres, how much of it goes up and down, and the time there and back in thousandths of a second. */
function trip(goal, by) {
  const g = GOALS[goal], direct = angle(LON, g.at) * EARTH;
  if (by === 'sea') { const pts = [LON, ...g.sea, g.at]; let km = 0; for (let i = 1; i < pts.length; i++) km += angle(pts[i - 1], pts[i]) * EARTH * SLACK; return { km, up: 0, ms: (2 * km * 1000) / GLASS, direct }; }
  if (by === 'geo') { const lon = (LON[1] + g.at[1]) / 2, up = slant(HIGH, angle(LON, [0, lon])) + slant(HIGH, angle(g.at, [0, lon])); return { km: up, up, ms: (2 * up * 1000) / SPACE, direct, lon }; }
  const away = 5 * DEG, up = 2 * slant(LOW, away), over = (angle(LON, g.at) - 2 * away) * (EARTH + LOW); return { km: up + over, up, ms: (2 * (up + over) * 1000) / SPACE, direct };
}

function ocean(s) {
  const { p, THREE } = s, { root, take, on } = own(s), stars = take(starfield(s, { n: s.low ? 400 : 1200, r: 60 })), spin = take(s.group()), earth = globe(s, { r: R, air: true }); void stars; spin.add(earth);
  const rope = s.rope(150, 'accent', { r: 0.016, plain: true, cast: false }), rays = s.rope(150, 'yellow', { r: 0.014, plain: true, cast: false }); spin.add(rope.bodies.mesh, rope.joints.mesh, rays.bodies.mesh, rays.joints.mesh);
  const towns = [take(s.ball(0.035, 'hot', { glow: 0.5 })), take(s.ball(0.035, 'hot', { glow: 0.5 }))]; spin.add(...towns);
  const ball = s.ball(0.05, 'white', { plain: true }), halo = s.glow('yellow', 0.34, { opacity: 0.8 }); spin.add(ball, halo);
  const high = satellite(s, { w: 2.2 }), many = s.many('ball', 80, 'white', { r: 0.022, plain: true, cast: false }); spin.add(high, many.mesh);
  const names = { ny: 'New York', cape: 'Cape Town', sing: 'Singapore' }, V = (la, lo, km = 0) => { const v = earth.at(la, lo, km * K); return v.isVector3 ? v : new THREE.Vector3(...v); }, world = (v) => spin.localToWorld(v.clone());
  const home = s.label('London', on(() => world(towns[0].position)), { side: 'top' }), there = s.label('', on(() => world(towns[1].position)), { side: 'top' }); void home;
  s.label('36,000 km up', on(() => p.by === 'geo' && world(high.position).add(new THREE.Vector3(0, -0.5, 0))), { side: 'bottom' });
  s.anchor('pulse', on(() => world(ball.position))); s.anchor('far', on(() => p.by === 'geo' && world(high.position))); s.anchor('middle', on(() => pts.length > 2 && world(pts[Math.floor(pts.length / 2)])));
  // Points along a great circle at a height above the ground.
  const arc = (a, b, n, km = 0) => { const A = V(...a).normalize(), B = V(...b).normalize(), w = A.angleTo(B), out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(A.clone().multiplyScalar(Math.sin((1 - u) * w) / Math.sin(w)).add(B.clone().multiplyScalar(Math.sin(u * w) / Math.sin(w))).multiplyScalar(R + km * K + 0.012)); } return out; };
  let pts = [], way = trip(p.goal, p.by), key = '', u = 0, clock = 0, yaw = 0, tilt = 0, wantYaw = 0, wantTilt = 0, first = true;
  const lay = () => {
    const g = GOALS[p.goal]; way = trip(p.goal, p.by); pts = [];
    if (p.by === 'sea') { const stops = [LON, ...g.sea, g.at]; for (let i = 1; i < stops.length; i++) pts.push(...arc(stops[i - 1], stops[i], 7).slice(i > 1 ? 1 : 0)); }
    else if (p.by === 'geo') { const sat = V(0, way.lon, HIGH); high.position.copy(sat); high.lookAt(0, 0, 0); const A = V(...LON), B = V(...g.at); for (let i = 0; i <= 20; i++) pts.push(A.clone().lerp(sat, i / 20)); for (let i = 1; i <= 20; i++) pts.push(sat.clone().lerp(B, i / 20)); }
    else { const over = arc(LON, g.at, 40, LOW); pts = [V(...LON), ...over.slice(3, -3), V(...g.at)]; }
    towns[0].position.copy(V(...LON)); towns[1].position.copy(V(...g.at)); there.set(names[p.goal]);
    const line = p.by === 'sea' ? rope : rays, other = p.by === 'sea' ? rays : rope; line.set(pts); other.set([[0, 0, 0], [0, 0.001, 0]]); high.visible = p.by === 'geo';
    let k = 0; if (p.by === 'low') for (let i = 0; i < 80; i++) { const la = 53 * Math.sin(i * 2.4), lo = i * 47.3; const v = V(la, lo, LOW); many.at(k++, v.x, v.y, v.z, 1); } many.show(k).done();
    // Turn the globe so that the way faces the reader.
    const mid = V(...LON).add(V(...g.at)); wantYaw = -Math.atan2(mid.x, mid.z); wantTilt = clamp(Math.asin(mid.y / mid.length()), -0.7, 0.75) * 0.85; if (p.by === 'geo') { const q = V(0, way.lon); wantYaw = 1.05 - Math.atan2(q.x, q.z); wantTilt = 0; } // seen from the side, so that the height shows
    if (first) { yaw = wantYaw; tilt = wantTilt; first = false; } u = 0;
  };
  const place = (f) => { const x = clamp(f, 0, 1) * total(); let d = 0; for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); if (d + l >= x) return pts[i - 1].clone().lerp(pts[i], (x - d) / l); d += l; } return pts.at(-1).clone(); };
  const total = () => { let d = 0; for (let i = 1; i < pts.length; i++) d += pts[i].distanceTo(pts[i - 1]); return d; };
  return {
    root, start() { u = 0; },
    update(dt) {
      const k = `${p.goal}|${p.by}`; if (k !== key) { key = k; lay(); }
      const turn = ((wantYaw - yaw + Math.PI * 3) % TAU) - Math.PI; yaw += turn * Math.min(1, dt * 3); tilt += (wantTilt - tilt) * Math.min(1, dt * 3); spin.rotation.set(tilt, yaw, 0, 'XYZ');
      u += (dt * 1000) / SLOWER / way.ms; if (u > 1.15) u = 0; const back = Math.min(u, 1), at = place(back < 0.5 ? back * 2 : 2 - back * 2); ball.position.copy(at); halo.position.copy(at); const big = p.by === 'geo' ? 3 : 1; ball.scale.setScalar(big); halo.scale.setScalar(0.34 * big);
      if ((clock -= dt) < 0) { clock = 0.15; s.read('a', `${fmt(Math.round(way.km / 10) * 10)} km`); s.read('b', `${fmt(way.ms)} thousandths of a second`); s.read('c', way.up ? `${fmt(Math.round(way.up / 10) * 10)} km` : 'nothing: it lies on the sea floor'); s.read('d', way.ms > 300 ? 'you notice every pause' : way.ms > 150 ? 'a slight delay' : 'nobody notices'); }
    },
    chart(ctx, w, h, c) {
      const X = w < 520 ? 92 : 118, W = w - X - 76, rows = [['sea', 'sea cable'], ['low', 'low satellites'], ['geo', 'high satellite']], top = 560;
      rows.forEach(([by, name], i) => { const ms = trip(p.goal, by).ms, y = 14 + i * 34, here = by === p.by; ctx.globalAlpha = here ? 1 : 0.45; ctx.fillStyle = by === 'sea' ? c.accent : c.warn; ctx.fillRect(X, y, Math.max(2, (ms / top) * W), 20); label(ctx, name, X - 8, y + 15, { color: c.ink, size: 12, align: 'right' }); label(ctx, `${fmt(ms)} ms`, X + (ms / top) * W + 8, y + 15, { color: c.ink, size: 12 }); ctx.globalAlpha = 1; });
      label(ctx, 'there and back, in thousandths of a second', X + W + 60, h - 10, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- a sea cable cut open ----------

// Drawn to scale: one unit is 12 mm, so a deep-sea cable of 20 mm is 1.7 units thick.
function cutaway(s) {
  const { p, THREE } = s, { root, take, on } = own(s), rand = s.rng(9), C = 1.05;
  take(s.disc(14, 'sand', { rough: 1, tex: 'sand', texSize: 2 }), 0, 0, -2); for (let i = 0; i < 14; i++) take(s.blob(rand.range(0.1, 0.34), 'rock', { seed: i, flat: 0.5 }), rand.range(-6, 6), 0.06, rand.range(-4.5, -1.6));
  const lying = (o) => { o.rotation.z = Math.PI / 2; return o; }, pipe = (r, x0, x1, name, opts = {}) => { const m = lying(s.cyl(r, x1 - x0, name, { r: 0, ...opts })); take(m, (x0 + x1) / 2, C, 0); return m; };
  pipe(0.83, -5.0, -1.5, '#1c2026', { rough: 0.45 }); pipe(0.5, -1.5, -0.3, 'copper', { rough: 0.3 });
  const wire = (n, r, at, x0, x1, name) => { const g = s.group(); for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, pts = Array.from({ length: 9 }, (_, k) => { const x = lerp(x0, x1, k / 8), a = a0 + (x - x0) * 0.35; return [x, C + Math.cos(a) * at, Math.sin(a) * at]; }); g.add(s.tube(pts, r, name, { seg: 24 })); } take(g); return g; };
  wire(16, 0.078, 0.4, -0.4, 0.9, 'steel'); pipe(0.3, 0.8, 1.7, '#c9d3dc', { rough: 0.35, opacity: 0.75 });
  const armour = s.group(); take(armour); { const g = wire(20, 0.17, 1.02, -5.0, -2.9, 'iron'); armour.add(g); const out = lying(s.cyl(1.25, 1.1, '#15181c', { rough: 0.8, r: 0 })); out.position.set(-4.5, C, 0); armour.add(out); }
  // The fibres fan out of the tube; each is a hair of 0.25 mm, drawn at twice its thickness.
  const MAX = 48, tints = ['blue', 'orange', 'green', 'brown', 'grey', 'white', 'red', 'yellow', 'violet', 'pink', 'teal', 'sky'], fibres = Array.from({ length: MAX }, (_, i) => { const a = i * 2.4, q = Math.sqrt((i + 0.5) / MAX), y = Math.cos(a) * q, z = Math.sin(a) * q, pts = [[1.5, C + y * 0.2, z * 0.2], [2.2, C + y * 0.24, z * 0.24], [3.2, C + y * 0.55, z * 0.55], [4.2, C + y * 0.95, z * 0.85]]; const m = s.tube(pts, 0.021, tints[i % 12], { cast: false, seg: 30, rough: 0.3 }); take(m); return { m, curve: new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))) }; });
  const sparks = take(s.many('ball', MAX * 2, 'yellow', { r: 0.045, plain: true, cast: false })), tips = take(s.many('ball', MAX, 'white', { r: 0.035, plain: true, cast: false }));
  const coin = take(s.group(s.cyl(0.97, 0.19, 'gold', { rough: 0.35 }), s.cyl(0.7, 0.2, '#c9ccd0', { rough: 0.35, metal: 0.8 })), 0.1, 0.12, 2.3); coin.rotation.set(0.12, 0, 0);
  s.label('plastic', on(() => [-2.2, C + 0.85, 0]), { side: 'top' }); s.label('copper', on(() => [-0.9, C + 0.52, 0]), { side: 'top' }); s.label('steel wires', on(() => [0.35, C + 0.5, 0]), { side: 'top' }); s.label('glass fibres', on(() => [3.3, C + 0.75, 0]), { side: 'top' });
  s.anchor('coin', on(() => [0.1, 0.24, 2.3])); s.anchor('glass', on(() => [3.7, C + 0.2, 0.4])); s.anchor('copper', on(() => [-0.9, C, 0.5])); s.anchor('steel', on(() => [0.4, C, 0.5])); s.anchor('coat', on(() => [-2.4, C + 0.1, 0.83])); s.anchor('shoreEnd', on(() => p.shore && [-4.0, C + 0.4, 1.0]));
  let clock = 0;
  return {
    root, start() {},
    update(dt, t) {
      armour.visible = p.shore; const n = p.pairs * 2; fibres.forEach((f, i) => { f.m.visible = i < n; });
      let k = 0, q = 0; for (let i = 0; i < n; i++) { const out = i % 2 === 0; for (let j = 0; j < 2; j++) { const u = (t * 0.45 + i * 0.137 + j * 0.5) % 1, v = fibres[i].curve.getPoint(out ? u : 1 - u); sparks.at(k++, v.x, v.y, v.z, 1); } const e = fibres[i].curve.getPoint(1); tips.at(q++, e.x, e.y, e.z, 0.8 + 0.3 * Math.sin(t * 6 + i)); } sparks.show(k).done(); tips.show(q).done();
      if ((clock -= dt) < 0) { clock = 0.15; const tb = p.pairs * 25; s.read('a', p.shore ? '45 mm thick, with steel armour' : '20 mm thick, like a garden hose'); s.read('b', `${n} fibres, half of them each way`); s.read('c', `${fmt(tb)} million million bits a second`); s.read('d', `${fmt((tb * 1e12) / 5e6 / 1e6)} million films in Full HD`); }
    },
    chart(ctx, w, h, c) {
      const { mx, my } = plot(ctx, { x: 66, y: 12, w: w - 92, h: h - 40, c, grid: 3, xmin: 0, xmax: 24, ymin: 0, ymax: 600, series: [{ data: [[0, 0], [24, 600]], color: c.accent, width: 2.6 }] });
      ctx.fillStyle = c.hot; ctx.beginPath(); ctx.arc(mx(p.pairs), my(p.pairs * 25), 5, 0, TAU); ctx.fill(); ctx.fillStyle = c.muted; ctx.beginPath(); ctx.arc(mx(12), my(300), 3, 0, TAU); ctx.fill();
      label(ctx, 'Dunant cable, 2021', mx(12) + 10, my(300) + 14, { color: c.muted, size: 11 }); label(ctx, '600 Tbit/s', 60, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, '0', 60, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      for (const n of [6, 12, 18]) label(ctx, `${n}`, mx(n), h - 9, { color: c.muted, size: 11, align: 'center' }); label(ctx, 'pairs of fibres', w - 26, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}

// ---------- a film on the phone ----------

const NEED = { small: 1.5, hd: 5, uhd: 15 }, NAME = { small: 'small picture', hd: 'Full HD', uhd: '4K' }, FASTER = 3, FULL = 30, WAIT = 4; // seconds of film: the store holds 30, and playing starts at 4
function player(s) {
  const { p, THREE } = s, { root, take, on } = own(s);
  take(s.box(7.4, 0.14, 3.0, 'wood', { at: [0, 0.35, 0], r: 0.03 })); for (const [x, z] of [[-3.3, -1.1], [3.3, -1.1], [3.3, 1.1], [-3.3, 1.1]]) take(s.cyl(0.08, 0.3, 'wood'), x, 0.14, z);
  const PX = 1.7, SX = -0.8, B0 = 0.52, BH = 0.092, big = take(phone(s, { h: 3.0, on: 0.6 }), PX, 0.44, 0), tex = s.paint(200, 420, () => {}); big.rotation.y = -0.12;
  const glass = s.textured(new THREE.PlaneGeometry(big.w * 0.92, big.h * 0.94), tex, { plain: true }); glass.position.set(0, big.h / 2, big.d * 0.6); big.add(glass);
  take(s.box(0.94, 3.1, 0.62, 'glass', { at: [SX, 1.98, 0], opacity: 0.14, r: 0.02, cast: false })); take(s.box(1.02, 0.08, 0.7, 'steel', { at: [SX, 0.46, 0] }));
  take(s.tube([[-4.2, 3.0, -0.2], [-3.0, 3.5, -0.2], [-1.6, 4.05, -0.05], [SX, 4.05, 0], [SX, 3.75, 0]], 0.17, '#5c6b7d', { rough: 0.4, seg: 60 })); take(s.box(0.7, 0.5, 0.5, '#2c333d', { at: [-3.9, 2.9, -0.2], r: 0.04 }));
  for (const y of [0.52, 0.52 + 10 * BH, 0.52 + 20 * BH, 0.52 + 30 * BH]) take(s.box(0.16, 0.012, 0.012, 'white', { at: [SX - 0.54, y, 0.32], r: 0 }));
  const blocks = take(s.many(new THREE.BoxGeometry(0.8, BH * 0.82, 0.5), 40, 'white')), tint = { small: s.tone('sky'), hd: s.tone('teal'), uhd: s.tone('violet') };
  s.label('10 s', on(() => [SX - 0.62, 0.52 + 10 * BH, 0.32]), { side: 'left', plain: true }); s.label('20 s', on(() => [SX - 0.62, 0.52 + 20 * BH, 0.32]), { side: 'left', plain: true }); s.label('30 s', on(() => [SX - 0.62, 0.52 + 30 * BH, 0.32]), { side: 'left', plain: true });
  s.anchor('stock', on(() => [SX + 0.2, B0 + Math.max(1, store.length) * BH, 0.32])); s.anchor('screen', on(() => [PX, 2.4, 0.2])); s.anchor('pipe', on(() => [-2.2, 3.85, 0])); s.anchor('bottom', on(() => [SX, 0.6, 0.36]));
  let store = [], part = 0, shown = 0, playing = false, stops = 0, still = 0, life = 0, clock = 0, brush = 0, log = [], falling = [], kind = 'hd', begun = false;
  const start = () => { store = []; part = 0; shown = 0; playing = false; stops = 0; still = 0; life = 0; log = []; falling = []; begun = false; kind = p.film; };
  start();
  /** What the line delivers at a moment of life, in megabits a second. With gaps it drops to a tenth for 14 of every 40 seconds. */
  const flow = (at) => p.line * (p.gaps && at % 40 > 24 && at % 40 < 38 ? 0.1 : 1);
  const paintScreen = (t) => { const ctx = tex.image.getContext('2d'), W = 200, H = 420, soft = kind === 'small', q = shown; ctx.fillStyle = '#0a0d14'; ctx.fillRect(0, 0, W, H);
    if (begun) { const sky = ctx.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, '#23406e'); sky.addColorStop(1, '#e79a5b'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.6); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(150, H * (0.28 + 0.12 * Math.sin(q * 0.05)), 24, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b5068'; ctx.fillRect(0, H * 0.6, W, H * 0.4);
      const x = ((q * 9) % 280) - 40, y = H * 0.6 + 5 * Math.sin(q * 1.4); ctx.fillStyle = '#7b3b26'; ctx.fillRect(x - 32, y - 6, 64, 16); ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(x, y - 84); ctx.lineTo(x, y - 10); ctx.lineTo(x + 34, y - 10); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(((k * 47 - q * 14) % 230 + 230) % 230 - 20, H * (0.67 + 0.05 * k)); ctx.lineTo(((k * 47 - q * 14) % 230 + 230) % 230 + 14, H * (0.67 + 0.05 * k)); ctx.stroke(); }
      if (soft) { ctx.imageSmoothingEnabled = false; ctx.drawImage(tex.image, 0, 0, W, H, 0, 0, 25, 52); ctx.drawImage(tex.image, 0, 0, 25, 52, 0, 0, W, H); } }
    if (!playing) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.85 * (((k / 10 - t * 0.8) % 1 + 1) % 1)})`; ctx.beginPath(); ctx.arc(100 + 30 * Math.cos(a), 210 + 30 * Math.sin(a), 5.5, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(14, 400, 172, 5); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(14, 400, Math.min(172, (shown + store.length) * 1.4), 5); ctx.fillStyle = '#ff5a4d'; ctx.fillRect(14, 400, Math.min(172, shown * 1.4), 5); tex.needsUpdate = true; };
  return {
    root, start,
    update(dt, t) {
      let left = dt * FASTER; while (left > 1e-6) { const h = Math.min(0.1, left); left -= h; life += h;
        // A clever player picks the quality by how full its store is; the setting is the best it may take.
        kind = !p.smart ? p.film : store.length < 12 ? 'small' : store.length < 22 && p.film !== 'small' ? 'hd' : p.film;
        if (store.length < FULL) { part += (flow(life) / NEED[kind]) * h; if (part >= 1) { part -= 1; store.push(kind); falling.push(store.length - 1); } }
        if (!playing && store.length >= WAIT) { playing = true; begun = true; }
        if (playing) { const was = Math.floor(shown); shown += h; if (Math.floor(shown) > was) { if (store.length) store.shift(); if (!store.length) { playing = false; stops += 1; } } } else if (begun) still += h;
      }
      let k = 0; store.forEach((q, i) => { blocks.at(k, SX, B0 + (i + 0.5) * BH, 0, 1).tint(k++, tint[q]); });
      if (store.length < FULL) blocks.at(k, SX, lerp(3.6, B0 + (store.length + 0.5) * BH, clamp(part, 0, 1) ** 2), 0, 1).tint(k++, tint[kind]); blocks.show(k).done(); falling.length = 0;
      if ((brush -= dt) < 0) { brush = s.low ? 0.2 : 0.07; paintScreen(t); }
      if (!log.length || life - log.at(-1)[0] > 0.5) { log.push([life, store.length, playing]); if (log.length > 260) log.shift(); }
      if ((clock -= dt) < 0) { clock = 0.12; const f = flow(life); s.read('a', `${fmt(f, f < 3 ? 1 : 0)} million bits a second${f < p.line ? ': a gap' : ''}`); s.read('b', `${fmt(NEED[kind], kind === 'small' ? 1 : 0)} million a second, ${NAME[kind]}`); s.read('c', `${store.length} ${store.length === 1 ? 'second' : 'seconds'} of film`); s.read('d', `${playing ? 'the film runs' : begun ? 'stopped, waiting' : 'loading'}${stops ? `; ${stops} ${stops === 1 ? 'stop' : 'stops'}` : ''}`); }
    },
    chart(ctx, w, h, c) {
      const end = Math.max(90, life), t0 = end - 90; const { mx, my } = plot(ctx, { x: 66, y: 12, w: w - 84, h: h - 40, c, grid: 3, xmin: 0, xmax: 90, ymin: 0, ymax: FULL, series: [] });
      ctx.fillStyle = c.bad; ctx.globalAlpha = 0.28; for (let i = 1; i < log.length; i++) if (!log[i][2] && log[i][0] >= t0) { const a = mx(Math.max(0, log[i - 1][0] - t0)); ctx.fillRect(a, 12, Math.max(1, mx(log[i][0] - t0) - a + 0.5), h - 40); } ctx.globalAlpha = 1;
      ctx.strokeStyle = c.accent; ctx.lineWidth = 2.6; ctx.beginPath(); let on1 = false; for (const [a, n] of log) { if (a < t0) continue; if (on1) ctx.lineTo(mx(a - t0), my(n)); else ctx.moveTo(mx(a - t0), my(n)); on1 = true; } ctx.stroke();
      label(ctx, '30 s', 60, 20, { color: c.muted, size: 11, align: 'right' }); label(ctx, 'in store', 60, my(15) + 4, { color: c.accent, size: 11, align: 'right' }); label(ctx, '0', 60, my(0) + 3, { color: c.muted, size: 11, align: 'right' });
      label(ctx, 'red: the picture stands still', 72, h - 9, { color: c.bad, size: 11 }); label(ctx, w < 520 ? '90 s' : 'the last 90 seconds of film time', w - 18, h - 9, { color: c.muted, size: 11, align: 'right' });
    },
  };
}
