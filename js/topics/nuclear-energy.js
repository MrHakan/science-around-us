export default {
  id: 'nuclear-energy',
  title: 'Splitting and joining nuclei',
  field: 'physics',
  simple: [
    'The core of an atom, the nucleus, holds millions of times more energy than burning can ever release.',
    'You can get at it in two ways: break very heavy nuclei apart, or join very light ones.',
    'Power plants split uranium. The Sun joins hydrogen. Doing the same on Earth is one of the hardest tasks in technology.',
  ],
  sections: [
    {
      title: 'Why both ways release energy',
      body: [
        '<p>A nucleus is a tight bundle of <span class="term" data-def="Small particles with a positive electric charge. Their number decides which element an atom is.">protons</span> and <span class="term" data-def="Particles of the nucleus without electric charge.">neutrons</span>. Some bundles are held more firmly than others. The firmest are those of middle size, such as iron.</p>',
        '<p>So a heavy nucleus gains if it breaks into two middle-sized ones. Light nuclei gain if they join. In both cases the particles end up more firmly held, and the difference is set free as motion and heat. One gram of uranium-235 gives as much heat as almost three tonnes of coal.</p>',
      ].join(''),
    },
    {
      title: 'The chain that keeps itself going',
      body: [
        '<p>When uranium-235 catches a neutron, it breaks apart. This is called <span class="term" data-def="The splitting of a heavy nucleus into two smaller ones.">fission</span>. Two or three new neutrons fly out. If each of them split another nucleus, the number would double and double again. This is a <span class="term" data-def="A process in which each step sets off the next ones, here neutrons that free more neutrons.">chain reaction</span>.</p>',
        '<p>A reactor needs exactly one of them to go on and split a nucleus. The rest must be lost. If it is more than one, the power rises. If it is less, the chain dies out. Control rods keep the balance: they swallow neutrons and can be moved in and out.</p>',
        '<p>New neutrons are too fast to be caught easily. Between the fuel rods there is water. Neutrons bump into it and slow down. If the water boils away, the chain stops by itself. The reactor in Chernobyl was of another type. There graphite slowed the neutrons, and when the water boiled, the power shot up.</p>',
      ].join(''),
    },
    {
      title: 'What is left behind',
      body: [
        '<p>A power plant of this kind gives as much electricity as a large coal plant, and it uses only about three kilograms of uranium-235 a day. It hardly releases any carbon dioxide. But the pieces of the split nuclei are strongly radioactive. They give off heat for years after the plant has been switched off, and that heat must be carried away.</p>',
        '<p>The waste has to be kept away from people for many thousands of years. Finland has built the first deep store for it in solid rock. How to weigh these risks against those of other ways to make power is something that people judge differently.</p>',
      ].join(''),
    },
    {
      title: 'A small Sun on Earth',
      body: [
        '<p>Joining light nuclei is called <span class="term" data-def="The joining of light nuclei into a heavier one.">fusion</span>. It leaves much less dangerous waste, and its fuel can be made from water and lithium. The trouble is that all nuclei are positive and push each other away. Only at more than a hundred million degrees do enough of them come close enough.</p>',
        '<p>Nothing solid can hold a gas that hot. Researchers keep it floating in a ring of strong magnets, called a tokamak. The heat still leaks out too quickly. The gas must be hot enough, dense enough and held long enough, all at once. Machines have managed two of the three for a while. A power plant needs all of them for months.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In December 1938 Otto Hahn and Fritz Strassmann found barium in uranium that had been hit by neutrons. They could not explain it. Lise Meitner, who had fled from Germany a few months earlier, and her nephew Otto Frisch worked it out over the holidays: the nucleus had split in two. Hahn alone received the Nobel Prize.</p>',
        '<p>In 1942 Enrico Fermi’s group built the first reactor in a hall under the stands of a sports ground in Chicago. The first use was a weapon, and the bombs on Hiroshima and Nagasaki killed more than a hundred thousand people. Nuclear power plants followed in the 1950s.</p>',
        '<p>In 1920 Arthur Eddington suggested that fusion powers the stars. Hans Bethe explained the steps in 1939. In December 2022 a laser experiment in California got more energy out of fusion than the laser light had put in, though the lasers themselves used a hundred times more.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Chain reaction” follows every neutron by chance, with measured values for slow neutrons in uranium. The slowing down takes about eighteen bumps in real water and five here, and the tank is tiny. In a real reactor a small part of the neutrons comes seconds later. Without this delay nobody could control the rods in time.</p>',
        '<p>“Power plant” is not to scale and shows one of several types. The heat after the shutdown follows a well-known formula by Way and Wigner. The clock runs faster and faster.</p>',
        '<p>“Split or join” draws the hill of repulsion to scale in energy, but the nuclei fly much slower than in reality. “Fusion reactor” treats the whole ring as equally hot and dense. Real plasmas swirl, and swirling is the main reason why heat escapes.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'About a tenth of the electricity in the world comes from splitting uranium.',
    'Submarines and icebreakers run for years on one load of uranium.',
    'Sunlight is fusion that reaches you eight minutes after leaving the Sun.',
    'The heat inside the Earth, which drives volcanoes, comes partly from nuclei that decay.',
  ],
  misconception: {
    wrong: 'A nuclear power plant can explode like an atomic bomb.',
    right: 'Its fuel holds far too little uranium-235 for that. But if its heat cannot be carried away, the fuel melts, as in Fukushima. In Chernobyl a sudden surge of power burst the reactor. Both times radioactive material escaped.',
  },
  relation: {
    formula: '<i>E</i> = Δ<i>m</i> · <i>c</i><sup>2</sup>',
    meaning: 'After splitting or joining, the pieces together weigh a little less than before. The missing mass Δm times the speed of light squared is the energy that is set free. For uranium about a thousandth of the mass disappears.',
  },
  tryThis: [
    'Pull “Control rods in” down to 30 % and watch the red curve climb. Push them to 80 % and it falls.',
    'Switch “Water between the fuel” off. The neutrons stay red and fast, and k drops far below 1.',
    'Set “Uranium-235 in the fuel” to 0.7 %, as it comes from the mine. Even with the rods out, k stays below 1.',
    'In “Power plant”, press “Drop all rods”. The turbine stops, but the curve shows heat for weeks.',
    'In “Fusion reactor”, raise “Time the heat stays in” from 1 to 4 s. The red line now lies above the blue one.',
  ],
  predict: {
    question: 'You take the water out from between the fuel rods, but leave everything else as it is. What happens to the chain reaction?',
    options: ['It dies out', 'It gets faster, because nothing is in the way', 'Nothing changes'],
    answer: 0,
    check: 'Switch “Water between the fuel” off and look at the value of k.',
    explain: 'Water slows the neutrons down. Fast neutrons are hardly ever caught by uranium-235, so far fewer nuclei are split and the chain cannot keep going.',
  },
  quiz: [
    {
      q: 'In a reactor each split nucleus frees two or three neutrons. How many of them must split another nucleus to keep the power steady?',
      options: ['All of them', 'None of them', 'Exactly one on average'],
      answer: 2,
      why: 'With one, the next round has as many splits as this one. With more the power grows, with fewer it dies out. Rods and water take the others.',
    },
    {
      q: 'Why does a reactor still need cooling after all control rods have been dropped?',
      options: ['The rods get hot from friction', 'The pieces of split nuclei keep decaying and give off heat', 'The chain reaction cannot be stopped'],
      answer: 1,
      why: 'The chain stops at once. But the fragments are radioactive and give off several percent of the full heat at first, then less and less.',
    },
    {
      q: 'What makes it so hard to join two hydrogen nuclei?',
      options: ['Both are positive and push each other away', 'They are too heavy to move', 'Magnets pull them apart'],
      answer: 0,
      why: 'They only join when they almost touch. To come that close against their repulsion they must be extremely fast, which means extremely hot.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 10.5: Fission', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/10-5-fission' },
    { title: 'University Physics Volume 3, section 10.6: Nuclear Fusion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/10-6-nuclear-fusion' },
    { title: 'Nuclear Power in the World Today', by: 'World Nuclear Association', url: 'https://world-nuclear.org/information-library/current-and-future-generation/nuclear-power-in-the-world-today' },
    { title: 'Achievement of Target Gain Larger than Unity in an Inertial Fusion Experiment', by: 'H. Abu-Shawareb et al.', year: 2024, url: 'https://doi.org/10.1103/PhysRevLett.132.065102' },
    { title: 'Progress toward fusion energy breakeven and ignition as measured against the Lawson criterion', by: 'S. E. Wurzel, S. C. Hsu', year: 2022, url: 'https://arxiv.org/abs/2105.10954' },
  ],
};
