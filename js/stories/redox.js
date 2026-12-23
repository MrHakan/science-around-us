export default [
  {
    slug: 'why-do-ships-carry-zinc-blocks',
    q: 'Why do ships carry zinc blocks on their hulls?',
    path: ['redox', 'periodic-table', 'circuits'],
    answer: 'The zinc is eaten away so that the ship is not. When iron rusts, it loses electrons. Zinc gives its electrons away more easily than steel. As long as the two touch, electrons flow from the zinc into the steel, and the steel has no need to give up its own. The zinc slowly dissolves and is replaced.',
    steps: [
      { title: 'Lumps on the hull', text: 'Below the water line, near the propeller, many ships carry rows of grey metal blocks. They look like something left over from the shipyard. They are made of zinc, and they are there to be eaten.', view: 'blocks', set: { mode: 'ship', zinc: true, sea: 0 }, memos: [{ at: 'zinc', title: 'A zinc block', text: 'Drawn three times too large. Real ones are about as long as your arm.' }] },
      { title: 'What happens without them', text: 'Take the blocks away and scratch the paint. In salty water, oxygen pulls electrons out of the bare iron. Iron atoms that have lost electrons break loose, and rust grows in their place.', view: 'scratch', set: { zinc: false, sea: 4 }, ease: 6, hold: 13, memos: [{ at: 'rust', title: 'Rust', text: 'Iron, oxygen and water. It crumbles and does not protect the steel below.' }, { at: 'oxygen', title: 'Oxygen', text: 'Dissolved in the water. It is hungry for electrons.' }] },
      { title: 'Zinc gives more easily', text: 'Now with zinc. Zinc holds its electrons more loosely than iron does. It lets them go, and they run through the steel to the scratch. There the oxygen takes them.', view: 'stern', set: { zinc: true, sea: 1 }, ease: 2, hold: 12, memos: [{ at: 'electron2', title: 'Electrons on the way', text: 'They come from the zinc and move inside the metal.' }, { at: 'scratch', title: 'No rust here', text: 'Oxygen gets its electrons, and the iron keeps its own.' }] },
      { title: 'The block pays the price', text: 'Zinc atoms without their electrons drift off into the sea. Year after year the blocks shrink. After a few years the ship goes into a dry dock, and new blocks are fitted.', view: 'blocks', set: { sea: 5 }, ease: 6, hold: 12, memos: [{ at: 'zinc', title: 'Almost used up', text: 'Engineers call it a sacrificial anode.' }] },
      { title: 'Which metal wins?', text: 'You can test it with two strips in salty water and a wire. The electrons always run from the metal that holds them loosely to the one that holds them tightly. Here zinc gives and iron takes.', view: 'home', set: { mode: 'cell', left: 'Zn', right: 'Fe', wire: true }, hold: 13, memos: [{ at: 'ion', title: 'Zinc dissolves', text: 'Each atom leaves two electrons behind.' }, { at: 'electron', title: 'Electrons', text: 'They take the wire to the iron.' }] },
    ],
    sources: [
      { title: 'Challenges and solutions of cathodic protection for marine ships', by: 'L. Xu et al.', year: 2021, url: 'https://doi.org/10.1016/j.corcom.2021.08.003' },
      { title: 'Chemistry 2e, section 17.6: Corrosion', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-6-corrosion' },
      { title: 'Chemistry 2e, section 17.2: Galvanic Cells', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-2-galvanic-cells' },
    ],
  },
  {
    slug: 'why-is-the-statue-of-liberty-green',
    q: 'Why is the Statue of Liberty green?',
    path: ['redox', 'atmosphere', 'materials'],
    answer: 'Because she is made of copper, and copper slowly changes in the open air. Oxygen takes electrons from the metal, and a thin brown layer forms. Then rain, salt and sulphur from the air turn the outside into a green mineral. After about thirty years she was green all over. The layer protects the copper below.',
    steps: [
      { title: 'She arrived the colour of a penny', text: 'In 1886 the Statue of Liberty was finished in New York. She was not green. Her skin is made of copper sheets, and copper is reddish brown.', view: 'lady', set: { mode: 'liberty', year: 1886 }, memos: [{ at: 'lady', title: 'Copper, very thin', text: 'About 2.4 millimetres, as thick as two pennies laid together.' }, { at: 'torch', title: 'The flame', text: 'The flame you see today is newer and covered with gold.' }] },
      { title: 'Air takes electrons', text: 'Look at the outermost layer, enlarged about a thousand times. Oxygen from the air pulls electrons away from the copper atoms and joins with them. A dark brown layer forms, much thinner than a hair.', view: 'skin', set: { year: 1893 }, ease: 5, hold: 12, memos: [{ at: 'brown', title: 'Copper oxide', text: 'It makes an old penny dull and brown.' }, { at: 'oxygen2', title: 'Oxygen', text: 'Two red atoms. Water and other molecules come along too.' }] },
      { title: 'Rain brings the green', text: 'Rain and sea spray keep the surface wet. They bring sulphur, much of it from coal smoke, and salt. Together with the copper these form green minerals, first in small patches.', view: 'skin', set: { year: 1907 }, ease: 6, hold: 13, memos: [{ at: 'rain', title: 'Sulphate', text: 'One yellow sulphur atom with four oxygen atoms.' }, { at: 'green', title: 'Green islands', text: 'A mineral called brochantite. It grows on top of the brown layer.' }] },
      { title: 'Thirty years later: all green', text: 'The patches grow together. By about 1916 the whole statue was green, and so she has stayed. The colour is not paint. It is the copper itself, joined with parts of the air.', view: 'lady', set: { year: 1917 }, ease: 5, hold: 12, memos: [{ at: 'lady', title: 'Patina', text: 'This is what people call the green skin of old copper.' }] },
      { title: 'A layer that protects', text: 'Rust on iron flakes off, and the iron below goes on rusting. The green layer sticks tightly and lets little through. After more than a century it is about as thick as a hair, and nearly all the copper is still there.', view: 'skin', set: { year: 2026 }, ease: 6, hold: 14, memos: [{ at: 'green', title: 'Her raincoat', text: 'Scrubbing it off would harm the statue. It would grow again and use up more copper.' }] },
    ],
    sources: [
      { title: 'The origin and evolution of copper patina colour', by: 'C. Leygraf et al.', year: 2019, url: 'https://doi.org/10.1016/j.corsci.2019.05.025' },
      { title: 'Analysis of Historic Copper Patinas. Influence of Inclusions on Patina Uniformity', by: 'T. Chang et al.', year: 2017, url: 'https://doi.org/10.3390/ma10030298' },
      { title: 'Frequently Asked Questions, Statue of Liberty National Monument', by: 'U.S. National Park Service', url: 'https://www.nps.gov/stli/faqs.htm' },
    ],
  },
];
