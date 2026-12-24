export default [
  {
    slug: 'why-do-many-throws-even-out',
    q: 'Why do many throws even out?',
    path: ['chance', 'evidence', 'entropy'],
    answer: 'Because there are many more ways to land near the middle than at the edge. One ball bounces left or right by luck. With thousands of balls the middle fills first, and the heap takes the same bell shape every time, although no single ball is predictable.',
    steps: [
      { title: 'One ball, pure luck', text: 'A ball falls onto a peg and goes left or right, with the same chance each time. Ten rows of pegs, ten of these choices. Where it lands, nobody can say.', view: 'pegs', set: { mode: 'board', rows: 10, rate: 2 }, act: 'again', hold: 12, memos: [{ at: 'peg', title: 'A peg', text: 'Left or right, nothing in between.' }] },
      { title: 'Many ways to the middle', text: 'To reach the far left, a ball must go left ten times running. There is one such way. To reach the middle it needs five of each, and there are 252 ways to do that. The middle is not favoured; there are just more ways to get there.', view: 'home', set: { rate: 12 }, hold: 14, memos: [{ at: 'middle', title: 'The middle bin', text: '252 ways lead here.' }, { at: 'edge', title: 'The far bin', text: 'Only one way leads here.' }] },
      { title: 'The heap takes shape', text: 'After a few hundred balls the heap is clearly bell-shaped. The red line is the shape worked out beforehand, without dropping anything. The balls settle onto it.', view: 'bins', set: { rate: 30 }, act: 'drop', hold: 14, memos: [{ at: 'heap', title: 'The heap', text: 'The same curve every time, from pure chance.' }] },
      { title: 'More rows, wider heap', text: 'With fourteen rows the heap spreads over more bins, and the share in the three middle bins falls from 66 to 58 in a hundred. The heap grows, but it grows more slowly than the number of rows.', view: 'home', set: { rows: 14 }, act: 'drop', hold: 14, memos: [{ at: 'funnel', title: 'The same rule', text: 'Only the number of left-or-right choices has changed.' }] },
      { title: 'This is why averages are trusted', text: 'Each ball is a measurement with its own error. Their heap is what a long row of measurements looks like. Average more of them and the average wanders less: four times as many measurements halve the spread.', view: 'bins', hold: 14, memos: [{ at: 'middle', title: 'Where the average sits', text: 'In the middle, and the more balls, the surer.' }] },
      { title: 'But chance has no memory', text: 'Five balls to the left in a row do not make the next one go right. The heap evens out because later balls are added, not because earlier ones are made up for. People get this wrong at roulette tables.', view: 'pegs', set: { rate: 3 }, hold: 14, memos: [{ at: 'peg', title: 'Every time fresh', text: 'The peg does not know what the last ball did.' }] },
    ],
    sources: [
      { title: 'Statistics, section 3.1: Terminology (the long-run relative frequency)', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/statistics/pages/3-1-terminology' },
      { title: 'Natural Inheritance (the quincunx)', by: 'F. Galton', year: 1889, url: 'https://archive.org/details/naturalinherita01galtgoog' },
    ],
  },
  {
    slug: 'how-likely-is-a-shared-birthday-in-a-class',
    q: 'How likely is it that two people in a class share a birthday?',
    path: ['chance', 'evidence'],
    answer: 'Much likelier than it feels. In a class of 23 the chance is already about half. The reason is that it is not about you and the others, but about every pair of people: 23 people make 253 pairs, and each pair is a fresh chance of a match.',
    steps: [
      { title: 'A class of 23', text: 'Each pupil has a birthday, drawn here as a coloured disc: one of 365 colours. Nothing is arranged. Would you bet that two of them match?', view: 'class', set: { mode: 'class', size: 23 }, act: 'newClass', hold: 12, memos: [{ at: 'pupil', title: 'One pupil', text: 'The disc is their day of the year.' }] },
      { title: 'About half the classes', text: 'Press “A new class” again and again. In roughly half of the classes two discs have the same colour, and a line joins them. The curve below says 50.7 in 100 for a class of 23.', view: 'pair', act: 'newClass', hold: 13, memos: [{ at: 'match', title: 'A match', text: 'Two people, one day.' }] },
      { title: 'It is about pairs, not people', text: 'The surprise comes from counting the wrong thing. You compare yourself with 22 others. But every pair counts, and 23 people make 253 pairs. Each pair has one chance in 365 to match.', view: 'class', hold: 14, memos: [{ at: 'pairs', title: 'Every pair counts', text: '23 × 22 ÷ 2 = 253 chances.' }] },
      { title: 'A small class', text: 'With ten people there are only 45 pairs, and the chance falls to about 12 in 100. The curve is steep in the middle: a few people more make a big difference.', view: 'class', set: { size: 10 }, ease: 2, hold: 13, memos: [{ at: 'class', title: 'Fewer pairs', text: 'Fewer chances for a coincidence.' }] },
      { title: 'A full lecture hall', text: 'With fifty people a match is almost certain: 97 in 100. At 70 people it is 99.9. And yet the chance that somebody shares your own birthday stays small, because that is only 49 pairs.', view: 'class', set: { size: 50 }, ease: 3, hold: 14, memos: [{ at: 'pairs', title: 'Nearly certain', text: 'But any two, not you and somebody.' }] },
      { title: 'Why this matters', text: 'A coincidence that would be unlikely for one chosen pair becomes likely once you allow every pair. Fingerprint and DNA databases, or a run of illnesses in one street, are judged with exactly this care.', view: 'class', set: { size: 23 }, ease: 2, act: 'newClass', hold: 14, memos: [{ at: 'match', title: 'Looks like a sign', text: 'It is only arithmetic.' }] },
    ],
    sources: [
      { title: 'Statistics, section 3.1: Terminology', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/statistics/pages/3-1-terminology' },
      { title: 'Quantifying bacterial evolution in the wild: A birthday problem for Campylobacter lineages', by: 'J. K. Calland et al.', year: 2021, url: 'https://doi.org/10.1371/journal.pgen.1009829' },
    ],
  },
  {
    slug: 'why-is-a-positive-test-often-wrong',
    q: 'Why can a positive test for a rare illness still be wrong?',
    path: ['chance', 'evidence', 'allergies'],
    answer: 'Because almost everybody tested is healthy. A test that clears 95 in 100 healthy people still calls 50 of a thousand positive by mistake. If only one person in a thousand is ill, those 50 wrong answers swamp the one right one.',
    steps: [
      { title: 'A thousand people', text: 'Each dot is a person. The illness is rare: one in a thousand has it, shown in red. Everybody is tested. The test is good: it finds 99 of 100 ill people.', view: 'board', set: { mode: 'test', prev: 10, sens: 99, spec: 95 }, ease: 0, hold: 13, memos: [{ at: 'sick', title: 'The ill', text: 'One red dot among a thousand.' }] },
      { title: 'The small mistake', text: 'The test also clears 95 of 100 healthy people, which sounds good. But five in a hundred healthy people get a positive answer by mistake, and there are 999 healthy people here.', view: 'ill', hold: 13, memos: [{ at: 'wrong', title: 'Wrongly positive', text: 'Five per cent of a large number is a large number.' }] },
      { title: 'Rings for every positive', text: 'Every ring is somebody the test says yes to. Fifty rings sit on healthy people, one on the ill person. Of all the rings, only one in fifty-one is right.', view: 'rings', hold: 14, memos: [{ at: 'sure', title: 'Count them', text: 'The bar below splits the positives in two.' }] },
      { title: 'A better test', text: 'Make the test much pickier: it now clears 99.5 of 100 healthy people. Five healthy people are still wrongly positive, so a positive answer means about one chance in six. Better, but still not a verdict.', view: 'board', set: { spec: 99.5 }, ease: 3, hold: 14, memos: [{ at: 'grid', title: 'Fewer rings', text: 'Ten times fewer mistakes among the healthy.' }] },
      { title: 'A common illness', text: 'Now the same test where one person in ten is ill. The ill are many, the healthy are fewer, and a positive answer is right in most cases. The same test, a different question.', view: 'board', set: { prev: 1000, spec: 95 }, ease: 3, hold: 14, memos: [{ at: 'sick', title: 'Many red dots', text: 'How common the illness is decides what a yes is worth.' }] },
      { title: 'What doctors do about it', text: 'They test people with symptoms, where the illness is not rare, and they confirm a positive with a second, different test. If you ever get a positive result from a screening test, this is why the next step is another test, not a diagnosis.', view: 'board', set: { prev: 10 }, ease: 3, hold: 15, memos: [{ at: 'grid', title: 'Think in people', text: 'Of a thousand, how many, is easier than per cent.' }] },
    ],
    sources: [
      { title: 'Natural frequencies improve Bayesian reasoning in simple and complex inference tasks', by: 'U. Hoffrage et al.', year: 2015, url: 'https://doi.org/10.3389/fpsyg.2015.01473' },
      { title: 'Position paper on screening for breast cancer by the European Society of Breast Imaging', by: 'F. Sardanelli et al.', year: 2017, url: 'https://doi.org/10.1007/s00330-016-4612-z' },
      { title: 'Statistics, section 3.1: Terminology', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/statistics/pages/3-1-terminology' },
    ],
  },
];
