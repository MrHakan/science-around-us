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
  inheritance: 'Inheritance', evolution: 'Evolution', enzymes: 'Enzymes', 'cell-energy': 'Photosynthesis',
  homeostasis: 'Homeostasis', neurons: 'Neurons', immunity: 'Immunity', ecosystems: 'Ecosystems',
  scale: 'Scale', heat: 'Heat', circuits: 'Circuits', magnetism: 'Magnets', sound: 'Sound', optics: 'Lenses',
  mixtures: 'Mixtures', 'reaction-energy': 'Fire', mole: 'The mole', polymers: 'Plastics',
  microbes: 'Microbes', digestion: 'Digestion', circulation: 'Heart & lungs', 'cell-division': 'Cell division',
  'tree-of-life': 'Tree of life', seasons: 'Seasons', 'moon-tides': 'Moon & tides', 'water-cycle': 'Weather',
  greenhouse: 'Climate', 'plate-tectonics': 'Plates', stars: 'Stars', universe: 'Universe',
};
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
    graph.nodes.forEach((n, i) => {
      const r = radius(n);
      ctx.globalAlpha = lit(i) ? 1 : 0.25;
      ctx.fillStyle = c[n.field];
      ctx.beginPath(); ctx.arc(n.x, n.y, r + (i === hover ? 2 : 0), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = c.panel; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = `${i === hover ? 700 : 500} 12px ${font}`;
      ctx.fillStyle = c.ink;
      ctx.strokeStyle = c.panel; ctx.lineWidth = 4; ctx.lineJoin = 'round';
      const right = n.x < W - 110;
      ctx.textAlign = right ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      const text = SHORT[n.id] || n.t.title;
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
    if (w !== W || h !== H) { W = w; H = h; layout(graph, W, H); }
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

