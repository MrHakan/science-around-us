// The tree of life in three scenes: a family tree one can walk back through, the forest floor where a fungus lives,
// and one protein compared block by block between two living things.
import { clamp, lerp } from '../kit.js';
import { person, tree, fish, bacterium, leaf, sun } from '../sim/props.js';

const NAMES = { ecoli: 'E. coli', archaeon: 'Archaeon', oak: 'Oak', banana: 'Banana', yeast: 'Yeast', mushroom: 'Mushroom', fly: 'Fly', chimp: 'Chimp', human: 'You', chicken: 'Chicken', frog: 'Frog', fish: 'Fish' };
/** Branching times in billions of years, rounded from fossils and DNA studies; the oldest are the least certain. */
const TREE = { t: 4.1, name: 'all living things', kids: ['ecoli', { t: 2.4, name: 'archaea, plants, fungi and animals', kids: ['archaeon', { t: 1.6, name: 'cells with a nucleus', kids: [{ t: 0.16, name: 'flowering plants', kids: ['oak', 'banana'] }, { t: 1.1, name: 'fungi and animals', kids: [{ t: 0.6, name: 'fungi', kids: ['yeast', 'mushroom'] }, { t: 0.7, name: 'animals', kids: ['fly', { t: 0.43, name: 'animals with a backbone', kids: [{ t: 0.35, name: 'four-legged animals', kids: [{ t: 0.32, name: 'mammals, birds and reptiles', kids: [{ t: 0.0065, name: 'great apes', kids: ['chimp', 'human'] }, 'chicken'] }, 'frog'] }, 'fish'] }] }] }] }] }] };
/** Real protein sequences from the UniProt database (P99999, P99998, P67881, P84029, K5XV53, A0A804JI51; P62805, H2RC04, P62801, P84040, P62793, M0S009), lined up without gaps. */
const HUMAN_C = 'GDVEKGKKIFIMKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAPGYSYTAANKNKGIIWGEDTLMEYLENPKKYIPGTKMIFVGIKKKEERADLIAYLKKATNE', HUMAN_H = 'SGRGKGGKGLGKGGAKRHRKVLRDNIQGITKPAIRRLARRGGVKRISGLIYEETRGVLKVFLENVIRDAVTYTEHAKRKTVTAMDVVYALKRQGRTLYGFGG';
const SEQ = {
  energy: { human: HUMAN_C, chimp: HUMAN_C, chicken: 'GDIEKGKKIFVQKCSQCHTVEKGGKHKTGPNLHGLFGRKTGQAEGFSYTDANKNKGITWGEDTLMEYLENPKKYIPGTKMIFAGIKKKSERVDLIAYLKDATSK', fly: 'GDVEKGKKLFVQRCAQCHTVEAGGKHKVGPNLHGLIGRKTGQAAGFAYTDANKAKGITWNEDTLFEYLENPKKYIPGTKMIFAGLKKPNERGDLIAYLKSATK', mushroom: 'GDAGKGAGLFKTRCSQCHTLGQGEPHKVGPNLHGLFGRKTGQAENYSYTAANVNKGITWDETTLFEYLENPKKYIPGTKMAFAGLKKEKDRNDLITHLKEATA', banana: 'GDPKAGEKIFKTKCAQCHTVDKGAGHKQGPNLNGLFGRQSGTTPGYSYSTANKNMAVIWEESTLYDYLLNPKKYIPGTKMVFPGLKKPQERADLIAYLKQSTA' },
  spool: { human: HUMAN_H, chimp: HUMAN_H, chicken: HUMAN_H, fly: 'TGRGKGGKGLGKGGAKRHRKVLRDNIQGITKPAIRRLARRGGVKRISGLIYEETRGVLKVFLENVIRDAVTYTEHAKRKTVTAMDVVYALKRQGRTLYGFGG', mushroom: 'SGRGKGGKGLGKGGAKRHRKILRDNIQGITKPAIRRLARRGGVKRISGLIYEETRGVLKIFLENVIRDSVTYTEHAKRKTVTALDVVYALKRSGRTLYGFGA', banana: 'SGRGKGGKGLGKGGAKRHRKVLRDNIQGITKPAIRRLARRGGVKRISGLIYEETRGVLKIFLENVIRDAVTYTEHARRKTVTAMDVVYALKRQGRTLYGFGG' },
};
const ago = (t) => (t < 0.0005 ? 'today' : t < 0.0095 ? 'about 6–7 million years ago' : t < 0.95 ? `about ${Math.round(t * 100) * 10} million years ago` : `about ${t.toFixed(1)} billion years ago`);

export default {
  id: 'tree-of-life',
  label: 'A branching family tree of twelve living things, from bacteria and mushrooms to a banana and a person',
  shadow: 6,
  views: {
    home: { from: [0.2, 4.2, 10.4], at: [-0.1, 2.55, 0] },
    split: { from: [0.5, 2.6, 6.6], at: [-0.2, 1.75, 0] },
    food: { from: [0.1, 3, 9.6], at: [-0.1, 1.85, 0] },
    soil: { from: [-0.9, 1.9, 5.4], at: [-0.9, 1.35, 0] },
    thread: { from: [2.95, 2.2, 4.6], at: [2.85, 1.85, 0] },
    beetle: { from: [0.6, 2.8, 4.4], at: [0.2, 2, 0] },
    letters: { from: [-0.15, 2.7, 10.3], at: [-0.2, 2.2, 0] },
  },
  params: {
    mode: { label: 'Show', value: 'tree', options: [{ value: 'tree', label: 'Family tree', view: 'home' }, { value: 'food', label: 'Forest floor', view: 'food' }, { value: 'letters', label: 'One protein', view: 'letters' }] },
    a: { label: 'Compare', value: 'human', options: [{ value: 'human', label: 'You' }, { value: 'mushroom', label: 'Mushroom' }, { value: 'banana', label: 'Banana' }], when: (p) => p.mode !== 'food' },
    b: { label: 'with', value: 'mushroom', options: ['chimp', 'chicken', 'fly', 'mushroom', 'banana', 'ecoli'].map((v) => ({ value: v, label: NAMES[v] })), when: (p) => p.mode !== 'food' },
    back: { label: 'Go back in time', min: 0, max: 4.2, step: 0.005, value: 0, digits: 2, unit: 'billion years', when: (p) => p.mode === 'tree' },
    gene: { label: 'Protein', value: 'energy', options: [{ value: 'energy', label: 'Cytochrome c' }, { value: 'spool', label: 'Histone H4' }], when: (p) => p.mode === 'letters' },
    read: { label: 'Building blocks compared', min: 0, max: 104, step: 1, value: 104, digits: 0, when: (p) => p.mode === 'letters' },
    day: { label: 'Days of growth', min: 0, max: 40, step: 0.1, value: 24, digits: 0, when: (p) => p.mode === 'food' },
    wall: { label: 'Show what the walls are made of', value: false, when: (p) => p.mode === 'food' },
  },
  actions: { play: { label: 'Play', primary: true }, start: 'Start again' },
  readouts: { a: 'Now', b: 'Detail', c: 'Result' },
  notes: {
    join: { title: 'Shared ancestor', text: 'Here the two marked branches meet. It was a living thing of its own, not one of today’s species.' },
    luca: { title: 'The root', text: 'The last shared ancestor of all life, about four billion years ago: a single tiny cell.' },
    thread: { title: 'The real body', text: 'The mushroom is only the part that spreads spores. The fungus itself is this web of threads.' },
    same: { title: 'One building block', text: 'Each ball is an amino acid. Green pairs are the same in both, red pairs differ.' },
  },
  anchors: ['tipA', 'tipB', 'level', 'cap', 'juice', 'beetle', 'leaf', 'diff', 'riderA', 'plantroot', 'spine'],

  build(s) {
    const { p } = s; s.ground(-0.02);
    const scenes = { tree: familyTree(s), food: forest(s), letters: letters(s) }; let playing = false, mine = false, tick = 1;
    const RUN = { tree: () => ['back', Math.min(4.2, scenes.tree.split() * 1.04 + 0.02), 0.35], food: () => ['day', 40, 5], letters: () => ['read', 104, 14] }, moved = () => { if (!mine) playing = false; }; let x = 0;
    const pick = () => { scenes.tree.mark(); scenes.letters.lay(); tick = 1; };
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; playing = false; tick = 1; }, a: pick, b: pick, gene: pick, back: moved, read() { moved(); scenes.letters.lay(); }, day: moved },
      act: { play() { const [k, end] = RUN[p.mode](); x = p[k] >= end - 0.01 ? 0 : p[k]; s.set(k, x); playing = true; }, start() { s.set(RUN[p.mode]()[0], 0); playing = false; } },
      update(dt, t) {
        if (playing) { const [k, end, v] = RUN[p.mode](); x = Math.min(end, x + dt * (k === 'back' ? 0.06 + x * v : v)); mine = true; s.set(k, x); mine = false; if (x >= end) playing = false; }
        const m = scenes[p.mode]; m.update(dt, t); if ((tick += dt) > 0.15) { tick = 0; m.read(); }
      },
    };
  },
};

// ---------- small models that stand on the branch tips ----------

function mushroomModel(s, h = 0.5, cap = 'brick') { const g = s.group(s.lathe([[0, 0], [0.1, 0], [0.075, 0.3], [0.07, 0.62], [0, 0.62]], 'bone', { seg: 20 }), s.lathe([[0, 0.6], [0.36, 0.56], [0.4, 0.62], [0.33, 0.82], [0.17, 0.95], [0, 0.99]], cap, { seg: 28 })); g.scale.setScalar(h); return g; }
function creature(s, id) {
  const g = s.group(), add = (...m) => { g.add(...m); return g; }, eyes = (x, y, z, r = 0.025) => [-1, 1].map((k) => s.ball(r, 'black', { at: [x * k, y, z], seg: 10 }));
  if (id === 'human') return add(person(s, { h: 0.6 }));
  if (id === 'chimp') return add(s.capsule(0.1, 0.14, 'darkwood', { at: [0, 0.2, 0] }), s.ball(0.085, 'darkwood', { at: [0, 0.42, 0.03], seg: 18 }), s.ball(0.055, 'skin', { at: [0, 0.4, 0.08], seg: 14 }), ...[-1, 1].flatMap((k) => [s.capsule(0.03, 0.26, 'darkwood', { at: [0.13 * k, 0.17, 0.05], rot: [-0.3, 0, 0.22 * k] }), s.capsule(0.04, 0.09, 'darkwood', { at: [0.07 * k, 0.06, 0.04] }), s.ball(0.03, 'skin', { at: [0.09 * k, 0.43, 0.02], seg: 10 })]), ...eyes(0.025, 0.42, 0.125, 0.012));
  if (id === 'chicken') return add(s.blob(0.15, 'white', { bump: 0.03, seg: 3, squash: [1.15, 0.95, 0.9], at: [0, 0.24, 0] }), s.ball(0.075, 'white', { at: [0.14, 0.42, 0], seg: 16 }), s.cone(0.025, 0.07, 'orange', { at: [0.235, 0.41, 0], rot: [0, 0, -Math.PI / 2], seg: 10 }), s.box(0.09, 0.05, 0.025, 'red', { at: [0.14, 0.505, 0], r: 0.01 }), s.cone(0.08, 0.2, 'white', { at: [-0.19, 0.33, 0], rot: [0, 0, 0.8], seg: 14 }), ...[-1, 1].map((k) => s.cyl(0.012, 0.12, 'orange', { at: [0.02, 0.06, 0.05 * k], seg: 8 })), s.ball(0.014, 'black', { at: [0.17, 0.44, 0.066], seg: 8 }));
  if (id === 'frog') return add(s.blob(0.16, 'green', { bump: 0.02, seg: 3, squash: [0.95, 0.62, 1.05], at: [0, 0.12, 0] }), ...[-1, 1].flatMap((k) => [s.ball(0.045, 'green', { at: [0.075 * k, 0.23, 0.07], seg: 12 }), s.capsule(0.035, 0.12, 'green', { at: [0.15 * k, 0.05, -0.02], rot: [1.3, 0, 0.3 * k] })]), ...eyes(0.075, 0.24, 0.11, 0.018));
  if (id === 'fish') { const f = fish(s, { size: 0.62, name: 'orange' }); f.position.y = 0.2; return add(f); }
  if (id === 'fly') return add(s.ball(0.075, 'ink', { at: [0, 0.16, 0], seg: 16 }), s.capsule(0.06, 0.1, 'grey', { at: [-0.11, 0.14, 0], rot: [0, 0, 1.4] }), s.ball(0.05, 'red', { at: [0.09, 0.17, 0.02], seg: 14 }), ...[-1, 1].map((k) => s.mesh(s.ball(0.1, 'foam', { seg: 14 }).geometry, 'foam', { at: [-0.1, 0.23, 0.09 * k], scale: [1.5, 0.12, 0.7], rot: [0, 0.4 * k, -0.1], opacity: 0.7 })), ...[-1, 0, 1].flatMap((i) => [-1, 1].map((k) => s.cyl(0.008, 0.16, 'ink', { at: [i * 0.05, 0.07, 0.07 * k], rot: [0.5 * -k, 0, 0], seg: 6 }))));
  if (id === 'mushroom') return add(mushroomModel(s, 0.55));
  if (id === 'yeast') return add(s.ball(0.13, 'sand', { at: [0, 0.14, 0], seg: 20 }), s.ball(0.075, 'sand', { at: [0.13, 0.25, 0.03], seg: 16 }), s.ball(0.1, 'sand', { at: [-0.18, 0.11, 0.06], seg: 18 }));
  if (id === 'banana') { const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8 - 0.5; return [u * 0.52, 0.1 + u * u * 0.75, 0]; }); return add(s.tube(pts, 0.066, 'yellow'), s.cyl(0.022, 0.1, 'brown', { at: [0.275, 0.33, 0], rot: [0, 0, -0.5], seg: 10 }), s.ball(0.066, 'yellow', { at: pts[0], seg: 14 }), s.ball(0.03, 'brown', { at: [-0.3, 0.32, 0], seg: 10 }), s.ball(0.066, 'yellow', { at: pts[8], seg: 14 })); }
  if (id === 'oak') return add(tree(s, { h: 0.72, seed: 4 }));
  if (id === 'archaeon') return add(s.blob(0.13, 'violet', { bump: 0.22, seg: 3, seed: 6, at: [0, 0.15, 0] }));
  const b = bacterium(s, { l: 0.34, name: 'teal' }); b.position.y = 0.14; return add(b);
}

// ---------- 1. the family tree ----------

function familyTree(s) {
  const { p } = s, root = s.add(s.group()), H = 3.9, Y0 = 0.28, T = 4.2, SEG = 32, RAD = 12, Y = (t) => Y0 + H * (1 - (t / T) ** 0.4), leaves = [], edges = [], tips = {};
  const walk = (n) => { if (typeof n === 'string') { const o = { id: n, t: 0 }; leaves.push(o); return o; } const o = { ...n, kids: n.kids.map(walk) }; return o; }, top = walk(TREE);
  leaves.forEach((o, i) => { const k = (i - (leaves.length - 1) / 2) / 5.5; o.x = 0.47 + k * 3.45; o.z = -0.55 + 1.1 * k * k; });
  const place = (n) => { if (n.kids) { n.kids.forEach(place); n.x = (n.kids[0].x + n.kids[1].x) / 2; n.z = (n.kids[0].z + n.kids[1].z) / 2; n.kids.forEach((k) => { k.up = n; }); } n.y = Y(n.t); }; place(top); top.up = { x: top.x, y: 0, z: top.z, t: T };
  const on = (n, y) => { const u = clamp((y - n.up.y) / (n.y - n.up.y), 0, 1), e = 1 - (1 - u) ** 3; return [lerp(n.up.x, n.x, e), lerp(n.up.y, n.y, u), lerp(n.up.z, n.z, e)]; };
  const grow = (n) => { const pts = Array.from({ length: 13 }, (_, i) => on(n, lerp(n.up.y, n.y, i / 12))), r = 0.034 + 0.05 * Math.sqrt(n.up.t / T), solid = s.tube(pts, r, 'wood', { seg: SEG }), ghost = s.tube(pts, r * 0.8, 'wood', { opacity: 0.32, cast: false }); solid.material = solid.material.clone(); ghost.material = ghost.material.clone(); root.add(solid, ghost); const pos = solid.geometry.attributes.position, rings = Array.from({ length: SEG + 1 }, (_, i) => (pos.getY(i * (RAD + 1)) + pos.getY(i * (RAD + 1) + RAD / 2)) / 2); edges.push({ n, solid, ghost, rings }); n.kids?.forEach(grow); }; grow(top);
  leaves.forEach((o, i) => { const m = creature(s, o.id); m.position.set(o.x, o.y + 0.04, o.z); m.rotation.y = -o.x * 0.05; root.add(m); tips[o.id] = Object.assign(o, { m }); if (['chimp', 'chicken', 'fly', 'mushroom', 'banana', 'ecoli'].includes(o.id)) s.onClick(m, () => root.visible && s.set('b', o.id)); s.label(NAMES[o.id], () => root.visible && [o.x, o.y + (i % 2 ? 0.98 : 0.74), o.z], { side: 'top', plain: true }); });
  for (const [t, name] of [[0, 'today'], [0.1, '100 million'], [0.5, '500 million'], [1, '1 billion'], [2, '2 billion'], [4, '4 billion years']]) { root.add(s.cyl(0.012, 0.22, 'muted', { at: [-4.4, Y(t), 0.5], rot: [0, 0, Math.PI / 2], seg: 8 })); s.label(name, () => root.visible && [-4.3, Y(t), 0.5], { side: 'right', plain: true }); }
  root.add(s.cyl(0.014, H, 'muted', { at: [-4.4, Y0 + H / 2, 0.5], seg: 8 }));
  const sheet = s.box(7.5, 0.012, 2.1, 'water', { opacity: 0.22, cast: false }); root.add(sheet); const riders = ['accent', 'orange'].map((c) => { const b = s.ball(0.13, c, { seg: 24 }); b.material = b.material.clone(); root.add(b); return b; }), halo = s.ring(0.2, 0.022, 'violet', { rot: [Math.PI / 2, 0, 0] }); root.add(halo);
  const line = (id) => { const out = []; for (let n = tips[id]; n?.up; n = n.up) out.push(n); return out; }; let A = [], B = [], meet = top, shown = -1, grown = s.calm ? 1 : 0;
  const mark = () => { A = line(p.a); B = line(p.b); meet = A.find((n) => B.includes(n)) ?? top; for (const e of edges) { const ia = A.includes(e.n), ib = B.includes(e.n), c = s.tone(ia && ib ? 'violet' : ia ? 'accent' : ib ? 'orange' : 'wood'); e.solid.material.color.copy(c); e.ghost.material.color.copy(c); } halo.position.set(meet.x, meet.y, meet.z); shown = -1; };
  const at = (path, y) => { const n = path.find((m) => m.up.y <= y + 1e-6) ?? path[path.length - 1]; return on(n, y); };
  s.anchor('join', () => root.visible && meet.kids && [meet.x, meet.y, meet.z + 0.1]); s.anchor('luca', () => root.visible && (meet !== top) && [top.x, top.y, top.z + 0.1]); s.anchor('tipA', () => root.visible && [tips[p.a].x, tips[p.a].y + 0.35, tips[p.a].z + 0.1]); s.anchor('tipB', () => root.visible && [tips[p.b].x, tips[p.b].y + 0.3, tips[p.b].z + 0.1]); s.anchor('level', () => root.visible && [2.6, Y(p.back), 1]); s.anchor('riderA', () => root.visible && riders[0].position);
  return { root, mark, split: () => meet.t, read() { const n = edges.filter((e) => (e.n.t <= p.back || e.n.t === 0) && e.n.up.t > p.back && e.n !== top).length || 1; s.read('a', p.back < 0.003 ? 'Today' : `${ago(Math.max(p.back, 0.01)).replace('about ', '')}`); s.read('b', `${n} ${n === 1 ? 'branch leads' : 'branches lead'} to these 12`); s.read('c', p.a === p.b ? 'the same species' : `${NAMES[p.a]} and ${p.b === 'ecoli' ? 'E. coli' : NAMES[p.b].toLowerCase()} meet ${ago(meet.t)}`); },
    update(dt, t) { grown = Math.min(1, grown + dt / 1.6); const y = Math.min(Y(p.back), 0.3 + (H + Y0 - 0.3) * grown * (2 - grown)); if (shown !== y) { shown = y; sheet.position.set(0.47, y, 0); for (const e of edges) { const k = e.rings.filter((q) => q <= y + 0.012).length - 1; e.solid.geometry.setDrawRange(0, Math.max(0, k) * RAD * 6); e.solid.visible = k > 0; } riders[0].position.set(...at(A, y)); riders[1].position.set(...at(B, y)); const one = p.back >= meet.t - 0.002; riders[1].visible = !one; riders[0].material.color.copy(s.tone(one ? 'violet' : 'accent')); } halo.scale.setScalar(1 + 0.08 * Math.sin(t * 2.5)); } };
}

// ---------- 2. the forest floor ----------

function forest(s) {
  const { p } = s, root = s.add(s.group()), r = s.rng(11), G = 1.75, OX = -0.7, kinds = { chitin: [], cellulose: [] }, own = (m, k) => { m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.userData.was = o.material.color.clone(); kinds[k].push(o); } }); return m; };
  root.add(s.box(5.6, G, 0.7, 'soil', { at: [-1.35, G / 2, -0.75] }), s.box(5.6, 0.12, 1.5, 'soil', { at: [-1.35, 0.06, 0.1] }), s.box(5.6, 0.08, 0.72, 'grass', { at: [-1.35, G + 0.03, -0.75] })); for (let i = 0; i < 16; i++) root.add(s.blob(r.range(0.05, 0.13), 'stone', { seg: 2, seed: i, at: [r.range(-4, 1.3), r.range(0.2, 1.5), -0.42] }));
  const log = own(s.cyl(0.3, 2.1, 'darkwood', { at: [OX + 0.35, 0.78, -0.12], rot: [0, 0.12, Math.PI / 2 + 0.06], seg: 28 }), 'cellulose'), end = own(s.cyl(0.27, 0.02, 'wood', { at: [OX + 1.41, 0.84, -0.25], rot: [0, 0.12, Math.PI / 2 + 0.06], seg: 28 }), 'cellulose'); root.add(log, end);
  const threads = []; const branch = (x, y, z, dir, born, depth) => { const pts = [[x, y, z]], L = r.range(0.5, 0.95) * (1 - depth * 0.13); let a = dir; for (let i = 0; i < 6; i++) { a += r.range(-0.3, 0.3); x += Math.cos(a) * L / 6; y = clamp(y + Math.sin(a) * L / 6, 0.18, 1.62); x = clamp(x, -2.6, 1.3); z = clamp(z + r.range(-0.03, 0.05), -0.36, 0.42); pts.push([x, y, z]); } const m = own(s.tube(pts, 0.021 - depth * 0.003, 'bone', { seg: 14 }), 'chitin'); root.add(m); threads.push({ m, born, all: m.geometry.index.count, mid: pts[4] }); if (depth < 4) for (let k = 0; k < (depth < 2 ? 3 : 2); k++) { const q = pts[r.int(3, 6)]; branch(...q, a + r.range(-1.1, 1.1), born + r.range(3, 5.5), depth + 1); } };
  for (const a of [0.2, 3.5, -1.3]) branch(OX - 0.1, 1.18, 0.22, a, 0, 1);
  const caps = [[OX - 0.35, 1.05, 'brick'], [OX + 0.2, 0.72, 'brick'], [OX - 0.85, 0.55, 'brick']].map(([x, h, c], i) => { const g = own(mushroomModel(s, h, c), 'chitin'); g.position.set(x, G + 0.05, -0.6 + i * 0.07); root.add(g); const st = own(s.tube([[x, G + 0.08, -0.45], [x + 0.05, 1.5, -0.2], [OX - 0.1, 1.2, 0.18]], 0.03, 'bone'), 'chitin'); root.add(st); return { g, st, h, i }; });
  const plant = s.group(own(s.tube([[0, 0, 0], [0.04, 0.6, 0], [-0.02, 1.25, 0]], 0.04, 'green'), 'cellulose')); [[0.35, 0.3, 0.75], [2.9, 0.55, 0.8], [0.9, 0.85, 0.7], [3.6, 1.1, 0.62], [5.4, 0.75, 0.66]].forEach(([a, y, k]) => { const l = own(leaf(s, { size: k }), 'cellulose'); l.position.set(0, y, 0); l.rotation.set(0.75, a, 0.42); plant.add(l); }); for (const [x, y, z] of [[-0.3, -0.7, 0.4], [0.28, -0.9, 0.45], [0, -1.15, 0.42]]) plant.add(own(s.tube([[0, 0, 0], [x * 0.4, y * 0.35, z], [x, y, z]], 0.024, 'sand'), 'cellulose')); plant.position.set(-3.35, G + 0.05, -0.72); root.add(plant); const sol = sun(s, { r: 0.3 }); sol.position.set(-4, 3.85, -0.8); root.add(sol);
  const bug = s.group(own(s.blob(0.24, 'darkwood', { bump: 0.01, seg: 4, squash: [1.35, 0.72, 1], at: [0, 0.2, 0] }), 'chitin'), own(s.ball(0.12, 'ink', { at: [0.34, 0.16, 0], seg: 18 }), 'chitin'), own(s.tube(Array.from({ length: 9 }, (_, i) => { const a = 0.35 + (i / 8) * 2.4; return [0.328 * Math.cos(a), 0.2 + 0.176 * Math.sin(a), 0]; }), 0.009, 'black'), 'chitin'), ...[-1, 0, 1].flatMap((i) => [-1, 1].map((k) => own(s.cyl(0.018, 0.26, 'ink', { at: [i * 0.17, 0.08, 0.2 * k], rot: [0.9 * -k, 0, 0], seg: 6 }), 'chitin')))); bug.position.set(0.85, G + 0.06, -0.55); bug.rotation.y = 0.35; bug.scale.setScalar(1.15); root.add(bug); const bite = own(leaf(s, { size: 0.55 }), 'cellulose'); bite.position.set(1.28, G + 0.14, -0.62); bite.rotation.set(0.9, -0.3, 0); root.add(bite);
  // the enlarged thread
  const C = [2.95, 1.95, 0], R = 1.12; root.add(s.ball(R, 'paper', { at: C, opacity: 0.35, cast: false }), s.cyl(0.42, 0.86, 'stone', { top: 0.3, at: [C[0], 0.43, 0] })); const wall = own(s.capsule(0.27, 1.05, 'bone', { at: [C[0] - 0.42, C[1] + 0.1, 0], rot: [0, 0, Math.PI / 2 - 0.15], opacity: 0.55, cast: false }), 'chitin'), sap = s.capsule(0.19, 0.95, 'sand', { opacity: 0.45, cast: false, at: [C[0] - 0.42, C[1] + 0.1, 0], rot: [0, 0, Math.PI / 2 - 0.15] }); root.add(wall, sap, own(s.box(0.42, 1.25, 0.6, 'wood', { at: [C[0] + 0.72, C[1], 0], r: 0.06 }), 'cellulose'));
  const juice = s.many('ball', 26, 'violet', { r: 0.034, cast: false }), sugar = s.many(s.box(0.085, 0.085, 0.085, 'yellow').geometry, 22, 'yellow', { cast: false }), light = s.many('ball', 16, 'sun', { r: 0.03, cast: false }); root.add(juice.mesh, sugar.mesh, light.mesh); const J = Array.from({ length: 26 }, () => [r.range(-1, 1), r.range(-1, 1), r()]), tipX = C[0] + 0.27, tipY = C[1] + 0.2;
  s.label('a thread, enlarged', () => root.visible && [C[0], 0.62, 0.45], { side: 'bottom', plain: true }); s.label('chitin', () => root.visible && p.wall && [0.85, G + 0.62, -0.4], { side: 'top' }); s.label('cellulose', () => root.visible && p.wall && [-3.35, G + 1.55, -0.6], { side: 'top' }); s.label('cellulose', () => root.visible && p.wall && [OX + 0.85, 0.74, 0.25], { side: 'bottom' });
  s.anchor('cap', () => root.visible && [OX - 0.35, G + 0.05 + caps[0].g.scale.x * 0.8, -0.3]); s.anchor('thread', () => root.visible && threads.find((f) => f.born === 0 && f.mid[0] < OX - 0.2)?.mid); s.anchor('juice', () => root.visible && [tipX + 0.12, tipY - 0.02, 0.2]); s.anchor('beetle', () => root.visible && [0.8, G + 0.42, -0.35]); s.anchor('leaf', () => root.visible && [-2.95, G + 0.62, -0.55]); s.anchor('plantroot', () => root.visible && [-3.2, 1.1, -0.28]); let was = null;
  return { root, read() { s.read('a', `day ${Math.round(p.day)}`); s.read('b', p.day < 29 ? 'only threads so far' : 'mushrooms are out'); s.read('c', p.wall ? 'orange: chitin · green: cellulose' : 'the thread digests wood from outside'); },
    update(dt, t) {
      for (const f of threads) { const u = clamp((p.day - f.born) / 5, 0, 1); f.m.visible = u > 0.02; f.m.geometry.setDrawRange(0, Math.round(u * 14) * 72); } for (const c of caps) { const u = clamp((p.day - 28 - c.i * 1.5) / 6, 0, 1), e = u * u * (3 - 2 * u); c.g.visible = c.st.visible = u > 0; c.g.scale.set(c.h * (0.35 + 0.65 * e), c.h * Math.max(0.05, e), c.h * (0.35 + 0.65 * e)); }
      if (was !== p.wall) { was = p.wall; for (const [k, name] of [['chitin', 'orange'], ['cellulose', 'green']]) for (const o of kinds[k]) o.material.color.copy(p.wall ? s.tone(name) : o.material.userData.was); }
      J.forEach(([a, b, c], i) => { const u = (t * 0.22 + c) % 1; juice.at(i, tipX - 0.02 + u * 0.3, tipY + a * 0.3 * (0.4 + u * 0.6), b * 0.24, u > 0.94 ? 0.01 : 1); if (i < 22) { const v = (t * 0.16 + c) % 1; sugar.at(i, tipX + 0.2 - v * 0.75, tipY - 0.02 - 0.11 * v + b * 0.32 * (1 - v) * (1 - v * 0.5), a * 0.2 * (1 - v), 1 - v * 0.35); } if (i < 16) { const w = (t * 0.3 + c) % 1; light.at(i, lerp(-3.9, -3.1 + a * 0.35, w), lerp(3.7, G + 0.8 + b * 0.2, w), -0.75 + b * 0.25 * w, 1); } }); juice.done(); sugar.done(); light.done(); bug.rotation.z = Math.sin(t * 5) * 0.02;
    } };
}

// ---------- 3. one protein in two living things ----------

function letters(s) {
  const { p } = s, root = s.add(s.group()), COLS = 26, N = 104, models = { a: {}, b: {} }, X = (i) => (i % COLS - 12.5) * 0.285, ROW = (i) => 4.02 - Math.floor(i / COLS) * 0.8, Z = (i) => -0.5 + 0.95 * (X(i) / 3.6) ** 2; let same = 0, seen = 0, first = { s: 2, d: 3 };
  const top = s.many('ball', N, 'leaf', { r: 0.112 }), low = s.many('ball', N, 'leaf', { r: 0.112 }), rods = s.many(s.cyl(0.032, 0.2, 'leaf', { seg: 8 }).geometry, N, 'leaf'); root.add(top.mesh, low.mesh, rods.mesh);
  for (const [side, ids, x] of [['a', ['human', 'mushroom', 'banana'], -1.5], ['b', ['chimp', 'chicken', 'fly', 'mushroom', 'banana', 'ecoli'], 1.5]]) for (const id of ids) { const g = creature(s, id); g.scale.setScalar(1.55); g.position.set(x, 0.12, 0.5); root.add(g); models[side][id] = g; s.label(NAMES[id], () => g.visible && root.visible && [x + (side === 'a' ? -0.55 : 0.55), 0.45, 0.5], { side: side === 'a' ? 'left' : 'right', plain: true }); s.label(NAMES[id], () => g.visible && root.visible && (side === 'a' || SEQ[p.gene][id]) && [X(0) - 0.12, ROW(0) + (side === 'a' ? 0.165 : -0.165), Z(0)], { side: 'left', plain: true }); } for (const x of [-1.5, 1.5]) root.add(s.cyl(0.55, 0.12, 'stone', { at: [x, 0.06, 0.5] }));
  const lay = () => { const A = SEQ[p.gene][p.a], B = SEQ[p.gene][p.b] ?? ''; same = seen = 0; first = { s: -1, d: -1 }; for (const k of ['a', 'b']) for (const [id, g] of Object.entries(models[k])) g.visible = id === p[k]; for (let i = 0; i < N; i++) { const has = i < A.length, hb = i < B.length, ok = has && hb && A[i] === B[i], on = i < p.read && has && hb, off = on && !ok ? 0.07 : 0, y = ROW(i), z = Z(i); if (on) { seen++; if (ok) same++; } if (has) top.at(i, X(i), y + 0.165 + off * 0.5, z, 1).tint(i, on ? (ok ? 'leaf' : 'red') : 'grey'); else top.hide(i); if (hb) low.at(i, X(i), y - 0.165 - off * 0.5, z + off, 1).tint(i, on ? (ok ? 'leaf' : 'red') : 'sand'); else low.hide(i); if (on && ok) rods.at(i, X(i), y, z, 1); else rods.hide(i); if (on && Math.floor(i / COLS) === 1 && i % COLS > 7) { if (ok && first.s < 0) first.s = i; if (!ok && first.d < 0) first.d = i; } } top.done(); low.done(); rods.done(); };
  s.anchor('same', () => root.visible && first.s >= 0 && [X(first.s), ROW(first.s), Z(first.s) + 0.12]); s.anchor('diff', () => root.visible && first.d >= 0 && [X(first.d), ROW(first.d) - 0.18, Z(first.d) + 0.15]); s.anchor('spine', () => root.visible && [X(60), ROW(60) + 0.17, Z(60) + 0.1]);
  return { root, lay, read() { const B = SEQ[p.gene][p.b]; s.read('a', B ? `${seen} pairs compared` : 'no close match'); s.read('b', B ? `${same} are the same` : `${NAMES[p.b]} has no protein like this`); s.read('c', B && seen ? `${Math.round((same / seen) * 100)} % the same` : '–'); }, update() {} };
}
