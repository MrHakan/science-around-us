export default [
  {
    slug: 'how-does-a-leaf-make-sugar-out-of-air',
    q: 'How does a leaf make sugar out of air?',
    path: ['photosynthesis', 'cell-energy', 'plants'],
    answer: 'In two steps. First, light splits water. That charges small carrier molecules and leaves oxygen over. Then an enzyme catches carbon dioxide from the air, and the charged carriers pay for turning it into sugar. The carbon in sugar, wood and bread was once gas.',
    steps: [
      { title: 'A slice of leaf', text: 'A leaf is thinner than a fingernail, yet it has several floors. Tall cells under the upper skin catch most of the light. Below them are loose cells with air in between. Carbon dioxide gets in through pores in the lower skin.', view: 'home', set: { mode: 'leaf', pores: true }, memos: [{ at: 'co2in', title: 'In through a pore', text: 'Carbon dioxide: one carbon atom (black), two oxygen atoms (red).' }, { at: 'vein', title: 'The supply line', text: 'Water arrives from the roots here, and sugar leaves.' }] },
      { title: 'The green grains', text: 'Each cell holds dozens of green grains, called chloroplasts. Everything that follows happens inside them. They lie along the wall, close to the air.', view: 'cell', memos: [{ at: 'chloro', title: 'A chloroplast', text: 'About 5 thousandths of a millimetre long. It is packed with flat green sacks.' }] },
      { title: 'Light splits water', text: 'This is the skin of one such sack. When light hits the first green machine, it throws out an electron. The machine takes a new one from water. What is left of the water is oxygen, and it drifts away.', view: 'water', set: { mode: 'light', bright: 60, weed: false }, act: 'again', hold: 15, memos: [{ at: 'splitter', title: 'One of a kind', text: 'Nothing else in living nature splits water with light. Our oxygen comes from here.' }] },
      { title: 'A motor charges the carriers', text: 'On its way, the electron drags charged hydrogen (red) into the sack. It crowds there and can only leave through a tiny motor. The turning motor charges a carrier called ATP. The electron itself ends up on a second carrier, NADPH.', view: 'light', hold: 15, memos: [{ at: 'protons', title: 'A crowd builds up', text: 'Like water behind a dam.' }, { at: 'turbine', title: 'It really turns', text: 'Fourteen of them pass for one full turn.' }] },
      { title: 'Rubisco catches carbon', text: 'Now the air comes in. The enzyme Rubisco sticks carbon dioxide (green) onto a sugar with five carbon atoms. It breaks into two halves of three. The charged carriers turn these into sugar pieces.', view: 'calvin', set: { mode: 'calvin', lamp: true, air: true }, act: 'again', hold: 16, memos: [{ at: 'rubisco', title: 'Slow but busy', text: 'About three catches per second. It is one of the most common proteins on Earth.' }, { at: 'bill', title: 'The bill', text: 'Charged carriers come in, empty ones go back to be recharged by light.' }] },
      { title: 'One in six is profit', text: 'Of six sugar pieces, five go back into the wheel, and one is left over. Two of these make one glucose. After a few rounds the atoms in the wheel are green too: all of them once floated in the air.', view: 'calvin', speed: 1.8, hold: 16, memos: [{ at: 'exit', title: 'Sugar', text: 'It becomes starch, wood, fruit and, on your plate, bread.' }] },
    ],
    sources: [
      { title: 'Biology 2e, section 8.2: The Light-Dependent Reactions of Photosynthesis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis' },
      { title: 'Biology 2e, section 8.3: Using Light Energy to Make Organic Molecules', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules' },
      { title: 'Photosynthesis', by: 'M. P. Johnson', year: 2016, url: 'https://doi.org/10.1042/EBC20160016' },
    ],
  },
  {
    slug: 'what-holds-a-plant-back',
    q: 'Light, air or warmth: what holds a plant back?',
    path: ['photosynthesis', 'enzymes', 'greenhouse'],
    answer: 'Whichever is scarcest at that moment. Indoors it is nearly always light. In full Sun it is carbon dioxide, and on a cold morning it is warmth. More of anything else then helps very little.',
    steps: [
      { title: 'A plant on the window sill', text: 'To your eyes a room looks bright. For a plant it is dusk: a few per cent of full sunlight. The coloured boards of the barrel show how far light, air and warmth would each let it go. The lowest board decides.', view: 'limits', set: { mode: 'limits', sun: 4, co2: 420, temp: 24, axis: 'sun' }, memos: [{ at: 'low', title: 'Light is the lowest', text: 'More carbon dioxide or warmth would hardly help here.' }] },
      { title: 'More light, more sugar', text: 'We turn the lamp up. The water rises steeply at first, then less and less. At about half of full sunlight the curve below is nearly flat: from here on, extra light is wasted.', set: { sun: 90 }, ease: 6, hold: 14, memos: [{ at: 'cubes', title: 'A day’s work', text: 'Sugar from one square metre of leaf in twelve hours, in cubes of 4 grams.' }] },
      { title: 'Now it is the air', text: 'With plenty of light, carbon dioxide is the lowest board. Only 4 of 10,000 air molecules are carbon dioxide. Rubisco cannot find enough of it, and by mistake often grabs oxygen instead.', view: 'barrel', set: { axis: 'co2' }, memos: [{ at: 'low', title: 'Carbon dioxide is the lowest', text: 'The curve still climbs here: more of it means more sugar.' }] },
      { title: 'The grower’s trick', text: 'So growers let carbon dioxide into their greenhouses, up to about 1,000 molecules in a million. The same tomatoes then make almost half as much sugar again, as long as the light is good.', view: 'limits', act: 'grower', set: { axis: 'co2' }, memos: [{ at: 'plant', title: 'Well fed', text: 'Light, air and warmth are now about equally good. No single one holds it back.' }] },
      { title: 'A cold, bright morning', text: 'The Sun shines, but it is 6 °C. Photosynthesis needs enzymes, and in the cold they work slowly. All that light arrives, and most of it cannot be used.', set: { sun: 70, co2: 420, temp: 6, axis: 'temp' }, ease: 3, memos: [{ at: 'low', title: 'Warmth is the lowest', text: 'The part that light drives hardly minds the cold. The enzymes do.' }] },
      { title: 'Too much of a good thing', text: 'In a heatwave the curve turns down. Above about 35 °C the enzymes start to fail, and Rubisco grabs even more oxygen. Lost sugar on hot days is one reason why heatwaves shrink harvests.', act: 'heat', set: { axis: 'temp' }, memos: [{ at: 'plant', title: 'Heat and thirst', text: 'Outdoors it gets worse: thirsty plants shut their pores, and the air supply stops.' }] },
    ],
    sources: [
      { title: 'Can improvement in photosynthesis increase crop yields?', by: 'S. P. Long et al.', year: 2006, url: 'https://doi.org/10.1111/j.1365-3040.2005.01493.x' },
      { title: 'Feeding the world: impacts of elevated [CO2] on nutrient content of greenhouse grown fruit crops and options for future yield gains', by: 'N. H. Doddrell et al.', year: 2023, url: 'https://doi.org/10.1093/hr/uhad026' },
      { title: 'The effect of increasing temperature on crop photosynthesis: from enzymes to ecosystems', by: 'C. E. Moore et al.', year: 2021, url: 'https://doi.org/10.1093/jxb/erab090' },
      { title: 'Improved temperature response functions for models of Rubisco-limited photosynthesis', by: 'C. J. Bernacchi et al.', year: 2001, url: 'https://doi.org/10.1111/j.1365-3040.2001.00668.x' },
    ],
  },
];
