export default [
  {
    slug: 'are-you-breathing-caesars-last-breath',
    q: 'Are you breathing molecules from Caesar’s last breath?',
    path: ['mole', 'atoms', 'scale'],
    answer: 'Very likely, yes. One breath holds more molecules than there are breaths of air in the whole atmosphere. His last breath has long been mixed into all the air on Earth. So on average, each breath you take holds one or two molecules from it.',
    steps: [
      { title: 'A breath in Rome', text: 'On 15 March 44 BC, Julius Caesar was stabbed to death in Rome. His last breath held perhaps half a litre of air. That is about twelve thousand billion billion molecules.', view: 'globe', set: { mode: 'breath', time: 0, litres: 0.5 }, memos: [{ at: 'rome', title: 'Still over Rome', text: 'The golden dots stand for the air he breathed out.' }] },
      { title: 'The wind takes it', text: 'Air never stays where it is. Within a few weeks the wind has carried his breath all the way around the northern half of the Earth.', set: { time: 3 }, ease: 6, hold: 11, memos: [{ at: 'earth', title: 'After two months', text: 'Round the globe already, but hardly anything south of the equator.' }] },
      { title: 'Mixed into all the air', text: 'Crossing the equator takes longer, about a year. A few years later his breath is spread evenly through all the air on Earth. It has been like that ever since.', set: { time: 10 }, ease: 7, hold: 13, memos: [{ at: 'earth', title: 'Everywhere', text: 'Over 2,000 years later there is no corner of the air without it.' }] },
      { title: 'Two huge numbers', text: 'All the air on Earth would make about nine thousand billion billion breaths. That sounds hopeless. But his breath held twelve thousand billion billion molecules. Share them out, and there is more than one for every breath.', view: 'breath', hold: 14, memos: [{ at: 'mouth', title: 'Your next breath', text: 'It is one of those nine thousand billion billion.' }] },
      { title: 'Now breathe in', text: 'On average, one or two of the molecules now in your lungs were in his. It is a matter of luck: one breath in four holds none at all, another holds three.', view: 'lungs', act: 'breathe', hold: 13, memos: [{ at: 'marked', title: 'From his last breath', text: 'It looks and works like every other molecule. Nobody can tell them apart.' }] },
      { title: 'Some got lost', text: 'Sea, rocks and living things have taken up nearly all of the carbon dioxide and most of the oxygen. But nitrogen, the main part of air, hardly ever reacts. And the sum works for anyone: for Cleopatra, or for your own first cry.', set: { litres: 3 }, act: 'breathe', hold: 14, memos: [{ at: 'marked', title: 'A deep breath', text: 'Breathe in three litres and you catch about eight of them.' }] },
    ],
    sources: [
      { title: 'The Mass of the Atmosphere: A Constraint on Global Analyses', by: 'K. E. Trenberth, L. Smith', year: 2005, url: 'https://doi.org/10.1175/JCLI-3299.1' },
      { title: 'Tropospheric SF6: Observed latitudinal distribution and trends, derived emissions and interhemispheric exchange time', by: 'L. S. Geller et al.', year: 1997, url: 'https://doi.org/10.1029/97GL00523' },
      { title: 'A model of the Earth’s Dole effect', by: 'G. Hoffmann et al.', year: 2004, url: 'https://doi.org/10.1029/2003GB002059' },
      { title: 'Chemistry 2e, section 9.2: Relating Pressure, Volume, Amount, and Temperature: The Ideal Gas Law', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/9-2-relating-pressure-volume-amount-and-temperature-the-ideal-gas-law' },
    ],
  },
  {
    slug: 'why-do-chemists-weigh-atoms-instead-of-counting',
    q: 'How do you count atoms you cannot see?',
    path: ['mole', 'atoms', 'evidence'],
    answer: 'By weighing. If you know what one piece weighs, the weight of a heap tells you how many pieces it holds. Researchers worked this out for atoms with a ball of pure silicon and X-rays. Since then, a kitchen scale is enough to count atoms by the billion billion.',
    steps: [
      { title: 'How many nuts?', text: 'This bowl is full of steel nuts, all exactly alike. You could count them one by one. There is a quicker way.', view: 'nuts', set: { mode: 'nuts', scoops: 3 }, memos: [{ at: 'reading', title: '1,200 grams', text: 'Remember this number: it is the weight of all the nuts.' }] },
      { title: 'Weigh ten', text: 'Take just ten of them. Together they weigh 50 grams, so one nut weighs 5 grams. Now you can work out the heap: 1,200 divided by 5 makes 240 nuts.', act: 'ten', hold: 12, memos: [{ at: 'heap', title: 'Ten nuts, 50 grams', text: 'Weighing ten is more exact than weighing one.' }] },
      { title: 'It works', text: 'We stack the nuts in tens to check. There are 24 stacks, so 240 nuts. The scale was right, and nobody had to count.', act: 'stack', hold: 11, memos: [{ at: 'stack', title: 'Ten in each stack', text: 'A bank counts coins in the same way.' }] },
      { title: 'A ball of atoms', text: 'Atoms are too small to put ten of them on a scale. So researchers made this ball out of very pure silicon. It weighs one kilogram, and its size is measured to a few atoms.', view: 'ball', set: { mode: 'ball', cube: false }, hold: 12, memos: [{ at: 'ball', title: '93.7 millimetres across', text: 'It is one of the roundest things people have ever made.' }] },
      { title: 'Eight atoms in every cube', text: 'X-rays show how the atoms sit: the same tiny cube again and again, with eight atoms each. Work out how many cubes fit into the ball, times eight. The answer is 21.5 million billion billion atoms.', view: 'crystal', set: { cube: true }, hold: 14, memos: [{ at: 'cell', title: 'One tiny cube', text: 'About half a millionth of a millimetre wide. The orange atoms belong to it.' }] },
      { title: 'A batch called a mole', text: 'Nobody wants to write such numbers. So chemists count in batches, like eggs by the dozen. One batch is a mole. Every sample on this shelf is exactly one mole, and all hold the same number of particles.', view: 'home', set: { mode: 'mole', what: 'gold', amount: 1 }, hold: 14, memos: [{ at: 'reading', title: '197 grams of gold', text: 'Weigh out 197 grams, and you have counted one mole of gold atoms.' }, { at: 'sugar', title: 'Also one mole', text: 'Bigger, because each sugar molecule is bigger.' }] },
    ],
    sources: [
      { title: 'Silicon spheres for the future realization of the kilogram and the mole', by: 'H. Bettin, K. Fujii, A. Nicolaus', year: 2019, url: 'https://doi.org/10.1016/j.crhy.2018.12.005' },
      { title: 'Improved measurement results for the Avogadro constant using a 28Si-enriched crystal', by: 'Y. Azuma et al.', year: 2015, url: 'https://doi.org/10.1088/0026-1394/52/2/360' },
      { title: 'Chemistry 2e, section 3.1: Formula Mass and the Mole Concept', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/3-1-formula-mass-and-the-mole-concept' },
    ],
  },
];
