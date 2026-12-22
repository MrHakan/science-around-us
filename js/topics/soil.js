export default {
  id: 'soil',
  title: 'Soil: the living skin of the land',
  field: 'earth',
  simple: [
    'Soil is a mixture of broken rock, rotten leaves, water, air and an enormous number of living things.',
    'It forms very slowly from the rock below and the life above, and it lies in layers.',
    'Soil feeds nearly every plant on land. On a steep slope, water in its pores can make it lose its grip and slide.',
  ],
  sections: [
    {
      title: 'What the ground is made of',
      body: [
        '<p>Rub some earth between your fingers. The gritty bits are sand: broken rock. If it feels smooth and sticks to your skin, there is clay in it. The dark colour comes from <span class="term" data-def="The dark, crumbly remains of dead plants and animals in soil.">humus</span>, which is what is left of leaves and roots. About half of good soil is not solid at all. It is made of gaps, filled with air and water.</p>',
        '<p>Cut straight down and you see layers. On top lie fallen leaves. Below comes dark <span class="term" data-def="The upper, dark layer of soil, where most roots and soil animals live.">topsoil</span>, about as deep as a spade is long. Then follows the <span class="term" data-def="The layer below the topsoil, with less life and with clay and rust washed down by rain.">subsoil</span>, often yellow or red from rust. Below that are loose stones, and at last solid rock.</p>',
      ].join(''),
    },
    {
      title: 'A crowd under your feet',
      body: [
        '<p>A handful of meadow soil holds about a hundred billion <span class="term" data-def="Living things made of a single tiny cell without a nucleus.">bacteria</span>. That is ten times as many as there are people. There are also kilometres of fungal threads, thousands of roundworms, and about a hundred mites and springtails. Scientists think that more than half of all species on Earth live in soil, and most of them have no name yet.</p>',
        '<p>This crowd is a recycling plant. Worms and insects chew dead leaves, and fungi and bacteria break them down. The food in the leaves becomes free for new plants. Without this work, forests would drown in their own leaves.</p>',
      ].join(''),
    },
    {
      title: 'Why gardeners love loam',
      body: [
        '<p>Pour water on sand and it runs straight through. The gaps between the grains are wide. Pour it on clay and it stays on top. Clay grains are flat and hundreds of times smaller, and the gaps between them are so narrow that water creeps through.</p>',
        '<p>Clay also holds on to its water so tightly that roots cannot pull all of it out. Loam, a mixture of sand, silt and clay, is in between. It lets rain in, and it keeps the most water that plants can really use.</p>',
      ].join(''),
    },
    {
      title: 'When a hillside lets go',
      body: [
        '<p>On a slope, gravity pulls the soil downhill all the time. It stays because its grains are pressed together and rub on each other. After long rain, water fills the gaps and carries part of the weight. The grains touch less firmly, and the grip gets weaker.</p>',
        '<p>When the pull is stronger than the grip, the soil slides. Steep slopes go first. Tree roots help, because they hold the soil together like the threads in a cloth. Cut the trees, and the risk goes up some years later, when the old roots have rotted.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1880s the Russian geologist Vasily Dokuchaev studied the black earth of the steppe. He showed that soil is more than ground-up rock: climate, plants, animals, the shape of the land and time all build it. His way of describing the layers is still in use.</p>',
        '<p>Charles Darwin spent forty years with earthworms and wrote his last book about them, in 1881. He worked out that they bring more than ten tonnes of earth a year to the surface of one acre, about half a football pitch. Most soil bacteria do not grow in a laboratory dish. Only since the 1990s, when researchers began to read DNA straight from the ground, do we know how many kinds there are.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Cut through the ground” uses one smooth curve for a mild, damp climate. In deserts and cold countries soil grows far more slowly, in the wet tropics faster. The layers of real soils differ from place to place. The fungal threads and roots are drawn thicker than they are, and the numbers in “A handful” are rounded averages: a real handful can hold ten times more or less.</p>',
        '<p>“Sand, loam, clay” has pure, even fillings. Real clay soil has cracks and worm holes, and lets water in much faster. “Hillside in the rain” treats the slope as very long and the same everywhere, and it takes middle values for the strength of the soil and the roots: a friction angle of 33 degrees, 2 kilopascals from clay and up to 5 from roots. A real slope needs drilling and measuring. When you make the hill safe again after a slide, the lab puts the soil back. Nature does not.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The smell after summer rain comes partly from a substance made by soil bacteria.',
    'A path across a meadow stays muddy for days if the ground is clay, and dries in an hour if it is sand.',
    'Many antibiotics were first found in bacteria and fungi from soil.',
    'Fences of living willow and grass are planted on road banks to hold the earth.',
  ],
  misconception: {
    wrong: 'Water makes a hillside slide because it works like oil between the soil and the rock.',
    right: 'The main reason is pressure. Water in the pores carries part of the weight, so the grains press on each other less and friction gets weaker.',
  },
  relation: {
    formula: 'safety = [<i>c</i> + (<i>σ</i> − <i>u</i>) · tan <i>φ</i>] ⁄ <i>τ</i>',
    meaning: 'Grip divided by pull. The grip comes from the stickiness c (clay, roots) and from friction: the pressure σ on the slip surface, less the water pressure u, times tan φ. The pull along the slope is τ. Below 1 the slope slides.',
  },
  tryThis: [
    'In “Cut through the ground”, press “Make soil from bare rock”. Topsoil comes first; the subsoil needs thousands of years.',
    'Press “Let the leaves rot” and watch the leaves on the grass disappear within two years.',
    'Choose “A handful” and go from “The handful” to “One crumb, 30 ×” and “One grain, 3,000 ×”.',
    'Choose “Sand, loam, clay” and press “Water the three pots”. Only the sand lets go of most of its water.',
    'Choose “Hillside in the rain” and press “Let it rain on the hill”. Then switch off “Trees on the slope” and try again.',
  ],
  predict: {
    question: 'Three pots hold dry sand, loam and clay. Each gets the same amount of water. After two days, which one keeps the most water that plants can use?',
    options: ['The sand', 'The loam', 'The clay'],
    answer: 1,
    check: 'Choose “Sand, loam, clay”, press “Water the three pots” and compare the green bars.',
    explain: 'Sand lets most of the water run through. Clay is slow to take it in and holds much of it too tightly for roots. Loam does both jobs well.',
  },
  quiz: [
    {
      q: 'In autumn a forest floor is covered with leaves. A year later most of them are gone. Where did they go?',
      options: ['Worms, fungi and bacteria ate them', 'The wind blew them out of the forest', 'The rain dissolved them like sugar'],
      answer: 0,
      why: 'Soil life breaks the leaves down. Part becomes humus and food for plants, and part goes back into the air as carbon dioxide.',
    },
    {
      q: 'After a week of rain the hill behind a village is still standing. Why may it slide a day after the rain has stopped?',
      options: ['Dry soil weighs more than wet soil', 'The sunshine makes the soil swell', 'Water is still sinking in and filling the pores'],
      answer: 2,
      why: 'Water needs time to soak down to the slip surface. The pressure there can go on rising after the last drop has fallen.',
    },
    {
      q: 'A builder has cut the trees on a steep slope to get a better view. What is the danger?',
      options: ['Without shade the soil gets too warm', 'The roots that held the soil will rot', 'The stumps will sprout and push the soil'],
      answer: 1,
      why: 'Living roots tie the soil together and to the ground below. After the trees are cut, the roots rot within some years and this hold is lost.',
    },
  ],
  sources: [
    { title: 'Enumerating soil biodiversity', by: 'M. A. Anthony et al.', year: 2023, url: 'https://doi.org/10.1073/pnas.2304663120' },
    { title: 'State of knowledge of soil biodiversity - Status, challenges and potentialities', by: 'FAO', year: 2020, url: 'https://doi.org/10.4060/cb1928en' },
    { title: 'Biology 2e, section 31.2: The Soil', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/31-2-the-soil' },
    { title: 'Estimation of Soil Water Properties', by: 'W. J. Rawls et al.', year: 1982, url: 'https://doi.org/10.13031/2013.33720' },
    { title: 'Landslide triggering by rain infiltration', by: 'R. M. Iverson', year: 2000, url: 'https://doi.org/10.1029/2000WR900090' },
  ],
};
