import { clamp, fmt, label, arrow, fontFamily } from '../kit.js';

// Lab model: the cross-section of a box-shaped ship, 100 m long and 12 m deep, floating 6 m deep in
// sea water (1.025 t/m³). At every heel angle the waterline is found by bisection so that the
// underwater area stays the same (Archimedes), and the centre of buoyancy B is the centroid of that
// underwater polygon. G comes from the loading: half the mass (hull, engines, fuel, stores) sits
// 6 m above the keel, the cargo (the other half) at the height the reader picks. The righting lever GZ is the
// horizontal distance between the vertical lines through G and B. A half-full ballast tank in the
// double bottom raises G virtually by i/V (i = l·b³/12), the usual free-surface correction.
// Small-angle check: GM = KB + BM − KG with KB = T/2 and BM = B²/(12T) matches the numeric GZ/sin θ.

const RAD = Math.PI / 180;
const G = 9.81;            // m/s²
const RHO = 1.025;         // sea water, t/m³
const LEN = 100;           // ship length, m
const DEPTH = 12;          // keel to deck, m
const DRAFT = 6;           // how deep the ship floats, m
const LIGHT_SHARE = 0.5;   // share of the mass in hull, engines, fuel and stores…
const KG_LIGHT = 6;        // …with its centre of gravity this high above the keel, m
const CARGO_H = 5;         // height of the cargo block, m
const CARGO_W = 8;         // width of the cargo block, m (about three containers side by side)
const CARGO_MIN = 4, CARGO_MAX = 14.5; // cargo centre: resting on the tank top … resting on the deck
const TANK_LEN = 20;       // ballast tank length, m (breadth: beam − 2 m)
const TANK_H = 1.5;        // double-bottom height, m
const STEP = 0.5;          // GZ table step, degrees
const DEFAULTS = { heel: 20, cargo: 8, beam: 20, slack: false };

// Keep the part of a polygon where nx·x + ny·y ≤ c (the side below the waterline).
function clip(poly, nx, ny, c) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = nx * a[0] + ny * a[1] - c, db = nx * b[0] + ny * b[1] - c;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  }
  return out;
}

function areaCentroid(p) {
  let A = 0, cx = 0, cy = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[(i + 1) % p.length];
    const cr = x0 * y1 - x1 * y0;
    A += cr; cx += (x0 + x1) * cr; cy += (y0 + y1) * cr;
  }
  A /= 2;
  return Math.abs(A) > 1e-12 ? { A: Math.abs(A), x: cx / (6 * A), y: cy / (6 * A) } : { A: 0, x: 0, y: 0 };
}

// Float a section heeled by th (radians, + = right side down): find by bisection the waterline that
// encloses `area` below it. In ship coordinates the water's "up" is (−sin th, cos th).
function float(poly, area, th) {
  const nx = -Math.sin(th), ny = Math.cos(th);
  let lo = Infinity, hi = -Infinity;
  for (const [x, y] of poly) { const d = nx * x + ny * y; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  for (let k = 0; k < 48; k++) {
    const mid = (lo + hi) / 2;
    if (areaCentroid(clip(poly, nx, ny, mid)).A < area) lo = mid; else hi = mid;
  }
  const c = (lo + hi) / 2;
  const sub = clip(poly, nx, ny, c);
  return { c, sub, ...areaCentroid(sub) };
}

const boxPoly = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// Canvas text with a paper-coloured halo, readable on top of the hull, cargo and water.
function tag(ctx, c, text, x, y, { color, size = 12, align = 'left', weight = 700, font = 'ui' } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${fontFamily(font)}`;
  ctx.textAlign = align;
  ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = c.paper;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.restore();
}

// Everything that depends on the loading and the beam, but not on the heel angle.
function buildShip(beam, cargo, slack) {
  const hull = boxPoly(-beam / 2, beam / 2, 0, DEPTH);
  const area = beam * DRAFT;
  const KG = LIGHT_SHARE * KG_LIGHT + (1 - LIGHT_SHARE) * cargo;
  const tb = beam - 2;
  const FSC = slack ? (TANK_LEN * tb ** 3 / 12) / (LEN * beam * DRAFT) : 0; // virtual rise of G, m
  const KGf = KG + FSC;
  const KB = DRAFT / 2, BM = beam * beam / (12 * DRAFT);
  const GM = KB + BM - KGf;
  const gzAt = (deg) => {
    const th = deg * RAD;
    const f = float(hull, area, th);
    return Math.cos(th) * f.x + Math.sin(th) * (f.y - KGf);
  };
  const table = [];
  for (let d = 0; d <= 90 + 1e-9; d += STEP) table.push(d === 0 ? 0 : gzAt(d));
  // IMO 2008 IS Code, Part A 2.2: the six righting-lever rules.
  const areaTo = (a0, a1) => {
    let s = 0;
    for (let i = a0 / STEP; i < a1 / STEP; i++) s += ((table[i] + table[i + 1]) / 2) * STEP * RAD;
    return s;
  };
  let peak = 0;
  table.forEach((v, i) => { if (v > table[peak]) peak = i; });
  const after30 = Math.max(...table.slice(30 / STEP));
  const rules = [
    [GM >= 0.15, 'GM under 0.15 m'],
    [areaTo(0, 30) >= 0.055, 'too little area to 30°'],
    [areaTo(0, 40) >= 0.09, 'too little area to 40°'],
    [areaTo(30, 40) >= 0.03, 'too little area 30–40°'],
    [after30 >= 0.2, 'GZ under 0.20 m past 30°'],
    [peak * STEP >= 25, 'GZ peaks before 25°'],
  ];
  const failed = rules.filter(([ok]) => !ok).map(([, why]) => why);
  const C = 0.373 + 0.023 * (beam / DRAFT) - 0.043 * (LEN / 100);
  return {
    beam, cargo, slack, hull, area, KG, FSC, KGf, KB, BM, KM: KB + BM, GM, gzAt, table, failed,
    tank: boxPoly(-tb / 2, tb / 2, 0, TANK_H),
    disp: RHO * LEN * beam * DRAFT, // t
    period: GM > 0.005 ? (2 * C * beam) / Math.sqrt(GM) : NaN,
  };
}

// Where the ship ends up if it is eased over to `deg` and let go slowly (no rolling overshoot).
function verdict(m, deg, gz) {
  const t = m.table;
  const cross = (i) => { const a = t[i], b = t[i + 1]; return (i + a / (a - b)) * STEP; };
  if (deg < 0.25 && m.GM > 0) return { text: 'Stays upright', tone: 'good' };
  if (gz > 0) {
    for (let i = Math.min(t.length - 2, Math.floor(deg / STEP)); i >= 1; i--) {
      if (t[i] <= 0) return { text: `Swings back to about ${Math.round(cross(i))}° and stays leaning`, tone: 'warn' };
    }
    return { text: 'Turns back upright', tone: 'good' };
  }
  for (let i = Math.ceil(deg / STEP); i < t.length - 1; i++) {
    if (t[i] <= 0 && t[i + 1] > 0) {
      const a = Math.max(1, Math.round(cross(i)));
      return deg < 0.25
        ? { text: `Cannot stay upright: leans to about ${a}°`, tone: 'warn' }
        : { text: `Heels further, to about ${a}°, and stays leaning`, tone: 'warn' };
    }
  }
  return { text: 'Capsizes', tone: 'bad' };
}

export default {
  id: 'ship-stability',
  title: 'Why ships stay upright',
  field: 'physics',
  simple: [
    'A floating ship feels two forces. Its weight pulls down through one point, and the water pushes up through another.',
    'When the ship leans, the push from the water moves toward the low side. The two forces then turn the ship back upright.',
    'Heavy cargo stacked high, or liquid sloshing in a half-full tank, weakens that turn. Too much of either, and the ship tips over.',
  ],
  sections: [
    {
      title: 'Two forces, two points',
      body: `<p>A ship at sea feels two big forces. Its <span class="term" data-def="The pull of gravity on an object. For a ship it counts the hull, engines, fuel, cargo and crew together.">weight</span> pulls it down. The water pushes it up with a force called <span class="term" data-def="The upward push a liquid gives anything floating or sunk in it. It equals the weight of the liquid pushed aside.">buoyancy</span>. For a floating ship, the two forces are exactly the same size.</p>
      <p>Each force acts as if it pulled at a single point. Weight acts at the <span class="term" data-def="The one point where the whole weight of an object seems to act. In the lab it is marked G.">centre of gravity</span>, the balance point of everything on board. Buoyancy acts at the <span class="term" data-def="The middle of the underwater part of the hull, where the push of the water acts. In the lab it is marked B.">centre of buoyancy</span>, the middle of the underwater part of the hull.</p>
      <p>When the ship floats upright, the two points sit one above the other. The pull down and the push up are in line, so nothing turns the ship.</p>`,
    },
    {
      title: 'What happens when a ship leans',
      body: `<p>A gust of wind or a wave makes the ship <span class="term" data-def="To lean over to one side, as a ship does in wind or waves. The angle of lean is called the heel angle.">heel</span>. The low side dips deeper into the water, and the high side lifts out. The underwater part of the hull changes shape, so the centre of buoyancy slides toward the low side.</p>
      <p>Now the push up no longer lines up with the pull down. The two forces form a turning pair, like your two hands on a steering wheel. On a stable ship, the push acts further toward the low side than the weight does. So the pair turns the ship back upright.</p>
      <p>The sideways gap between the two forces is the <span class="term" data-def="The sideways gap between the line of the weight and the line of buoyancy when a ship heels. Sailors call it GZ.">righting lever</span>. It works like the distance from the pivot on a seesaw. A longer righting lever turns the ship back harder.</p>`,
    },
    {
      title: 'Why high cargo is dangerous',
      body: `<p>Loading a ship moves its centre of gravity. Cargo stacked high on deck lifts it. So does ice building up on masts and rails, or a crowd of passengers on an upper deck.</p>
      <p>A higher centre of gravity shortens the righting lever. Raise it far enough and the weight acts further toward the low side than the push from the water. The turning pair then tips the ship further over instead of back. Such a ship cannot float upright: it leans to one side and stays there, or it capsizes.</p>
      <p>The shape of the hull matters too. When a wide ship heels, its centre of buoyancy moves a long way sideways. That is why a wide, flat barge is so hard to tip over. Officers sum all this up in one number, the <span class="term" data-def="How far the centre of gravity sits below the metacentre, a point set by the hull shape. Sailors call it GM.">metacentric height</span>. A wider hull raises it, and a higher centre of gravity lowers it.</p>
      <p>Too much stability brings its own trouble. A very stable ship snaps back so fast that its rolls jerk cargo and crew about. A ship with a small metacentric height rolls slowly and gently. Officers load the cargo to land between the two.</p>`,
    },
    {
      title: 'Water sloshing in a tank',
      body: `<p>A half-full tank of fuel or water is a hidden danger. When the ship heels, the liquid runs to the low side. That moves weight toward the low side, which works against the turning pair.</p>
      <p>Sailors call this the <span class="term" data-def="The loss of stability caused by liquid running to the low side in a partly filled tank or on a flooded deck.">free surface effect</span>. The ship behaves as if its centre of gravity were higher than it really is. A full tank or an empty one has no such effect, because nothing can slosh.</p>
      <p>The width of the tank matters most. A tank twice as wide has about eight times the effect. Water spread across the whole width of a car deck can capsize a ferry in minutes.</p>`,
    },
    {
      title: 'The maths',
      deeper: true,
      body: `<p>Upright, the centre of buoyancy B lies straight below the centre of gravity G. Heeled by a small angle <i>θ</i>, the vertical line through the moved B crosses the centreline at the metacentre M. The righting lever is then GZ ≈ GM sin <i>θ</i>, and the righting moment is Δ<i>g</i> × GZ, where Δ is the ship’s mass, its displacement.</p>
      <p>Measured up from the keel K, GM = KB + BM − KG. Here BM = <i>I</i>/<i>V</i>: <i>I</i> is the second moment of the waterplane area about the centreline and <i>V</i> the underwater volume. For a box of beam <i>B</i> floating at draught <i>T</i>, KB = <i>T</i>/2 and BM = <i>B</i>²/(12<i>T</i>). The lab ship, 20 m wide at a 6 m draught, has KB = 3.00 m and BM = 5.56 m.</p>
      <p>A slack tank of length <i>l</i> and breadth <i>b</i> raises G virtually by <i>i</i>/<i>V</i>, with <i>i</i> = <i>l b</i>³/12 (for sea water in the tank). The roll period in seconds is roughly 2<i>CB</i>/√GM, with <i>C</i> about 0.41 for the lab ship. At large angles no short formula works, so the lab finds B from the real underwater shape at every angle.</p>`,
    },
    {
      title: 'The rules, and a ferry that capsized',
      deeper: true,
      body: `<p>Since 1 July 2010 the International Code on Intact Stability (2008 IS Code) has been mandatory for cargo and passenger ships 24 m long and over. Its basic rules: GM at least 0.15 m; GZ at least 0.20 m at a heel of 30° or more; the largest GZ at 25° or more; and an area under the GZ curve of at least 0.055 m·rad up to 30°, 0.09 m·rad up to 40° and 0.03 m·rad between the two. The lab checks these six on its curve. A separate weather rule covers wind and rolling.</p>
      <p>On 6 March 1987 the car ferry Herald of Free Enterprise left Zeebrugge in Belgium with her bow door open. The sea flooded the open vehicle deck, and the free surface effect destroyed her stability. Within minutes she lay on her side, and 193 people died. Seamanship manuals still use her as the standard example of the free surface effect.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab ship is a plain box 100 m long and 12 m deep, floating 6 m deep in sea water, and its deck never leaks. Real hulls have rounded bilges, a pointed bow and openings that let water in at large angles. Half of its mass (hull, engines, fuel and stores) sits 6 m above the keel; the cargo is the other half. A wider lab ship floats at the same depth, so it also carries more.</p>
      <p>The slack tank holds sea-water ballast, is 20 m long and nearly as wide as the ship. Its effect uses the usual constant rise of G, which overstates it at large angles. The result assumes the ship is eased over and let go slowly; a real ship rolls past its resting angle and meets wind and waves. The roll period uses the IS Code’s rough formula.</p>`,
    },
  ],
  everyday: [
    'A canoe tips easily when you stand up in it, because you raise the centre of gravity.',
    'Container ships stow the heaviest boxes low down and the lighter ones on top.',
    'Fishing crews in icy seas knock ice off masts and rails, because ice up high can capsize a boat.',
    'A wide, flat raft is very hard to tip over, while a round log rolls at a touch.',
    'Ships keep tanks full or empty where they can, so that liquid cannot slosh.',
  ],
  misconception: {
    wrong: 'A ship stays upright because its bottom is heavy, like a weighted toy that always pops back up.',
    right: 'A ship’s centre of gravity often sits above its centre of buoyancy. It stays upright because, when it leans, the hull’s shape moves the water’s push toward the low side.',
  },
  relation: {
    formula: 'GM = KB + BM − KG &nbsp;·&nbsp; GZ ≈ GM sin <i>θ</i>',
    meaning: 'The metacentric height GM is the height of the metacentre above the keel (KB + BM) minus the height of the centre of gravity (KG). For small heel angles θ, the righting lever GZ is about GM times sin θ.',
  },
  tryThis: [
    'Move the heel slider from 20° to 40°. The centre of buoyancy slides further toward the low side, and the righting lever grows.',
    'Drag the cargo up to 11 m. The metacentric height drops below the 0.15 m the rules allow, and the IMO readout says “not met”.',
    'Raise the cargo to the top, 14.5 m. The weight now acts beyond the push from the water, and the result says the ship capsizes.',
    'Press Reset, then switch on the half-full tank. The centre of gravity acts about 0.81 m higher, and the roll slows from about 13 s to about 19 s.',
    'Set the beam to 14 m, and the narrow ship capsizes. Then lower the cargo to 4 m, and it turns back upright again.',
  ],
  predict: {
    question: 'The ship is heeled 20°. You move the cargo from deep in the hold up onto the deck. What happens to the righting lever that turns it back?',
    options: ['It gets longer', 'It gets shorter', 'It stays the same'],
    answer: 1,
    check: 'Drag the cargo upward, or use the cargo slider, and watch the righting lever.',
    explain: 'Raising the cargo lifts the centre of gravity. The weight line moves toward the low side, closer to the push from the water. So the righting lever shrinks, even though the ship weighs exactly the same.',
  },
  quiz: [
    {
      q: 'Two people in a small rowing boat both stand up at once. Why does the boat become much easier to tip over?',
      options: ['Their centre of gravity rises, so the righting lever shrinks', 'The boat becomes heavier when the people stand up', 'Standing pushes the boat deeper, so water can pour in'],
      answer: 0,
      why: 'Standing raises the centre of gravity of the boat and the people. When the boat leans, the weight then acts closer to the push from the water, so the turn back upright is weaker. Their weight has not changed.',
    },
    {
      q: 'Why do ship’s officers try to keep each tank either full or empty, rather than half full?',
      options: ['A half-full tank is too heavy for the hull', 'Liquid sloshing to the low side weakens the turn back upright', 'Half-full tanks leak more easily in rough seas'],
      answer: 1,
      why: 'In a half-full tank the liquid runs to the low side as the ship heels, working against the righting push. A full or an empty tank cannot slosh, so it has no such effect.',
    },
    {
      q: 'Two boats have their centre of gravity at the same height. One hull is wide and flat, the other narrow and deep. Which is harder to tip over?',
      options: ['The narrow one, because it sits deeper in the water', 'Neither: with the same centre of gravity they are equal', 'The wide one, because its buoyancy moves further sideways'],
      answer: 2,
      why: 'When a wide hull heels, its centre of buoyancy moves a long way toward the low side, so the righting lever grows fast. A narrow hull’s buoyancy moves only a little.',
    },
  ],
  sources: [
    { title: 'IMO — International Code on Intact Stability, 2008 (resolution MSC.267(85))', url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.267(85).pdf' },
    { title: 'MAIB — Capsize of the ro-ro ferry Herald of Free Enterprise off Zeebrugge', url: 'https://www.gov.uk/maib-reports/flooding-and-subsequent-capsize-of-ro-ro-passenger-ferry-herald-of-free-enterprise-off-the-port-of-zeebrugge-belgium-with-loss-of-193-lives' },
    { title: 'OpenStax University Physics Vol. 1, 14.4 — Archimedes’ Principle and Buoyancy', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-4-archimedes-principle-and-buoyancy' },
    { title: 'Wikipedia — Metacentric height', url: 'https://en.wikipedia.org/wiki/Metacentric_height' },
    { title: 'Wikipedia — MS Herald of Free Enterprise', url: 'https://en.wikipedia.org/wiki/MS_Herald_of_Free_Enterprise' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10, minHeight: 480, maxHeight: 560,
      label: 'Cross-section of a ship heeling in water, with its centre of gravity, centre of buoyancy and a graph of the righting lever',
    });
    const st = { ...DEFAULTS };
    let ship = null, shipKey = '';
    let pose = null, poseKey = '';
    const model = () => {
      const key = `${st.beam}|${st.cargo}|${st.slack}`;
      if (key !== shipKey) { ship = buildShip(st.beam, st.cargo, st.slack); shipKey = key; }
      const pk = `${key}|${st.heel}`;
      if (pk !== poseKey) {
        const th = st.heel * RAD;
        const f = float(ship.hull, ship.area, th);
        const gz = st.heel === 0 ? 0 : Math.cos(th) * f.x + Math.sin(th) * (f.y - ship.KGf);
        pose = { th, f, gz, v: verdict(ship, st.heel, gz) };
        poseKey = pk;
      }
      return { m: ship, p: pose };
    };

    const sHeel = lab.slider({ label: 'Heel angle', min: 0, max: 60, step: 1, value: st.heel, unit: '°', onInput: (v) => { st.heel = v; } });
    const sCargo = lab.slider({ label: 'Cargo height above keel', min: CARGO_MIN, max: CARGO_MAX, step: 0.1, value: st.cargo, unit: 'm', onInput: (v) => { st.cargo = v; } });
    const sBeam = lab.slider({ label: 'Beam (width of the ship)', min: 14, max: 26, step: 0.5, value: st.beam, unit: 'm', onInput: (v) => { st.beam = v; } });
    const tSlack = lab.toggle({ label: 'Half-full ballast tank (slosh)', value: st.slack, onChange: (v) => { st.slack = v; } });
    lab.buttons([{
      label: 'Reset',
      onClick: () => {
        Object.assign(st, DEFAULTS);
        sHeel.value = st.heel; sCargo.value = st.cargo; sBeam.value = st.beam; tSlack.value = st.slack;
      },
    }]);
    const out = lab.readouts([
      { key: 'kg', label: 'Centre of gravity G above keel' },
      { key: 'gm', label: 'Metacentric height GM' },
      { key: 'gz', label: 'Righting lever GZ' },
      { key: 'mom', label: 'Righting moment' },
      { key: 'roll', label: 'Roll period' },
      { key: 'imo', label: 'IMO stability rules' },
      { key: 'res', label: 'Result' },
    ]);
    lab.caption('A box-shaped ship 100 m long, seen end-on. G is the centre of gravity, B the centre of buoyancy, M the metacentre. Drag the cargo up or down. The graph shows the righting lever at every heel angle.');

    // ---- layout and the ship → canvas transform ----
    function layout() {
      const { w, h } = view;
      const wide = w >= 560;
      const pane = wide ? { x: 0, y: 0, w: w * 0.6, h } : { x: 0, y: 0, w, h: h * 0.6 };
      const graph = wide
        ? { x: pane.w + 40, y: 52, w: w - pane.w - 56, h: h - 100 }
        : { x: 44, y: pane.h + 42, w: w - 58, h: h - pane.h - 74 };
      // Window of 33 m × 30 m: room for the widest ship at 60° of heel, cargo on deck included.
      const s = Math.min(pane.w / 33, (pane.h - 44) / 30); // px per metre
      const top = pane.y + 24 + (pane.h - 44 - 30 * s) / 2;
      return { wide, pane, graph, s, cx: pane.x + pane.w / 2, wl: top + 15 * s };
    }
    // Ship coordinates (x across, y up from the keel) → canvas. The point on the centreline at the
    // design waterline stays put; the water surface is always level.
    function transform(L, p) {
      const cos = Math.cos(p.th), sin = Math.sin(p.th), c = p.f.c;
      const to = (x, y) => [L.cx + (cos * x + sin * (y - DRAFT)) * L.s, L.wl - (-sin * x + cos * y - c) * L.s];
      const from = (X, Y) => {
        const wx = (X - L.cx) / L.s, wy = (L.wl - Y) / L.s + c - cos * DRAFT;
        return [cos * wx - sin * wy, sin * wx + cos * wy + DRAFT];
      };
      return { to, from };
    }
    const cargoBox = (m) => {
      const half = Math.min(CARGO_W, m.beam - 4) / 2;
      return boxPoly(-half, half, m.cargo - CARGO_H / 2, m.cargo + CARGO_H / 2);
    };

    lab.drag(view, {
      hit(x, y) {
        const L = layout(), { m, p } = model();
        const [cx, cy] = transform(L, p).to(0, m.cargo);
        if (Math.hypot(x - cx, y - cy) <= 26) return 'cargo';
        const [sx, sy] = transform(L, p).from(x, y);
        const half = Math.min(CARGO_W, m.beam - 4) / 2;
        return Math.abs(sx) <= half + 0.5 && Math.abs(sy - m.cargo) <= CARGO_H / 2 + 0.5 ? 'cargo' : null;
      },
      move(item, x, y) {
        const L = layout(), { p } = model();
        const [, sy] = transform(L, p).from(x, y);
        st.cargo = clamp(Math.round(sy * 10) / 10, CARGO_MIN, CARGO_MAX);
        sCargo.value = st.cargo;
      },
      keys() {
        const L = layout(), { m, p } = model();
        const [x, y] = transform(L, p).to(0, m.cargo);
        return [{ item: 'cargo', x, y, label: 'cargo (up and down arrows)' }];
      },
    });

    function updateReadouts(m, p) {
      out.set('kg', m.slack ? `${fmt(m.KG, 2, 'm')} + ${fmt(m.FSC, 2, 'm')} slosh` : fmt(m.KG, 2, 'm'));
      out.set('gm', fmt(m.GM, 2, 'm'));
      out.set('gz', fmt(p.gz, 2, 'm'));
      out.set('mom', fmt((m.disp * G * p.gz) / 1000, 0, 'MN·m'));
      out.set('roll', Number.isFinite(m.period) ? `about ${fmt(m.period, 0, 's')}` : 'no steady roll');
      out.set('imo', m.failed.length ? `not met: ${m.failed[0]}` : 'all 6 met');
      out.set('res', p.v.text);
    }

    lab.loop(() => {
      const { m, p } = model();
      draw(m, p);
      updateReadouts(m, p);
    });

    function poly(ctx, pts, to) {
      ctx.beginPath();
      pts.forEach(([x, y], i) => { const [X, Y] = to(x, y); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
      ctx.closePath();
    }

    function draw(m, p) {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);
      const L = layout();
      const { to } = transform(L, p);
      const { pane } = L;
      const water = c.dark ? 'rgba(104,162,226,0.22)' : 'rgba(36,87,166,0.18)';
      const toneColor = { good: c.good, warn: c.warn, bad: c.bad }[p.v.tone];

      ctx.save();
      ctx.beginPath(); ctx.rect(pane.x, pane.y, pane.w, pane.h); ctx.clip();
      // Sea
      ctx.fillStyle = water;
      ctx.fillRect(pane.x, L.wl, pane.w, pane.y + pane.h - L.wl);
      // Hull, its underwater part, tank and cargo
      ctx.fillStyle = c.panel;
      poly(ctx, m.hull, to); ctx.fill();
      ctx.fillStyle = c.cold; ctx.globalAlpha = 0.3;
      poly(ctx, p.f.sub, to); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.rule; ctx.lineWidth = 1;
      poly(ctx, m.tank, to); ctx.stroke();
      const liquid = m.slack ? float(m.tank, (m.tank[1][0] - m.tank[0][0]) * TANK_H / 2, p.th).sub : m.tank;
      ctx.fillStyle = c.cold; ctx.globalAlpha = 0.55;
      poly(ctx, liquid, to); ctx.fill();
      ctx.globalAlpha = 1;
      const box = cargoBox(m);
      ctx.fillStyle = c.earth; ctx.globalAlpha = 0.75;
      poly(ctx, box, to); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.paper; ctx.lineWidth = 1;
      const nBox = Math.max(1, Math.round((box[1][0] - box[0][0]) / 2.5));
      for (let k = 1; k < nBox; k++) {
        const x = box[0][0] + (k * (box[1][0] - box[0][0])) / nBox;
        const [x1, y1] = to(x, box[0][1]), [x2, y2] = to(x, box[2][1]);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
      const [cbx, cby] = to(box[3][0], box[3][1]); // top corner on the left (the high side)
      tag(ctx, c, 'cargo', cbx - 4, cby - 4, { color: c.ink, size: 11, weight: 600, align: 'right' });
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6;
      poly(ctx, m.hull, to); ctx.stroke();
      // Water surface on top, so the waterline shows across the hull
      ctx.strokeStyle = c.cold; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(pane.x, L.wl); ctx.lineTo(pane.x + pane.w, L.wl); ctx.stroke();
      // Centreline
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      const [k1, k2] = to(0, 0), [t1, t2] = to(0, Math.max(DEPTH, m.KM) + 1.5);
      ctx.beginPath(); ctx.moveTo(k1, k2); ctx.lineTo(t1, t2); ctx.stroke();
      ctx.setLineDash([]);

      // Points and forces
      const [gx, gy] = to(0, m.KGf);
      const [bx, by] = to(p.f.x, p.f.y);
      const len = clamp(L.s * 3.6, 30, 52);
      ctx.strokeStyle = c.cold; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, Math.min(gy, by) - len - 10); ctx.stroke();
      ctx.setLineDash([]);
      if (st.heel <= 20 && m.KM < DEPTH + 4) {
        const [mx, my] = to(0, m.KM);
        ctx.fillStyle = c.muted;
        ctx.beginPath(); ctx.arc(mx, my, 3.5, 0, Math.PI * 2); ctx.fill();
        tag(ctx, c, 'M', mx + 8, my + 4, { color: c.muted });
      }
      if (m.slack) {
        const [ox, oy] = to(0, m.KG);
        ctx.strokeStyle = c.ink; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(ox, oy, 4, 0, Math.PI * 2); ctx.stroke();
      }
      arrow(ctx, gx, gy - len, gx, gy - 6, { color: c.ink, width: 2.4, head: 8 });
      tag(ctx, c, 'weight', gx + 6, gy - len + 8, { color: c.ink, size: 11, weight: 600 });
      arrow(ctx, bx, by + len, bx, by + 6, { color: c.cold, width: 2.4, head: 8 });
      tag(ctx, c, 'buoyancy', bx + 6, by + len, { color: c.cold, size: 11, weight: 600 });
      // Righting lever: from G sideways to the line of buoyancy
      if (Math.abs(p.gz) * L.s >= 1) {
        const col = p.gz > 0 ? c.accent : c.bad;
        ctx.strokeStyle = col; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(bx, gy); ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(bx, gy - 6); ctx.lineTo(bx, gy + 6); ctx.stroke();
        const right = bx >= gx;
        tag(ctx, c, `GZ ${fmt(p.gz, 2, 'm')}`, right ? Math.max(gx, bx) + 8 : Math.min(gx, bx) - 8, gy + 4,
          { color: col, align: right ? 'left' : 'right', font: 'mono' });
      }
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.fill();
      tag(ctx, c, 'G', gx - 8, gy + 14, { color: c.ink, align: 'right' });
      ctx.fillStyle = c.cold;
      ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
      tag(ctx, c, 'B', bx - 8, by + 4, { color: c.cold, align: 'right' });

      // Status lines
      label(ctx, `Heel ${st.heel}° · ${fmt(m.beam, 1, 'm')} wide · ${Math.round(m.disp).toLocaleString('en-GB')} t`, pane.x + 10, pane.y + 16, { color: c.muted, size: 11 });
      label(ctx, p.v.text, pane.x + pane.w / 2, pane.y + pane.h - 10, { color: toneColor, size: 12, align: 'center', weight: 700 });
      ctx.restore();

      drawGraph(ctx, c, L.graph, m, p);
    }

    function drawGraph(ctx, c, R, m, p) {
      const t = m.table;
      const hi = Math.max(...t), lo = Math.min(...t);
      const ymax = Math.max(0.5, Math.ceil(hi * 1.15 * 2) / 2);
      const ymin = -Math.max(0.5, Math.ceil(Math.min(-lo, Math.max(ymax, 2)) * 2) / 2);
      const X = (deg) => R.x + (deg / 90) * R.w;
      const Y = (v) => R.y + ((ymax - v) / (ymax - ymin)) * R.h;
      label(ctx, 'Righting lever GZ (m) at each heel', R.x - 30, R.y - 26, { color: c.ink, size: 12, weight: 600 });
      // grid and axes
      const step = ymax - ymin <= 3 ? 0.5 : ymax - ymin <= 6 ? 1 : 2;
      ctx.lineWidth = 1;
      for (let v = Math.ceil(ymin / step) * step; v <= ymax + 1e-9; v += step) {
        ctx.strokeStyle = c.rule; ctx.globalAlpha = Math.abs(v) < 1e-9 ? 1 : 0.5;
        ctx.beginPath(); ctx.moveTo(R.x, Math.round(Y(v)) + 0.5); ctx.lineTo(R.x + R.w, Math.round(Y(v)) + 0.5); ctx.stroke();
        ctx.globalAlpha = 1;
        label(ctx, fmt(v, step < 1 ? 1 : 0), R.x - 5, Y(v) + 4, { color: c.muted, size: 11, align: 'right', font: 'mono' });
      }
      ctx.strokeStyle = c.muted;
      ctx.beginPath(); ctx.moveTo(R.x + 0.5, R.y); ctx.lineTo(R.x + 0.5, R.y + R.h); ctx.stroke();
      for (const d of [0, 30, 60, 90]) label(ctx, `${d}°`, X(d), R.y + R.h + 14, { color: c.muted, size: 11, align: 'center' });
      // curve, shaded above (righting) and below (capsizing) zero
      ctx.save();
      ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
      const path = () => {
        ctx.beginPath();
        t.forEach((v, i) => { const x = X(i * STEP), y = Y(v); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      };
      for (const [above, col] of [[true, c.accent], [false, c.bad]]) {
        ctx.save();
        ctx.beginPath();
        if (above) ctx.rect(R.x, R.y, R.w, Y(0) - R.y); else ctx.rect(R.x, Y(0), R.w, R.y + R.h - Y(0));
        ctx.clip();
        path(); ctx.lineTo(X(90), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.closePath();
        ctx.fillStyle = col; ctx.globalAlpha = 0.14; ctx.fill(); ctx.globalAlpha = 1;
        path(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.restore();
      }
      // current heel
      const xh = X(st.heel);
      ctx.strokeStyle = c.ink; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(xh, R.y); ctx.lineTo(xh, R.y + R.h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = p.gz >= 0 ? c.accent : c.bad;
      ctx.beginPath(); ctx.arc(xh, clamp(Y(p.gz), R.y, R.y + R.h), 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      label(ctx, 'heel angle', R.x + R.w, R.y + R.h + 28, { color: c.muted, size: 11, align: 'right' });
    }
  },
};
