import { clamp, label, TAU } from '../kit.js';

// Lab model: an evolutionary tree of 12 living organisms across all three domains
// (Eukarya, Archaea, Bacteria). Split times are approximate estimates matching
// docs/curriculum.md, placed on a compressed time axis so every branch stays legible.

const RANKS = ['Domain', 'Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'];

const LEAVES = [
  {
    id: 'human', name: 'Human', latin: 'Homo sapiens', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Chordata', 'Mammalia', 'Primates', 'Hominidae', 'Homo', 'H. sapiens'],
  },
  {
    id: 'chimp', name: 'Chimpanzee', latin: 'Pan troglodytes', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Chordata', 'Mammalia', 'Primates', 'Hominidae', 'Pan', 'P. troglodytes'],
  },
  {
    id: 'mouse', name: 'Mouse', latin: 'Mus musculus', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Chordata', 'Mammalia', 'Rodentia', 'Muridae', 'Mus', 'M. musculus'],
  },
  {
    id: 'chicken', name: 'Chicken', latin: 'Gallus gallus', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Chordata', 'Aves', 'Galliformes', 'Phasianidae', 'Gallus', 'G. gallus'],
  },
  {
    id: 'frog', name: 'Frog', latin: 'Rana temporaria', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Chordata', 'Amphibia', 'Anura', 'Ranidae', 'Rana', 'R. temporaria'],
  },
  {
    id: 'shark', name: 'Shark', latin: 'Carcharodon carcharias', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Chordata', 'Chondrichthyes', 'Lamniformes', 'Lamnidae', 'Carcharodon', 'C. carcharias'],
  },
  {
    id: 'fly', name: 'Fruit fly', latin: 'Drosophila melanogaster', domain: 'Eukarya',
    ranks: ['Eukarya', 'Animalia', 'Arthropoda', 'Insecta', 'Diptera', 'Drosophilidae', 'Drosophila', 'D. melanogaster'],
  },
  {
    id: 'mushroom', name: 'Mushroom', latin: 'Agaricus bisporus', domain: 'Eukarya',
    ranks: ['Eukarya', 'Fungi', 'Basidiomycota', 'Agaricomycetes', 'Agaricales', 'Agaricaceae', 'Agaricus', 'A. bisporus'],
  },
  {
    id: 'yeast', name: 'Yeast', latin: 'Saccharomyces cerevisiae', domain: 'Eukarya',
    ranks: ['Eukarya', 'Fungi', 'Ascomycota', 'Saccharomycetes', 'Saccharomycetales', 'Saccharomycetaceae', 'Saccharomyces', 'S. cerevisiae'],
  },
  {
    id: 'oak', name: 'Oak tree', latin: 'Quercus robur', domain: 'Eukarya',
    ranks: ['Eukarya', 'Plantae', 'Tracheophyta', 'Magnoliopsida', 'Fagales', 'Fagaceae', 'Quercus', 'Q. robur'],
  },
  {
    id: 'archaeon', name: 'Archaeon', latin: 'Sulfolobus acidocaldarius', domain: 'Archaea',
    ranks: ['Archaea', '—', 'Thermoproteota', 'Thermoprotei', 'Sulfolobales', 'Sulfolobaceae', 'Sulfolobus', 'S. acidocaldarius'],
  },
  {
    id: 'ecoli', name: 'E. coli', latin: 'Escherichia coli', domain: 'Bacteria',
    ranks: ['Bacteria', '—', 'Pseudomonadota', 'Gammaproteobacteria', 'Enterobacterales', 'Enterobacteriaceae', 'Escherichia', 'E. coli'],
  },
];

// Internal tree structure: xFrac runs 0 (oldest) -> 1 (today).
const TREE = {
  id: 'root',
  xFrac: 0.04,
  time: 'More than 3.5 billion years ago',
  shortTime: '>3.5 billion yrs',
  group: 'All life on Earth',
  children: [
    {
      id: 'arch_euk',
      xFrac: 0.14,
      time: 'More than 2 billion years ago',
      shortTime: '>2 billion yrs',
      group: 'Archaea & Eukarya',
      children: [
        {
          id: 'eukarya',
          xFrac: 0.25,
          time: 'About 1.5 billion years ago',
          shortTime: '~1.5 billion yrs',
          group: 'Eukarya (cells with a nucleus)',
          children: [
            {
              id: 'opistho',
              xFrac: 0.36,
              time: 'Over 1 billion years ago',
              shortTime: '>1 billion yrs',
              group: 'Animals & fungi',
              children: [
                {
                  id: 'animals',
                  xFrac: 0.46,
                  time: 'About 700 million years ago',
                  shortTime: '~700 million yrs',
                  group: 'Animals',
                  children: [
                    {
                      id: 'vertebrates',
                      xFrac: 0.55,
                      time: 'About 460 million years ago',
                      shortTime: '~460 million yrs',
                      group: 'Vertebrates (backbones)',
                      children: [
                        {
                          id: 'tetrapods',
                          xFrac: 0.64,
                          time: 'About 350 million years ago',
                          shortTime: '~350 million yrs',
                          group: 'Four-limbed animals',
                          children: [
                            {
                              id: 'amniotes',
                              xFrac: 0.73,
                              time: 'About 320 million years ago',
                              shortTime: '~320 million yrs',
                              group: 'Land-egg vertebrates',
                              children: [
                                {
                                  id: 'mammals',
                                  xFrac: 0.82,
                                  time: 'About 90 million years ago',
                                  shortTime: '~90 million yrs',
                                  group: 'Mammals (hair & milk)',
                                  children: [
                                    {
                                      id: 'hominids',
                                      xFrac: 0.91,
                                      time: 'About 6–7 million years ago',
                                      shortTime: '~6–7 million yrs',
                                      group: 'Great apes',
                                      children: [{ leaf: 'human' }, { leaf: 'chimp' }],
                                    },
                                    { leaf: 'mouse' },
                                  ],
                                },
                                { leaf: 'chicken' },
                              ],
                            },
                            { leaf: 'frog' },
                          ],
                        },
                        { leaf: 'shark' },
                      ],
                    },
                    { leaf: 'fly' },
                  ],
                },
                {
                  id: 'fungi',
                  xFrac: 0.50,
                  time: 'Hundreds of millions of years ago',
                  shortTime: 'Hundreds of Myr',
                  group: 'Fungi',
                  children: [{ leaf: 'mushroom' }, { leaf: 'yeast' }],
                },
              ],
            },
            { leaf: 'oak' },
          ],
        },
        { leaf: 'archaeon' },
      ],
    },
    { leaf: 'ecoli' },
  ],
};

const LEAF_BY_ID = Object.fromEntries(LEAVES.map((l, i) => [l.id, { ...l, row: i }]));

// Precompute parent links and leaf row ranges so layout and LCA lookups are exact and fast.
const NODE_BY_ID = {};
function indexTree(node, parent = null) {
  node.parent = parent;
  if (node.leaf) {
    node.id = node.leaf;
    node.xFrac = 1;
    node.yRow = LEAF_BY_ID[node.leaf].row;
    NODE_BY_ID[node.id] = node;
    return node.yRow;
  }
  const ys = node.children.map((ch) => indexTree(ch, node));
  node.yRow = (Math.min(...ys) + Math.max(...ys)) / 2;
  NODE_BY_ID[node.id] = node;
  return node.yRow;
}
indexTree(TREE);

function ancestorsOf(id) {
  const path = [];
  let cur = NODE_BY_ID[id];
  while (cur) {
    path.push(cur);
    cur = cur.parent;
  }
  return path;
}

function findMRCA(idA, idB) {
  const ancA = ancestorsOf(idA);
  const setA = new Set(ancA.map((n) => n.id));
  const ancB = ancestorsOf(idB);
  let mrca = TREE;
  for (const n of ancB) {
    if (setA.has(n.id)) {
      mrca = n;
      break;
    }
  }
  const pathA = [];
  for (const n of ancA) {
    pathA.push(n.id);
    if (n.id === mrca.id) break;
  }
  const pathB = [];
  for (const n of ancB) {
    pathB.push(n.id);
    if (n.id === mrca.id) break;
  }
  return { mrca, pathA, pathB };
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export default {
  id: 'tree-of-life',
  title: 'The tree of life',
  field: 'biology',
  simple: [
    'Every living thing on Earth — from oak trees to bacteria to you — is related through one giant family tree.',
    'Closely related species branched apart recently and share similar DNA; distant relatives split billions of years ago.',
    'Sorting life into nested groups, from broad domains down to single species, maps out who is related to whom.',
  ],
  sections: [
    {
      title: 'One family tree for all life',
      body: `<p>Look at a cat’s paw, a bird’s wing and your own hand. Beneath the skin, all three are built from the same basic set of arm and finger bones, reshaped for different lives.</p>
      <p>Biologists have found that every living thing on Earth descends from a single <span class="term" data-def="An ancient species from which two or more later species evolved.">common ancestor</span> that lived more than 3.5 billion years ago. Over vast stretches of time, populations split into separate branches, each adapting to its own way of life.</p>
      <p>About 2 million <span class="term" data-def="A group of closely related living things that share key traits and usually breed with one another.">species</span> have been named so far, and millions more remain undiscovered. Every living species sits on the outer edge of the tree today — no living creature is the ancestor of another.</p>`,
    },
    {
      title: 'Three great branches of life',
      body: `<p>At first glance, living things might seem to fall neatly into animals and plants. Then you notice mushrooms, moulds and invisible microbes that are neither.</p>
      <p>Today, biologists divide all life into three main branches called <span class="term" data-def="The broadest grouping of living things: Bacteria, Archaea, or Eukarya.">domains</span>. Two of them — Bacteria and Archaea — are single-celled microbes whose DNA floats loose inside the cell. The third domain, Eukarya, includes every living thing whose cells hold their DNA inside a nucleus: animals, plants, fungi and single-celled protists.</p>
      <p>Mapping those branches brings real surprises. Mushrooms and baker’s yeast share a more recent common ancestor with you than they do with an oak tree.</p>`,
    },
    {
      title: 'Nested groups and reading DNA',
      body: `<p>Think of a postal address that narrows from country to city, street and house number. Biological <span class="term" data-def="The system of sorting living things into nested groups based on how closely they are related.">classification</span> works the same way, placing every organism into eight nested ranks: domain, kingdom, phylum, class, order, family, genus and species.</p>
      <p>Two species that share more of those ranks branched apart more recently. For centuries, scientists traced relationships by comparing skeletons, seeds and fossils.</p>
      <p>Today they read DNA directly. Because small DNA changes build up over generations, counting differences between two species estimates when they parted ways — for instance, humans and chimpanzees split from a shared ancestor about 6 to 7 million years ago.</p>`,
    },
    {
      title: 'How we found out',
      deeper: true,
      body: `<p>In the 1700s the Swedish naturalist Carl Linnaeus built the nested naming system still used worldwide, giving each species a two-part Latin name such as <em>Homo sapiens</em>. A century later, Charles Darwin explained why life fits neatly into groups inside groups: it is a real family tree shaped by descent with modification.</p>
      <p>The deepest branches stayed murky until 1977, when microbiologist Carl Woese compared ribosomal RNA across many microbes. He discovered that organisms once lumped together as bacteria actually belong to two distinct domains — Bacteria and Archaea — reshaping the base of the tree of life.</p>`,
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: `<p>Twelve organisms are a tiny speck compared with the roughly 2 million named species, let alone millions more still unknown. The split times shown are rough estimates from fossils and DNA comparisons, and the oldest dates — especially where the three domains diverged more than 2 billion years ago — remain very uncertain.</p>
      <p>The diagram also shows clean, separate branches. In nature, bacteria often swap genes sideways between distant branches, and early eukaryotic cells gained mitochondria and chloroplasts by engulfing ancient bacteria.</p>`,
    },
  ],
  everyday: [
    'Mushrooms on your pizza belong to fungi — a branch closer to animals than to the tomatoes or wheat beside them.',
    'Dogs, wolves and foxes share the same family rank (Canidae), which is why they share so many habits and body features.',
    'Gardeners use two-part Latin names like Quercus robur so everyone worldwide knows the exact oak species, whatever the local language.',
    'Yeast in bread dough shares hundreds of basic cell-machinery genes with human cells because both belong to Eukarya.',
  ],
  misconception: {
    wrong: 'Humans evolved from chimpanzees.',
    right: 'Humans and chimpanzees are evolutionary cousins. Both live today and descend from a shared ancestor that lived about 6 to 7 million years ago.',
  },
  relation: {
    formula: 'Time since split ∝ DNA differences',
    meaning: 'DNA picks up small changes over generations. Roughly speaking, more DNA differences between two species mean a longer time since their shared ancestor — an idea called the molecular clock.',
  },
  tryThis: [
    'Pick Human + Chimp. Both sit at the Today edge, meeting at a shared ancestor about 6–7 million years ago.',
    'Pick Human + Mushroom, then click Oak tree. Notice mushrooms connect to humans more recently than oak trees do.',
    'Turn on Show classification ranks and compare Human + Chimp versus Human + Frog to see where their shared ranks part ways.',
    'Click any two organisms directly on the tree — such as Shark and E. coli — to trace how far back their branches meet.',
  ],
  predict: {
    question: 'You pick Human and Chimpanzee. How will their two branches connect on the tree?',
    options: ['The human branch grows out of the chimp tip', 'Both reach today and meet at an older ancestor', 'They never meet, because humans have their own tree'],
    answer: 1,
    check: 'Choose “Human + Chimp” under Quick pairs and find the “Shared ancestor” dot where their two branches meet.',
    explain: 'Both branches end at the Today edge, so chimpanzees are living cousins, not our ancestors. The two paths meet at a shared ancestor that lived about 6–7 million years ago and was neither a human nor a chimpanzee.',
  },
  quiz: [
    {
      q: 'You find mushrooms growing in a garden beside lettuce plants. Which group are mushrooms more closely related to?',
      options: ['Plants, because both grow out of the soil', 'Animals, because they share a more recent ancestor', 'Bacteria, because they feed on rotting matter'],
      answer: 1,
      why: 'Fungi look plant-like, but DNA shows they share a more recent common ancestor with animals than with plants. That is why mushrooms and yeast sit closer to you on the tree than an oak does.',
    },
    {
      q: 'A friend says humans evolved from chimpanzees. What does the tree of life actually show?',
      options: ['Both descend from a shared ancestor, now extinct', 'Humans evolved from chimps about 6 million years ago', 'Humans and chimps are not related to each other'],
      answer: 0,
      why: 'Chimpanzees are our cousins, not our ancestors. Both species live today and descend from a shared ancestor that lived about 6 to 7 million years ago. No living species is the ancestor of another.',
    },
    {
      q: 'A biologist reads the DNA of two animal species and finds very few differences. What does that most likely tell her?',
      options: ['They live in the same kind of habitat', 'They eat the same kind of food', 'They split from a shared ancestor recently'],
      answer: 2,
      why: 'Small DNA changes build up over generations. The fewer differences two species have, the less time has passed since they split from a shared ancestor. This is how scientists dated the human–chimp split.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 20 — Phylogenies and the History of Life', url: 'https://openstax.org/books/biology-2e/pages/20-introduction' },
    { title: 'OpenStax Biology 2e, 20.2 — Determining Evolutionary Relationships', url: 'https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships' },
    { title: 'OneZoom Tree of Life Explorer', url: 'https://www.onezoom.org/' },
  ],

  mount(lab) {
    const view = lab.canvas({
      aspect: 16 / 10,
      minHeight: 370,
      maxHeight: 500,
      label: 'Interactive evolutionary tree of twelve organisms across Bacteria, Archaea and Eukarya showing their most recent common ancestor',
    });

    // Optional classification ranks table shown below the canvas inside the stage when toggled on.
    const ranksWrap = lab.element('div', 'tree-ranks');
    ranksWrap.style.display = 'none';
    ranksWrap.style.borderTop = '1px solid var(--rule)';
    ranksWrap.style.padding = '12px 16px';
    ranksWrap.style.fontFamily = 'var(--font-ui)';
    ranksWrap.style.fontSize = '13px';
    ranksWrap.style.overflowX = 'auto';

    let pickA = 'human';
    let pickB = 'frog';
    let activeSlot = 'B';
    let showRanks = false;
    let rowHits = [];

    const pairChoice = lab.choice({
      label: 'Quick pairs',
      options: [
        { value: 'human,chimp', label: 'Human + Chimp' },
        { value: 'human,frog', label: 'Human + Frog' },
        { value: 'human,mushroom', label: 'Human + Mushroom' },
        { value: 'human,ecoli', label: 'Human + E. coli' },
      ],
      value: 'human,frog',
      onChange: (v) => {
        const [a, b] = v.split(',');
        pickA = a;
        pickB = b;
        updateAll();
      },
    });

    const slotChoice = lab.choice({
      label: 'Clicking tree picks',
      options: [
        { value: 'A', label: 'First (A)' },
        { value: 'B', label: 'Second (B)' },
      ],
      value: activeSlot,
      onChange: (v) => { activeSlot = v; },
    });

    lab.toggle({
      label: 'Show classification ranks',
      value: showRanks,
      onChange: (v) => {
        showRanks = v;
        ranksWrap.style.display = showRanks ? '' : 'none';
        renderRanks();
      },
    });

    const out = lab.readouts([
      { key: 'pair', label: 'Selected pair' },
      { key: 'time', label: 'Last shared ancestor' },
      { key: 'group', label: 'Shared group' },
      { key: 'shared', label: 'Shared ranks' },
    ]);

    lab.caption('Click any two organisms on the right to light up the path back to their most recent shared ancestor.');

    function sharedRankCount(a, b) {
      let n = 0;
      for (let i = 0; i < RANKS.length; i++) {
        if (a.ranks[i] !== '—' && a.ranks[i] === b.ranks[i]) n++;
        else break;
      }
      return n;
    }

    function renderRanks() {
      if (!showRanks) return;
      const a = LEAF_BY_ID[pickA];
      const b = LEAF_BY_ID[pickB];
      const rows = RANKS.map((rank, i) => {
        const same = a.ranks[i] !== '—' && a.ranks[i] === b.ranks[i];
        const rowBg = same ? 'background:color-mix(in srgb, var(--accent) 11%, transparent);' : '';
        const badge = same
          ? '<span style="color:var(--accent);font-weight:600;">Same</span>'
          : '<span style="color:var(--muted);">Different</span>';
        const italic = i >= 6 ? 'font-style:italic;' : '';
        return `<tr style="${rowBg}border-top:1px solid var(--rule);">
          <td style="padding:5px 8px 5px 4px;color:var(--muted);font-weight:600;">${rank}</td>
          <td style="padding:5px 8px;${italic}">${a.ranks[i]}</td>
          <td style="padding:5px 8px;${italic}">${b.ranks[i]}</td>
          <td style="padding:5px 4px 5px 8px;text-align:right;">${badge}</td>
        </tr>`;
      }).join('');

      ranksWrap.innerHTML = `<table style="width:100%;border-collapse:collapse;line-height:1.35;">
        <thead>
          <tr style="text-align:left;color:var(--muted);font-size:12px;">
            <th style="padding:0 8px 6px 4px;font-weight:600;">Rank</th>
            <th style="padding:0 8px 6px;font-weight:600;color:var(--accent);">A · ${a.name}</th>
            <th style="padding:0 8px 6px;font-weight:600;color:var(--cold);">B · ${b.name}</th>
            <th style="padding:0 4px 6px 8px;text-align:right;font-weight:600;">Match</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
    }

    function updateAll() {
      const a = LEAF_BY_ID[pickA];
      const b = LEAF_BY_ID[pickB];
      const { mrca } = findMRCA(pickA, pickB);
      const sharedN = sharedRankCount(a, b);
      out.set('pair', `${a.name} & ${b.name}`);
      out.set('time', mrca.time);
      out.set('group', mrca.group);
      out.set('shared', sharedN === 0 ? 'None (different domains)' : `${sharedN} of 8 (${RANKS[sharedN - 1]})`);
      renderRanks();
      draw();
    }

    lab.on(view.el, 'pointerdown', (e) => {
      const p = view.point(e);
      for (const hit of rowHits) {
        if (p.y >= hit.y0 && p.y <= hit.y1 && p.x >= hit.x0 && p.x <= hit.x1) {
          if (activeSlot === 'A') {
            if (hit.id === pickB) {
              pickB = pickA;
            }
            pickA = hit.id;
            activeSlot = 'B';
          } else {
            if (hit.id === pickA) {
              pickA = pickB;
            }
            pickB = hit.id;
            activeSlot = 'A';
          }
          slotChoice.value = activeSlot;
          const key = `${pickA},${pickB}`;
          const rev = `${pickB},${pickA}`;
          if (['human,chimp', 'human,frog', 'human,mushroom', 'human,ecoli'].includes(key)) pairChoice.value = key;
          else if (['human,chimp', 'human,frog', 'human,mushroom', 'human,ecoli'].includes(rev)) pairChoice.value = rev;
          else pairChoice.value = '';
          updateAll();
          break;
        }
      }
    });

    lab.on(view.el, 'pointermove', (e) => {
      const p = view.point(e);
      const over = rowHits.some((hit) => p.y >= hit.y0 && p.y <= hit.y1 && p.x >= hit.x0 && p.x <= hit.x1);
      view.el.style.cursor = over ? 'pointer' : '';
    });

    view.onResize = () => draw();
    updateAll();

    function draw() {
      const c = lab.colors();
      const { ctx, w, h } = view;
      ctx.clearRect(0, 0, w, h);

      const compact = w < 440;
      const topPad = 24;
      const botPad = 36;
      const leftPad = compact ? 14 : 22;
      const labelColW = compact ? 112 : 148;
      const treeLeft = leftPad;
      const treeRight = w - labelColW - 10;
      const treeW = Math.max(120, treeRight - treeLeft);
      const rowSpan = (h - topPad - botPad) / (LEAVES.length - 1);

      const nx = (xFrac) => treeLeft + xFrac * treeW;
      const ny = (yRow) => topPad + yRow * rowSpan;

      const { mrca, pathA, pathB } = findMRCA(pickA, pickB);
      const edgesA = new Set();
      for (let i = 0; i < pathA.length - 1; i++) edgesA.add(`${pathA[i]}->${pathA[i + 1]}`);
      const edgesB = new Set();
      for (let i = 0; i < pathB.length - 1; i++) edgesB.add(`${pathB[i]}->${pathB[i + 1]}`);

      // Domain backdrop bands on the right label side so Eukarya / Archaea / Bacteria stand out cleanly.
      const domains = [
        { name: 'Eukarya', r0: 0, r1: 9, col: c.accent },
        { name: 'Archaea', r0: 10, r1: 10, col: c.warn },
        { name: 'Bacteria', r0: 11, r1: 11, col: c.cold },
      ];
      for (const d of domains) {
        const y0 = ny(d.r0) - rowSpan * 0.44;
        const y1 = ny(d.r1) + rowSpan * 0.44;
        ctx.save();
        ctx.strokeStyle = d.col;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w - 5, y0 + 2);
        ctx.lineTo(w - 5, y1 - 2);
        ctx.stroke();
        ctx.restore();
      }

      // Vertical reference lines for approximate time milestones.
      const guides = [
        { xFrac: 0.04, txt: '>3.5 B' },
        { xFrac: 0.36, txt: '1 B' },
        { xFrac: 0.64, txt: '350 M' },
        { xFrac: 0.82, txt: '90 M' },
        { xFrac: 1.0, txt: 'Today' },
      ];
      ctx.save();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = c.rule;
      ctx.lineWidth = 1;
      for (const g of guides) {
        const gx = Math.round(nx(g.xFrac)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(gx, topPad - 8);
        ctx.lineTo(gx, h - botPad + 10);
        ctx.stroke();
        label(ctx, g.txt, gx, h - 10, {
          color: c.muted,
          size: 11,
          align: g.xFrac === 0.04 ? 'left' : g.xFrac === 1 ? 'right' : 'center',
          font: 'mono',
        });
      }
      ctx.setLineDash([]);
      ctx.restore();

      label(ctx, 'Ancient ancestor → Today (compressed time scale)', treeLeft, 13, { color: c.muted, size: 11, weight: 600 });

      // Pass 1: draw all base tree branches in subtle rule/muted ink.
      function drawBaseBranches(node) {
        if (node.leaf) return;
        const x0 = nx(node.xFrac);
        const ys = node.children.map((ch) => ny(ch.yRow));
        ctx.strokeStyle = c.rule;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x0, Math.min(...ys));
        ctx.lineTo(x0, Math.max(...ys));
        ctx.stroke();

        for (const ch of node.children) {
          ctx.beginPath();
          ctx.moveTo(x0, ny(ch.yRow));
          ctx.lineTo(nx(ch.xFrac), ny(ch.yRow));
          ctx.stroke();
          drawBaseBranches(ch);
        }
      }
      drawBaseBranches(TREE);

      // Pass 2: draw highlighted paths from A and B back to their MRCA.
      function drawHighlightedPath(pathIds, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < pathIds.length - 1; i++) {
          const child = NODE_BY_ID[pathIds[i]];
          const parent = NODE_BY_ID[pathIds[i + 1]];
          const xChild = nx(child.xFrac);
          const yChild = ny(child.yRow);
          const xParent = nx(parent.xFrac);
          const yParent = ny(parent.yRow);
          ctx.beginPath();
          ctx.moveTo(xChild, yChild);
          ctx.lineTo(xParent, yChild);
          ctx.lineTo(xParent, yParent);
          ctx.stroke();
        }
        ctx.restore();
      }
      drawHighlightedPath(pathA, c.accent);
      drawHighlightedPath(pathB, c.cold);

      // Draw clickable organism rows & labels on the right.
      rowHits = [];
      for (const leaf of LEAVES) {
        const xTip = nx(1);
        const yTip = ny(leaf.row);
        const isA = leaf.id === pickA;
        const isB = leaf.id === pickB;
        const hitHalf = Math.max(12, rowSpan * 0.46);
        rowHits.push({
          id: leaf.id,
          x0: Math.max(treeLeft, xTip - 36),
          x1: w,
          y0: yTip - hitHalf,
          y1: yTip + hitHalf,
        });

        // Subtle selection pill behind picked organisms
        if (isA || isB) {
          const pillCol = isA ? c.accent : c.cold;
          ctx.save();
          roundRect(ctx, xTip + 6, yTip - 11, labelColW - 4, 22, 6);
          ctx.fillStyle = pillCol;
          ctx.globalAlpha = c.dark ? 0.22 : 0.14;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = pillCol;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }

        // Tip dot
        ctx.save();
        ctx.beginPath();
        ctx.arc(xTip, yTip, isA || isB ? 4.8 : 3.2, 0, TAU);
        ctx.fillStyle = isA ? c.accent : isB ? c.cold : c.muted;
        ctx.fill();
        ctx.restore();

        // Organism name + A/B tag
        const textX = xTip + 12;
        const tag = isA ? 'A · ' : isB ? 'B · ' : '';
        label(ctx, `${tag}${leaf.name}`, textX, yTip + 4, {
          color: isA ? c.accent : isB ? c.cold : c.ink,
          size: compact ? 11.5 : 12.5,
          weight: isA || isB ? 700 : 500,
        });

        // Domain micro-tag for Archaea & Bacteria on desktop
        if (!compact && leaf.domain !== 'Eukarya') {
          label(ctx, leaf.domain, w - 12, yTip + 4, {
            color: c.muted,
            size: 11,
            align: 'right',
          });
        }
      }

      // Draw MRCA highlight node + callout box positioned safely inside canvas.
      const mx = nx(mrca.xFrac);
      const my = ny(mrca.yRow);
      ctx.save();
      ctx.beginPath();
      ctx.arc(mx, my, 7.5, 0, TAU);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, TAU);
      ctx.fillStyle = c.hot;
      ctx.fill();
      ctx.restore();

      // Callout pill next to MRCA
      const titleLine = 'Shared ancestor';
      const subLine = mrca.shortTime;
      const boxW = compact ? 116 : 132;
      const boxH = 38;
      // Place to the left of MRCA if there is room, otherwise to the right.
      let bx = mx - boxW - 12;
      if (bx < treeLeft + 2) bx = mx + 12;
      bx = clamp(bx, treeLeft + 2, treeRight - boxW - 4);
      let by = my - boxH / 2;
      // Nudge vertically if right on top of the MRCA dot when placed left/right is tight
      if (mx >= bx - 8 && mx <= bx + boxW + 8) {
        by = my > h * 0.5 ? my - boxH - 12 : my + 12;
      }
      by = clamp(by, topPad + 2, h - botPad - boxH - 4);

      ctx.save();
      roundRect(ctx, bx, by, boxW, boxH, 7);
      ctx.fillStyle = c.panel;
      ctx.fill();
      ctx.strokeStyle = c.hot;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      label(ctx, titleLine, bx + boxW / 2, by + 15, { color: c.hot, size: 11, align: 'center', weight: 700 });
      label(ctx, subLine, bx + boxW / 2, by + 30, { color: c.ink, size: 11, align: 'center', font: 'mono', weight: 600 });
      ctx.restore();
    }
  },
};
