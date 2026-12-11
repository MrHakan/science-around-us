import { clamp, label, TAU } from '../kit.js';

const PARTS = {
  membrane: {
    name: 'Plasma membrane',
    size: '~8 nm thick',
    found: 'All cells',
    job: 'A flexible fatty double layer that wraps the cell and controls what enters and leaves.',
  },
  nucleus: {
    name: 'Nucleus',
    size: '5–10 µm',
    found: 'Animals & plants',
    job: 'A wrapped vault that stores the cell’s DNA and directs which genes get copied into RNA.',
  },
  mitochondria: {
    name: 'Mitochondria',
    size: '0.5–1.5 µm',
    found: 'Animals & plants',
    job: 'Fold-lined power stations that break down sugar with oxygen to release usable ATP energy.',
  },
  er: {
    name: 'Endoplasmic reticulum',
    size: 'Spans cell interior',
    found: 'Eukaryotes',
    job: 'Folded membrane sheets around the nucleus: rough sheets fold new proteins; smooth sheets build fats.',
  },
  golgi: {
    name: 'Golgi apparatus',
    size: '1–3 µm stack',
    found: 'Eukaryotes',
    job: 'Flattened membrane sacs that sort, tag and pack proteins into tiny bubbles for shipping.',
  },
  ribosomes: {
    name: 'Ribosomes',
    size: '~25 nm',
    found: 'All cells',
    job: 'Tiny molecular factories made of RNA and protein that read RNA recipes and stitch amino acids into proteins.',
  },
  cytoplasm: {
    name: 'Cytoplasm',
    size: 'Fills the cell',
    found: 'All cells',
    job: 'The crowded, watery gel holding dissolved salts, enzymes and nutrients where many reactions run.',
  },
  cellwall: {
    name: 'Cell wall',
    size: '0.1–1 µm thick',
    found: 'Plants & bacteria',
    job: 'A rigid outer layer (cellulose in plants, peptidoglycan in bacteria) that gives support and stops bursting.',
  },
  chloroplasts: {
    name: 'Chloroplasts',
    size: '4–6 µm',
    found: 'Plants & algae',
    job: 'Green solar factories packed with chlorophyll discs that use sunlight to turn carbon dioxide and water into sugar.',
  },
  vacuole: {
    name: 'Central vacuole',
    size: 'Up to 80 % of volume',
    found: 'Plant cells',
    job: 'A large water-filled sac that pushes outward against the cell wall to keep leaves crisp.',
  },
  nucleoid: {
    name: 'Nucleoid (circular DNA)',
    size: '~1 mm loop, coiled',
    found: 'Bacteria (prokaryotes)',
    job: 'A single circular loop of DNA sitting straight in the cell gel with no separate wall around it.',
  },
  plasmid: {
    name: 'Plasmid',
    size: 'Tiny DNA ring',
    found: 'Many bacteria',
    job: 'A small extra ring of DNA that bacteria can copy and swap, sometimes carrying antibiotic-resistance genes.',
  },
  flagellum: {
    name: 'Flagellum',
    size: '5–15 µm long',
    found: 'Many bacteria',
    job: 'A whip-like protein tail spun by a tiny motor in the membrane to swim toward food or away from harm.',
  },
};

const CELL_META = {
  animal: {
    label: 'Animal cell',
    kind: 'Eukaryote (about 20 µm)',
    umWidth: 20,
    scaleBarUm: 5,
    order: ['nucleus', 'mitochondria', 'er', 'golgi', 'ribosomes', 'membrane', 'cytoplasm'],
  },
  plant: {
    label: 'Plant cell',
    kind: 'Eukaryote (about 45 µm)',
    umWidth: 45,
    scaleBarUm: 10,
    order: ['chloroplasts', 'vacuole', 'nucleus', 'mitochondria', 'er', 'golgi', 'cellwall', 'membrane', 'ribosomes'],
  },
  bacterium: {
    label: 'Bacterium',
    kind: 'Prokaryote (about 2 µm)',
    umWidth: 2,
    scaleBarUm: 0.5,
    order: ['nucleoid', 'ribosomes', 'plasmid', 'cellwall', 'membrane', 'flagellum'],
  },
};

const SCALE_ITEMS = [
  { id: 'bacterium', name: 'Bacterium', um: 2, note: 'Typical rod bacterium (about 1–2 µm long): ten times narrower than a human cell.' },
  { id: 'animal', name: 'Human cell', um: 20, note: 'Typical human cell (about 10–30 µm wide): roughly five fit across the width of a human hair.' },
  { id: 'plant', name: 'Plant cell', um: 45, note: 'Typical plant leaf cell (about 30–60 µm): boxed in by a cellulose cell wall.' },
  { id: 'egg', name: 'Human egg', um: 100, note: 'Human egg cell (about 0.1 mm = 100 µm): one of the largest human cells, faintly visible to the naked eye.' },
];

export default {
  id: 'cells',
  title: 'The cell',
  field: 'biology',
  simple: [
    'Every living thing — from a soil bacterium to a blue whale — is built from microscopic rooms called cells.',
    'A thin fatty skin seals each cell, holding water, chemical tools and genetic instructions so life’s reactions can run safely inside.',
    'Your body holds about 30 trillion human cells alongside a similar number of bacteria, and every cell comes from an earlier one dividing.',
  ],
  sections: [
    {
      title: 'The basic unit of life',
      body: `<p>Look at a blade of grass, a blue whale or the back of your own hand. Every living thing is built from one or more <span class="term" data-def="The smallest living building block: a tiny sealed compartment of water, chemical tools and genetic instructions.">cells</span>. A cell is a tiny room of water, salts, proteins and genetic instructions wrapped inside a thin fatty skin.</p>
      <p>That boundary keeps the chemistry of life gathered and organised instead of drifting away. Your body is built from about 30 trillion human cells. A similar number of bacterial cells live alongside them, mainly in your gut and on your skin. Even the tallest redwood tree began as a single cell that copied its instructions and divided again and again.</p>`,
    },
    {
      title: 'Simple cells and complex cells',
      body: `<p>Biologists group all living cells into two main designs:</p>
      <ul>
        <li><strong><span class="term" data-def="A small, streamlined cell (like a bacterium) whose DNA sits loose inside with no separate nucleus.">Prokaryotes</span></strong> (bacteria and archaea) are small and streamlined. Most are about 1 to 2 micrometres across — roughly fifty fit across a human hair. Their DNA sits as a circular loop straight inside the cell, with no separate room around it.</li>
        <li><strong><span class="term" data-def="A larger, complex cell (in animals, plants, fungi and protists) divided into separate membrane-wrapped rooms.">Eukaryotes</span></strong> (animals, plants, fungi and protists) are usually ten times wider. Most human cells are about 10 to 30 micrometres wide — roughly five across a human hair. A human egg is larger still, about 0.1 millimetres (100 micrometres) wide, like a fine speck of dust.</li>
      </ul>
      <p>Complex cells divide their inside space into wrapped rooms called <span class="term" data-def="A membrane-wrapped compartment inside a complex cell that carries out a specific job, like a room in a workshop.">organelles</span>. Separating tasks into rooms lets different chemical reactions run at the same time without interfering.</p>`,
    },
    {
      title: 'Inside the workshop',
      body: `<p>Each cell part handles a specific job, much like stations in a workshop:</p>
      <ul>
        <li><strong><span class="term" data-def="The thin fatty outer skin around every cell that controls what enters and leaves.">Plasma membrane</span></strong> — a selective fatty barrier controlling what enters and leaves every cell.</li>
        <li><strong><span class="term" data-def="The wrapped vault inside a complex cell that stores its DNA and directs which proteins get built.">Nucleus</span></strong> — holds the complex cell’s DNA archive and directs which proteins get built.</li>
        <li><strong><span class="term" data-def="Tiny molecular machines found in every cell that read RNA recipes and assemble proteins.">Ribosomes</span></strong> — tiny machines, about 25 nanometres wide, that read RNA recipes and build proteins in every kind of cell.</li>
        <li><strong>Endoplasmic reticulum and Golgi apparatus</strong> — folded membrane sheets and stacks that fold, tag and ship proteins and fats.</li>
        <li><strong><span class="term" data-def="Power stations inside animal and plant cells that break down sugar with oxygen to make usable ATP energy.">Mitochondria</span></strong> — break down sugar with oxygen to make ATP, the cell’s usable energy currency.</li>
        <li><strong>Plant extras</strong> — plant cells add green <span class="term" data-def="Green compartments in plant cells that capture sunlight to make sugar from carbon dioxide and water.">chloroplasts</span> to capture sunlight, a rigid cell wall for support, and a large central vacuole holding water pressure.</li>
      </ul>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>Cells were invisible until glassmakers improved lenses in the seventeenth century. In 1665 Robert Hooke looked at thin slices of cork under a compound microscope and named the tiny empty boxes “cells”, after the rooms of a monastery.</p>
      <p>A decade later Antonie van Leeuwenhoek ground tiny single lenses sharp enough to watch living bacteria and single-celled pond organisms swimming in rainwater. In 1838 and 1839 Matthias Schleiden and Theodor Schwann proposed that all plants and animals are built from cells. In 1855 Rudolf Virchow completed <span class="term" data-def="The core rule of biology: all living things are made of cells, and every new cell comes from an existing cell dividing.">cell theory</span> with the rule that every new cell arises only by the division of an existing cell.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>A real cell is not a tidy bag of open water with a few floating parts. Its interior is packed almost shoulder to shoulder with proteins and criss-crossed by a dynamic scaffolding of fibres called the <span class="term" data-def="A shifting web of protein fibres inside a cell that gives it shape and acts as tracks for carrying cargo.">cytoskeleton</span> that gives the cell shape and acts as tracks for cargo.</p>
      <p>An active animal cell can hold hundreds to thousands of mitochondria and millions of ribosomes, not the handful drawn here. Real cells also specialise dramatically: red blood cells discard their nucleus, while nerve cells stretch fibres up to a metre long.</p>`,
    },
  ],
  everyday: [
    'Crisp lettuce turns limp on the counter when plant central vacuoles lose water and stop pushing against the cell walls.',
    'Yoghurt and sourdough depend on single-celled microbes (bacteria and yeast) turning sugars into acids and gas.',
    'A grazed knee heals as neighbouring skin cells copy their DNA and divide to replace the lost layer.',
    'A fine speck of dust about a tenth of a millimetre wide is roughly the size of a human egg cell — about fifty times wider than a bacterium.',
  ],
  misconception: {
    wrong: 'Plant cells have chloroplasts instead of mitochondria.',
    right: 'Plant cells have both. Chloroplasts use sunlight to build sugars, and mitochondria break those sugars down into usable ATP energy day and night.',
  },
  relation: {
    formula: '<i>A</i> / <i>V</i> ∝ 1 / <i>r</i>',
    meaning: 'As a cell’s radius r grows, its surface area A grows more slowly than its volume V. Staying microscopic keeps the ratio high enough for nutrients and oxygen to diffuse in quickly.',
  },
  tryThis: [
    'Click any part in the animal cell (such as a mitochondrion or the Golgi stack) to highlight it and read its job below.',
    'Click “Plant” to see the three extras plant cells add: a rigid cell wall, green chloroplasts and a large water-filled vacuole.',
    'Click “Bacterium”. The scale bar shrinks to 0.5 µm, and the DNA sits as a loose loop with no nucleus.',
    'Click the circles along the bottom size strip to compare a 2 µm bacterium, a 20 µm human cell and a 100 µm egg.',
  ],
  predict: {
    question: 'Plant cells have chloroplasts to capture sunlight. Switch from the animal cell to the plant cell: will it also have mitochondria?',
    options: ['No, chloroplasts take their place', 'Yes, it has both kinds', 'Only root cells, which get no light'],
    answer: 1,
    check: 'Click “Plant” and look for a mitochondrion. “Next part” steps through every part of the cell.',
    explain: 'The plant cell holds chloroplasts and a mitochondrion side by side. Chloroplasts build sugar from sunlight, and mitochondria break that sugar down into usable energy, day and night.',
  },
  quiz: [
    {
      q: 'A sore throat is caused by bacteria. How are those bacterial cells different from your own cells?',
      options: ['They are much bigger than human cells', 'Their DNA sits loose, with no nucleus', 'They have no DNA inside them at all'],
      answer: 1,
      why: 'Bacteria are prokaryotes. They are about ten times narrower than most human cells, and their DNA sits as a loose loop with no separate nucleus around it.',
    },
    {
      q: 'Every person started out as a single cell. How did that one cell become trillions of cells?',
      options: ['Cells copied themselves and divided again and again', 'The first cell kept growing bigger and bigger', 'New cells formed out of the food you ate'],
      answer: 0,
      why: 'Every new cell comes from an earlier cell dividing. Your roughly 30 trillion cells all came from copying and dividing, again and again.',
    },
    {
      q: 'You sprint for a bus. Which part of your muscle cells turns sugar into the extra energy you need?',
      options: ['The nucleus', 'The ribosomes', 'The mitochondria'],
      answer: 2,
      why: 'Mitochondria break down sugar with oxygen to make ATP, the cell’s usable energy. The nucleus stores DNA, and ribosomes build proteins.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 4 — Cell Structure', url: 'https://openstax.org/books/biology-2e/pages/4-introduction' },
    { title: 'OpenStax Biology 2e, ch. 22 — Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-introduction' },
    { title: 'OpenStax Biology 2e, ch. 5 — Structure and Function of Plasma Membranes', url: 'https://openstax.org/books/biology-2e/pages/5-introduction' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 320,
      maxHeight: 540,
      label: 'Interactive cell cross-section explorer for animal, plant and bacterial cells with a relative size ruler',
    });

    let cellType = 'animal';
    let selected = 'nucleus';
    let hovered = null;
    let showLabels = true;
    let eggNote = false;
    let hotspots = []; // { id, x, y, r, lx, ly, side }
    let scaleHits = []; // { id, x, y, w, h }

    const typeCtl = lab.choice({
      label: 'Cell type',
      options: [
        { value: 'animal', label: 'Animal' },
        { value: 'plant', label: 'Plant' },
        { value: 'bacterium', label: 'Bacterium' },
      ],
      value: cellType,
      onChange: (v) => {
        cellType = v;
        eggNote = false;
        selected = CELL_META[cellType].order[0];
        hovered = null;
        syncReadouts();
        draw();
      },
    });

    lab.toggle({
      label: 'Show all labels',
      value: showLabels,
      onChange: (v) => { showLabels = v; draw(); },
    });

    lab.buttons([
      {
        label: 'Previous part',
        onClick: () => stepPart(-1),
      },
      {
        label: 'Next part',
        onClick: () => stepPart(1),
      },
      {
        label: 'Reset to Animal',
        kind: 'primary',
        onClick: () => {
          typeCtl.value = 'animal';
          cellType = 'animal';
          eggNote = false;
          selected = 'nucleus';
          syncReadouts();
          draw();
        },
      },
    ]);

    const out = lab.readouts([
      { key: 'kind', label: 'Cell design' },
      { key: 'part', label: 'Selected part' },
      { key: 'size', label: 'Typical size' },
      { key: 'found', label: 'Found in' },
    ]);

    const cap = lab.caption('Cross-section of a cell and true size strip below. Click any part to highlight it and read what it does.');

    function stepPart(delta) {
      eggNote = false;
      const order = CELL_META[cellType].order;
      const idx = Math.max(0, order.indexOf(selected));
      selected = order[(idx + delta + order.length) % order.length];
      syncReadouts();
      draw();
    }

    function syncReadouts() {
      const meta = CELL_META[cellType];
      out.set('kind', meta.kind);
      if (eggNote) {
        out.set('part', 'Human egg (comparison)');
        out.set('size', '~100 µm (0.1 mm)');
        out.set('found', 'Humans / animals');
        cap.set(SCALE_ITEMS[3].note);
        return;
      }
      const p = PARTS[selected];
      out.set('part', p.name);
      out.set('size', p.size);
      out.set('found', p.found);
      cap.set(`${p.name}: ${p.job}`);
    }

    function hitPart(x, y) {
      // Check bottom scale bar first
      for (const s of scaleHits) {
        if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
          return { kind: 'scale', id: s.id };
        }
      }
      // Pick closest organelle hotspot inside its touch radius (prefer smaller specific parts over cytoplasm/membrane)
      let best = null;
      let bestScore = Infinity;
      for (const h of hotspots) {
        const d = Math.hypot(x - h.x, y - h.y);
        const rad = Math.max(h.r, 20);
        if (d <= rad) {
          const priority = (h.id === 'cytoplasm' || h.id === 'membrane' || h.id === 'cellwall') ? 1.5 : 1;
          const score = (d / rad) * priority;
          if (score < bestScore) { bestScore = score; best = h.id; }
        }
      }
      if (best) return { kind: 'part', id: best };
      return null;
    }

    lab.on(view.el, 'pointermove', (e) => {
      const pt = view.point(e);
      const hit = hitPart(pt.x, pt.y);
      view.el.style.cursor = hit ? 'pointer' : '';
      const nextH = hit && hit.kind === 'part' ? hit.id : null;
      if (nextH !== hovered) { hovered = nextH; draw(); }
    });

    lab.on(view.el, 'pointerleave', () => {
      if (hovered) { hovered = null; draw(); }
    });

    lab.on(view.el, 'click', (e) => {
      const pt = view.point(e);
      const hit = hitPart(pt.x, pt.y);
      if (!hit) return;
      if (hit.kind === 'scale') {
        if (hit.id === 'egg') {
          eggNote = true;
          syncReadouts();
          draw();
        } else {
          eggNote = false;
          cellType = hit.id;
          typeCtl.value = hit.id;
          selected = CELL_META[cellType].order[0];
          syncReadouts();
          draw();
        }
      } else {
        eggNote = false;
        selected = hit.id;
        syncReadouts();
        draw();
      }
    });

    function fillStroke(ctx, id, baseFill, baseStroke, c, lw = 1.4) {
      const isSel = !eggNote && selected === id;
      const isHov = hovered === id;
      ctx.save();
      ctx.fillStyle = isSel ? c.accent : baseFill;
      ctx.globalAlpha = isSel ? (c.dark ? 0.42 : 0.28) : (baseFill === 'none' ? 0 : 1);
      if (baseFill !== 'none' || isSel) ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = isSel ? c.accent : isHov ? c.ink : baseStroke;
      ctx.lineWidth = isSel ? lw + 1.4 : isHov ? lw + 0.6 : lw;
      ctx.stroke();
      ctx.restore();
    }

    function drawMito(ctx, x, y, rx, ry, rot, id, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      fillStroke(ctx, id, c.dark ? 'rgba(240,132,102,0.18)' : 'rgba(200,64,42,0.12)', c.hot, c, 1.3);
      // Inner cristae folds
      ctx.strokeStyle = (!eggNote && selected === id) ? c.accent : c.hot;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      const steps = 5;
      for (let i = 0; i <= steps; i++) {
        const px = -rx * 0.68 + (i / steps) * rx * 1.36;
        const py = (i % 2 === 0 ? -1 : 1) * ry * 0.48;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawChloro(ctx, x, y, rx, ry, rot, id, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      fillStroke(ctx, id, c.dark ? 'rgba(116,196,147,0.22)' : 'rgba(43,119,74,0.16)', c.good, c, 1.3);
      // Thylakoid stacks (grana)
      ctx.fillStyle = (!eggNote && selected === id) ? c.accent : c.good;
      for (const gx of [-rx * 0.42, 0, rx * 0.42]) {
        for (const gy of [-ry * 0.28, 0, ry * 0.28]) {
          ctx.fillRect(gx - rx * 0.14, gy - 1.2, rx * 0.28, 2.2);
        }
      }
      ctx.restore();
    }

    function drawGolgi(ctx, x, y, s, id, c) {
      ctx.save();
      ctx.translate(x, y);
      const isSel = !eggNote && selected === id;
      ctx.strokeStyle = isSel ? c.accent : c.warn;
      ctx.lineWidth = isSel ? 3.2 : 2.4;
      ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        const wArc = s * (1.0 - Math.abs(i) * 0.14);
        const yy = i * s * 0.22;
        ctx.beginPath();
        ctx.moveTo(-wArc, yy - s * 0.1);
        ctx.quadraticCurveTo(0, yy + s * 0.22, wArc, yy - s * 0.1);
        ctx.stroke();
      }
      // Small budding vesicles
      ctx.fillStyle = isSel ? c.accent : c.warn;
      ctx.beginPath(); ctx.arc(s * 1.1, -s * 0.2, 2.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-s * 1.05, s * 0.18, 2.2, 0, TAU); ctx.fill();
      ctx.restore();
    }

    function drawNucleus(ctx, x, y, r, id, c) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      fillStroke(ctx, id, c.dark ? 'rgba(134,174,234,0.20)' : 'rgba(36,87,166,0.13)', c.physics, c, 1.8);
      // Nucleolus inside
      ctx.fillStyle = (!eggNote && selected === id) ? c.accent : c.physics;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(x + r * 0.18, y - r * 0.12, r * 0.32, 0, TAU);
      ctx.fill();
      // Chromatin squiggles
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = c.physics;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.55, y + r * 0.1);
      ctx.bezierCurveTo(x - r * 0.2, y - r * 0.4, x + r * 0.1, y + r * 0.55, x + r * 0.48, y + r * 0.25);
      ctx.stroke();
      ctx.restore();
    }

    function drawER(ctx, nx, ny, nr, id, c) {
      ctx.save();
      const isSel = !eggNote && selected === id;
      ctx.strokeStyle = isSel ? c.accent : c.muted;
      ctx.lineWidth = isSel ? 2.6 : 1.7;
      ctx.lineCap = 'round';
      for (let ring = 0; ring < 3; ring++) {
        const rr = nr + 7 + ring * 6.5;
        ctx.beginPath();
        ctx.arc(nx, ny, rr, Math.PI * 0.62, Math.PI * 1.48);
        ctx.stroke();
      }
      // Tiny dots (rough ER ribosomes)
      ctx.fillStyle = isSel ? c.accent : c.ink;
      for (let a = 0.72; a <= 1.4; a += 0.16) {
        const rr = nr + 13.5;
        ctx.beginPath();
        ctx.arc(nx + Math.cos(Math.PI * a) * rr, ny + Math.sin(Math.PI * a) * rr, 1.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawAnimal(ctx, cx, cy, R, c) {
      hotspots = [];
      // Outer plasma membrane (soft organic oval)
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * 1.18, R * 0.88, 0, 0, TAU);
      const cyFill = c.dark ? 'rgba(116,196,147,0.08)' : 'rgba(43,119,74,0.06)';
      fillStroke(ctx, 'cytoplasm', cyFill, c.ink, c, 2.2);

      // Highlight ring if plasma membrane selected
      if (!eggNote && selected === 'membrane') {
        ctx.save();
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 1.18, R * 0.88, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      // Nucleus + ER
      const nx = cx - R * 0.12, ny = cy - R * 0.04, nr = R * 0.30;
      drawER(ctx, nx, ny, nr, 'er', c);
      drawNucleus(ctx, nx, ny, nr, 'nucleus', c);

      // Mitochondria (2)
      const m1x = cx + R * 0.52, m1y = cy - R * 0.30;
      const m2x = cx + R * 0.24, m2y = cy + R * 0.44;
      drawMito(ctx, m1x, m1y, R * 0.20, R * 0.10, -0.45, 'mitochondria', c);
      drawMito(ctx, m2x, m2y, R * 0.18, R * 0.09, 0.35, 'mitochondria', c);

      // Golgi apparatus
      const gx = cx + R * 0.56, gy = cy + R * 0.16;
      drawGolgi(ctx, gx, gy, R * 0.18, 'golgi', c);

      // Free ribosomes
      const ribPts = [
        [cx - R * 0.55, cy + R * 0.44],
        [cx - R * 0.45, cy + R * 0.50],
        [cx - R * 0.62, cy + R * 0.35],
        [cx + R * 0.15, cy - R * 0.52],
        [cx + R * 0.26, cy - R * 0.46],
        [cx - R * 0.22, cy - R * 0.54],
      ];
      const isRib = !eggNote && selected === 'ribosomes';
      ctx.fillStyle = isRib ? c.accent : c.ink;
      for (const [rx, ry] of ribPts) {
        ctx.beginPath(); ctx.arc(rx, ry, isRib ? 3.2 : 2.1, 0, TAU); ctx.fill();
      }

      hotspots = [
        { id: 'nucleus', x: nx, y: ny, r: nr, side: 'left', ly: cy - R * 0.56 },
        { id: 'er', x: nx - nr - 14, y: ny + 4, r: 22, side: 'left', ly: cy - R * 0.04 },
        { id: 'ribosomes', x: cx - R * 0.54, y: cy + R * 0.44, r: 22, side: 'left', ly: cy + R * 0.52 },
        { id: 'mitochondria', x: m1x, y: m1y, r: R * 0.22, side: 'right', ly: cy - R * 0.54 },
        { id: 'golgi', x: gx, y: gy, r: R * 0.22, side: 'right', ly: cy + R * 0.04 },
        { id: 'membrane', x: cx + R * 1.12, y: cy + R * 0.32, r: 24, side: 'right', ly: cy + R * 0.54 },
        { id: 'cytoplasm', x: cx - R * 0.10, y: cy + R * 0.54, r: 24, side: 'none', ly: cy + R * 0.78 },
      ];
      return { drawnWidthPx: R * 2.36 };
    }

    function drawPlant(ctx, cx, cy, R, c) {
      hotspots = [];
      const bw = R * 2.24, bh = R * 1.66;
      const x0 = cx - bw / 2, y0 = cy - bh / 2;
      const rad = R * 0.22;

      // Helper for rounded rectangle
      const roundRectPath = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      // Rigid cell wall
      roundRectPath(x0, y0, bw, bh, rad);
      fillStroke(ctx, 'cellwall', c.dark ? 'rgba(116,196,147,0.14)' : 'rgba(43,119,74,0.12)', c.good, c, 3.2);

      // Inner plasma membrane
      const inset = 8;
      roundRectPath(x0 + inset, y0 + inset, bw - inset * 2, bh - inset * 2, Math.max(4, rad - 5));
      fillStroke(ctx, 'membrane', c.panel, c.muted, c, 1.4);

      // Large central vacuole (right-centre)
      const vx = cx + R * 0.18, vy = cy + R * 0.04;
      ctx.beginPath();
      ctx.ellipse(vx, vy, R * 0.56, R * 0.44, -0.1, 0, TAU);
      fillStroke(ctx, 'vacuole', c.dark ? 'rgba(116,173,232,0.18)' : 'rgba(47,111,179,0.12)', c.cold, c, 1.5);

      // Nucleus + ER (pushed toward left side by vacuole)
      const nx = cx - R * 0.54, ny = cy - R * 0.08, nr = R * 0.24;
      drawER(ctx, nx, ny, nr, 'er', c);
      drawNucleus(ctx, nx, ny, nr, 'nucleus', c);

      // Chloroplasts (3 green ovals)
      const ch1x = cx - R * 0.12, ch1y = cy - R * 0.52;
      const ch2x = cx + R * 0.62, ch2y = cy - R * 0.44;
      const ch3x = cx - R * 0.30, ch3y = cy + R * 0.54;
      drawChloro(ctx, ch1x, ch1y, R * 0.20, R * 0.10, 0.12, 'chloroplasts', c);
      drawChloro(ctx, ch2x, ch2y, R * 0.19, R * 0.095, -0.3, 'chloroplasts', c);
      drawChloro(ctx, ch3x, ch3y, R * 0.19, R * 0.095, 0.25, 'chloroplasts', c);

      // Mitochondrion (plants respire too!)
      const mx = cx + R * 0.54, my = cy + R * 0.54;
      drawMito(ctx, mx, my, R * 0.17, R * 0.085, -0.2, 'mitochondria', c);

      // Golgi
      const gx = cx - R * 0.66, gy = cy + R * 0.42;
      drawGolgi(ctx, gx, gy, R * 0.14, 'golgi', c);

      // Free ribosomes
      const ribPts = [
        [cx - R * 0.20, cy + R * 0.22],
        [cx - R * 0.14, cy + R * 0.30],
        [cx - R * 0.26, cy + R * 0.30],
        [cx + R * 0.24, cy - R * 0.56],
      ];
      const isRib = !eggNote && selected === 'ribosomes';
      ctx.fillStyle = isRib ? c.accent : c.ink;
      for (const [rx, ry] of ribPts) {
        ctx.beginPath(); ctx.arc(rx, ry, isRib ? 3.1 : 2, 0, TAU); ctx.fill();
      }

      hotspots = [
        { id: 'nucleus', x: nx, y: ny, r: nr, side: 'left', ly: cy - R * 0.46 },
        { id: 'er', x: nx - nr - 11, y: ny + 4, r: 20, side: 'left', ly: cy - R * 0.06 },
        { id: 'golgi', x: gx, y: gy, r: 20, side: 'left', ly: cy + R * 0.34 },
        { id: 'cellwall', x: x0 + 4, y: y0 + bh - 24, r: 20, side: 'left', ly: cy + R * 0.70 },
        { id: 'chloroplasts', x: ch2x, y: ch2y, r: R * 0.22, side: 'right', ly: cy - R * 0.56 },
        { id: 'vacuole', x: vx, y: vy, r: R * 0.40, side: 'right', ly: cy - R * 0.08 },
        { id: 'mitochondria', x: mx, y: my, r: R * 0.20, side: 'right', ly: cy + R * 0.40 },
        { id: 'membrane', x: x0 + bw - inset, y: y0 + bh - 22, r: 20, side: 'right', ly: cy + R * 0.72 },
        { id: 'ribosomes', x: cx - R * 0.20, y: cy + R * 0.27, r: 18, side: 'none', ly: cy },
      ];
      return { drawnWidthPx: bw };
    }

    function drawBacterium(ctx, cx, cy, R, c) {
      hotspots = [];
      const bw = R * 2.0, bh = R * 0.96;
      const x0 = cx - bw * 0.56; // leave room on right for flagellum tail
      const y0 = cy - bh / 2;
      const capR = bh / 2;

      const capsulePath = (x, y, w, h) => {
        const r = h / 2;
        ctx.beginPath();
        ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5);
        ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
      };

      // Flagellum whip emerging from right end
      const fx0 = x0 + bw - 2, fy0 = cy;
      ctx.save();
      const isFlag = !eggNote && selected === 'flagellum';
      ctx.strokeStyle = isFlag ? c.accent : c.muted;
      ctx.lineWidth = isFlag ? 3.5 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx0, fy0);
      ctx.bezierCurveTo(fx0 + R * 0.26, fy0 - R * 0.34, fx0 + R * 0.46, fy0 + R * 0.34, fx0 + R * 0.74, fy0 - R * 0.06);
      ctx.stroke();
      ctx.restore();

      // Cell wall (outer capsule)
      capsulePath(x0, y0, bw, bh);
      fillStroke(ctx, 'cellwall', c.dark ? 'rgba(116,196,147,0.14)' : 'rgba(43,119,74,0.12)', c.good, c, 2.8);

      // Plasma membrane (inner capsule)
      const ins = 7;
      capsulePath(x0 + ins, y0 + ins, bw - ins * 2, bh - ins * 2);
      fillStroke(ctx, 'membrane', c.panel, c.muted, c, 1.4);

      // Nucleoid (tangled circular DNA in centre, no nuclear envelope)
      const nx = x0 + bw * 0.44, ny = cy;
      ctx.save();
      const isNuc = !eggNote && selected === 'nucleoid';
      ctx.strokeStyle = isNuc ? c.accent : c.physics;
      ctx.lineWidth = isNuc ? 2.8 : 1.9;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * TAU;
        const rx = bw * 0.22 * (0.75 + 0.25 * Math.sin(a * 3));
        const ry = bh * 0.27 * (0.78 + 0.22 * Math.cos(a * 5));
        const px = nx + Math.cos(a) * rx;
        const py = ny + Math.sin(a) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Small circular plasmid
      const px = x0 + bw * 0.76, py = cy - bh * 0.14;
      ctx.beginPath();
      ctx.arc(px, py, R * 0.10, 0, TAU);
      fillStroke(ctx, 'plasmid', 'none', c.warn, c, 2.0);

      // Ribosomes scattered throughout
      const ribPts = [
        [x0 + bw * 0.18, cy - bh * 0.16],
        [x0 + bw * 0.22, cy + bh * 0.18],
        [x0 + bw * 0.30, cy - bh * 0.24],
        [x0 + bw * 0.62, cy + bh * 0.22],
        [x0 + bw * 0.74, cy + bh * 0.16],
        [x0 + bw * 0.84, cy + bh * 0.04],
      ];
      const isRib = !eggNote && selected === 'ribosomes';
      ctx.fillStyle = isRib ? c.accent : c.ink;
      for (const [rx, ry] of ribPts) {
        ctx.beginPath(); ctx.arc(rx, ry, isRib ? 3.2 : 2.1, 0, TAU); ctx.fill();
      }

      hotspots = [
        { id: 'cellwall', x: x0 + capR * 0.45, y: y0 + 8, r: 22, side: 'left', ly: cy - R * 0.66 },
        { id: 'nucleoid', x: nx, y: ny, r: R * 0.34, side: 'left', ly: cy - R * 0.02 },
        { id: 'ribosomes', x: x0 + bw * 0.22, y: cy + bh * 0.18, r: 22, side: 'left', ly: cy + R * 0.62 },
        { id: 'plasmid', x: px, y: py, r: 20, side: 'right', ly: cy - R * 0.56 },
        { id: 'flagellum', x: fx0 + R * 0.38, y: fy0, r: 26, side: 'right', ly: cy + R * 0.04 },
        { id: 'membrane', x: x0 + bw * 0.74, y: y0 + bh - ins, r: 20, side: 'right', ly: cy + R * 0.62 },
      ];
      return { drawnWidthPx: bw };
    }

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 460;
      const meta = CELL_META[cellType];
      const scaleStripH = 72;
      const stageH = h - scaleStripH;

      // Top title line
      label(ctx, `${meta.label} · ${meta.kind}`, 14, 21, { color: c.ink, size: 13, weight: 700 });
      label(ctx, 'Click a part to inspect', w - 14, 21, { color: c.muted, size: 11, align: 'right' });

      // Draw cell centred in upper stage
      const cx = w / 2;
      const cy = 28 + (stageH - 36) / 2;
      const R = clamp(Math.min((compact ? w * 0.38 : w * 0.24), (stageH - 64) * 0.48), 54, 118);

      let geom;
      if (cellType === 'animal') geom = drawAnimal(ctx, cx, cy, R, c);
      else if (cellType === 'plant') geom = drawPlant(ctx, cx, cy, R, c);
      else geom = drawBacterium(ctx, cx, cy, R, c);

      // Callout labels with leader lines
      if (showLabels && !compact) {
        for (const spot of hotspots) {
          if (spot.side === 'none') continue;
          const isSel = !eggNote && selected === spot.id;
          const marginX = spot.side === 'left' ? 14 : w - 14;
          const elbowX = spot.side === 'left' ? Math.max(118, cx - R * 1.38) : Math.min(w - 118, cx + R * 1.38);
          const ly = clamp(spot.ly, 38, stageH - 14);
          ctx.save();
          ctx.strokeStyle = isSel ? c.accent : c.rule;
          ctx.lineWidth = isSel ? 1.6 : 1;
          ctx.beginPath();
          ctx.moveTo(spot.x, spot.y);
          ctx.lineTo(elbowX, ly);
          ctx.stroke();
          ctx.fillStyle = isSel ? c.accent : c.muted;
          ctx.beginPath(); ctx.arc(spot.x, spot.y, isSel ? 3.2 : 2.2, 0, TAU); ctx.fill();
          ctx.restore();
          const shortName = spot.id === 'er' ? 'ER' : spot.id === 'golgi' ? 'Golgi' : PARTS[spot.id].name.replace(' (circular DNA)', '');
          label(ctx, shortName, spot.side === 'left' ? elbowX - 5 : elbowX + 5, ly + 3.5, {
            color: isSel ? c.accent : c.muted,
            size: 11,
            align: spot.side === 'left' ? 'right' : 'left',
            weight: isSel ? 700 : 500,
          });
          // Suppress unused warning on marginX
          void marginX;
        }
      } else if (!eggNote) {
        // Compact mode or labels hidden: clean highlight badge for selected organelle only
        const spot = hotspots.find((s) => s.id === selected);
        if (spot) {
          ctx.save();
          ctx.fillStyle = c.accent;
          ctx.beginPath(); ctx.arc(spot.x, spot.y, 4, 0, TAU); ctx.fill();
          ctx.restore();
          label(ctx, PARTS[selected].name, w / 2, stageH - 8, {
            color: c.accent, size: 12, align: 'center', weight: 700,
          });
        }
      }

      // Scale bar (bottom-left of cell stage)
      const barPx = clamp((meta.scaleBarUm / meta.umWidth) * geom.drawnWidthPx, 28, 96);
      const bx = 14, by = stageH - 12;
      ctx.save();
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + barPx, by);
      ctx.moveTo(bx, by - 4);
      ctx.lineTo(bx, by + 4);
      ctx.moveTo(bx + barPx, by - 4);
      ctx.lineTo(bx + barPx, by + 4);
      ctx.stroke();
      label(ctx, `${meta.scaleBarUm} µm`, bx + barPx + 6, by + 3.5, {
        color: c.muted, size: 11, font: 'mono',
      });
      ctx.restore();

      // Divider above size comparison strip
      const stripY = stageH + 2;
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(12, stripY + 0.5);
      ctx.lineTo(w - 12, stripY + 0.5);
      ctx.stroke();

      label(ctx, 'True relative sizes (click to compare)', 14, stripY + 16, {
        color: c.muted, size: 11, weight: 600,
      });

      // Draw 4 proportional size columns along the bottom strip (100 µm = max circle radius 15px)
      scaleHits = [];
      const colW = (w - 28) / SCALE_ITEMS.length;
      const maxR = 14;
      SCALE_ITEMS.forEach((item, i) => {
        const ix = 14 + i * colW;
        const icx = ix + colW / 2;
        const icy = stripY + 37;
        const active = (eggNote && item.id === 'egg') || (!eggNote && cellType === item.id);
        const r = Math.max(1.8, (item.um / 100) * maxR);

        if (active) {
          ctx.fillStyle = c.dark ? 'rgba(116,196,147,0.14)' : 'rgba(43,119,74,0.10)';
          ctx.fillRect(ix + 2, stripY + 21, colW - 4, 46);
        }

        ctx.fillStyle = active ? c.accent : c.muted;
        ctx.beginPath();
        ctx.arc(icx, icy, r, 0, TAU);
        ctx.fill();

        const compactNames = { bacterium: 'Bact.', animal: 'Cell', plant: 'Plant', egg: 'Egg' };
        const txt = compact ? `${compactNames[item.id]} ${item.um}µm` : `${item.name} (${item.um}µm)`;
        label(ctx, txt, icx, stripY + 62, {
          color: active ? c.accent : c.muted,
          size: 11,
          align: 'center',
          weight: active ? 700 : 500,
        });

        scaleHits.push({ id: item.id, x: ix, y: stripY + 18, w: colW, h: 52 });
      });
    }

    view.onResize = () => draw();
    syncReadouts();
    draw();
  },
};
