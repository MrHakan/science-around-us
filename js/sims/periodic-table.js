// The periodic table as a landscape: 118 tiles that rise with a measured property (PubChem data) or
// melt and boil with temperature. Two more scenes use the table: a hydrogen and a helium balloon with
// their real lift, and iron and gold atoms meeting oxygen.
import { fmt, clamp } from '../kit.js';
import { flame, MOLECULES, ATOM } from '../sim/props.js';
import { ELEMENTS, byZ } from '../data/elements.js';

const FAMILY = { 'Alkali metal': 'red', 'Alkaline earth metal': 'orange', 'Transition metal': 'sand', 'Post-transition metal': 'teal', Metalloid: 'leaf', Nonmetal: 'blue', Halogen: 'violet', 'Noble gas': 'pink', Lanthanide: 'brown', Actinide: 'stone' };
const PROPS = { flat: null, en: ['electronegativity', 0.6, 4, '', 2], radius: ['radius_pm', 100, 350, ' pm', 0], ion: ['ionization_eV', 3, 25, ' eV', 1], melt: ['melt_K', 0, 3900, ' K', 0] };
const NAME = { Aluminum: 'Aluminium', Cesium: 'Caesium', Sulfur: 'Sulphur' };
const nameOf = (e) => NAME[e.name] || e.name;
const DX = 0.62, DZ = 0.68;
const place = (e) => [(e.x - 9.5) * DX, 0, (e.y - 5 + (e.y > 7 ? -0.35 : 0)) * DZ];
const GAPS = [21, 31, 32];

export default {
  id: 'periodic-table',
  label: 'The periodic table as 118 small blocks that rise like towers with a chosen property',
  shadow: 7,
  views: {
    home: { from: [-1.5, 10.2, 9.2], at: [0, 0.35, -0.15] },
    low: { from: [-4.6, 5, 10.4], at: [0, 0.7, 0] },
    metals: { from: [-1.5, 4.6, 7.4], at: [0.5, 0.7, 0.4] },
    corner: { from: [1.6, 5.2, 5.6], at: [3.9, 1.1, -1.7] },
    balloons: { from: [0.4, 3, 12.6], at: [0, 2.65, 0] },
    inside: { from: [0.3, 3.9, 7.6], at: [0, 3.35, 0] },
    rain: { from: [0.3, 4.6, 11], at: [0, 1, 0.1] },
    iron: { from: [-1.7, 2.9, 5.6], at: [-2.3, 0.95, -0.3] },
    goldside: { from: [1.8, 2.9, 5.6], at: [2.4, 0.95, -0.3] },
  },
  params: {
    mode: { label: 'Show', value: 'table', options: [{ value: 'table', label: 'The table', view: 'home' }, { value: 'balloon', label: 'Two balloons', view: 'balloons' }, { value: 'rust', label: 'Iron and gold', view: 'rain' }] },
    by: { label: 'Height of the tiles', value: 'flat', options: [{ value: 'flat', label: 'Flat' }, { value: 'en', label: 'Electronegativity' }, { value: 'radius', label: 'Atom size' }, { value: 'ion', label: 'Ionisation energy' }, { value: 'melt', label: 'Melting point' }], when: (p) => p.mode === 'table' },
    colour: { label: 'Colour of the tiles', value: 'family', options: [{ value: 'family', label: 'Family' }, { value: 'state', label: 'Solid, liquid or gas' }], when: (p) => p.mode === 'table' },
    z: { label: 'Element', min: 1, max: 118, step: 1, value: 6, format: (v) => `${v} ${byZ(v).symbol}`, when: (p) => p.mode === 'table' },
    temp: { label: 'Temperature', min: -273, max: 4000, step: 1, value: 20, unit: '°C', when: (p) => p.mode === 'table' && p.colour === 'state' },
    size: { label: 'Balloon width', min: 20, max: 60, step: 1, value: 30, unit: 'cm', when: (p) => p.mode === 'balloon' },
    years: { label: 'Years in the rain', min: 0, max: 20, step: 0.1, value: 0, digits: 0, when: (p) => p.mode === 'rust' },
  },
  actions: { helium: 'Find helium', gold: 'Find gold', gaps: 'Mendeleev’s gaps', hand: 'Warm to 32 °C', flame: { label: 'Bring a flame', primary: true }, reset: 'Reset' },
  readouts: { a: { table: 'Showing', balloon: 'Now', rust: 'Time' }, b: 'Family', c: { table: 'State', balloon: 'State', rust: 'Iron' }, d: { table: 'Value', balloon: 'They can lift', rust: 'Gold' } },
  notes: {
    tile: { title: 'One element', text: 'Click any tile, or use the Element slider. The number is the count of protons in its nucleus.' },
    column: { title: 'A column', text: 'Elements above each other have the same number of outer electrons, so they behave alike.' },
    he: { title: 'Helium', text: 'Single atoms, content on their own. The balloon holds as many of them as the other one holds hydrogen molecules.' },
    h2: { title: 'Hydrogen', text: 'Atoms in pairs. Lighter than helium, but eager to join with oxygen from the air.' },
    ironatom: { title: 'Iron atoms', text: 'Drag “Years in the rain” and watch oxygen (red) settle between them. The brown layer is rust.' },
    goldatom: { title: 'Gold atoms', text: 'Oxygen touches them all the time and leaves again.' },
  },
  anchors: ['lifts', 'fire', 'free', 'oxide', 'bounce', 'nail', 'ring', 'inh', 'inhe'],

  build(s) {
    const { p } = s;
    s.ground(-0.14);
    const scenes = { table: table(s), balloon: balloons(s), rust: rust(s) };
    const show = (m) => s.set('mode', m);
    return {
      on: { mode(v) { for (const [k, m] of Object.entries(scenes)) m.root.visible = k === v; scenes[v].start(); }, by: () => scenes.table.plain(), z: () => scenes.table.plain(), colour: () => scenes.table.plain() },
      act: {
        helium() { show('table'); s.set('z', 2); }, gold() { show('table'); s.set('z', 79); },
        gaps() { show('table'); s.set('colour', 'family'); s.set('by', 'flat'); scenes.table.mark(); }, hand() { show('table'); s.set('by', 'flat'); s.set('colour', 'state'); s.set('temp', 32); },
        flame() { show('balloon'); scenes.balloon.light(); },
        reset() { if (p.mode === 'table') { s.set('by', 'flat'); s.set('colour', 'family'); s.set('z', 6); s.set('temp', 20); } if (p.mode === 'balloon') s.set('size', 30); if (p.mode === 'rust') s.set('years', 0); scenes[p.mode].start(); },
      },
      update(dt, t) { scenes[p.mode].update(dt, t); },
    };
  },
};

// ---------- 1. the table ----------

function table(s) {
  const { p, THREE } = s, root = s.add(s.group());
  root.add(s.box(18 * DX + 0.5, 0.1, 9 * DZ + 0.5, 'panel', { at: [0, -0.08, -0.05], r: 0.04, rough: 0.95 }));
  const g = new THREE.BoxGeometry(DX * 0.92, 1, DZ * 0.92); g.translate(0, 0.5, 0);
  const tiles = s.many(g, 118, 'white', { rough: 0.85 }); root.add(tiles.mesh);
  // Symbols are printed on the tops: one picture with 118 cells, one quad per tile.
  const tex = s.paint(1536, 768, (ctx) => {
    ctx.fillStyle = '#25231f'; ctx.textAlign = 'center';
    ELEMENTS.forEach((e, i) => { const x = (i % 16) * 96 + 48, y = Math.floor(i / 16) * 96; ctx.font = '600 44px Inter, system-ui, sans-serif'; ctx.fillText(e.symbol, x, y + 72); ctx.font = '500 20px Inter, system-ui, sans-serif'; ctx.fillText(e.z, x, y + 28); });
  });
  const top = new THREE.BufferGeometry(), P = new Float32Array(118 * 12), U = new Float32Array(118 * 8), I = [];
  ELEMENTS.forEach((e, i) => {
    const [x, , z] = place(e), a = DX * 0.44, b = DZ * 0.44, u = (i % 16) / 16, v = 1 - Math.floor(i / 16) / 8;
    P.set([x - a, 0, z - b, x + a, 0, z - b, x + a, 0, z + b, x - a, 0, z + b], i * 12); U.set([u, v, u + 1 / 16, v, u + 1 / 16, v - 1 / 8, u, v - 1 / 8], i * 8); I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
  });
  top.setAttribute('position', new THREE.BufferAttribute(P, 3)); top.setAttribute('uv', new THREE.BufferAttribute(U, 2)); top.setIndex(I);
  const print = s.textured(top, tex, { plain: true, cast: false }); print.material.transparent = true; print.frustumCulled = false; root.add(print);
  const h = new Float32Array(118).fill(0.12), tint = ELEMENTS.map(() => new THREE.Color('white')), q = new THREE.Quaternion(), white = new THREE.Color(s.c.dark ? '#d9d2c4' : '#ffffff');
  const soft = (name, k = 0.42) => s.tone(name).lerp(white, k);
  const fam = Object.fromEntries(Object.entries(FAMILY).map(([k, v]) => [k, soft(v)])), phase = { solid: soft('stone', 0.5), liquid: soft('blue', 0.25), gas: soft('hot', 0.3), none: soft('faint', 0.6) }, pale = s.tone('rule').lerp(white, 0.4), hit = soft('accent', 0.1);
  let gaps = false, clock = 0;
  const stateOf = (e, T) => (e.melt_K == null && e.boil_K == null ? 'none' : e.boil_K != null && T >= e.boil_K ? 'gas' : e.melt_K != null && T >= e.melt_K ? 'liquid' : 'solid');
  const tall = (e) => { const d = PROPS[p.by]; if (!d) return 0.12; const v = e[d[0]]; return v == null ? 0.04 : 0.12 + 2.3 * clamp((v - d[1]) / (d[2] - d[1]), 0, 1); };
  s.onClick(tiles.mesh, (pt) => { if (p.mode !== 'table') return; let best = 0, near = 9; ELEMENTS.forEach((e, i) => { const [x, , z] = place(e), d = Math.hypot(pt.x - x, pt.z - z); if (d < near) { near = d; best = i; } }); s.set('z', best + 1); });
  const topOf = (z) => { const [x, , q0] = place(byZ(z)); return [x, h[z - 1] + 0.02, q0]; };
  s.anchor('tile', () => root.visible && !gaps && topOf(p.z)); s.anchor('column', () => root.visible && [place(byZ(118))[0] + DX * 0.5, h[53], place(byZ(54))[2]]);
  const tag = s.label('', () => root.visible && !gaps && topOf(p.z), { side: 'top', tone: 'accent', priority: 2 });
  const three = GAPS.map((z) => s.label(nameOf(byZ(z)), () => root.visible && gaps && topOf(z), { side: 'top' }));
  return {
    root,
    start() { gaps = false; },
    plain() { gaps = false; },
    mark() { gaps = true; },
    update(dt) {
      const k = Math.min(1, dt * 4), T = p.temp + 273.15, k2 = Math.min(1, dt * 7);
      ELEMENTS.forEach((e, i) => {
        const on = gaps ? GAPS.includes(e.z) : e.z === p.z;
        const want = tall(e) + (on ? (gaps ? 0.75 : p.by === 'flat' ? 0.3 : 0) : 0);
        h[i] += (want - h[i]) * k;
        const c = gaps ? (on ? hit : pale) : on && p.by !== 'flat' ? hit : p.colour === 'state' ? phase[stateOf(e, T)] : fam[e.block];
        tint[i].lerp(c, k2);
        const [x, , z] = place(e);
        tiles.turn(i, x, 0, z, [1, h[i], 1], q).tint(i, tint[i]);
        for (let j = 0; j < 4; j++) P[i * 12 + j * 3 + 1] = h[i] + 0.006;
      });
      tiles.done(); top.attributes.position.needsUpdate = true;
      if ((clock += dt) < 0.1) return; clock = 0;
      const e = byZ(p.z), d = PROPS[p.by], v = d && e[d[0]], st = { solid: 'solid', liquid: 'liquid', gas: 'gas', none: 'not measured' }[stateOf(e, p.colour === 'state' ? T : 293)];
      tag.set(`${nameOf(e)}${d ? `: ${v == null ? 'not measured' : fmt(v, d[4]) + d[3]}` : ''}`);
      s.read('a', gaps ? 'Scandium, gallium, germanium' : `${nameOf(e)}, ${e.z} protons`); s.read('b', gaps ? 'Found 1879, 1875 and 1886' : e.block.replace('Nonmetal', 'Non-metal')); s.read('c', `${st} at ${fmt(p.colour === 'state' ? p.temp : 20)} °C`);
      s.read('d', d ? (v == null ? 'not measured' : `${fmt(v, d[4])}${d[3]}`) : `${fmt(e.mass, 1)} atomic mass units`);
      three.forEach((l) => l.show(gaps));
    },
  };
}

// ---------- 2. hydrogen or helium ----------

const RHO = { air: 1.204, H2: 0.0838, He: 0.1664 }; // kg/m³ at 20 °C and sea-level pressure

function balloons(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(4), Y = 3.5, X = 1.75, N = 34;
  root.add(s.box(7.6, 0.16, 3, 'wood', { at: [0, -0.08, 0], r: 0.04 }));
  const SKIN = new THREE.SplineCurve([[0, -1.2], [0.1, -1.17], [0.45, -0.86], [0.8, -0.42], [0.98, 0.05], [0.92, 0.5], [0.62, 0.87], [0.28, 1.03], [0, 1.07]].map((q) => new THREE.Vector2(...q))).getPoints(s.low ? 20 : 56).map((q) => [Math.max(0, q.x), q.y]);
  const make = (x, name) => {
    const g = s.group(s.lathe(SKIN, name, { opacity: 0.3, rough: 0.12, side: undefined, cast: false, seg: 72 }), s.lathe([[0.03, -1.2], [0.05, -1.24], [0.035, -1.27], [0.09, -1.33], [0.115, -1.345], [0.1, -1.36], [0.05, -1.32], [0.02, -1.27]], name, { rough: 0.4 }), s.ring(0.045, 0.014, 'white', { at: [0, -1.265, 0], rot: [Math.PI / 2, 0, 0], seg: 24 }));
    g.children[0].renderOrder = 3; root.add(g); root.add(s.lathe([[0.001, 0], [0.23, 0], [0.25, 0.02], [0.25, 0.17], [0.23, 0.2], [0.1, 0.215], [0.06, 0.24], [0.05, 0.27]], 'iron', { at: [x, 0, 0], side: undefined }), s.ring(0.055, 0.018, 'iron', { at: [x, 0.3, 0], seg: 28 })); return g;
  };
  const skins = [make(-X, 'red'), make(X, 'blue')], strings = [0, 1].map(() => { const r = s.rope(8, 'muted', { r: 0.012 }); root.add(r.bodies.mesh, r.joints.mesh); return r; });
  // The same number of particles in both: equal volumes of gas at equal pressure hold equal numbers.
  const h = s.many('ball', N * 2, ATOM.H[0], { r: 0.085, rough: 0.5 }), he = s.many('ball', N, 'cold', { r: 0.095, rough: 0.5 }), o = s.many('ball', N, ATOM.O[0], { r: 0.1, rough: 0.5 }); root.add(h.mesh, he.mesh, o.mesh);
  const D = Array.from({ length: N * 2 }, () => ({ at: new THREE.Vector3(), v: new THREE.Vector3(), spin: rand() * 6, w: rand.range(3, 6) }));
  const scraps = s.many(new THREE.TetrahedronGeometry(0.13), 28, 'red', { side: 'double' }); root.add(scraps.mesh); const F = Array.from({ length: 28 }, (_, i) => { scraps.tint(i, i < 14 ? 'red' : 'blue'); return { at: new THREE.Vector3(), v: new THREE.Vector3() }; });
  const torch = s.group(s.cyl(0.03, 1.5, 'darkwood', { at: [0, -0.75, 0] })), wick = flame(s, { size: 0.55 }); torch.add(wick); root.add(torch);
  const fires = [0, 1, 2, 3, 4, 5, 6].map((i) => { const f = flame(s, { size: 2.6 }); f.position.set(Math.sin(i * 2.4) * 0.55 * (i > 0), Y - 0.9 + (i % 3) * 0.3, Math.cos(i * 2.4) * 0.55 * (i > 0)); root.add(f); return f; });
  const up = [0, 1].map(() => { const a = s.arrow('good', { r: 0.06 }); root.add(a); return a; });
  const tags = ['hydrogen', 'helium'].map((n, i) => s.label(n, () => root.visible && [i ? X : -X, 0.42, 0.25], { side: 'top' }));
  const lab = [0, 1].map((i) => s.label('', () => root.visible && up[i].visible && burn < 0 && up[i].tip, { side: 'right', tone: 'good' }));
  let burn = -1, clock = 0, r = 1.1;
  const inside = (q) => { const y = rand.range(-0.8, 0.85), a = rand() * 6.28, m = (0.82 - Math.max(0, -y - 0.2) * 0.75 - Math.max(0, y - 0.4) * 0.6) * Math.sqrt(rand()); q.set(m * Math.cos(a), y, m * Math.sin(a)); };
  const fits = (q) => Math.hypot(q.x, q.z) < 0.84 - Math.max(0, -q.y - 0.2) * 0.75 - Math.max(0, q.y - 0.4) * 0.6 && q.y > -0.95 && q.y < 0.92;
  s.anchor('h2', () => root.visible && burn < 0 && [-X + 0.3 * r, Y + 0.35 * r, 0.7 * r]); s.anchor('he', () => root.visible && burn < 0 && [X + 0.3 * r, Y + 0.35 * r, 0.7 * r]); s.anchor('lifts', () => [-X, Y + 1.35 * r, 0]); s.anchor('fire', () => (burn > 5 ? D[3].at.clone() : [-X + 0.2, Y + 0.2, 0.3])); s.anchor('free', () => D[N + 3].at.clone()); s.anchor('inh', () => D[2].at.clone()); s.anchor('inhe', () => D[N + 2].at.clone());
  return {
    root,
    start() { burn = -1; D.forEach((d, i) => { inside(d.at); d.at.multiplyScalar(1.1).add(new THREE.Vector3(i < N ? -X : X, Y, 0)); d.v.set(rand.gauss(), rand.gauss(), rand.gauss()).multiplyScalar(i < N ? 1.5 : 1.06); }); F.forEach((f) => f.at.set(0, -9, 0)); },
    light() { this.start(); burn = 0; },
    update(dt, t) {
      // 1 unit of width = 27 cm at the start; the arrows show the real lift.
      const was = burn; if (burn >= 0) burn += dt; r += ((p.size / 30) ** 0.6 * 1.1 - r) * Math.min(1, dt * 4);
      const popped = [burn > 2, burn > 7], first = [was <= 2 && popped[0], was <= 7 && popped[1]];
      const goal = burn < 0 ? [5, 1.2, 1.4] : burn < 2.4 ? [-X + 0.55, Y - 1.05 * r - 0.15, 0.55] : burn < 5.6 ? [0, 1.7, 1.2] : burn < 7.6 ? [X - 0.55, Y - 1.05 * r - 0.15, 0.55] : [4.6, 1.2, 1.4];
      torch.position.lerp(new THREE.Vector3(...goal), Math.min(1, dt * 4)); torch.visible = burn >= 0; wick.flicker(t);
      skins.forEach((g, i) => { const x = i ? X : -X, y = Y + Math.sin(t * 1.1 + i * 2) * 0.05; g.visible = !popped[i]; g.position.set(x + Math.sin(t * 0.8 + i) * 0.05, y, 0); g.scale.setScalar(r); const b = g.position; strings[i].set(popped[i] ? Array.from({ length: 9 }, (_, k) => [x + 0.35 + Math.sin(k) * 0.1 + k * 0.08, 0.05, 0.2 + k * 0.03]) : Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [x + (b.x - x) * u, 0.3 + (b.y - 1.33 * r - 0.3) * u, 0]; })); });
      const q = new THREE.Vector3(), ax = new THREE.Vector3();
      const water = MOLECULES.H2O.atoms;
      D.forEach((d, i) => {
        const left = i < N, k = left ? 0 : 1;
        if (first[k]) { q.copy(d.at).sub(skins[k].position).normalize(); d.v.addScaledVector(q, 2.2); }
        if (popped[k]) { d.v.multiplyScalar(Math.exp(-dt * 1.3)); d.v.y += dt * (left ? 0.12 : 0.3); d.v.x += rand.gauss() * dt * 2; d.v.z += rand.gauss() * dt * 2; }
        d.at.addScaledVector(d.v, dt * 0.8);
        if (!popped[k]) { q.copy(d.at).sub(skins[k].position).divideScalar(r); if (!fits(q)) { q.set(-q.x, -q.y * 0.4, -q.z).normalize(); const sp = d.v.length(); d.v.set(q.x + rand.gauss() * 0.5, q.y + rand.gauss() * 0.7, q.z + rand.gauss() * 0.5).normalize().multiplyScalar(sp); d.at.sub(skins[k].position).multiplyScalar(0.985).add(skins[k].position); } }
        d.spin += dt * d.w;
        if (!left) { he.at(i - N, d.at.x, d.at.y, d.at.z); return; }
        ax.set(Math.cos(d.spin), Math.sin(d.spin * 0.7) * 0.6, Math.sin(d.spin));
        const wet = burn > 2.1 + (i / N) * 1.6;
        if (wet) { const c = Math.cos(d.spin * 0.4), n = Math.sin(d.spin * 0.4); [0, 1].forEach((j) => { const [, wx, wy] = water[j + 1]; h.at(i * 2 + j, d.at.x + (wx * c - wy * n) * 0.17, d.at.y + (wx * n + wy * c) * 0.17, d.at.z); }); o.at(i, d.at.x, d.at.y, d.at.z); } else { h.at(i * 2, d.at.x + ax.x * 0.055, d.at.y + ax.y * 0.055, d.at.z + ax.z * 0.055); h.at(i * 2 + 1, d.at.x - ax.x * 0.055, d.at.y - ax.y * 0.055, d.at.z - ax.z * 0.055); o.hide(i); }
      });
      h.done(); he.done(); o.done();
      F.forEach((f, i) => { const k = i < 14 ? 0 : 1; if (first[k]) { f.at.copy(skins[k].position); f.v.set(rand.gauss() * 1.6, rand.gauss() * 1.6 + 1, rand.gauss() * 1.6); } f.v.y -= dt * 6; f.v.multiplyScalar(Math.exp(-dt * 1.4)); f.at.addScaledVector(f.v, dt); if (f.at.y < 0.05 && popped[k]) { f.at.y = 0.05; f.v.set(0, 0, 0); } if (popped[k]) scraps.at(i, f.at.x, f.at.y, f.at.z); else scraps.hide(i); }); scraps.done();
      // The hydrogen fire grows in a moment and rises as it burns out (shown several times slower than real).
      const a = burn - 2, grow = a < 0 ? 0 : a < 0.5 ? a * 2 : Math.max(0, 1 - (a - 0.5) / 2.8); fires.forEach((f, i) => { f.position.x = -X + Math.sin(i * 2.4) * 0.75 * (i > 0) * (0.4 + grow); f.position.y = Y - 1 + (i % 3) * 0.35 + Math.max(0, a) * 0.5; f.flicker(t + i, grow * (0.75 + (i % 3) * 0.16)); });
      const vol = Math.PI / 6 * (p.size / 100) ** 3, lift = [(RHO.air - RHO.H2) * vol * 1000, (RHO.air - RHO.He) * vol * 1000];
      up.forEach((x, i) => { const b = skins[i].position; x.set([b.x, b.y + 1.1 * r, 0], [b.x, b.y + 1.1 * r + Math.min(1.5, lift[i] * 0.05), 0]); if (burn >= 0) x.visible = false; });
      if ((clock += dt) < 0.1) return; clock = 0;
      lab.forEach((l, i) => l.set(`${fmt(lift[i], 1)} g`)); tags.forEach((l) => l.show(true));
      s.read('a', burn < 0 ? 'Two balloons of the same size' : burn < 2 ? 'A flame comes near' : burn < 7 ? 'Hydrogen burns to water' : 'Helium only escapes'); s.read('b', 'Hydrogen: non-metal. Helium: noble gas'); s.read('c', 'Both are gases'); s.read('d', burn < 2 ? `${fmt(lift[0], 1)} g and ${fmt(lift[1], 1)} g` : burn < 7 ? `Only the helium: ${fmt(lift[1], 1)} g` : 'Nothing any more');
    },
  };
}

// ---------- 3. oxygen meets iron and gold ----------

function rust(s) {
  const { p, THREE } = s, root = s.add(s.group()), rand = s.rng(21), A = 0.36, NX = 9, NZ = 6, NY = 3, X = 2.35;
  root.add(s.box(9.4, 0.12, 4, 'wood', { at: [0, -0.07, 0.3], r: 0.04 }));
  // Two blocks of metal atoms, close packed. Order: top layer first, so rust eats its way down.
  const spots = []; for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) spots.push([(i - (NX - 1) / 2 + (k % 2) * 0.5 - 0.25 + (j % 2) * 0.25) * A, A * (0.5 + (NY - 1 - j) * 0.82), (k - (NZ - 1) / 2 + (j % 2) * 0.3) * A * 0.87 - 0.55]);
  const M = spots.length, fe = s.many('ball', M, 'steel', { r: A * 0.5, seg: 2, rough: 0.45, metal: 0.2 }), au = s.many('ball', M, 'gold', { r: A * 0.5, seg: 2, rough: 0.35, metal: 0.2 }); root.add(fe.mesh, au.mesh);
  const order = spots.map((q, i) => [Math.floor(i / (NX * NZ)) + rand() * 0.9, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i), when = new Float32Array(M); order.forEach((i, n) => { when[i] = n / M; });
  const ox = s.many('ball', M * 2, ATOM.O[0], { r: 0.1, seg: 2, rough: 0.5 }), spark = s.many('ball', 30, 'cold', { r: 0.055, seg: 1, plain: true }); root.add(ox.mesh, spark.mesh);
  const cloud = s.many('ball', 60, ATOM.O[0], { r: 0.12, seg: 2, rough: 0.5 }); root.add(cloud.mesh);
  const free = Array.from({ length: 30 }, (_, i) => ({ x: (i % 2 ? X : -X) + rand.range(-1.5, 1.5), y: rand.range(1.5, 3.1), z: rand.range(-1.4, 0.3), v: [rand.gauss() * 0.5, -rand.range(0.5, 1.1), rand.gauss() * 0.4], a: rand() * 6, w: rand.range(1, 3), touch: 0 }));
  // The real things in front of the enlarged atoms: an iron nail and a gold ring.
  const nail = s.group(s.lathe([[0.001, 1.42], [0.27, 1.415], [0.32, 1.385], [0.33, 1.34], [0.3, 1.31], [0.16, 1.27], [0.13, 1.2], ...Array.from({ length: 13 }, (_, i) => [i % 2 ? 0.128 : 0.114, 1.1 - i * 0.045]), [0.13, 0.5], [0.13, -1.3]], 'steel', { rot: [0, 0, Math.PI / 2], side: undefined }), s.mesh(new THREE.ConeGeometry(0.155, 0.44, 4, 1), 'steel', { at: [1.51, 0, 0], rot: [0.5, 0, -Math.PI / 2], flat: true })); // a flat head, grip marks and a point with four faces
  nail.position.set(-X, 0.33, 1.35); nail.rotation.z = 0.02; root.add(nail);
  const skin = s.mat('steel', { rough: 0.6 }).clone(); nail.children.forEach((m) => { m.material = skin; });
  const crumbs = s.many(new THREE.IcosahedronGeometry(0.07, 0), 70, ATOM.Fe[0], { flat: true }); root.add(crumbs.mesh); const C = Array.from({ length: 70 }, () => { const x = rand.range(-1.35, 1.3), a = rand() * 6.28; return [x - X, 0.33 + Math.sin(a) * 0.13, 1.35 + Math.cos(a) * 0.13, rand.range(0.6, 1.5)]; });
  const ring = s.lathe([[0.53, -0.1], [0.56, -0.14], [0.64, -0.15], [0.69, -0.1], [0.715, 0], [0.69, 0.1], [0.64, 0.15], [0.56, 0.14], [0.53, 0.1], [0.52, 0], [0.53, -0.1]], 'gold', { rough: 0.16, seg: 96 }); ring.position.set(X, 0.15, 1.35); root.add(ring);
  const steel = s.tone('steel'), red = s.tone(ATOM.Fe[0]).lerp(s.tone('brown'), 0.25), col = new THREE.Color(), H0 = A * (0.5 + (NY - 1) * 0.82);
  s.label('iron', () => root.visible && [-X, -0.02, 2.15], { side: 'bottom' }); s.label('gold', () => root.visible && [X, -0.02, 2.15], { side: 'bottom' });
  s.anchor('nail', [-X - 0.5, 0.44, 1.4]); s.anchor('ring', [X + 0.45, 0.22, 1.75]); s.anchor('ironatom', () => root.visible && [-X + 0.3, H0 + 0.1, -0.1]); s.anchor('oxide', [-X - 0.7, H0 + 0.25, -0.1]); s.anchor('goldatom', () => root.visible && [X + 0.35, H0 + 0.14, -0.1]); s.anchor('bounce', () => { let b = free[1]; for (let i = 1; i < 30; i += 2) if (free[i].y < b.y) b = free[i]; return root.visible && [b.x, b.y, b.z]; });
  let now = 0, clock = 0;
  return {
    root,
    start() { now = 0; },
    update(dt, t) {
      now += clamp(p.years - now, -40 * dt, 2.5 * dt);
      const done = 1 - Math.exp(-now / 7); let e = 0;
      spots.forEach((q, i) => {
        const g = clamp((done - when[i]) * 14, 0, 1), swell = g * (0.12 + (i % 5) * 0.03);
        fe.at(i, -X + q[0], q[1] + swell, q[2], 1 - 0.38 * g).tint(i, col.copy(steel).lerp(red, g)); au.at(i, X + q[0], q[1], q[2]);
        // Each rusted iron atom has passed electrons to the oxygen beside it (Fe₂O₃: three oxygen for two iron).
        [0, 1].forEach((k) => { if (g > 0.02 && (k === 0 || i % 2)) { const a = i * 2.4 + k * 3.1; ox.at(i * 2 + k, -X + q[0] + Math.cos(a) * A * 0.5, q[1] + swell + A * 0.4 + (1 - g) * 0.7, q[2] + Math.sin(a) * A * 0.5, 0.4 + 0.6 * g); if (g < 0.98 && e < 30) { const u = (t * 1.6 + i * 0.37) % 1; spark.at(e++, -X + q[0] + Math.cos(a) * A * 0.5 * u, q[1] + swell + A * 0.4 * u + 0.12, q[2] + Math.sin(a) * A * 0.5 * u + 0.15); } } else ox.hide(i * 2 + k); });
      });
      while (e < 30) spark.hide(e++); fe.done(); au.done(); ox.done(); spark.done();
      free.forEach((f, i) => {
        const side = i % 2 ? X : -X; f.x += f.v[0] * dt; f.y += f.v[1] * dt; f.z += f.v[2] * dt; f.a += f.w * dt;
        if (f.y < H0 + 0.32) { f.y = H0 + 0.32; f.v[1] = Math.abs(f.v[1]); f.touch = 1; }
        if (f.y > 3.2) { f.y = 3.2; f.v[1] = -rand.range(0.6, 1.1); f.x = side + rand.range(-1.3, 1.3); f.z = rand.range(-1.3, 0.2); }
        if (Math.abs(f.x - side) > 1.6) { f.x = side + Math.sign(f.x - side) * 1.6; f.v[0] *= -1; } if (f.z < -1.4 || f.z > 0.4) { f.z = clamp(f.z, -1.4, 0.4); f.v[2] *= -1; }
        const cx = Math.cos(f.a) * 0.1, cy = Math.sin(f.a * 0.6) * 0.07; cloud.at(i * 2, f.x + cx, f.y + cy, f.z); cloud.at(i * 2 + 1, f.x - cx, f.y - cy, f.z);
      }); cloud.done();
      skin.color.copy(steel).lerp(red, clamp(done * 1.6, 0, 1)); C.forEach(([x, y, z, k], i) => (done * 1.3 > i / 70 ? crumbs.at(i, x, y, z, k * Math.min(1, (done * 1.3 - i / 70) * 9)) : crumbs.hide(i))); crumbs.done();
      if ((clock += dt) < 0.1) return; clock = 0;
      s.read('a', `${fmt(now, 0)} years in wet air`); s.read('b', 'Two transition metals'); s.read('c', `${fmt(done * 100)} % of these atoms rusted`); s.read('d', 'Unchanged');
    },
  };
}
