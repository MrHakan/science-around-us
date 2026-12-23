export default [
  {
    slug: 'why-are-leaves-green',
    q: 'Why are leaves green?',
    path: ['cell-energy', 'light-color', 'plants'],
    answer: 'Because green is the colour a leaf uses least completely. Its pigment, chlorophyll, swallows nearly all blue and red light and uses the energy to make sugar. A larger part of the green light bounces around inside the leaf and escapes again, and some of it reaches your eye.',
    steps: [
      { title: 'White light is a mixture', text: 'Sunlight looks white, but it holds all colours at once. Here single bits of light in every colour rain down on a leaf that has been cut open.', view: 'slab', set: { mode: 'leaf', lamp: 'white', chloro: 100 }, memos: [{ at: 'green', title: 'Green grains', text: 'Inside the cells sit chloroplasts, packed with a pigment called chlorophyll.' }] },
      { title: 'Red light disappears', text: 'Shine only red light. Nearly all of it is swallowed near the top, and its energy goes into making sugar. So little comes back that the leaf on the right looks almost black.', set: { lamp: 'red' }, hold: 12, memos: [{ at: 'yellow', title: 'Nearly black', text: 'You see only light that comes back. The same happens in blue light.' }] },
      { title: 'Green light gets lost more often', text: 'Chlorophyll is bad at catching green. Green light bounces from cell wall to cell wall, and about a quarter finds its way out again, up or down.', view: 'inside', set: { lamp: 'green' }, hold: 13, memos: [{ at: 'bounced', title: 'On its way to you', text: 'The cell walls bounce it back, not the chlorophyll.' }] },
      { title: 'So the leaf looks green', text: 'In white light, blue and red mostly stay in the leaf. What comes back holds more green than anything else, and your eye calls the leaf green.', view: 'slab', set: { lamp: 'white' }, memos: [{ at: 'eye', title: 'Your eye gets the rest', text: 'The colour of a thing is the light it does not keep.' }] },
      { title: 'Most green is used all the same', text: 'It is often said that plants cannot use green light. The bars show otherwise: a leaf still swallows about three quarters of it. Because green sinks in deeper, it feeds the cells at the bottom.', hold: 13, memos: [{ at: 'through', text: 'Only a small part goes right through. That is why light under trees is greenish.' }] },
      { title: 'In autumn the green goes', text: 'Before the leaves drop, many trees break down their chlorophyll. That frees the proteins around it, and the tree takes back their nitrogen. Yellow pigments that were there all along stay behind, and now they show.', set: { chloro: 0 }, ease: 5, hold: 13, memos: [{ at: 'yellow', title: 'Yellow all along', text: 'These pigments swallow only blue. Everything else comes back.' }] },
    ],
    sources: [
      { title: 'Chlorophyll does not reflect green light – how to correct a misconception', by: 'O. Virtanen et al.', year: 2020, url: 'https://doi.org/10.1080/00219266.2020.1858930' },
      { title: 'Photosynthetic Physiology of Blue, Green, and Red Light: Light Intensity Effects and Underlying Mechanisms', by: 'J. Liu, M. W. van Iersel', year: 2021, url: 'https://doi.org/10.3389/fpls.2021.619987' },
      { title: 'Biology 2e, section 8.2: The Light-Dependent Reactions of Photosynthesis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis' },
      { title: 'Nitrogen metabolism and remobilization during senescence', by: 'S. Hörtensteiner, U. Feller', year: 2002, url: 'https://doi.org/10.1093/jexbot/53.370.927' },
    ],
  },
  {
    slug: 'could-plants-fill-a-room-with-oxygen',
    q: 'Why do you need plants to breathe?',
    path: ['cell-energy', 'ecosystems', 'atmosphere'],
    answer: 'All the oxygen you breathe was once made by green life: microbes, algae and plants. But a few pot plants make far too little for one person. You live off a giant store that built up over billions of years. What plants must give you fresh every day is food.',
    steps: [
      { title: 'A sealed room', text: 'Imagine a room with no gaps, and one person inside. The red dots are oxygen. The person uses about 24 litres of it every hour and breathes out nearly as much carbon dioxide.', view: 'breath', set: { mode: 'room', plants: 0, lit: true, hours: 0 }, memos: [{ at: 'who', title: '550 litres a day', text: 'That is how much oxygen an adult uses.' }] },
      { title: 'Two and a half days later', text: 'There is still plenty of oxygen, about 17 per cent instead of 21. The real trouble is the waste. Carbon dioxide, the dark dots, has climbed to three per cent, and that brings headaches and gasping.', view: 'room', set: { hours: 60 }, ease: 6, hold: 15, memos: [{ at: 'air', title: 'The first danger', text: 'Too much carbon dioxide, long before oxygen runs out.' }] },
      { title: 'Bring in ten plants', text: 'Plants do the opposite trade: they take in carbon dioxide and give off oxygen. But ten pot plants in bright light replace less than a litre an hour. The curves hardly change.', set: { plants: 10 }, ease: 2, hold: 12, memos: [{ at: 'shelf', text: 'Good for the mood, but not for the air supply.' }] },
      { title: 'It takes about three hundred', text: 'With 300 plants under bright lamps the air stays fresh. That is some 60 square metres of leaves for one person. Trials for space travel, with fast-growing crops, came to 20 to 25 square metres of field.', set: { plants: 300 }, ease: 4, hold: 14, memos: [{ at: 'shelf', title: 'A wall of leaves', text: 'Together they just keep up with one person.' }] },
      { title: 'Lights out', text: 'Without light plants make no oxygen. They breathe like you do, using oxygen and giving off carbon dioxide. Now the room goes bad even faster than with no plants at all.', set: { lit: false }, hold: 12, memos: [{ at: 'ceiling', title: 'Lamps off', text: 'One or two plants in a bedroom use far too little to matter.' }] },
      { title: 'The Earth has a giant store', text: 'This ball is all the oxygen in the air. The green speck is what green life gives off in a year beyond its own needs. Animals, fungi and microbes use up almost exactly the same amount.', view: 'planet', set: { mode: 'planet', age: 0 }, ease: 0, hold: 15, memos: [{ at: 'speck', title: 'One year', text: 'About one part in 4,000. If it stopped, you would run out of food long before air.' }] },
      { title: 'Saved up over billions of years', text: 'Two billion years ago the store was tiny. Microbes in the sea made oxygen, and each year a little was left over, because some dead remains were buried in mud before they could rot. It added up.', set: { age: 2 }, ease: 5, hold: 14, memos: [{ at: 'stock', title: 'Two billion years ago', text: 'Perhaps a few hundredths of today’s oxygen. Nobody knows exactly.' }] },
    ],
    sources: [
      { title: 'The global oxygen budget and its future projection', by: 'J. Huang et al.', year: 2018, url: 'https://doi.org/10.1016/j.scib.2018.07.023' },
      { title: 'Primary Production of the Biosphere: Integrating Terrestrial and Oceanic Components', by: 'C. B. Field et al.', year: 1998, url: 'https://doi.org/10.1126/science.281.5374.237' },
      { title: 'Agriculture for Space: People and Places Paving the Way', by: 'R. M. Wheeler', year: 2017, url: 'https://doi.org/10.1515/opag-2017-0002' },
      { title: 'When did oxygenic photosynthesis evolve?', by: 'R. Buick', year: 2008, url: 'https://doi.org/10.1098/rstb.2008.0041' },
      { title: 'Timing and tempo of the Great Oxidation Event', by: 'A. P. Gumsley et al.', year: 2017, url: 'https://doi.org/10.1073/pnas.1608824114' },
    ],
  },
];
