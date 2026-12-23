export default {
  id: 'rivers',
  title: 'Rivers shape the land',
  field: 'earth',
  simple: [
    'Running water carries sand and stones, and the stones grind away the ground under it, grain by grain.',
    'High up a river cuts down and makes valleys. On flat land it swings from side to side and moves its sand about.',
    'What a river takes in one place it drops in another: as sand banks, plains and, in the end, new land by the sea.',
  ],
  sections: [
    {
      title: 'A saw made of sand',
      body: [
        '<p>Put your hand in a clear mountain stream and you feel only water. Hard rock hardly notices it. The work is done by what the water carries: sand, pebbles and, in a flood, boulders. The current lifts a stone and drops it, and each landing chips a speck off the bed.</p>',
        '<p>Taking rock away like this is called <span class="term" data-def="The wearing away of rock and soil by water, wind or ice, which carry the loose bits off.">erosion</span>. A faster river lifts bigger stones and hits harder. That is why most of the work of a year may be done in a few days of flood.</p>',
        '<p>There is a best amount of stones. With none, there is nothing to cut with. With too many, they lie on the bed like a blanket and protect it.</p>',
      ].join(''),
    },
    {
      title: 'How a canyon gets deep, and how it gets wide',
      body: [
        '<p>About six million years ago the Colorado River began to cut through a high plain in what is now Arizona. The land there lies some two kilometres above the sea, so the river had a long way to fall. On average it wore away about a quarter of a millimetre of rock a year. Today the Grand Canyon is about 1.5 kilometres deep.</p>',
        '<p>The river alone would have made a slit. Rain, frost and side streams attack the walls, rocks fall down, and the river carries the rubble off. This makes the canyon many times wider than the river.</p>',
        '<p>The walls look like giant stairs because the rock lies in <span class="term" data-def="Sheets of rock that settled one on top of the other, the oldest at the bottom.">layers</span>. Hard limestone and sandstone stand up as cliffs. Soft shale, which was once mud, crumbles into gentle slopes.</p>',
      ].join(''),
    },
    {
      title: 'Why no river stays straight',
      body: [
        '<p>On flat, loose ground a river has no reason to cut down. Now it works sideways. In any small bend the fast water near the surface keeps going straight on, so it crowds to the outside and wears that bank away. The slow water along the bed is pushed to the inside and leaves its sand there.</p>',
        '<p>So the outside of a bend moves out and the inside follows. The bend, called a <span class="term" data-def="A wide loop in a river on flat land.">meander</span>, grows by itself. When two loops touch, the river takes the short way. The old loop stays behind as a curved lake.</p>',
        '<p>You can see the same trick in a glass of tea. Stir it, and the leaves collect in the middle of the bottom.</p>',
      ].join(''),
    },
    {
      title: 'Where all the sand goes',
      body: [
        '<p>A river needs speed to carry its load. Where it slows down, it drops the stones first, then the sand, and the mud last. The flat ground beside a river, its <span class="term" data-def="Flat land beside a river, built from the mud and sand that floods leave behind.">floodplain</span>, is made of such leftovers. It is good farmland for the same reason that it is risky to live on.</p>',
        '<p>At the sea the water stops, and the rest of the load sinks. If waves and tides do not sweep it away, new land grows into the sea. Such a fan of new land is called a delta. The Nile, the Mississippi and the Kızılırmak have built large ones.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>James Thomson described the corkscrew flow in river bends in 1876 and showed it in a model channel. Albert Einstein came to the same idea in 1926, starting from tea leaves in a cup. In 1984 Alan Howard and Thomas Knutson put a very short rule into a computer: the bank moves with the bend here and the bends upstream. Out came maps that look like real rivers, with loops and cut-offs. The lab uses their rule.</p>',
        '<p>The age of the Grand Canyon has been argued over since the first geologists rafted through it in 1869. Minerals such as apatite keep a record of when rock cooled, and rock cools as the land above it is taken away. These clocks suggest that some parts of the canyon are tens of millions of years old, and that the river joined them into one canyon 5 to 6 million years ago. Old gravel beside the river has been dated too. For the last million years or so the river has cut only 0.10 to 0.16 millimetres a year. At that speed, six million years give one kilometre at most, not 1.5. So the river was faster at first, or part of the depth is older.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Canyon” draws heights three times too tall; the strip under the scene shows the true proportions. The land is lifted before the river starts, not during the cutting, and the layers are perfectly flat. There are no lava dams, no faults, and the climate never changes. The speed of the weather on the walls was chosen so that the width comes out about right.</p>',
        '<p>In “River bed” every blow takes away about a million times more rock than in nature. Otherwise you would have to wait for centuries. “Winding river” moves the river by a rule for its middle line and does not follow the water. “Inside a bend” is drawn much deeper than a real river, so the corkscrew looks tighter. Floods, islands and rivers with many braided arms are missing, and so is the delta.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Beach pebbles and river stones are round because they have knocked against each other for a long time.',
    'After heavy rain a river turns brown: it is carrying soil from the fields to the sea.',
    'Bridges and roads near rivers get walls of big rocks on the outside of bends, where the water attacks.',
    'Many old borders follow a river that has since moved, so bits of one country now lie on the wrong bank.',
  ],
  misconception: {
    wrong: 'A canyon is as wide as the river that cut it once was.',
    right: 'The river was always narrow. It cut down, while rain, side streams and rockfalls widened the walls.',
  },
  relation: {
    formula: '<i>E</i> = <i>K</i> · √<i>A</i> · <i>S</i>',
    meaning: 'How fast a river cuts down (E) grows with its slope S and with the square root of the land A that drains into it, which stands for the amount of water. K says how soft the rock is.',
  },
  tryThis: [
    'In “Canyon”, drag “Years of cutting” from 0 to 6. The gap grows deep first and then ever wider.',
    'Switch off “Rain and rockfalls”. Only a slit is left: that is all the river does by itself.',
    'Switch off “Hard and soft layers”. The stairs in the walls disappear and the slopes become smooth.',
    'Choose “River bed” and set “Sand and pebbles” to 0, then 50, then 100. Cutting is fastest in the middle.',
    'Choose “Winding river” and press “Let 600 years pass”. Watch the house, and count the loops that are cut off. Then try “Clay and tree roots”.',
  ],
  predict: {
    question: 'The river cuts for six million years, but no rain falls on the land and no rock falls from the walls. What does the canyon look like?',
    options: ['Just as wide as with rain', 'A deep slit, as narrow as the river', 'A shallow and very wide valley'],
    answer: 1,
    check: 'In “Canyon”, switch off “Rain and rockfalls” and compare the strip under the scene.',
    explain: 'The river touches only its own bed, so it cuts a slit as wide as itself. It takes rain, side streams and falling rocks to open the walls.',
  },
  quiz: [
    {
      q: 'You may build a cabin beside a winding river. Which spot will still be there in a hundred years?',
      options: ['On the outside of a bend', 'On the inside of a bend, back from the water', 'On the narrow neck between two bends'],
      answer: 1,
      why: 'The river takes land on the outside and adds sand on the inside. A neck between two bends gets thinner until the river breaks through.',
    },
    {
      q: 'A new dam holds back all the sand of a river. Clear water leaves it. What happens on hard rock below the dam?',
      options: ['The bed is cut more slowly', 'The bed is cut much faster', 'The river starts to build a delta'],
      answer: 0,
      why: 'On hard rock the stones do the cutting. Without them the water has no tools. (Loose sand and gravel, however, are washed away by clear water.)',
    },
    {
      q: 'Why do the walls of the Grand Canyon look like stairs?',
      options: ['The river stopped for a rest at each step', 'People cut terraces into the walls long ago', 'Hard and soft layers wear away at different speeds'],
      answer: 2,
      why: 'Hard limestone and sandstone stand up as cliffs. Soft shale crumbles into slopes. Switch the layers off in the lab and the stairs are gone.',
    },
  ],
  sources: [
    { title: 'Formation of the Grand Canyon 5 to 6 million years ago through integration of older palaeocanyons', by: 'K. E. Karlstrom et al.', year: 2014, url: 'https://par.nsf.gov/biblio/10077963-formation-grand-canyon-million-years-ago-through-integration-older-palaeocanyons' },
    { title: 'Steady incision of Grand Canyon at the million year timeframe: A case for mantle-driven differential uplift', by: 'R. S. Crow et al.', year: 2014, url: 'https://pubs.usgs.gov/publication/70155928' },
    { title: 'Sediment and rock strength controls on river incision into bedrock', by: 'L. S. Sklar, W. E. Dietrich', year: 2001, url: 'https://doi.org/10.1130/0091-7613(2001)029<1087:SARSCO>2.0.CO;2' },
    { title: 'Sufficient Conditions for River Meandering: A Simulation Approach', by: 'A. D. Howard, T. R. Knutson', year: 1984, url: 'https://doi.org/10.1029/WR020i011p01659' },
    { title: 'Theoretical Morphodynamics: River Meandering', by: 'G. Seminara et al.', year: 2023, url: 'https://doi.org/10.36253/979-12-215-0303-6' },
  ],
};
