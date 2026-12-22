export default {
  id: 'glaciers',
  title: 'Glaciers: rivers of ice',
  field: 'earth',
  simple: [
    'Where more snow falls than melts, it piles up year after year and is pressed into ice.',
    'When the ice is thick enough, its own weight makes it creep downhill, faster on top and in the middle than at the edges.',
    'Moving ice grinds rock like sandpaper. It leaves wide valleys, lakes and heaps of rubble where people live today.',
  ],
  sections: [
    {
      title: 'From snowflakes to a river of ice',
      body: [
        '<p>High in the mountains some snow is left over every summer. Next winter’s snow falls on top. After some decades the lower layers have been pressed into blue ice. When this ice is about as thick as a 15-storey house is high, it begins to move. Now it is a <span class="term" data-def="A large body of ice on land that lasts for many years and moves under its own weight.">glacier</span>.</p>',
        '<p>A glacier gains snow at the top and loses ice at the bottom end, where it melts. The ice in between is always on its way down. If more melts than falls, the end of the glacier moves back up the valley. The ice itself never flows uphill.</p>',
      ].join(''),
    },
    {
      title: 'How something solid can flow',
      body: [
        '<p>Hit ice with a hammer and it shatters. Push it gently for years and it bends. In an ice <span class="term" data-def="A solid whose particles sit in a regular, repeating pattern.">crystal</span> the water molecules lie in flat sheets. Under a steady push the sheets slip over each other, like the cards in a pack.</p>',
        '<p>This slow change of shape is called <span class="term" data-def="The slow bending or stretching of a solid that is under a steady load for a long time.">creep</span>. It depends strongly on the load. Double the push and the ice gives way eight times as fast. So a thin glacier hardly moves, while a thick one can creep tens of metres in a year.</p>',
        '<p>Warm ice is softer than cold ice. And where the bottom is right at the melting point, a film of water lets the whole glacier slide over the rock. Near the surface nothing presses the ice together, so there it stays brittle. Where it is stretched, it tears open into cracks called <span class="term" data-def="Deep open cracks in the top layer of a glacier.">crevasses</span>.</p>',
      ].join(''),
    },
    {
      title: 'A plough, a file and a conveyor belt',
      body: [
        '<p>Ice alone is too soft to scratch rock. The stones frozen into its bed do the scratching. A glacier may wear away about a millimetre of rock a year, and it has time.</p>',
        '<p>A river cuts a narrow valley, like the letter V. A glacier fills the whole valley and rubs on its sides as well, so it leaves the shape of a U, with steep walls and a wide floor. The rubble that it drops at its end and sides forms long hills called moraines. Behind them, water often collects in a lake.</p>',
      ].join(''),
    },
    {
      title: 'Ice on land and the height of the sea',
      body: [
        '<p>Two thirds of the fresh water on Earth is frozen in glaciers. Nearly all of this ice lies on Antarctica and Greenland. If all of it melted, the sea would rise by about 66 metres. That would take thousands of years.</p>',
        '<p>Floating ice is different. It already pushes aside as much water as it will turn into when it melts, so it does not raise the sea.</p>',
        '<p>Today the sea rises by about four millimetres a year. Part of that is melted ice. The rest is sea water that takes up more room because it gets warmer.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1827 the Swiss naturalist Franz Josef Hugi built a small hut on the Unteraar glacier. When he came back three years later, it stood about a hundred metres farther down the valley. Louis Agassiz then set rows of stakes across the same glacier and found that the middle runs ahead of the edges. The lab repeats his experiment.</p>',
        '<p>In 1955 John Glen hung weights on blocks of ice in a laboratory and measured how fast they gave way. His rule, that the speed grows with the third power of the load, is still used in the computer models of ice sheets. Newer work suggests that the power is not exactly three everywhere.</p>',
        '<p>Aeroplanes with radar have measured how thick the ice of Greenland and Antarctica is. From these maps we know how much the sea would rise.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Flowing ice” solves Glen’s law for a glacier with the same thickness everywhere, cut across its middle. Real glaciers get thinner towards the end, speed up on steps, and slide faster in summer when meltwater reaches the bed. How much the ice slides is a rough guess here. The cracks are drawn by a simple rule.</p>',
        '<p>“Carving a valley” lets one glacier grind without a break. In nature ice ages came and went, rivers worked in between, and rockfalls trimmed the walls. In “If the ice melts” the sea rises by the same amount everywhere. In fact the loss of the ice sheets would also change the pull of gravity and let the land rise, so the sea would climb more in some places than in others. The numbers for the ice sheets already leave out ice that lies below sea level, because sea water would take its place.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Big lone boulders in fields far from any mountain were carried there by ice.',
    'Fjords are glacier valleys that the sea has filled.',
    'Many cities drink meltwater from glaciers in the dry season, when no rain falls.',
    'Snow on a roof creeps too: look for the thick lip that slowly curls over the gutter.',
  ],
  misconception: {
    wrong: 'When the sea ice at the North Pole melts, the sea will rise by metres.',
    right: 'Sea ice floats, so it has already pushed its share of water aside. Only ice that lies on land raises the sea when it melts.',
  },
  relation: {
    formula: 'rate = <i>A</i> · <i>τ</i><sup>3</sup>',
    meaning: 'Glen’s law: how fast ice changes its shape grows with the third power of the push τ on it. A says how soft the ice is; at 0 °C it is about twenty times as large as at −20 °C.',
  },
  tryThis: [
    'In “Flowing ice”, press “Let 30 years pass”. The straight row of stakes turns into a bow and the lines of beads lean over.',
    'Set “Thickness of the ice” to 50 m, then to 200 m, and compare the speeds. Four times as thick is more than a hundred times as fast.',
    'Pull “Temperature of the ice” down to −20 °C. The ice becomes stiff and freezes to the rock.',
    'Choose “Carving a valley” and press “Let the ice grind”. Then switch off “Ice in the valley”.',
    'Choose “If the ice melts” and press “Melt all land ice”. Watch the town and the bars below.',
  ],
  predict: {
    question: 'Two tanks are equally full. In one a block of ice lies on a stone above the water, in the other the same block floats. The ice melts. What happens?',
    options: ['The water rises in both tanks', 'It rises only where the ice floated', 'It rises only where the ice lay on the stone'],
    answer: 2,
    check: 'Choose “Two tanks” and press “Warm the two tanks”. Watch the water and the red lines.',
    explain: 'Floating ice has already pushed aside as much water as it will turn into, so its tank stays level. The meltwater from the stone is new to its tank.',
  },
  quiz: [
    {
      q: 'Hikers find a ladder that climbers lost on a glacier fifty years ago. Where is it most likely?',
      options: ['Farther down the valley', 'Exactly where it was lost', 'Farther up the valley'],
      answer: 0,
      why: 'The ice carries everything on it downhill, by some metres to hundreds of metres a year.',
    },
    {
      q: 'You put a row of flags straight across a glacier. A year later, what does the row look like?',
      options: ['Still straight, but lower down', 'Bent, with the edges ahead', 'Bent, with the middle ahead'],
      answer: 2,
      why: 'The valley walls hold back the ice at the sides. In the middle it moves fastest, like the water in a river.',
    },
    {
      q: 'You drive through a wide valley with a flat floor and very steep walls. The river in it is tiny. What shaped the valley?',
      options: ['The small river, over a very long time', 'A glacier that once filled it', 'A crack made by an earthquake'],
      answer: 1,
      why: 'A river cuts a narrow V. Only something that filled the whole valley, a glacier, grinds the floor and the walls into a U.',
    },
  ],
  sources: [
    { title: 'The creep of polycrystalline ice', by: 'J. W. Glen', year: 1955, url: 'https://doi.org/10.1098/rspa.1955.0066' },
    { title: 'Creep enhancement and sliding in a temperate, hard-bedded alpine glacier', by: 'J.-P. Roldán-Blasco et al.', year: 2025, url: 'https://doi.org/10.5194/tc-19-267-2025' },
    { title: 'Numerical modeling of the development of U-shaped valleys by glacial erosion', by: 'J. M. Harbor', year: 1992, url: 'https://doi.org/10.1130/0016-7606(1992)104<1364:NMOTDO>2.3.CO;2' },
    { title: 'A consensus estimate for the ice thickness distribution of all glaciers on Earth', by: 'D. Farinotti et al.', year: 2019, url: 'https://doi.org/10.1038/s41561-019-0300-3' },
    { title: 'Ice, Snow, and Glaciers and the Water Cycle', by: 'US Geological Survey', url: 'https://www.usgs.gov/special-topics/water-science-school/science/ice-snow-and-glaciers-and-water-cycle' },
  ],
};
