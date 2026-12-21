export default {
  id: 'cell-division',
  title: 'Cell division and growth',
  field: 'biology',
  simple: [
    'Every new cell in your body comes from an existing cell copying its DNA and splitting in two.',
    'Ordinary division makes identical cells for growth and repair, while a special division makes eggs and sperm with half the DNA.',
    'Built-in brakes stop damaged cells from dividing; when mutations break those brakes, cells can pile up into a tumour.',
  ],
  sections: [
    {
      title: 'How one cell becomes two',
      body: [
        '<p>Scrape your knee and within a week smooth new skin closes the cut. New cells never appear out of thin air — every new cell comes from an existing cell splitting in two.</p>',
        '<p>Before it splits, a cell must give each new cell a full set of instructions. Before mitosis begins, the cell copies all its DNA. During <span class="term" data-def="Ordinary cell division that shares a cell\'s already-copied DNA equally, splitting it into two genetically identical cells for growth and repair.">mitosis</span>, it packs the copies into tight bundles called <span class="term" data-def="A tightly packed strand of DNA and protein inside a cell. Human body cells have 46 chromosomes in 23 pairs.">chromosomes</span>. The copies line up across the middle, tiny fibres pull the matching halves to opposite sides, and the cell pinches into two identical cells.</p>',
        '<p>You began life as one fertilised egg and grew by repeated division into roughly 30 to 40 trillion cells. Even in adulthood, your body still makes billions of new cells every day, mostly replacing blood cells and the lining of your gut.</p>',
      ].join(''),
    },
    {
      title: 'Making eggs and sperm with a fresh mix',
      body: [
        '<p>Brothers and sisters share the same parents, yet each child is a fresh combination of traits. That variety begins with a special kind of cell division.</p>',
        '<p>Every human body cell carries 46 chromosomes arranged in 23 pairs — one of each pair from your mother and one from your father. If an egg and a sperm each carried all 46, a fertilised egg would end up with 92. Instead, <span class="term" data-def="A two-step cell division that produces eggs or sperm with half the usual chromosomes, shuffled into new combinations.">meiosis</span> divides the cell twice after copying its DNA only once, making four cells with 23 chromosomes each.</p>',
        '<p>Before the pairs separate, matching chromosomes cosy up and swap small sections of DNA. When the pairs split at random, every egg or sperm ends up with its own unique mix.</p>',
      ].join(''),
    },
    {
      title: 'Brakes that keep division under control',
      body: [
        '<p>When a cut finishes healing, the skin cells stop multiplying instead of growing into a mound. Healthy cells divide only when chemical signals tell them there is space and a need.</p>',
        '<p>Along the way, the cell pauses at built-in <span class="term" data-def="Control points in the cell cycle that halt division if DNA is damaged or copied wrongly.">checkpoints</span> to inspect its DNA. If something is broken, the cell stops to repair the damage or shuts itself down cleanly.</p>',
        '<p><span class="term" data-def="A disease in which cells divide out of control after DNA mutations break their normal growth brakes and controls.">Cancer</span> starts when DNA errors — called mutations — break those brakes and jam the growth signals on. Damaged cells keep dividing even when crowded, piling up into a lump called a <span class="term" data-def="An abnormal mass of cells formed when cells divide faster than normal and fail to stop.">tumour</span>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1855 the German physician Rudolf Virchow summed up years of microscope studies in a short rule: every cell arises from another cell. By 1882 the biologist Walther Flemming had stained dividing salamander cells with dyes, sketched chromosomes lining up and pulling apart, and named the process mitosis.</p>',
        '<p>A century later, scientists wanted to know what tells a cell when to divide and when to wait. Working with yeast and sea-urchin eggs, Leland Hartwell, Tim Hunt and Paul Nurse discovered the key checkpoint genes and timer proteins that drive and brake the cell cycle. They shared the 2001 Nobel Prize in Physiology or Medicine.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Human body cells juggle 46 chromosomes; the lab shows only 4 (two pairs) so you can trace every strand by eye. Real DNA copying takes hours and checks billions of letters with proof-reading enzymes, and chromosome swapping in meiosis exchanges many segments rather than one neat tip.</p>',
        '<p>In the tissue view, real tumours usually require several separate mutations gathered over years. Real cancer cells also coax nearby blood vessels to feed them and learn to slip past the immune system.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A grazed elbow or paper cut heals because nearby skin cells divide by mitosis until the gap closes.',
    'Your red blood cells wear out after a few months, so your bone marrow makes billions of fresh ones every day.',
    'A growing plant shoot lengthens as cells near its tip copy their DNA and split again and again.',
    'Sunscreen protects skin DNA from ultraviolet damage that can break cell-cycle checkpoints over time.',
  ],
  misconception: {
    wrong: 'Adults stop making new cells once they finish growing taller.',
    right: 'Your body replaces billions of worn-out cells every day throughout life, especially in your blood, skin and gut lining.',
  },
  relation: {
    formula: 'Cells = 2<sup><i>n</i></sup>',
    meaning: 'Starting from one cell, n rounds of mitosis produce 2ⁿ cells if every cell divides. Ten rounds yield 1 024 cells; 45 rounds exceed 30 trillion.',
  },
  tryThis: [
    'Watch Mitosis play from Start to 2 identical cells. Notice both new cells hold the exact same four chromosomes as the starting cell.',
    'Switch Mode to Meiosis and step through to 4 unique cells. Each cell gets only two chromosomes, with swapped colour tips.',
    'Switch Mode to Tissue and click Make a wound with Brake damage at 0 %. Watch healthy cells fill the gap and stop.',
    'Raise Brake damage past 50 % in Tissue mode. Mutated cells ignore crowding and pile up above the single layer.',
  ],
  predict: {
    question: 'A cell with four chromosomes divides by mitosis into two cells. How many chromosomes will each new cell hold?',
    options: [
      'Two, because the set is split in half',
      'Four, the same as the starting cell',
      'Eight, twice as many as before',
    ],
    answer: 1,
    check: 'With Mode on “Mitosis”, press “Next stage” until two cells appear. Count the chromosomes in each and read “Chromosomes / cell”.',
    explain: 'Each new cell holds the same four chromosomes as the starting cell. The cell copied its DNA before splitting, so it shares out two full sets instead of cutting one set in half.',
  },
  quiz: [
    {
      q: 'You scrape your knee, and a week later new skin has closed the cut. Where did the new skin cells come from?',
      options: [
        'Nearby skin cells copied their DNA and split',
        'Blood carried in new cells built from food',
        'They formed fresh out of the dried scab',
      ],
      answer: 0,
      why: 'Every new cell comes from an existing cell splitting in two. Skin cells beside the cut copy their DNA and divide by mitosis until the gap is closed.',
    },
    {
      q: 'Two sisters have the same mother and father, yet they do not look exactly alike. Why not?',
      options: [
        'The younger one copied DNA less carefully',
        'Each child takes after just one parent',
        'Each egg and sperm carries its own shuffled mix',
      ],
      answer: 2,
      why: 'Before eggs and sperm form, matching chromosomes swap small pieces and then split up at random. So every egg and sperm holds a unique mix, and each child gets a different combination.',
    },
    {
      q: 'A cut on your hand has fully healed. Why don’t the skin cells keep dividing and grow into a lump?',
      options: [
        'They run out of food to divide with',
        'Signals tell them there is no more space',
        'The scab squashes them flat',
      ],
      answer: 1,
      why: 'Healthy cells divide only when signals say there is space and a need. Once the gap closes, they stop. When mutations break these brakes, cells can pile up into a tumour.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 10 — Cell Reproduction', url: 'https://openstax.org/books/biology-2e/pages/10-introduction' },
    { title: 'OpenStax Biology 2e, ch. 11 — Meiosis and Sexual Reproduction', url: 'https://openstax.org/books/biology-2e/pages/11-introduction' },
    { title: 'Nobel Prize in Physiology or Medicine 2001 — Cell Cycle Regulators', url: 'https://www.nobelprize.org/prizes/medicine/2001/summary/' },
    { title: 'National Cancer Institute — What Is Cancer?', url: 'https://www.cancer.gov/about-cancer/understanding/what-is-cancer' },
  ],
};
