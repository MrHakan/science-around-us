// Home-page concept map: every topic is a node, every `related` link an edge.
// Fields sit in bands from left to right — physics, chemistry, biology, Earth & space — so
// the picture reads as "atoms → molecules → life → planet". Layout is a seeded force simulation,
// recomputed on resize so it always fits the box.
import { TOPICS } from './topics.js';
import { go } from './nav.js';
import { rng, colors, fontFamily } from './kit.js';

const SHORT = {
  atoms: 'Atoms', 'forces-motion': 'Forces', gravity: 'Gravity', energy: 'Energy', entropy: 'Entropy',
  'pressure-buoyancy': 'Buoyancy', waves: 'Waves', 'light-color': 'Light', 'electric-charge': 'Charge',
  induction: 'Induction', quantum: 'Quanta', nuclear: 'Nucleus', relativity: 'Relativity',
  'atomic-structure': 'Inside the atom', 'periodic-table': 'Periodic table', bonding: 'Bonds', water: 'Water',
  reactions: 'Reactions', 'reaction-rates': 'Rates', equilibrium: 'Equilibrium', 'acids-bases': 'pH',
  redox: 'Redox', carbon: 'Carbon', cells: 'Cells', membranes: 'Osmosis', 'dna-protein': 'DNA',
  inheritance: 'Inheritance', evolution: 'Evolution', enzymes: 'Enzymes', 'cell-energy': 'Cell energy',
  homeostasis: 'Homeostasis', neurons: 'Neurons', immunity: 'Immunity', allergies: 'Allergies', ecosystems: 'Ecosystems',
  scale: 'Scale', heat: 'Heat', circuits: 'Circuits', magnetism: 'Magnets', sound: 'Sound', optics: 'Refraction',
  mixtures: 'Mixtures', 'reaction-energy': 'Fire', mole: 'The mole', polymers: 'Plastics',
  microbes: 'Microbes', digestion: 'Digestion', medicines: 'Medicines', circulation: 'Heart', 'cell-division': 'Cell division',
  'tree-of-life': 'Tree of life', seasons: 'Seasons', 'moon-tides': 'Moon & tides', 'water-cycle': 'Weather',
  greenhouse: 'Climate', 'plate-tectonics': 'Plates', stars: 'Stars', universe: 'Universe',
  evidence: 'Fair tests', chance: 'Chance', levers: 'Levers', collisions: 'Collisions', friction: 'Friction', spin: 'Spin', flight: 'Flight',
  'ship-stability': 'Ships', 'surface-tension': 'Bubbles', 'phase-changes': 'Boiling & freezing', engines: 'Engines & fridges',
  resonance: 'Resonance', 'thin-films': 'Shimmer', semiconductors: 'Chips & LEDs', chaos: 'Chaos', signals: 'Wi-Fi', internet: 'Internet', encryption: 'Encryption', 'error-codes': 'QR codes', 'digital-images': 'Digital photos', growth: 'Doubling', algorithms: 'Algorithms',
  'home-electricity': 'Mains power', soap: 'Soap', crystals: 'Crystals', materials: 'Materials', batteries: 'Batteries',
  cooking: 'Cooking', ozone: 'Ozone', nutrition: 'Nutrition', 'gene-editing': 'Gene editing', embryo: 'Embryo', muscles: 'Muscles',
  plants: 'Plants', vision: 'Vision', learning: 'Memory', 'body-clock': 'Sleep', flocking: 'Flocks', 'solar-system': 'Planets',
  eclipses: 'Eclipses', navigation: 'Navigation', atmosphere: 'Air', storms: 'Hurricanes', 'weather-maps': 'Weather maps', lightning: 'Lightning',
  'sea-waves': 'Sea waves', ocean: 'Currents', 'ice-ages': 'Ice ages', aurora: 'Aurora', rocks: 'Rocks', 'black-holes': 'Black holes',
  galaxies: 'Galaxies',
  'ship-loading': 'Cargo', 'ship-speed': 'Ship speed', propellers: 'Propellers', anchoring: 'Anchors', canals: 'Canals', 'radar-sonar': 'Radar & sonar', 'sea-fog': 'Sea fog',
  'motion-graphs': 'Speed', projectiles: 'Throws', 'circular-motion': 'Curves', springs: 'Springs', drag: 'Air drag', bridges: 'Bridges', 'gas-laws': 'Gases', 'fluid-flow': 'Flow',
  'thermal-expansion': 'Expansion', resistance: 'Volts & amps', capacitors: 'Capacitors', 'electric-motors': 'Motors', 'musical-sounds': 'Music', lenses: 'Lenses', 'wave-optics': 'Light waves',
  spectra: 'Spectra', photons: 'Photons', 'medical-imaging': 'X-rays & MRI', 'nuclear-energy': 'Reactors', particles: 'Quarks',
  'molecular-shapes': 'Molecule shapes', recipes: 'Recipes', solubility: 'Dissolving', titration: 'Titration', electrolysis: 'Electrolysis', metals: 'Metals', 'organic-families': 'Alcohols & fats',
  colloids: 'Milk & fog', dyes: 'Dyes', 'clean-water': 'Clean water', nano: 'Nano',
  breathing: 'Lungs', kidneys: 'Kidneys', skeleton: 'Bones', skin: 'Skin', hearing: 'Hearing', 'smell-taste': 'Smell & taste', pain: 'Pain', hormones: 'Hormones', blood: 'Blood', brain: 'Brain', meiosis: 'Egg & sperm',
  photosynthesis: 'Photosynthesis', flowers: 'Flowers', 'dna-copying': 'Copying DNA', viruses: 'Viruses', populations: 'Populations', 'nutrient-cycles': 'Carbon cycle', 'animal-bodies': 'Animals', 'animal-senses': 'Bat & snake',
  orbits: 'Orbits', comets: 'Comets', 'other-worlds': 'Mars & Venus', 'star-distances': 'Star distances', exoplanets: 'Exoplanets', rivers: 'Rivers', glaciers: 'Glaciers', soil: 'Soil',
  'earth-interior': 'Earth’s core', 'deep-time': 'Deep time', winds: 'Winds', 'clean-power': 'Wind & solar', wildfires: 'Wildfires', cooperation: 'Helping each other', ageing: 'Growing old', spaceflight: 'Spaceflight', ceramics: 'Pottery & glass', mechanisms: 'Mechanisms', corals: 'Corals', 'insect-colonies': 'Insect colonies', hair: 'Hair', 'pen-shell': 'Pen shell', seagrass: 'Seagrass', calendar: 'Calendar', teeth: 'Teeth', dunes: 'Dunes', 'machine-learning': 'Learning machines', maps: 'Maps', caves: 'Caves', glue: 'Glue', voice: 'Voice', balance: 'Balance',
};
const nameOf = (n) => SHORT[n.id] || n.t.title;
const BAND = { physics: 0.12, chemistry: 0.37, biology: 0.63, earth: 0.88 };

function buildGraph() {
  const nodes = TOPICS.map((t) => ({ id: t.id, field: t.field, t, x: 0, y: 0, vx: 0, vy: 0, deg: 0 }));
  const index = new Map(nodes.map((n, i) => [n.id, i]));
  const seen = new Set();
  const edges = [];
  for (const t of TOPICS) {
    for (const r of t.related) {
      if (!index.has(r)) continue;
      const key = [t.id, r].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      const a = index.get(t.id), b = index.get(r);
      edges.push([a, b]);
      nodes[a].deg++; nodes[b].deg++;
    }
  }
  return { nodes, edges };
}

function layout(graph, W, H) {
  const rand = rng(7);
  const { nodes, edges } = graph;
  const pad = 36;
  const narrow = W < 560;
  // On narrow screens the fields stack vertically instead of side by side.
  const home = (n) => narrow
    ? { x: W / 2, y: pad + (H - 2 * pad) * BAND[n.field] }
    : { x: pad + (W - 2 * pad) * BAND[n.field], y: H / 2 };
  nodes.forEach((n) => {
    const h = home(n);
    n.x = h.x + (rand() - 0.5) * W * (narrow ? 0.7 : 0.25);
    n.y = h.y + (rand() - 0.5) * H * (narrow ? 0.2 : 0.7);
    n.vx = n.vy = 0;
  });
  const area = W * H;
  const k = Math.sqrt(area / nodes.length) * 0.78;
  for (let it = 0; it < 500; it++) {
    const cool = 1 - it / 500;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        // Labels are wide, so nodes keep more room side by side than above each other.
        let dx = (a.x - b.x) / 1.7, dy = a.y - b.y;
        const d2 = Math.max(80, dx * dx + dy * dy);
        const f = (k * k) / d2 * 0.6;
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
      }
    }
    for (const [i, j] of edges) {
      const a = nodes[i], b = nodes[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const f = (d - k * 0.9) * 0.02;
      a.vx += (dx / d) * f; a.vy += (dy / d) * f; b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
    }
    for (const n of nodes) {
      const h = home(n);
      if (narrow) { n.vy += (h.y - n.y) * 0.09; n.vx += (h.x - n.x) * 0.004; }
      else { n.vx += (h.x - n.x) * 0.09; n.vy += (h.y - n.y) * 0.004; }
      n.x += Math.max(-12, Math.min(12, n.vx)) * cool;
      n.y += Math.max(-12, Math.min(12, n.vy)) * cool;
      n.vx *= 0.5; n.vy *= 0.5;
      n.x = Math.max(pad, Math.min(W - pad, n.x));
      n.y = Math.max(pad * 0.7, Math.min(H - pad * 0.7, n.y));
    }
  }
}

/** Where a node's dot and name are drawn: names go to the right, near the right edge to the left. */
const boxOf = (n, W) => { const right = n.x < W - 130; return { right, x0: right ? n.x - 11 : n.x - n.w - 17, x1: right ? n.x + n.w + 17 : n.x + 11 }; };

/** Slides nodes up and down until no name covers another dot or name (as far as the box allows). */
function untangle(nodes, W, H) {
  const gap = 17;
  for (let it = 0; it < 240; it++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dy = b.y - a.y;
      if (Math.abs(dy) >= gap) continue;
      const A = boxOf(a, W), B = boxOf(b, W);
      if (A.x1 < B.x0 || B.x1 < A.x0) continue;
      const push = (gap - Math.abs(dy)) / 2 + 0.3, s = dy === 0 ? (i % 2 ? 1 : -1) : Math.sign(dy);
      a.y -= push * s; b.y += push * s;
      moved = true;
    }
    for (const n of nodes) n.y = Math.max(16, Math.min(H - 16, n.y));
    if (!moved) return;
  }
}

export function mountConceptMap(host) {
  const graph = buildGraph();
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Map of how the ideas connect. Every idea is also listed in the contents above.');
  host.append(canvas);
  const tip = document.createElement('div');
  tip.className = 'map-tip';
  tip.hidden = true;
  host.append(tip);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, hover = -1, drag = -1;

  const neighbors = (i) => new Set(graph.edges.filter((e) => e[0] === i || e[1] === i).map((e) => (e[0] === i ? e[1] : e[0])));
  const radius = (n) => 5 + Math.min(5, n.deg * 0.9);

  function draw() {
    const c = colors();
    ctx.clearRect(0, 0, W, H);
    const near = hover >= 0 ? neighbors(hover) : null;
    const lit = (i) => hover < 0 || i === hover || near.has(i);
    ctx.lineWidth = 1;
    for (const [i, j] of graph.edges) {
      const a = graph.nodes[i], b = graph.nodes[j];
      const on = hover >= 0 && (i === hover || j === hover);
      ctx.strokeStyle = on ? c[graph.nodes[hover].field] : c.rule;
      ctx.globalAlpha = hover < 0 ? 0.9 : on ? 1 : 0.25;
      ctx.lineWidth = on ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const font = fontFamily('ui');
    const taken = []; // on small screens a name that would cover another one waits until its dot is chosen
    const order = graph.nodes.map((n, i) => i).sort((a, b) => (b === hover) - (a === hover) || (hover >= 0 ? near.has(b) - near.has(a) : 0) || graph.nodes[b].deg - graph.nodes[a].deg);
    order.forEach((i) => {
      const n = graph.nodes[i], r = radius(n);
      ctx.globalAlpha = lit(i) ? 1 : 0.25;
      ctx.fillStyle = c[n.field];
      ctx.beginPath(); ctx.arc(n.x, n.y, r + (i === hover ? 2 : 0), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c.panel; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = `${i === hover ? 700 : 500} 12px ${font}`;
      ctx.fillStyle = c.ink;
      ctx.strokeStyle = c.panel; ctx.lineWidth = 4; ctx.lineJoin = 'round';
      const { right, x0, x1 } = boxOf(n, W);
      if (taken.some((q) => q.x0 < x1 && q.x1 > x0 && Math.abs(q.y - n.y) < 14)) return;
      taken.push({ x0, x1, y: n.y });
      ctx.textAlign = right ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      const text = nameOf(n);
      const tx = n.x + (right ? r + 6 : -r - 6);
      ctx.strokeText(text, tx, n.y); // halo keeps crossing labels and edges readable
      ctx.fillText(text, tx, n.y);
    });
    ctx.globalAlpha = 1;
  }

  function fit() {
    const w = host.clientWidth, h = canvas.clientHeight || 520;
    if (!w) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (w !== W || h !== H) {
      W = w; H = h;
      ctx.font = `500 12px ${fontFamily('ui')}`;
      for (const n of graph.nodes) n.w = ctx.measureText(nameOf(n)).width;
      layout(graph, W, H);
      untangle(graph.nodes, W, H);
    }
    draw();
  }

  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = -1, bestD = 22 * 22;
    graph.nodes.forEach((n, i) => {
      const d = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    });
    return { i: best, x, y };
  };
  const showTip = (i) => {
    if (i < 0) { tip.hidden = true; return; }
    const n = graph.nodes[i];
    tip.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = n.t.title;
    tip.append(strong, document.createTextNode(n.t.short));
    tip.style.left = `${Math.min(W - 130, Math.max(130, n.x))}px`;
    tip.style.top = `${n.y - radius(n)}px`;
    tip.hidden = false;
  };

  let downAt = null;
  const onMove = (e) => {
    if (drag >= 0) {
      const p = pick(e);
      const n = graph.nodes[drag];
      n.x = Math.max(10, Math.min(W - 10, p.x)); n.y = Math.max(10, Math.min(H - 10, p.y));
      draw(); showTip(drag);
      return;
    }
    const { i } = pick(e);
    if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : 'default'; draw(); showTip(i); }
  };
  const onDown = (e) => {
    const { i } = pick(e);
    downAt = { x: e.clientX, y: e.clientY, i };
    if (i >= 0) { drag = i; hover = i; canvas.setPointerCapture(e.pointerId); }
  };
  const onUp = (e) => {
    const moved = downAt ? Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) : 99;
    const i = downAt?.i ?? -1;
    drag = -1; downAt = null;
    if (moved < 6 && i >= 0) go(graph.nodes[i].id);
  };
  const onLeave = () => { if (drag < 0) { hover = -1; draw(); showTip(-1); } };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  const ro = new ResizeObserver(fit);
  ro.observe(host);
  const onTheme = () => draw();
  window.addEventListener('themechange', onTheme);
  fit();

  return () => {
    ro.disconnect();
    window.removeEventListener('themechange', onTheme);
  };
}

