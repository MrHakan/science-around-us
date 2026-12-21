export default {
  id: 'tree-of-life',
  title: 'The tree of life',
  field: 'biology',
  simple: [
    'Every living thing on Earth — from oak trees to bacteria to you — is related through one giant family tree.',
    'Closely related species branched apart recently and share similar DNA; distant relatives split billions of years ago.',
    'Sorting life into nested groups, from broad domains down to single species, maps out who is related to whom.',
  ],
  sections: [
    {
      title: 'One family tree for all life',
      body: [
        '<p>Look at a cat’s paw, a bird’s wing and your own hand. Beneath the skin, all three are built from the same basic set of arm and finger bones, reshaped for different lives.</p>',
        '<p>Biologists have found that every living thing on Earth descends from a single <span class="term" data-def="An ancient species from which two or more later species evolved.">common ancestor</span> that lived more than 3.5 billion years ago. Over vast stretches of time, populations split into separate branches, each adapting to its own way of life.</p>',
        '<p>About 2 million <span class="term" data-def="A group of closely related living things that share key traits and usually breed with one another.">species</span> have been named so far, and millions more remain undiscovered. Every living species sits on the outer edge of the tree today — no living creature is the ancestor of another.</p>',
      ].join(''),
    },
    {
      title: 'Three great branches of life',
      body: [
        '<p>At first glance, living things might seem to fall neatly into animals and plants. Then you notice mushrooms, moulds and invisible microbes that are neither.</p>',
        '<p>Today, biologists divide all life into three main branches called <span class="term" data-def="The broadest grouping of living things: Bacteria, Archaea, or Eukarya.">domains</span>. Two of them — Bacteria and Archaea — are single-celled microbes whose DNA floats loose inside the cell. The third domain, Eukarya, includes every living thing whose cells hold their DNA inside a nucleus: animals, plants, fungi and single-celled protists.</p>',
        '<p>Mapping those branches brings real surprises. Mushrooms and baker’s yeast share a more recent common ancestor with you than they do with an oak tree.</p>',
      ].join(''),
    },
    {
      title: 'Nested groups and reading DNA',
      body: [
        '<p>Think of a postal address that narrows from country to city, street and house number. Biological <span class="term" data-def="The system of sorting living things into nested groups based on how closely they are related.">classification</span> works the same way, placing every organism into eight nested ranks: domain, kingdom, phylum, class, order, family, genus and species.</p>',
        '<p>Two species that share more of those ranks branched apart more recently. For centuries, scientists traced relationships by comparing skeletons, seeds and fossils.</p>',
        '<p>Today they read DNA directly. Because small DNA changes build up over generations, counting differences between two species estimates when they parted ways — for instance, humans and chimpanzees split from a shared ancestor about 6 to 7 million years ago.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1700s the Swedish naturalist Carl Linnaeus built the nested naming system still used worldwide, giving each species a two-part Latin name such as <em>Homo sapiens</em>. A century later, Charles Darwin explained why life fits neatly into groups inside groups: it is a real family tree shaped by descent with modification.</p>',
        '<p>The deepest branches stayed murky until 1977, when microbiologist Carl Woese compared ribosomal RNA across many microbes. He discovered that organisms once lumped together as bacteria actually belong to two distinct domains — Bacteria and Archaea — reshaping the base of the tree of life.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Twelve organisms are a tiny speck compared with the roughly 2 million named species, let alone millions more still unknown. The split times shown are rough estimates from fossils and DNA comparisons, and the oldest dates — especially where the three domains diverged more than 2 billion years ago — remain very uncertain.</p>',
        '<p>The diagram also shows clean, separate branches. In nature, bacteria often swap genes sideways between distant branches, and early eukaryotic cells gained mitochondria and chloroplasts by engulfing ancient bacteria.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Mushrooms on your pizza belong to fungi — a branch closer to animals than to the tomatoes or wheat beside them.',
    'Dogs, wolves and foxes share the same family rank (Canidae), which is why they share so many habits and body features.',
    'Gardeners use two-part Latin names like Quercus robur so everyone worldwide knows the exact oak species, whatever the local language.',
    'Yeast in bread dough shares hundreds of basic cell-machinery genes with human cells because both belong to Eukarya.',
  ],
  misconception: {
    wrong: 'Humans evolved from chimpanzees.',
    right: 'Humans and chimpanzees are evolutionary cousins. Both live today and descend from a shared ancestor that lived about 6 to 7 million years ago.',
  },
  relation: {
    formula: 'Time since split ∝ DNA differences',
    meaning: 'DNA picks up small changes over generations. Roughly speaking, more DNA differences between two species mean a longer time since their shared ancestor — an idea called the molecular clock.',
  },
  tryThis: [
    'Pick Human + Chimp. Both sit at the Today edge, meeting at a shared ancestor about 6–7 million years ago.',
    'Pick Human + Mushroom, then click Oak tree. Notice mushrooms connect to humans more recently than oak trees do.',
    'Turn on Show classification ranks and compare Human + Chimp versus Human + Frog to see where their shared ranks part ways.',
    'Click any two organisms directly on the tree — such as Shark and E. coli — to trace how far back their branches meet.',
  ],
  predict: {
    question: 'You pick Human and Chimpanzee. How will their two branches connect on the tree?',
    options: [
      'The human branch grows out of the chimp tip',
      'Both reach today and meet at an older ancestor',
      'They never meet, because humans have their own tree',
    ],
    answer: 1,
    check: 'Choose “Human + Chimp” under Quick pairs and find the “Shared ancestor” dot where their two branches meet.',
    explain: 'Both branches end at the Today edge, so chimpanzees are living cousins, not our ancestors. The two paths meet at a shared ancestor that lived about 6–7 million years ago and was neither a human nor a chimpanzee.',
  },
  quiz: [
    {
      q: 'You find mushrooms growing in a garden beside lettuce plants. Which group are mushrooms more closely related to?',
      options: [
        'Plants, because both grow out of the soil',
        'Animals, because they share a more recent ancestor',
        'Bacteria, because they feed on rotting matter',
      ],
      answer: 1,
      why: 'Fungi look plant-like, but DNA shows they share a more recent common ancestor with animals than with plants. That is why mushrooms and yeast sit closer to you on the tree than an oak does.',
    },
    {
      q: 'A friend says humans evolved from chimpanzees. What does the tree of life actually show?',
      options: [
        'Both descend from a shared ancestor, now extinct',
        'Humans evolved from chimps about 6 million years ago',
        'Humans and chimps are not related to each other',
      ],
      answer: 0,
      why: 'Chimpanzees are our cousins, not our ancestors. Both species live today and descend from a shared ancestor that lived about 6 to 7 million years ago. No living species is the ancestor of another.',
    },
    {
      q: 'A biologist reads the DNA of two animal species and finds very few differences. What does that most likely tell her?',
      options: [
        'They live in the same kind of habitat',
        'They eat the same kind of food',
        'They split from a shared ancestor recently',
      ],
      answer: 2,
      why: 'Small DNA changes build up over generations. The fewer differences two species have, the less time has passed since they split from a shared ancestor. This is how scientists dated the human–chimp split.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 20 — Phylogenies and the History of Life', url: 'https://openstax.org/books/biology-2e/pages/20-introduction' },
    { title: 'OpenStax Biology 2e, 20.2 — Determining Evolutionary Relationships', url: 'https://openstax.org/books/biology-2e/pages/20-2-determining-evolutionary-relationships' },
    { title: 'OneZoom Tree of Life Explorer', url: 'https://www.onezoom.org/' },
  ],
};
