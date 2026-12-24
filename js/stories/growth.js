export default [
  {
    slug: 'how-much-rice-fits-on-a-chessboard',
    q: 'How much rice do you get if every square holds twice as much?',
    path: ['growth', 'scale'],
    answer: 'More than the world has. One grain on the first square, two on the second, four on the third: the last square alone would hold nine million million million grains. That is a heap of rice as high as a great mountain, and more than four hundred harvests of the whole Earth.',
    steps: [
      { title: 'A modest wish', text: 'An old tale: a king wants to reward the inventor of chess, and the inventor asks for rice. One grain for the first square, two for the second, then four, always twice as many. The king laughs at so small a wish.', view: 'squares', set: { mode: 'board', square: 5 }, hold: 13, memos: [{ at: 'square', title: 'Sixteen grains', text: 'The fifth square. Less than half a gram.' }] },
      { title: 'The first row', text: 'After one row there are 128 grains on the last square, three grams. The heap on the right shows them enlarged, next to a single grain. Nobody at court is worried yet.', view: 'board', set: { square: 8 }, ease: 3, hold: 12, memos: [{ at: 'heap', title: 'The same grains', text: 'This heap is to scale with the thing beside it.' }] },
      { title: 'Three rows and a bit', text: 'Square 26 already takes 840 kilograms, a heap that reaches up to a person’s hip. The heap in the picture stays the same size. What shrinks are the things beside it.', view: 'board', set: { square: 26 }, ease: 6, hold: 14, memos: [{ at: 'beside', title: 'A person', text: 'Ten squares earlier it was a cup.' }] },
      { title: 'Half of the board', text: 'Square 32: over fifty tonnes, a heap as high as a room and nine metres wide. That fills two large lorries, but any king could still pay it. Half of the squares are filled, and hardly anything has happened.', view: 'board', set: { square: 32 }, ease: 4, hold: 13, memos: [{ at: 'square', title: 'The middle', text: 'Now each square takes as much as all of these together.' }] },
      { title: 'The second half', text: 'Now it runs away. Square 41 holds as much as a full cargo ship, square 55 almost a whole world harvest. In the chart the line goes straight up at an even slope, because its scale counts in tens.', view: 'heap', set: { square: 55 }, ease: 9, hold: 15, memos: [{ at: 'heap', title: 'A mountain of rice', text: 'More than six hundred metres high.' }] },
      { title: 'The last square', text: 'Square 64 takes a heap five kilometres high, over four hundred world harvests. The whole board needs twice that, less one grain. No king could ever pay it.', view: 'heap', set: { square: 64 }, ease: 4, hold: 15, memos: [{ at: 'beside', title: 'Mount Everest', text: 'The heap would be more than half as high.' }] },
    ],
    sources: [
      { title: 'Wheat and Chessboard Problem', by: 'E. W. Weisstein, MathWorld', url: 'https://mathworld.wolfram.com/WheatandChessboardProblem.html' },
      { title: 'FAO Cereal Supply and Demand Brief', by: 'Food and Agriculture Organization of the United Nations', url: 'https://www.fao.org/worldfoodsituation/csdb/en/' },
      { title: 'College Algebra 2e, section 6.7: Exponential and Logarithmic Models', by: 'OpenStax', url: 'https://openstax.org/books/college-algebra-2e/pages/6-7-exponential-and-logarithmic-models' },
    ],
  },
  {
    slug: 'why-does-an-outbreak-seem-to-come-from-nowhere',
    q: 'Why does an outbreak look harmless and then explode?',
    path: ['growth', 'immunity', 'populations'],
    answer: 'Because it doubles in equal steps of time. While the numbers are small, doubling adds only a few, and nobody notices. The same step later adds thousands. Our feeling expects even growth and is wrong again and again. That is why a brake put on early does far more than the same brake put on late.',
    steps: [
      { title: 'Leaves on a pond', text: 'Think of an illness as leaves on a pond. Every three days there are twice as many. After twelve days there are 16 leaves, and nearly the whole pond is free. It looks as if there were plenty of time.', view: 'pond', set: { mode: 'pond', pace: 3, brake: 'no', day: 12 }, hold: 13, memos: [{ at: 'free', title: 'Free water', text: 'More than ninety-eight parts of a hundred.' }] },
      { title: 'Still nothing much', text: 'Day 21. The leaves cover an eighth of the pond. If you ask people now when it will be full, most name a date that is much too late. The right answer is nine days.', view: 'pond', set: { day: 21 }, ease: 5, hold: 13, memos: [{ at: 'leaf', title: 'Every leaf makes another', text: 'The more there are, the more are added.' }] },
      { title: 'Half, and then full', text: 'On day 27 the pond is half covered. Half of the water is still open, and only three days are left. The last doubling adds as much as the whole month before it.', view: 'low', set: { day: 27 }, ease: 5, hold: 13, memos: [{ at: 'free', title: 'Gone in three days', text: 'Look at the steep end of the curve.' }] },
      { title: 'Clearing helps only briefly', text: 'We fish out half of all leaves. It feels like a great success, but it wins just one doubling, three days. As long as each leaf keeps making another at the same pace, the pond fills up.', view: 'pond', act: 'half', hold: 13, memos: [{ at: 'shore', title: 'Three days won', text: 'The curve has only moved to the right.' }] },
      { title: 'Braking is stronger', text: 'Now each doubling takes six days instead of three. If we begin on day 24, the pond is full on day 36. That is only six days won, for all the effort.', view: 'pond', set: { brake: 'late', day: 36 }, ease: 4, hold: 13, memos: [{ at: 'shore', title: 'Late', text: 'Most of the doublings were over already.' }] },
      { title: 'The same brake, twelve days earlier', text: 'With the same measure from day 12 on, it is day 48 before the pond is full. On day 36 only a quarter is covered. That is why doctors want to act when there still seems to be no reason.', view: 'pond', set: { brake: 'early', day: 36 }, ease: 2, hold: 15, memos: [{ at: 'free', title: 'Still open', text: 'Covid-19 at first doubled about once a week.' }] },
    ],
    sources: [
      { title: 'Anticipating trajectories of exponential growth', by: 'F. Hutzler et al.', year: 2021, url: 'https://doi.org/10.1098/rsos.201574' },
      { title: 'How to better communicate the exponential growth of infectious diseases', by: 'M. Schonger, D. Sele', year: 2020, url: 'https://doi.org/10.1371/journal.pone.0242839' },
      { title: 'Early Transmission Dynamics in Wuhan, China, of Novel Coronavirus–Infected Pneumonia', by: 'Q. Li et al.', year: 2020, url: 'https://doi.org/10.1056/NEJMoa2001316' },
    ],
  },
  {
    slug: 'why-do-some-scales-count-in-tens',
    q: 'Why do sound, acids and earthquakes use scales that count in tens?',
    path: ['growth', 'hearing', 'acids-bases', 'earth-interior'],
    answer: 'Because their sizes lie too far apart for an ordinary ruler. The loudest sound we can bear has a million million times the power of the softest. So one step on the scale does not mean “one more” but “ten times more”. Small and large then fit on one short ruler.',
    steps: [
      { title: 'One shelf for everything', text: 'Here stand seven things in the order of their weight, from a bee to a full airliner. Each has room of its own. That works only because the marks below do not count evenly.', view: 'tens', set: { mode: 'tens', tens: 1 }, hold: 12, memos: [{ at: 'ruler', title: 'Ten times more', text: 'From mark to mark the weight grows tenfold.' }] },
      { title: 'The same on an even ruler', text: 'Now the marks are evenly spaced, 100 tonnes from one to the next. Only the airliner keeps a place of its own. Even the lorry is pushed to the zero, and the bee, the cat and the horse cannot be told apart.', view: 'tens', set: { tens: 0 }, ease: 5, hold: 14, memos: [{ at: 'crowd', title: 'All at zero', text: 'On a ruler of one metre a person would stand a fourteenth of a millimetre from the start.' }] },
      { title: 'Back to tens', text: 'On the scale in tens, equal steps mean equal factors. From the bee to the sparrow is as far as from the person to the lorry: both are about three hundred times heavier. You read off how many times, not how much.', view: 'tens', set: { tens: 1 }, ease: 5, hold: 13, memos: [{ at: 'person', title: 'A person', text: 'Seven hundred thousand bees.' }] },
      { title: 'One step can be a lot', text: 'So read such numbers with care. Ten decibels more is ten times the power of the sound. One step of pH is ten times the acid. An earthquake of 7 is not a little stronger than one of 6: it releases 32 times the energy.', view: 'tens', hold: 14, memos: [{ at: 'heavy', title: 'Look at the chart', text: 'Two steps of an earthquake: a thousandfold.' }] },
      { title: 'Our senses do it too', text: 'We notice differences by their share, not by their size. One candle more counts in a dark room and not in the sun. People who never learned to count far also tend to leave more room for small numbers on a line, though researchers disagree about the reason.', view: 'left', hold: 15, memos: [{ at: 'ruler', title: 'Perhaps the older ruler', text: 'Even marks are something we learn at school.' }] },
    ],
    sources: [
      { title: 'Log or Linear? Distinct Intuitions of the Number Scale in Western and Amazonian Indigene Cultures', by: 'S. Dehaene et al.', year: 2008, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2610411/' },
      { title: 'Earthquake Magnitude, Energy Release, and Shaking Intensity', by: 'US Geological Survey', url: 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity' },
      { title: 'College Algebra 2e, section 6.7: Exponential and Logarithmic Models', by: 'OpenStax', url: 'https://openstax.org/books/college-algebra-2e/pages/6-7-exponential-and-logarithmic-models' },
    ],
  },
];
