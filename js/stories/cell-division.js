export default [
  {
    slug: 'how-does-a-cut-heal',
    q: 'How does a cut in your skin heal?',
    path: ['cell-division', 'immunity', 'cells'],
    answer: 'In stages that overlap. Blood clots and seals the gap, then white blood cells clear out germs. After a day or two, skin cells at the edges start to divide and creep across, while new tissue fills the hole from below. When both sides meet, the cells stop, and a scar remains.',
    steps: [
      { title: 'A plug within minutes', text: 'This block of skin has been cut in the middle. Blood runs in, but soon tiny cell pieces and sticky threads tangle into a clot. It seals the hole. Some bacteria, green here, came in with the cut.', view: 'gap', set: { mode: 'cut', days: 0 }, memos: [{ at: 'clot', title: 'The first seal', text: 'As the clot dries, it becomes the scab.' }] },
      { title: 'Day 2: the clean-up crew', text: 'White blood cells squeeze out of the vessels nearby and crawl into the wound. They swallow bacteria and dead cells. The skin around may be red, warm and a little swollen. That is part of the job.', set: { days: 2 }, ease: 4, hold: 14, memos: [{ at: 'guard', title: 'Eating germs', text: 'One white blood cell can swallow dozens of bacteria.' }] },
      { title: 'Day 5: skin creeps in', text: 'Skin cells at the edges notice that a neighbour is missing. They copy their DNA, split in two, and the new ones slide forward under the scab. The cells glowing orange are the busy ones.', set: { days: 5 }, ease: 5, hold: 15, memos: [{ at: 'sheet', title: 'From both sides', text: 'A clean, covered wound closes faster than one left to dry out.' }] },
      { title: 'Filling the hole from below', text: 'At the same time other cells rebuild the ground beneath. The violet ones spin tough threads called collagen. Fine new blood vessels grow in and bring food and oxygen to the building site.', set: { days: 8 }, ease: 4, hold: 14, memos: [{ at: 'filler', title: 'New ground', text: 'This is the soft pink tissue you see under a scab.' }] },
      { title: 'They meet, and stop', text: 'When cells from both sides touch, they stop dividing. That brake matters: without it the skin would grow into a lump. The scab has done its work and falls off.', view: 'wound', set: { days: 13 }, ease: 5, hold: 14, memos: [{ at: 'scar', title: 'Closed', text: 'The skin is whole again, but still thin and weak.' }] },
      { title: 'The scar takes months', text: 'For months the body sorts and tightens the threads below. The pink fades. A scar gets strong, though never quite as strong as before, and no hairs grow in it. A shallow scratch often leaves no scar at all.', set: { days: 30 }, ease: 6, hold: 14, memos: [{ at: 'scar', title: 'Patched, not copied', text: 'The threads lie more in one direction than in normal skin.' }] },
    ],
    sources: [
      { title: 'Wound healing: cellular mechanisms and pathological outcomes', by: 'H. N. Wilkinson, M. J. Hardman', year: 2020, url: 'https://doi.org/10.1098/rsob.200223' },
      { title: 'Wound Healing: A Cellular Perspective', by: 'M. Rodrigues et al.', year: 2019, url: 'https://doi.org/10.1152/physrev.00067.2017' },
      { title: 'Anatomy and Physiology 2e, section 5.4: Diseases, Disorders, and Injuries of the Integumentary System', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/5-4-diseases-disorders-and-injuries-of-the-integumentary-system' },
    ],
  },
  {
    slug: 'how-can-sunburn-lead-to-cancer',
    q: 'How can sunburn lead to cancer years later?',
    path: ['cell-division', 'dna-protein', 'ozone'],
    answer: 'Ultraviolet light damages the DNA in skin cells. Nearly all of it is repaired, but now and then a spelling mistake stays and is copied each time the cell divides. If, over the years, one cell collects mistakes in the genes that act as brakes, it can grow into a tumour.',
    steps: [
      { title: 'Light that welds letters', text: 'Sunlight carries ultraviolet rays that you cannot see. When one hits the DNA in a skin cell, it can weld two neighbouring letters together. In strong sun this happens thousands of times in every cell.', view: 'strand', set: { mode: 'sun', hours: 1, years: 0, cover: false, code: 'hit' }, memos: [{ at: 'link', title: 'Stuck together', text: 'The ladder bends here, and the cell cannot read it properly.' }] },
      { title: 'Too much at once: sunburn', text: 'After hours in strong sun some cells are damaged beyond repair. They destroy themselves, which protects you. The skin turns red and sore, and days later the dead cells peel off.', view: 'sun', set: { hours: 2.6 }, ease: 4, hold: 14, memos: [{ at: 'burnt', title: 'A cell that gave up', text: 'Better one dead cell than one with ruined instructions.' }] },
      { title: 'One mistake slips through', text: 'In the cells that survive, repair proteins cut out the welded letters and put in fresh ones. They fix nearly all. But if a cell copies its DNA too early, a wrong letter can slip in, and then it stays for good.', view: 'strand', set: { hours: 0, code: 'typo' }, ease: 1, hold: 15, memos: [{ at: 'wrong', title: 'Misspelt', text: 'The cell sees nothing wrong here any more, so nothing repairs it.' }] },
      { title: 'Mistakes spread as cells divide', text: 'Every time that cell divides, both new cells get the mistake too. Over the years small patches form. In healthy-looking eyelid skin of older people, about a quarter of the cells carried such changes.', view: 'patch', set: { years: 40 }, ease: 7, hold: 15, memos: [{ at: 'clone', title: 'One patch, one ancestor', text: 'Most patches never cause any trouble.' }] },
      { title: 'When the brakes fail', text: 'A cancer needs several mistakes in the same cell, in the genes that tell it when to stop. That is why it can take twenty years or more. Then the cell divides although nobody needs new skin.', view: 'sun', set: { years: 60 }, ease: 6, hold: 14, memos: [{ at: 'tumour', title: 'It no longer stops', text: 'Found early, most skin cancers can be removed. Show a doctor any spot that changes or does not heal.' }] },
      { title: 'Less sun damage, fewer mistakes', text: 'Here are the same sixty years with shade at midday, clothes and sunscreen. Far fewer rays reach the cells, and hardly any patches form. It helps at every age, and every sunburn you avoid counts.', set: { cover: true, code: 'fine' }, ease: 4, hold: 14, memos: [{ at: 'root', title: 'Protected', text: 'These cells must last your whole life.' }] },
    ],
    sources: [
      { title: 'Mechanisms of UV-induced mutations and skin cancer', by: 'G. P. Pfeifer', year: 2020, url: 'https://doi.org/10.1007/s42764-020-00009-8' },
      { title: 'High burden and pervasive positive selection of somatic mutations in normal human skin', by: 'I. Martincorena et al.', year: 2015, url: 'https://doi.org/10.1126/science.aaa6806' },
      { title: 'UV Signature Mutations', by: 'D. E. Brash', year: 2015, url: 'https://doi.org/10.1111/php.12377' },
    ],
  },
];
