export default {
  id: 'ecosystems',
  title: 'Ecosystems and energy flow',
  field: 'biology',
  simple: [
    'An ecosystem is a web of living things and their surroundings, powered by sunlight and linked by who eats whom.',
    'Matter like carbon and water cycles round and round, while energy flows one way and loses about 90 percent as heat at each feeding step.',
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
        '<p>The Lotka–Volterra equations assume foxes eat only rabbits, rabbits never run out of grass (apart from a very high cap to keep the simulation stable), and winters, disease, hiding places and migration do not exist. Real ecosystems are tangled food webs rather than neat chains, and real trophic transfer efficiencies vary roughly from 5 to 20 percent depending on whether the animals are warm-blooded or cold-blooded.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Producing a kilogram of beef takes far more farmland and plant calories than producing a kilogram of beans because energy is lost at each feeding step.',
    'Garden compost bins rely on decomposer fungi and bacteria to recycle fallen leaves back into soil nutrients.',
    'When wolves were reintroduced to Yellowstone in 1995, changes in elk grazing allowed riverbank willows and beavers to recover.',
    'A single oak tree supports thousands of caterpillars, dozens of songbirds, and only a fraction of a hawk’s hunting territory.',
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
    'Watch the waves on the left: notice that each fox peak arrives after a rabbit peak.',
    'Click Big boom–bust (or drag the hollow dot farther from the cross on the right). Both populations swing in wider cycles.',
    'Switch View to Energy pyramid, then drag Energy passed up from 10 % to 20 %. Top-predator energy jumps from 10 kcal to 80 kcal.',
    'Switch back to Predator–prey, raise Fox hunting rate or lower Rabbit birth rate, and watch the balance cross shift.',
  ],
  predict: {
    question: 'Plants at the bottom of the pyramid capture 10 000 kcal of energy. Three feeding steps up, how much reaches the top predators?',
    options: [
      'Nearly all of it, passed up the chain',
      'About a quarter, shared out between the levels',
      'About 10 kcal, a tiny fraction',
    ],
    answer: 2,
    check: 'Switch “View” to Energy pyramid and read “Top predator energy”.',
    explain: 'Only about 10 kcal reaches the top. At each step about 90 % leaves as heat, so 10 000 kcal becomes 1 000, then 100, then 10.',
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
        'Most energy in a cow’s food is lost as heat',
      ],
      answer: 2,
      why: 'Only about 10 percent of the energy in the plants a cow eats ends up as new cow. The rest is burned for movement and warmth, so beef needs many more plants.',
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
    { title: 'OpenStax Biology 2e, ch. 46 — Ecosystems', url: 'https://openstax.org/books/biology-2e/pages/46-introduction' },
    { title: 'OpenStax Biology 2e, ch. 45 — Population and Community Ecology', url: 'https://openstax.org/books/biology-2e/pages/45-introduction' },
  ],
};
