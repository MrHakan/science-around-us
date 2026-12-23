const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'meiosis',
  title: 'Shuffling the genes: egg and sperm',
  field: 'biology',
  simple: [
    'You carry two sets of instructions, one from each parent. An egg or a sperm carries only one set.',
    'That one set is a new mix: matching pieces are swapped first, and then chance deals out the halves.',
    'This is why brothers and sisters differ, and why every child is a combination that never existed before.',
  ],
  sections: [
    {
      title: 'Why the number has to be halved',
      body: [
        `<p>Your DNA is not one long thread. It comes in 46 pieces called ${term('chromosomes', 'Long threads of DNA, wound up tightly. Each one carries hundreds or thousands of genes.')}. They form 23 pairs. One partner of each pair came from your mother, the other from your father.</p>`,
        '<p>If egg and sperm carried all 46, a child would have 92, and a grandchild 184. So the number is halved first. An egg has 23 chromosomes, a sperm has 23, and together they make 46 again.</p>',
        `<p>The kind of cell division that does this is called ${term('meiosis', 'A cell division in two steps that makes egg or sperm cells with half the usual number of chromosomes.')}. It happens only in ovaries and testes. Everywhere else in the body, cells divide in the ordinary way and keep the full set.</p>`,
      ].join(''),
    },
    {
      title: 'First a swap, then a deal',
      body: [
        '<p>Before the cell splits, the two partners of each pair lie down side by side. They are cut at matching places and joined crosswise. So a chromosome that came from your grandmother now ends in a piece from your grandfather.</p>',
        `<p>This swap is called ${term('crossing over', 'The exchange of matching pieces between the two partners of a chromosome pair, before egg and sperm cells are made.')}. In one egg there are about 40 such places. In one sperm there are about 26. Nobody knows for sure why the numbers differ.</p>`,
        '<p>Then the pairs are pulled apart. For every pair, chance decides which partner goes to which side. With 23 pairs there are more than 8 million ways to deal. The swapped pieces multiply that number beyond anything we could count.</p>',
      ].join(''),
    },
    {
      title: 'What brothers and sisters share',
      body: [
        '<p>Two children of the same parents share about half of the DNA that can differ between people. But it is only half on average. In real families the share runs from about 37 to 62 per cent.</p>',
        '<p>Identical twins are the exception. They come from one fertilised egg that split in two, so they share all of it. Other twins come from two eggs and two sperm. They are as alike as any brother and sister.</p>',
      ].join(''),
    },
    {
      title: 'X and Y',
      body: [
        '<p>One pair is special. Women usually have two X chromosomes. Men usually have one X and one much smaller Y. An egg always carries an X, while half of the sperm carry an X and half a Y. So the sperm usually decides.</p>',
        `<p>On the Y sits a ${term('gene', 'A stretch of DNA with the instructions for one part or one task in the body.')} called SRY. In the sixth or seventh week after fertilisation it switches on for a few days. That is enough to turn two undecided glands into testes. Their hormones then shape the rest of the body. Without the push, the glands usually become ovaries.</p>`,
        '<p>It does not always go this way. About one boy in 20,000 has two X chromosomes and no Y, usually because SRY slipped onto an X. Bodies vary more than the simple rule suggests.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 1883 Edouard van Beneden counted the chromosomes of a worm that has only four. He saw that egg and sperm brought two each. August Weismann concluded that there must be a division that halves the number.</p>',
        '<p>In 1910 and 1911 Thomas Hunt Morgan bred fruit flies and saw that some traits were usually inherited together, but not always. He explained the exceptions by crossing over. His student Alfred Sturtevant noticed that the rate of exceptions could serve as a measure of distance. In one night he drew the first map of a chromosome.</p>',
        '<p>In 1905 Nettie Stevens found that male mealworms make two kinds of sperm, one with a small chromosome that we now call Y. The gene SRY was found in 1990. A year later, mice with two X chromosomes and an added SRY gene grew testes.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Swap and deal” shows three pairs instead of 23, and only the two inner threads of each pair trade pieces. In a real cell all four can take part. The swaps in the lab fall at random places. In reality they prefer certain spots, and two swaps rarely lie close together.</p>',
        '<p>“Two children” uses the true lengths of chromosomes 1 to 22 and the average number of swaps in egg and sperm. The X chromosome is left out. The spread of the histogram, about 4 per cent, is close to what is measured in real families.</p>',
        '<p>“The switch” is a small model with two genes that hold each other down. The real network has dozens of genes. With a broken SRY on the Y, the gland in the lab stays small and loses its egg cells. That is set by hand, after what doctors usually see. Otherwise the model always ends in a testis or an ovary, while real development sometimes ends in between.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Two sisters can have different hair, noses and blood groups although they have the same parents.',
    'A test for relatives can tell a sister from a cousin: about half of the DNA in common against about an eighth.',
    'Apple trees grown from seed hardly ever bear the same apple as the one they came from, so growers graft branches instead.',
    'Dog breeders cannot simply repeat a champion: the next litter of the same parents is dealt anew.',
  ],
  misconception: {
    wrong: 'You get exactly half of your DNA from each grandparent’s side, a quarter from each grandparent.',
    right: 'You get half from each parent. But the share of a single grandparent is chance, often between 20 and 30 per cent.',
  },
  relation: {
    formula: 'ways to deal = 2<sup><i>n</i></sup>',
    meaning: 'With n pairs of chromosomes there are 2 to the power n ways to deal them out. Three pairs give 8, and 23 pairs give 8,388,608, before any piece is swapped.',
  },
  tryThis: [
    'Press “Deal again” a few times and compare the four cells at the end. You will hardly ever see the same result twice.',
    'Drag “Stage” slowly from 1 to 2 and look closely at the golden rings. That is where the threads are cut and joined crosswise.',
    'Choose “Two children” and switch on “Fade what they do not share”. About half of the stripes keep their colour.',
    'Switch off “Partners swap pieces”. The histogram becomes about twice as wide: siblings are now sometimes very alike, sometimes hardly.',
    'Choose “X or Y” and press “1,000 births”. At first the curve jumps about, then it settles near 51 per cent boys.',
  ],
  predict: {
    question: 'You switch off the swapping of pieces, so whole chromosomes are dealt out. How does that change how alike brothers and sisters are?',
    options: ['They always share exactly half', 'They share less than half on average', 'The average stays, but pairs differ more'],
    answer: 2,
    check: 'Choose “Two children”, wait for the histogram, then switch off “Partners swap pieces”.',
    explain: 'The average stays at one half. But with only 23 large cards from each parent instead of many small pieces, luck counts for more, and the histogram gets wider.',
  },
  quiz: [
    {
      q: 'Two brothers have the same parents. One has blood group A, the other blood group O. What is the simplest explanation?',
      options: ['They got different copies of a gene', 'One of them changed as he grew', 'They must have different fathers'],
      answer: 0,
      why: 'Each parent has two copies of the gene and passes on one of them by chance. Two brothers can easily get different ones.',
    },
    {
      q: 'A couple has three daughters. How likely is it that the fourth child is a girl?',
      options: ['Much less likely than a boy', 'About as likely as a boy', 'Much more likely than a boy'],
      answer: 1,
      why: 'Half of the sperm carry an X every time. Eggs and sperm do not remember the children before.',
    },
    {
      q: 'What would happen if egg and sperm were made by ordinary cell division?',
      options: ['Children would be copies of the mother', 'Children would have no father', 'The number of chromosomes would double each time'],
      answer: 2,
      why: 'Ordinary division keeps all 46. Egg and sperm together would bring 92, and the next generation 184. Meiosis halves the number first.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 11.1: The Process of Meiosis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/11-1-the-process-of-meiosis' },
    { title: 'Assumption-Free Estimation of Heritability from Genome-Wide Identity-by-Descent Sharing between Full Siblings', by: 'P. M. Visscher et al.', year: 2006, url: 'https://doi.org/10.1371/journal.pgen.0020041' },
    { title: 'Refined genetic maps reveal sexual dimorphism in human meiotic recombination at multiple scales', by: 'C. Bhérer et al.', year: 2017, url: 'https://doi.org/10.1038/ncomms14994' },
    { title: 'Sry: the master switch in mammalian sex determination', by: 'K. Kashimada, P. Koopman', year: 2010, url: 'https://doi.org/10.1242/dev.048983' },
  ],
};
