import { clamp, fmt, label, plot, TAU } from '../kit.js';

// Straight-chain n-alkanes C1–C20: boiling points (°C) from docs/curriculum.md.
const ALKANES = [
  { n: 1,  name: 'Methane',     bp: -161.5, use: 'Natural gas' },
  { n: 2,  name: 'Ethane',      bp: -88.6,  use: 'Natural gas component' },
  { n: 3,  name: 'Propane',     bp: -42.1,  use: 'Camping gas (LPG)' },
  { n: 4,  name: 'Butane',      bp: -0.5,   use: 'Lighter and camping gas' },
  { n: 5,  name: 'Pentane',     bp: 36.1,   use: 'Light petrol fraction' },
  { n: 6,  name: 'Hexane',      bp: 68.7,   use: 'Solvent and petrol' },
  { n: 7,  name: 'Heptane',     bp: 98.4,   use: 'Petrol (gasoline)' },
  { n: 8,  name: 'Octane',      bp: 125.6,  use: 'Petrol (gasoline)' },
  { n: 9,  name: 'Nonane',      bp: 150.8,  use: 'Petrol / kerosene border' },
  { n: 10, name: 'Decane',      bp: 174.1,  use: 'Kerosene / jet fuel' },
  { n: 11, name: 'Undecane',    bp: 195.9,  use: 'Kerosene / jet fuel' },
  { n: 12, name: 'Dodecane',    bp: 216.3,  use: 'Kerosene and diesel' },
  { n: 13, name: 'Tridecane',   bp: 235.4,  use: 'Diesel and kerosene' },
  { n: 14, name: 'Tetradecane', bp: 253.6,  use: 'Diesel fuel' },
  { n: 15, name: 'Pentadecane', bp: 270.6,  use: 'Diesel fuel' },
  { n: 16, name: 'Hexadecane',  bp: 286.9,  use: 'Diesel fuel' },
  { n: 17, name: 'Heptadecane', bp: 302.0,  use: 'Heavy oil / soft wax' },
  { n: 18, name: 'Octadecane',  bp: 316.3,  use: 'Paraffin wax' },
  { n: 19, name: 'Nonadecane',  bp: 329.9,  use: 'Paraffin wax' },
  { n: 20, name: 'Icosane',     bp: 343.0,  use: 'Candle and paraffin wax' },
];

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const toSub = (num) => String(num).replace(/\d/g, (d) => SUB[Number(d)]);
const formulaOf = (n) => `C${n === 1 ? '' : toSub(n)}H${toSub(2 * n + 2)}`;
const molarMass = (n) => n * 12.011 + (2 * n + 2) * 1.008;
// Room temperature taken as 25 °C: C1–C4 gas, C5–C17 liquid, C18+ waxy solid.
const roomState = (n) => (n <= 4 ? 'Gas' : n <= 17 ? 'Liquid' : 'Waxy solid');

export default {
  id: 'carbon',
  title: 'Carbon: chains, rings and life',
  field: 'chemistry',
  simple: [
    'Carbon forms the skeleton of fuels, plastics and every living cell because each carbon atom makes four strong bonds.',
    'Carbon atoms link into chains, branches and rings of almost any length, and longer chains cling together harder and boil hotter.',
    'The same basic carbon backbone builds cooking gas, petrol, candle wax, plastic bags, wood, proteins and DNA.',
  ],
  sections: [
    {
      title: 'Why carbon builds almost everything alive',
      body: `<p>Every living cell, every drop of petrol and nearly every plastic object around you rests on a skeleton of carbon. Each carbon atom forms four strong chemical bonds. Even better, carbon bonds as easily to other carbon atoms as it does to hydrogen, oxygen or nitrogen.</p>
      <p>That single trait creates huge variety. Carbon atoms link into straight chains, branched trees and closed rings. Neighbouring carbons can also join with single, double or triple bonds. Because carbon–carbon bonds hold firm at ordinary temperatures, these skeletons stay together instead of falling apart.</p>
      <p>Chemists call carbon-based substances <span class="term" data-def="A chemical compound built on a skeleton of carbon atoms.">organic</span> compounds. They have catalogued tens of millions of them — far more than for all other elements combined.</p>`,
    },
    {
      title: 'Why longer chains boil hotter',
      body: `<p>The simplest carbon molecules are <span class="term" data-def="A molecule made of carbon and hydrogen atoms alone, such as natural gas, petrol or candle wax.">hydrocarbons</span>, made of carbon and hydrogen alone. In the <span class="term" data-def="A hydrocarbon where every carbon atom makes four single bonds, forming a simple chain or branch.">alkane</span> family, every carbon makes four single bonds. Even without permanent electric poles, neighbouring chains tug weakly on each other through <span class="term" data-def="Weak temporary attractions between neighbouring molecules when their electron clouds shift together.">dispersion forces</span>.</p>
      <p>A tiny one-carbon molecule like methane has almost no surface to grip its neighbours. It boils at −161.5 °C and floats away as natural gas. Lengthen the chain, and neighbouring molecules touch at more spots and cling together harder.</p>
      <p>Propane (three carbons) and butane (four carbons) are gases that turn liquid under modest pressure in camping canisters. Octane (eight carbons, boiling at 125.6 °C) is a liquid in petrol. Chains of twelve to sixteen carbons make kerosene and diesel, and chains of about eighteen or more pack into soft solids like candle wax. Oil refineries split crude oil into these fuels by boiling it in a tall column and collecting each chain length where it cools back to liquid.</p>`,
    },
    {
      title: 'Side groups and giant chains',
      body: `<p>A plain hydrocarbon chain does little until you burn it. Swap even one hydrogen for a small cluster of other atoms — a <span class="term" data-def="A small cluster of atoms attached to a carbon chain that gives the molecule its chemical personality.">functional group</span> — and its behaviour changes completely:</p>
      <ul>
        <li><strong>Alcohol group</strong> — lets a molecule dissolve easily in water, as in ethanol.</li>
        <li><strong>Carboxylic acid group</strong> — gives vinegar (acetic acid) its sharp tang.</li>
        <li><strong>Amine group</strong> — acts as a weak base and sits at one end of every amino acid.</li>
      </ul>
      <p>Link thousands of small carbon units end to end and you build a <span class="term" data-def="A giant molecule built by linking thousands of small repeating carbon units end to end.">polymer</span>. Repeating two-carbon units make polyethylene plastic. Repeating glucose rings build the cellulose in wood and paper. Chains of amino acids fold into proteins, and a sugar, phosphate and base chain forms DNA.</p>`,
    },
    {
      title: 'Bonds, formulas and side groups',
      deeper: true,
      body: `<p>Carbon has four electrons in its outer shell and needs four more to fill it, so each carbon forms four covalent bonds. Single, double and triple bonds share one, two or three pairs of electrons. In alkanes, every carbon makes four single bonds, giving the formula C<sub><i>n</i></sub>H<sub>2<i>n</i>+2</sub>.</p>
      <p>Because carbon and hydrogen share electrons fairly evenly, alkane molecules carry no permanent electrical poles. Their dispersion forces come from brief, synchronised shifts in their electron clouds. Propane boils at −42.1 °C and butane at −0.5 °C.</p>
      <p>The three common functional groups above are written as alcohol (−OH, which forms hydrogen bonds with water), carboxylic acid (−COOH, which donates a hydrogen ion) and amine (−NH<sub>2</sub>).</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Into the early nineteenth century, many chemists believed organic compounds could only be made inside living things by a mysterious “vital force”. In 1828 Friedrich Wöhler ended that idea by heating ammonium cyanate — an ordinary inorganic salt — and producing urea, a molecule previously known only from urine.</p>
      <p>Thirty years later, in 1858, August Kekulé and Archibald Scott Couper independently proposed that carbon always forms four bonds and links to itself in chains. In 1865 Kekulé added closed rings to explain the stable six-carbon structure of benzene (C<sub>6</sub>H<sub>6</sub>), laying the foundation for modern structural chemistry.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>The lab builds only unbranched, single-bonded alkanes. Real fuels contain many branched isomers (molecules with the same formula but side branches, which pack less tightly and have slightly lower boiling points than straight chains), as well as rings and double bonds.</p>
      <p>Real carbon bonds also sit in three dimensions at about 109.5° tetrahedral angles, and long chains bend, rotate and tangle constantly in thermal motion rather than lying flat in a rigid zig-zag.</p>`,
    },
  ],
  everyday: [
    'Methane (1 carbon) pipes into kitchen stoves as natural gas; propane (3) and butane (4) fuel camping burners.',
    'Octane (8 carbons) and similar liquid chains power petrol engines, while longer chains of 12 to 16 carbons make diesel and jet fuel.',
    'Candle wax is made mainly of long solid alkane chains of 20 or more carbons.',
    'Polyethylene shopping bags are alkane chains stretched to tens of thousands of carbons long.',
  ],
  misconception: {
    wrong: 'Longer hydrocarbons boil hotter because their carbon–carbon bonds are harder to break.',
    right: 'Boiling does not break the bonds inside a molecule. It pulls whole molecules apart from their neighbours — and longer chains touch at more spots, so they cling together harder.',
  },
  relation: {
    formula: 'C<sub><i>n</i></sub>H<sub>2<i>n</i>+2</sub>',
    meaning: 'In a straight-chain alkane with n carbon atoms (n ≥ 2) and only single bonds, every internal carbon holds two hydrogens and the two end carbons hold three, giving 2n + 2 hydrogens in total. Branched alkanes without rings have the same formula.',
  },
  tryThis: [
    'Drag the “Carbons in chain” slider from 1 to 20 and watch the boiling point cross room temperature (25 °C) between 4 and 5 carbons.',
    'Switch on “Show attraction between chains” and slide from 2 to 16 carbons. Longer chains gain many more contact spots, so they need more heat to boil.',
    'Switch between “Atoms” and “Zig-zag” to see the shorthand chemists use to draw long carbon skeletons cleanly.',
    'Drag directly across the boiling-point chart at the bottom to step from natural gas through petrol and diesel to candle wax.',
  ],
  predict: {
    question: 'Butane, with 4 carbons, is the gas inside a lighter. Add one more carbon to the chain. What is the new molecule like at room temperature?',
    options: ['Still a gas, only slightly heavier', 'A liquid, like the fuel in petrol', 'A waxy solid, like candle wax'],
    answer: 1,
    check: 'Drag “Carbons in chain” from 4 to 5 and read the “At room temp (25 °C)” readout.',
    explain: 'Pentane boils at 36.1 °C, above room temperature, so it is a liquid. One extra carbon gives each chain more contact with its neighbours, so they cling together harder.',
  },
  quiz: [
    {
      q: 'Candle wax and camping gas are both made of carbon and hydrogen. Why is wax a solid at room temperature?',
      options: ['Its chains are longer, so they cling together harder', 'Its carbon–carbon bonds are much stronger', 'It contains heavier kinds of atoms'],
      answer: 0,
      why: 'Wax chains hold about 18 or more carbons, camping gas only 3 or 4. Longer chains touch their neighbours at more spots, so they hold together. Their bonds are no stronger.',
    },
    {
      q: 'Wood, petrol and the DNA in your cells are all built on carbon. What makes carbon such a good builder?',
      options: ['It is the most common element on Earth', 'Each atom makes four bonds, also to other carbons', 'It is the only element that living things use'],
      answer: 1,
      why: 'Each carbon atom forms four strong bonds and links easily to other carbon atoms. That lets it build chains, branches and rings of almost any length.',
    },
    {
      q: 'A plastic shopping bag is made of polyethylene. What is it built from?',
      options: ['One giant crystal of pure carbon', 'Tiny drops of oil pressed into a sheet', 'Thousands of small carbon units linked in chains'],
      answer: 2,
      why: 'Polyethylene is a polymer: thousands of small two-carbon units linked end to end into very long chains. Wood and DNA are built from polymers too.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 20 — Organic Chemistry', url: 'https://openstax.org/books/chemistry-2e/pages/20-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 7 — Chemical Bonding and Molecular Geometry', url: 'https://openstax.org/books/chemistry-2e/pages/7-introduction' },
    { title: 'OpenStax Biology 2e, ch. 2 — The Chemical Foundation of Life', url: 'https://openstax.org/books/biology-2e/pages/2-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 540,
      label: 'Alkane chain builder showing molecular structure and boiling point versus carbon chain length from C1 to C20',
    });

    let n = 8;
    let style = 'ball'; // 'ball' | 'skeletal'
    let showDispersion = false;

    const lenCtl = lab.slider({
      label: 'Carbons in chain',
      min: 1,
      max: 20,
      step: 1,
      value: n,
      format: (v) => `${Math.round(v)} (${ALKANES[Math.round(v) - 1].name})`,
      onInput: (v) => { n = clamp(Math.round(v), 1, 20); syncReadouts(); draw(); },
    });

    lab.choice({
      label: 'Drawing style',
      options: [
        { value: 'ball', label: 'Atoms' },
        { value: 'skeletal', label: 'Zig-zag' },
      ],
      value: style,
      onChange: (v) => { style = v; draw(); },
    });

    lab.toggle({
      label: 'Show attraction between chains',
      value: showDispersion,
      onChange: (v) => { showDispersion = v; draw(); },
    });

    lab.buttons([
      { label: 'Natural gas (1)', onClick: () => lenCtl.set(1) },
      { label: 'Camping gas (3)', onClick: () => lenCtl.set(3) },
      { label: 'Diesel (14)', onClick: () => lenCtl.set(14) },
      { label: 'Wax (20)', onClick: () => lenCtl.set(20) },
      { label: 'Petrol (8)', kind: 'primary', onClick: () => lenCtl.set(8) },
    ]);

    const out = lab.readouts([
      { key: 'name', label: 'Molecule' },
      { key: 'mass', label: 'Mass per mole' },
      { key: 'bp', label: 'Boiling point' },
      { key: 'state', label: 'At room temp (25 °C)' },
      { key: 'use', label: 'Used in' },
    ]);

    const cap = lab.caption('Top: the carbon-and-hydrogen chain. Bottom: how boiling point climbs with chain length. Drag the slider or the graph.');

    function syncReadouts() {
      const a = ALKANES[n - 1];
      out.set('name', `${a.name} (${formulaOf(n)})`);
      out.set('mass', fmt(molarMass(n), 1, 'g/mol'));
      out.set('bp', fmt(a.bp, 1, '°C'));
      out.set('state', roomState(n));
      out.set('use', a.use);
      const st = roomState(n);
      cap.set(
        `${a.name} (${formulaOf(n)}): ${n} carbon${n === 1 ? '' : 's'} and ${2 * n + 2} hydrogens — ${st.toLowerCase()} at 25 °C, boiling at ${a.bp.toFixed(1)} °C (${a.use.toLowerCase()}).`
      );
    }

    // Chart bounds shared by draw() and pointer scrubbing
    function chartBox() {
      const { w, h } = view;
      const splitY = Math.round(h * 0.50);
      const x = clamp(w * 0.12, 42, 62);
      const y = splitY + 18;
      const cw = w - x - 18;
      const ch = h - y - 30;
      return { splitY, x, y, w: cw, h: ch };
    }

    lab.drag(view, {
      hit(px, py) {
        const b = chartBox();
        if (px >= b.x - 16 && px <= b.x + b.w + 16 && py >= b.y - 16 && py <= b.y + b.h + 22) return 'chart';
        return null;
      },
      move(item, px, _py, e) {
        const b = chartBox();
        if (item === 'key') {
          // Keyboard: each left or right press steps one carbon (five with Shift).
          const dir = Math.sign(Math.round(px - (b.x + ((n - 1) / 19) * b.w)));
          if (dir) lenCtl.set(clamp(n + dir * (e?.shiftKey ? 5 : 1), 1, 20));
          return;
        }
        const frac = clamp((px - b.x) / b.w, 0, 1);
        const nextN = clamp(Math.round(1 + frac * 19), 1, 20);
        if (nextN !== n) lenCtl.set(nextN);
      },
      keys: () => {
        const b = chartBox();
        return [{ item: 'key', x: b.x + ((n - 1) / 19) * b.w, y: b.y + b.h / 2, label: `chain length on the chart, now ${ALKANES[n - 1].name}` }];
      },
      cursor: 'ew-resize',
    });

    function drawChain(ctx, cx, cy, count, maxW, maxH, c, opts = {}) {
      const { faded = false, drawStyle = style } = opts;
      ctx.save();
      if (faded) ctx.globalAlpha = 0.36;

      // Special clean layout for methane (n = 1)
      if (count === 1) {
        const rC = clamp(Math.min(maxW, maxH) * 0.14, 10, 15);
        const rH = rC * 0.58;
        const bond = rC * 2.6;
        if (drawStyle === 'skeletal') {
          ctx.fillStyle = c.ink;
          ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, TAU); ctx.fill();
          label(ctx, 'CH₄', cx + 12, cy + 4, { color: c.ink, size: 13, weight: 600, font: 'mono' });
        } else {
          const dirs = [
            [0, -1],
            [0.94, 0.34],
            [-0.94, 0.34],
            [0, 1],
          ];
          ctx.strokeStyle = c.muted;
          ctx.lineWidth = 2.2;
          for (const [dx, dy] of dirs) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + dx * bond, cy + dy * bond);
            ctx.stroke();
          }
          for (const [dx, dy] of dirs) {
            const hx = cx + dx * bond, hy = cy + dy * bond;
            ctx.fillStyle = c.panel;
            ctx.strokeStyle = c.ink;
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(hx, hy, rH, 0, TAU); ctx.fill(); ctx.stroke();
            label(ctx, 'H', hx, hy + 0.5, { color: c.muted, size: 11, align: 'center', baseline: 'middle', weight: 600 });
          }
          ctx.fillStyle = c.ink;
          ctx.beginPath(); ctx.arc(cx, cy, rC, 0, TAU); ctx.fill();
          label(ctx, 'C', cx, cy + 0.5, { color: c.paper, size: 12, align: 'center', baseline: 'middle', weight: 700 });
        }
        ctx.restore();
        return [{ x: cx, y: cy }];
      }

      // Zig-zag geometry for n >= 2
      const angle = (30 * Math.PI) / 180; // 120° between C-C bonds
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const padH = drawStyle === 'ball' ? 28 : 16;
      const stepXMax = (maxW - padH * 2) / Math.max(1, count - 1);
      const bondLen = clamp(Math.min(stepXMax / cosA, maxH * 0.42), 11, 36);
      const dx = bondLen * cosA;
      const dy = bondLen * sinA;
      const chainW = (count - 1) * dx;
      const x0 = cx - chainW / 2;

      const pts = [];
      for (let i = 0; i < count; i++) {
        pts.push({
          x: x0 + i * dx,
          y: cy + (i % 2 === 0 ? dy * 0.5 : -dy * 0.5),
          peak: i % 2 === 1, // true = upper vertex, false = lower vertex
        });
      }

      if (drawStyle === 'skeletal') {
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();

        // Subtle vertex dots & first/last numbering so user can count carbons
        for (let i = 0; i < count; i++) {
          const p = pts[i];
          ctx.fillStyle = c.accent;
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, TAU); ctx.fill();
          if (!faded && (count <= 10 || i === 0 || i === count - 1 || (i + 1) % 5 === 0)) {
            const ly = p.peak ? p.y - 10 : p.y + 16;
            label(ctx, String(i + 1), p.x, ly, { color: c.muted, size: 11, align: 'center', font: 'mono' });
          }
        }
        ctx.restore();
        return pts;
      }

      // Ball-and-stick style
      const rC = clamp(bondLen * 0.28, 4.4, 9.5);
      const rH = clamp(rC * 0.56, 2.8, 5.5);
      const hLen = bondLen * 0.62;

      // Hydrogens first so carbon atoms sit crisply in front
      const hPositions = [];
      for (let i = 0; i < count; i++) {
        const p = pts[i];
        const outDir = p.peak ? -1 : 1; // up for peaks, down for valleys
        // Two hydrogens splayed symmetrically outside the bend
        const splay = count > 12 ? 0.24 : 0.36;
        hPositions.push([p, p.x - hLen * splay, p.y + outDir * hLen * 0.92]);
        hPositions.push([p, p.x + hLen * splay, p.y + outDir * hLen * 0.92]);
        // End-cap third hydrogen on C1 and Cn
        if (i === 0) {
          hPositions.push([p, p.x - hLen * 0.92, p.y + outDir * hLen * 0.18]);
        }
        if (i === count - 1) {
          hPositions.push([p, p.x + hLen * 0.92, p.y + outDir * hLen * 0.18]);
        }
      }

      ctx.strokeStyle = c.muted;
      ctx.lineWidth = clamp(bondLen * 0.06, 1.1, 2);
      for (const [p, hx, hy] of hPositions) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(hx, hy); ctx.stroke();
      }
      for (const [, hx, hy] of hPositions) {
        ctx.fillStyle = c.panel;
        ctx.strokeStyle = c.muted;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(hx, hy, rH, 0, TAU); ctx.fill(); ctx.stroke();
      }

      // Carbon-carbon backbone bonds
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = clamp(bondLen * 0.11, 1.8, 3.2);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();

      // Carbon atoms
      for (let i = 0; i < count; i++) {
        const p = pts[i];
        ctx.fillStyle = c.ink;
        ctx.beginPath(); ctx.arc(p.x, p.y, rC, 0, TAU); ctx.fill();
        if (rC >= 7.5 && !faded) {
          label(ctx, 'C', p.x, p.y + 0.5, { color: c.paper, size: 11, align: 'center', baseline: 'middle', weight: 700 });
        }
      }

      ctx.restore();
      return pts;
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 430;
      const a = ALKANES[n - 1];
      const b = chartBox();

      // Header row in upper zone
      const state = roomState(n);
      const stateCol = state === 'Gas' ? c.cold : state === 'Liquid' ? c.accent : c.good;
      label(ctx, `${a.name} · ${formulaOf(n)}`, 14, 22, { color: c.ink, size: compact ? 13 : 15, weight: 700 });
      label(ctx, compact ? `${state} · ${a.bp.toFixed(0)} °C` : `${state} at 25 °C · ${a.use}`, w - 14, 22, { color: stateCol, size: 11, align: 'right', weight: 600 });

      // Molecule drawing area
      const molTop = 34;
      const molH = b.splitY - molTop - 8;
      if (showDispersion) {
        const y1 = molTop + molH * 0.30;
        const y2 = molTop + molH * 0.72;
        const topPts = drawChain(ctx, w / 2, y1, n, w - 28, molH * 0.42, c, { drawStyle: style });
        const botPts = drawChain(ctx, w / 2, y2, n, w - 28, molH * 0.42, c, { faded: true, drawStyle: style });
        // Dashed dispersion attraction lines between aligned carbons
        ctx.save();
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        for (let i = 0; i < topPts.length; i++) {
          ctx.beginPath();
          ctx.moveTo(topPts[i].x, topPts[i].y + 8);
          ctx.lineTo(botPts[i].x, botPts[i].y - 8);
          ctx.stroke();
        }
        ctx.restore();
        label(ctx, `${n} contact spot${n === 1 ? '' : 's'} → ${n <= 4 ? 'weak' : n <= 12 ? 'medium' : 'strong'} pull between chains`, w / 2, b.splitY - 4, {
          color: c.accent, size: 11, align: 'center', weight: 600,
        });
      } else {
        drawChain(ctx, w / 2, molTop + molH * 0.50, n, w - 28, molH * 0.85, c, { drawStyle: style });
        if (style === 'ball') {
          label(ctx, 'Dark = carbon (4 bonds) · Light = hydrogen (1 bond)', w / 2, b.splitY - 4, {
            color: c.muted, size: 11, align: 'center',
          });
        } else {
          label(ctx, 'Shorthand: each bend and end is a carbon atom (hydrogens hidden)', w / 2, b.splitY - 4, {
            color: c.muted, size: 11, align: 'center',
          });
        }
      }

      // Divider line between molecule and boiling-point chart
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(12, b.splitY + 4.5);
      ctx.lineTo(w - 12, b.splitY + 4.5);
      ctx.stroke();

      // Boiling point vs carbon chain length chart
      const data = ALKANES.map((item) => [item.n, item.bp]);
      const { mx, my } = plot(ctx, {
        x: b.x,
        y: b.y,
        w: b.w,
        h: b.h,
        xmin: 1,
        xmax: 20,
        ymin: -200,
        ymax: 400,
        grid: 3,
        series: [{ data, color: c.accent, width: 2.2 }],
        ylabel: 'Boiling point (°C)',
        c,
      });

      // Y-axis tick numbers (−200, 0, 200, 400 °C)
      for (const yv of [-200, 0, 200, 400]) {
        label(ctx, String(yv), b.x - 6, my(yv) + 3.5, {
          color: c.muted, size: 11, align: 'right', font: 'mono',
        });
      }

      // X-axis ticks (1, 5, 10, 15, 20)
      for (const xv of [1, 5, 10, 15, 20]) {
        const tx = mx(xv);
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx, b.y + b.h); ctx.lineTo(tx, b.y + b.h + 4); ctx.stroke();
        label(ctx, String(xv), tx, b.y + b.h + 14, {
          color: c.muted, size: 11, align: xv === 20 ? 'right' : 'center', font: 'mono',
        });
      }
      label(ctx, 'Carbons in chain (drag chart to change)', b.x + b.w / 2, b.y + b.h + 27, {
        color: c.muted, size: 11, align: 'center',
      });

      // Room temperature (25 °C) reference line
      const yRoom = my(25);
      ctx.save();
      ctx.strokeStyle = c.cold;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(b.x, yRoom);
      ctx.lineTo(b.x + b.w, yRoom);
      ctx.stroke();
      ctx.restore();
      label(ctx, '25 °C (room)', b.x + b.w - 4, yRoom - 5, {
        color: c.cold, size: 11, align: 'right',
      });

      // Small dots for every alkane along curve
      for (const item of ALKANES) {
        ctx.fillStyle = item.n === n ? c.accent : c.panel;
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(mx(item.n), my(item.bp), item.n === n ? 5.5 : 2.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }

      // Active drop-line & value callout
      const px = mx(a.n);
      const py = my(a.bp);
      ctx.save();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(px, b.y + b.h);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      // Place callout in open space off the rising curve: below-right for C1–C5, above-left for C6–C20
      const aboveLeft = a.n >= 6;
      const lblX = aboveLeft ? px - 10 : px + 10;
      const lblY = aboveLeft
        ? clamp(py - 10, b.y + 14, b.y + b.h - 10)
        : clamp(py + 15, b.y + 18, b.y + b.h - 6);
      label(ctx, `${a.n} C: ${a.bp.toFixed(1)} °C`, lblX, lblY, {
        color: c.ink, size: 11, align: aboveLeft ? 'right' : 'left', weight: 700, font: 'mono',
      });
    }

    view.onResize = () => draw();
    syncReadouts();
    draw();
  },
};
