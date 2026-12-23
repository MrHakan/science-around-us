export default {
  id: 'ecosystems',
  title: 'Ecosystems and energy flow',
  field: 'biology',
  simple: [
    'An ecosystem is a web of living things and their surroundings, powered by sunlight and linked by who eats whom.',
    'Matter like carbon and water cycles round and round, while energy flows one way and loses about 90 percent as heat and waste at each feeding step.',
    'That energy loss explains why eagles are far scarcer than plants, and why beef takes far more farmland than beans.',
  ],
  sections: [
    {
      title: 'Energy flows one way; matter goes in circles',
      body: [
        '<p>Picture a fallen leaf rotting into soil under an oak tree. Its carbon atoms may later build a blade of grass, a rabbit, or an apple you eat. Some carbon atoms in your food may have been part of a leaf a century ago — or even a dinosaur.</p>',
        '<p>Every ecosystem runs on two linked rules. Matter cycles round and round, while energy flows only one way.</p>',
        '<p>Sunlight enters through <span class="term" data-def="Living things — plants, algae and photosynthetic bacteria — that capture sunlight to build food.">producers</span>: plants, algae and photosynthetic bacteria that capture light to build organic molecules. <span class="term" data-def="Animals (herbivores and carnivores) that get energy by eating plants or other animals.">Consumers</span> eat those molecules. When organisms die, <span class="term" data-def="Fungi and soil bacteria that break dead remains back into carbon dioxide, water and minerals for producers to reuse.">decomposers</span> such as fungi and soil bacteria break their remains back into carbon dioxide, water and minerals that producers can reuse.</p>',
        '<p>Energy cannot make that return trip. At every step, cellular respiration releases most of that stored energy into the surroundings as low-grade heat. Once energy escapes as warmth, the ecosystem needs fresh sunlight to keep going.</p>',
      ].join(''),
    },
    {
      title: 'Why predators are rare: the ten-percent rule',
      body: [
        '<p>When a rabbit eats grass, only a small slice of the plant’s stored energy becomes new rabbit tissue. Most is burned for movement and warmth, and some passes undigested.</p>',
        '<p>On average across ecosystems, only about <strong>10 percent</strong> of the energy at one feeding step — a <span class="term" data-def="One feeding step in a food chain, such as plants, plant-eaters or top predators.">trophic level</span> — passes up to the next. Roughly 90 percent leaves as heat and waste.</p>',
        '<p>Stack the energy available at each level and you get a steep <span class="term" data-def="A stacked chart showing how much less energy is available at each higher feeding level.">energy pyramid</span>. Start with 10 000 units of plant energy. That supports about 1 000 units of herbivores, about 100 units of small carnivores, and only about 10 units of top predators.</p>',
        '<p>That sharp drop explains why ecosystems rarely have more than four or five trophic levels. It is also why large predators like eagles or tigers are always far scarcer than the plants beneath them.</p>',
      ].join(''),
    },
    {
      title: 'Chasing waves and key players',
      body: [
        '<p>Populations in a food web constantly pull on one another. Imagine a meadow shared by rabbits and foxes.</p>',
        '<p>When rabbits are abundant, foxes find plenty of food and raise more cubs. More foxes then eat rabbits faster than they can breed, so the rabbit population falls. With fewer rabbits to catch, foxes starve and decline. That gives the rabbits breathing room to bounce back, so both groups chase each other in delayed waves.</p>',
        '<p>Some organisms have an outsized effect on the whole web, far larger than their numbers suggest. Ecologists call them <span class="term" data-def="A species whose effect on an ecosystem is far larger than its population size would suggest.">keystone species</span>. Sea otters along the Pacific coast, for instance, eat sea urchins. Remove the otters, and urchins multiply and mow down entire underwater kelp forests.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>More than a century of Hudson’s Bay Company fur-trapping records from northern Canada revealed dramatic, roughly ten-year cycles in snowshoe hares followed closely by Canada lynx. In 1925 and 1926 Alfred Lotka and Vito Volterra independently wrote down the pair of coupled differential equations used in this lab, showing that simple birth, predation and death rates naturally produce self-sustaining cycles without any outside clock. In 1942 Raymond Lindeman quantified energy transfers in Cedar Bog Lake, Minnesota, laying the groundwork for modern trophic pyramids.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Savanna” the numbers are typical for good lion country such as the Serengeti, rounded and averaged over a year. Real herds wander hundreds of kilometres, and lions live in groups. All animals are drawn far too large. Gazelles, buffalo, hyenas and other hunters are missing.</p>',
        '<p>In “Energy” every step passes on the same share. Real shares run from about 5 to 20 percent, and warm-blooded animals often store much less than that, because they burn so much to keep warm. Dung and dead bodies are not wasted either: they feed beetles, fungi and bacteria.</p>',
        '<p>“Rabbits and foxes” uses the equations of Lotka and Volterra. They assume that foxes eat only rabbits and that rabbits always find grass, apart from a very high limit that keeps the model stable. Winters, diseases, hiding places and other species do not exist in it.</p>',
        '<p>“Kelp forest” is a small model of our own. We set it so that about a twelfth of the kelp is left without otters, as measured on the coasts from Vancouver Island to Alaska. The number of years and the growth of the urchins are rough. In reality storms, warm water and diseases matter too, and urchins eat mainly drifting pieces while there is plenty of kelp.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Producing a kilogram of beef takes far more farmland and plant calories than producing a kilogram of beans because energy is lost at each feeding step.',
    'Garden compost bins rely on decomposer fungi and bacteria to recycle fallen leaves back into soil nutrients.',
    'Wolves were brought back to Yellowstone in 1995. Since then, elk eat less in some valleys, and willows have grown back there. Researchers still discuss how much of this is due to the wolves.',
    'An oak can feed thousands of caterpillars. One pair of small songbirds needs thousands of them to raise a single brood, and a hawk needs many such songbirds.',
  ],
  misconception: {
    wrong: 'Energy cycles through an ecosystem the same way carbon and water do.',
    right: 'Matter cycles endlessly through producers, consumers and decomposers, while energy enters as sunlight and leaves as heat — it never goes back to the Sun.',
  },
  relation: {
    formula: '<i>E</i><sub><i>n</i>+1</sub> ≈ 0.10 <i>E</i><sub><i>n</i></sub>',
    meaning: 'Each trophic level stores only about 10 % of the chemical energy captured by the level below it; the remaining ~90 % dissipates as heat and waste.',
  },
  tryThis: [
    'Choose “Savanna” and drag “Size of the land” below 10 km². The lion disappears, although hundreds of grazers are still there.',
    'Drag “Rain in a year” from 400 to 1,000 mm. The grazers become four times as many, but the lions do not keep pace.',
    'Choose “Energy” and drag “Energy passed on” from 10 % to 20 %. The cubes in lions jump from 10 to 40.',
    'Choose “Rabbits and foxes” and watch the chart. Each peak of the foxes comes after a peak of the rabbits.',
    'Choose “Kelp forest” and switch off “Sea otters”. Wait ten years, then switch them on again.',
  ],
  predict: {
    question: 'Grass stores 1,000 cubes of energy in a year. Wildebeest eat the grass, and lions eat the wildebeest. How many cubes end up in lions?',
    options: [
      'About 500, shared equally with the wildebeest',
      'About 100, one tenth of the grass',
      'About 10, a tiny fraction',
    ],
    answer: 2,
    check: 'Choose “Energy” and count the cubes on the shelf above the lion.',
    explain: 'About nine tenths are lost at each step, mostly as heat. So 1,000 cubes in grass become 100 in wildebeest and only 10 in lions.',
  },
  quiz: [
    {
      q: 'Every autumn a forest floor fills with fallen leaves. What happens to the carbon in them?',
      options: [
        'Decomposers return it to soil and air for reuse',
        'It is used up and gone for good',
        'It turns into energy that trees take back up',
      ],
      answer: 0,
      why: 'Fungi and soil bacteria break dead leaves into carbon dioxide, water and minerals that plants reuse. Matter cycles like this, while energy leaves as heat and never comes back.',
    },
    {
      q: 'Why does a kilogram of beef need far more farmland than a kilogram of beans?',
      options: [
        'Cows waste food by trampling it',
        'Grass grows more slowly than beans',
        'Most energy in a cow’s food never becomes meat',
      ],
      answer: 2,
      why: 'Only a few percent of the energy in the plants that cattle eat ends up as beef. The rest is burned for movement and warmth or leaves as dung, so beef needs many more plants.',
    },
    {
      q: 'Sea otters vanish from a stretch of Pacific coast. What tends to happen to the kelp forest there?',
      options: [
        'It grows thicker with fewer animals around',
        'Sea urchins multiply and mow it down',
        'Nothing changes, since otters do not eat kelp',
      ],
      answer: 1,
      why: 'Otters eat sea urchins. Without otters, urchins multiply and graze the kelp away. A keystone species like the otter has an effect far larger than its numbers.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 46.2: Energy Flow through Ecosystems', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/46-2-energy-flow-through-ecosystems' },
    { title: 'Biology 2e, section 45.6: Community Ecology', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/45-6-community-ecology' },
    { title: 'Do trophic cascades affect the storage and flux of atmospheric carbon? An analysis of sea otters and kelp forests (Wilmers et al., 2012)', url: 'https://doi.org/10.1890/110176' },
    { title: 'Energy and protein feed-to-food conversion efficiencies in the US and potential food security gains from dietary changes (Shepon et al., 2016)', url: 'https://doi.org/10.1088/1748-9326/11/10/105002' },
    { title: 'The strength of the Yellowstone trophic cascade after wolf reintroduction (Ripple et al., 2025)', url: 'https://doi.org/10.1016/j.gecco.2025.e03428' },
  ],
};
