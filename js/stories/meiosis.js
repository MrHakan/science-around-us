export default [
  {
    slug: 'why-are-brothers-and-sisters-different',
    q: 'Same parents, so why are brothers and sisters so different?',
    path: ['meiosis', 'inheritance', 'evolution'],
    answer: 'Each parent has two copies of every chromosome and passes on only one of each. Which one is chance, and before that the two copies swap pieces. So every egg and every sperm carries a new mix, and two children of the same parents share only about half of it.',
    steps: [
      { title: 'Two copies of everything', text: 'This is a cell in the mother’s ovary. She got every chromosome twice: one from her own mother (red) and one from her own father (blue). Real cells have 23 such pairs. Three are drawn here.', view: 'home', set: { mode: 'swap', stage: 0.3 }, memos: [{ at: 'mum', title: 'From her mother', text: 'A chromosome is a very long thread of DNA, wound up tightly.' }, { at: 'dad', title: 'From her father', text: 'The same genes in the same order, but often in a different version.' }] },
      { title: 'Partners swap pieces', text: 'Every chromosome is copied. Then partners lie down side by side, are cut at the same places and joined crosswise. A red thread now ends in a blue tip, and the other way round.', view: 'cross', set: { stage: 2 }, ease: 5, hold: 14, memos: [{ at: 'crossing', title: 'A crossing', text: 'About 40 of these end up in one egg, and about 26 in one sperm.' }] },
      { title: 'Dealt out by chance', text: 'Now the cell pulls each pair apart. Whether the red or the blue partner goes up is decided anew for each pair, like a coin toss. Three pairs can fall in 8 ways. Twenty-three pairs can fall in more than 8 million.', view: 'home', set: { stage: 2.7 }, ease: 5, memos: [{ at: 'plate', title: 'A coin toss for each pair', text: 'What one pair does has no effect on the others.' }] },
      { title: 'Four cells, four mixes', text: 'A second split separates the copies. Each cell ends up with one of each kind: half a set. No two are the same. In a father all four become sperm. In a mother only one becomes an egg.', set: { stage: 4 }, ease: 4.5, hold: 13, memos: [{ at: 'cell', title: 'Half a set', text: 'Egg and sperm together make a full set again.' }] },
      { title: 'Two children, side by side', text: 'Here are 22 chromosome pairs of a sister (above the line) and her brother (below). Each colour is one grandparent. What the two do not share has gone pale.', view: 'kids', set: { mode: 'kids', who: 'sibs', trade: true, only: true }, memos: [{ at: 'shared', title: 'The same piece', text: 'Here both children got the very same stretch from the same grandparent.' }] },
      { title: 'Half, give or take', text: 'We dealt thousands of such pairs of children. On average they have half in common, but some share under 40 % and some over 60 %. Studies of real brothers and sisters found the same.', view: 'match', set: { only: false }, act: 'deal', memos: [{ at: 'half', title: 'Patchwork', text: 'Four grandparents, one patchwork. Even your own brother or sister has a different one.' }] },
    ],
    sources: [
      { title: 'Assumption-Free Estimation of Heritability from Genome-Wide Identity-by-Descent Sharing between Full Siblings', by: 'P. M. Visscher et al.', year: 2006, url: 'https://doi.org/10.1371/journal.pgen.0020041' },
      { title: 'Variation in Genetic Relatedness Is Determined by the Aggregate Recombination Process', by: 'C. Veller et al.', year: 2020, url: 'https://doi.org/10.1534/genetics.120.303680' },
      { title: 'Refined genetic maps reveal sexual dimorphism in human meiotic recombination at multiple scales', by: 'C. Bhérer et al.', year: 2017, url: 'https://doi.org/10.1038/ncomms14994' },
    ],
  },
  {
    slug: 'what-decides-if-a-baby-is-a-boy-or-a-girl',
    q: 'What decides whether a baby is a boy or a girl?',
    path: ['meiosis', 'embryo', 'hormones'],
    answer: 'Usually the sperm. Every egg carries an X chromosome, but half of the sperm carry an X and half a Y. On the Y sits one gene, called SRY. If it is switched on in week six or seven, the embryo grows testes. Without it, ovaries usually grow.',
    steps: [
      { title: 'Two odd partners', text: 'In 22 of the 23 pairs, partners look alike. The last pair is special. Women usually have two X chromosomes. Men usually have one X and one much smaller Y.', view: 'race', set: { mode: 'race' }, act: 'deal', speed: 0.35, memos: [{ at: 'xy', title: 'The small Y', text: 'A third of the length of the X, and only a few dozen genes that matter.' }] },
      { title: 'Half the sperm carry a Y', text: 'When sperm are made, the pair is split. So half of the sperm get the X (red) and half get the Y (blue). They swim equally well. An egg can only bring an X.', act: 'deal', speed: 0.6, memos: [{ at: 'crowd', title: 'Drawn to scale', text: 'Each head is about 5 thousandths of a millimetre long.' }, { at: 'eggAt', title: 'The egg', text: 'One of the biggest cells in the body: a tenth of a millimetre.' }] },
      { title: 'One gets in', text: 'As soon as one sperm is inside, the egg’s coat hardens and shuts out the rest. X and X together usually make a girl, X and Y a boy. It is close to a coin toss: out of 100 babies born, about 51 are boys.', view: 'egg', act: 'births', memos: [{ at: 'winner', title: 'This one decides', text: 'From now on, every cell of the child has this pair.' }] },
      { title: 'Five weeks later: no difference', text: 'You could not tell boy from girl yet. Every embryo has the same pair of small glands, and they can still become either testes or ovaries.', view: 'switch', set: { mode: 'switch', week: 5, sperm: 'y', sry: 'on' }, memos: [{ at: 'gland', title: 'Still undecided', text: 'The same cells, waiting for a signal.' }, { at: 'sryAt', title: 'The SRY gene', text: 'It sits near the tip of the Y and is still switched off.' }] },
      { title: 'A push of a few days', text: 'In week six or seven, SRY switches on for a short time. It wakes a second gene, SOX9, which then keeps itself running. The cells line up in cords: a testis. Its hormones shape the rest of the body.', set: { week: 9.5 }, ease: 6, hold: 15, memos: [{ at: 'cords', title: 'Cords of a testis', text: 'After puberty, sperm are made in here.' }] },
      { title: 'The test: move the gene', text: 'Very rarely, SRY lands on an X when the father’s X and Y swap their tips. Then a child with two X chromosomes grows testes. And if SRY is broken, an XY child grows none: the glands usually stay small and make no egg cells. So it is this one gene, not the whole Y.', set: { sperm: 'x', sry: 'moved', week: 9.5 }, hold: 15, memos: [{ at: 'sryAt', title: 'On the wrong chromosome', text: 'It happens to about one boy in 20,000.' }] },
    ],
    sources: [
      { title: 'Sry: the master switch in mammalian sex determination', by: 'K. Kashimada, P. Koopman', year: 2010, url: 'https://doi.org/10.1242/dev.048983' },
      { title: 'The human sex ratio from conception to birth', by: 'S. H. Orzack et al.', year: 2015, url: 'https://doi.org/10.1073/pnas.1416546112' },
      { title: 'Swyer syndrome', by: 'MedlinePlus Genetics', url: 'https://medlineplus.gov/genetics/condition/swyer-syndrome/' },
      { title: '46,XX Testicular Disorder of Sex Development (DSD): A Case Report and Systematic Review', by: 'M. Terribile et al.', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6681203/' },
    ],
  },
];
