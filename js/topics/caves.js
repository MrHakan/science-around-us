export default {
  id: 'caves',
  title: 'Caves, dripstones and wells',
  field: 'earth',
  simple: [
    'Rain that seeps into the ground fills every crack and gap. It moves slowly and comes out again in springs and rivers.',
    'In limestone it dissolves the rock and turns cracks into caves. In the air of a cave it gives the stone back, drop by drop.',
    'You meet this hidden water in every well, in tap water, in springs, and in the crust in your kettle.',
  ],
  sections: [
    {
      title: 'The ground is a sponge',
      body: [
        '<p>Dig a hole on a beach. At some depth water trickles in from the sides. The same happens almost everywhere on land, only deeper. Rain seeps down until all gaps between the grains are full. The upper edge of this wet zone is the <span class="term" data-def="The level below which all gaps and cracks in the ground are filled with water.">water table</span>.</p>',
        '<p>There is no lake down there. The water sits between grains of sand or in cracks of the rock. It creeps downhill, in gravel perhaps metres in a day, in clay a few centimetres in a century. Where a hillside or a valley cuts the water table, it runs out as a <span class="term" data-def="A place where water from under the ground comes to the surface by itself.">spring</span>.</p>',
        '<p>A well reaches below the water table and fills by itself. If more is pumped out than rain brings in, the water table sinks.</p>',
      ].join(''),
    },
    {
      title: 'How water eats stone',
      body: [
        '<p>Pure water hardly attacks limestone. But rain takes up <span class="term" data-def="The gas that you breathe out and that makes lemonade fizz.">carbon dioxide</span>, a little from the air and much more from the soil, where roots and small creatures breathe. That makes it a very weak acid. A litre can then carry about 400 milligrams of dissolved stone.</p>',
        '<p>The water follows cracks. One that is a little wider lets more fresh water through, so it is widened faster, and so it takes still more. In the end a few passages win, and thousands of cracks stay cracks.</p>',
        '<p>Most of this happens below the water table, in passages filled to the roof. A cave that you can walk through is an old one, left dry when the river outside had cut deeper.</p>',
      ].join(''),
    },
    {
      title: 'How stone comes back',
      body: [
        '<p>A drop that reaches the roof of a cave still carries the gas and the stone. Cave air holds much less carbon dioxide than the soil. So the gas escapes, and some of the stone has to leave the water. It settles as a thin ring.</p>',
        '<p>What hangs from the roof is a <span class="term" data-def="A stone icicle that hangs from the roof of a cave, built by dripping water.">stalactite</span>, what stands on the floor a stalagmite. A centimetre in a hundred years is a usual speed. The layers can be read like tree rings and tell researchers how wet or dry past times were.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Rock and water:</strong> CaCO<sub>3</sub> + CO<sub>2</sub> + H<sub>2</sub>O ⇌ Ca<sup>2+</sup> + 2 HCO<sub>3</sub><sup>−</sup>. In the soil the reaction runs to the right, in the cave to the left.</p>',
        '<p><strong>Water in the ground</strong> follows a law found by Henry Darcy: speed = <i>K</i> · slope. <i>K</i> tells how easily the ground lets water through. The lab uses 10 metres a day for sand, 60 for gravel and about 1 for silt. With a slope of one in five hundred and a fifth of gaps, water in sand moves about 40 metres in a year.</p>',
        '<p><strong>The stalactite:</strong> the water film is thicker where the wall is flatter, and there more stone settles. Martin Short and others showed that this always leads to the same shape. Far from the tip the radius grows as the height to the power of ¾.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>The cave</strong> grows in a flat net of 15 by 8 crossings. Real hills have three dimensions, and roofs fall in. The flow in the net is calculated, but how fast the stone dissolves was chosen so that a passage takes some 100,000 years. In nature it can be ten thousand or millions. When and how deep the river cuts is our choice too.</p>',
        '<p><strong>The dripstones</strong> follow a mean speed. Real ones stop for centuries and start again, bend and grow together. We draw them 1.6 times too thick. How wide the lower one gets was chosen to look like common ones.</p>',
        '<p><strong>The well</strong> lies in a strip 200 metres wide, and the lab reckons as if it took its water across the whole strip. A real well makes a round funnel, steeper near the shaft. The rain that seeps in is spread evenly over the year.</p>',
      ].join(''),
    },
    {
      title: 'Another way to make a cave', deeper: true,
      body: [
        '<p>The caves of Carlsbad in New Mexico were made from below. Gas with sulphur rose from oil fields and mixed with ground water to form sulphuric acid. It dissolved halls that are among the largest in North America.</p>',
        '<p>In volcanoes caves form in a different way again: a stream of lava hardens on the outside, and the rest runs out and leaves a tube.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Water from limestone hills is hard. Its stone settles in the kettle, for the same reason as in a cave.',
    'Spring water has about the same temperature all year, because the ground keeps the average of summer and winter.',
    'Buildings and marble statues are slowly eaten by rain in the same way as a cave.',
    'Oil or fertiliser that seeps into the ground may turn up in a well many years later, because the water moves so slowly.',
  ],
  misconception: {
    wrong: 'Wells tap underground rivers and lakes.',
    right: 'Real underground rivers exist only in rock such as limestone. Nearly all ground water sits in tiny gaps between grains or in fine cracks, and a well fills because it reaches into this wet ground.',
  },
  relation: {
    formula: '<i>v</i> = <i>K</i> · Δ<i>h</i> / <i>L</i>',
    meaning: 'Darcy’s law: the flow v through the ground grows with the slope of the water table, the drop Δh over the length L. K tells how easily the ground lets water through.',
  },
  tryThis: [
    'Press “Let the water work” and watch how a few cracks win while most stay narrow.',
    'Move “Years gone by” to 300,000 and switch off “Living soil on top”. Now they are too narrow to crawl through.',
    'Switch off “The river cuts deeper”. The cave gets wide, but it never runs dry.',
    'Choose “A stone from drops” and press “Let it drip”. In which year do the two stones meet?',
    'Choose “Where wells get their water” and raise “Pumped from the well” to 400. How deep is the water after a few years?',
  ],
  predict: {
    question: 'The passages in the hill are wide, but full of water. What has to happen before somebody can walk through them?',
    options: ['The river outside must cut deeper', 'It must rain more', 'The passages must grow wider still'],
    answer: 0,
    check: 'Move “Years gone by” from 60,000 to 210,000, once with and once without “The river cuts deeper”.',
    explain: 'The water in the hill stands about as high as the river. Only when the river sinks does the water table follow, and the upper passages fill with air. Width alone does not drain them.',
  },
  quiz: [
    {
      q: 'Why do more caves form under forests than under bare rock of the same kind?',
      options: ['Roots break the rock into large pieces', 'It rains only where there is forest', 'The soil gives the water carbon dioxide, so it dissolves more'],
      answer: 2,
      why: 'Roots and small creatures in the soil breathe out carbon dioxide. Water that takes it up can dissolve about eight times as much limestone.',
    },
    {
      q: 'A stalactite is 50 centimetres long. How old is it roughly?',
      options: ['About fifty years', 'About five thousand years', 'About five million years'],
      answer: 1,
      why: 'A usual speed is about one centimetre in a hundred years. Fifty centimetres then take some five thousand years. Some grow faster, many slower.',
    },
    {
      q: 'It has not rained for weeks, but the brook still flows. Where does its water come from?',
      options: ['From ground water that seeps out along the banks', 'From dew that forms every night', 'From clouds further up the valley'],
      answer: 0,
      why: 'The ground stores the rain of past months and years. The water table lies a little higher than the brook, so water creeps towards it all the time.',
    },
  ],
  sources: [
    { title: 'Geology of Caves', by: 'W. E. Davies, I. M. Morgan (USGS)', url: 'https://pubs.usgs.gov/gip/7000072/report.pdf' },
    { title: 'Aquifers and Groundwater', by: 'USGS Water Science School', url: 'https://www.usgs.gov/water-science-school/science/aquifers-and-groundwater' },
    { title: 'Stalactite Growth as a Free-Boundary Problem: A Geometric Law and Its Platonic Ideal', by: 'M. B. Short et al.', year: 2005, url: 'https://doi.org/10.1103/PhysRevLett.94.018501' },
    { title: 'Shapes of ideal stalagmites', by: 'P. Szymczak et al.', year: 2025, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12557760/' },
    { title: 'Geology of Carlsbad Caverns National Park', by: 'USGS', url: 'https://www.usgs.gov/geology-and-ecology-of-national-parks/geology-carlsbad-caverns-national-park' },
  ],
};
