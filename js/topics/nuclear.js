export default {
  id: 'nuclear',
  title: 'The atomic nucleus',
  field: 'physics',
  simple: [
    'Every atom has a tiny, heavy core called the nucleus, packed with protons and neutrons.',
    'Some nuclei are unstable and break down at random, losing half of what is left every half-life.',
    'Joining or splitting nuclei turns a tiny bit of mass into huge energy, powering the Sun and nuclear power.',
  ],
  sections: [
    {
      title: 'A tiny, heavy core',
      body: [
        '<p>Pick up a stone and feel its weight. Almost all of that weight sits in tiny specks at the centres of its atoms. The light electrons are spread through nearly the whole atom, while more than 99.9 percent of its mass sits in the central <span class="term" data-def="The tiny, dense core at the centre of an atom, made of protons and neutrons.">nucleus</span>.</p>',
        '<p>The nucleus is tens of thousands of times narrower than the atom. If you scaled an atom up to the size of a football stadium, the nucleus would be about the size of a pea on the centre spot.</p>',
        '<p>Inside sit positively charged protons and uncharged neutrons. Positive charges push each other apart, so a nucleus ought to fly to pieces at once. What holds it together is the <span class="term" data-def="The powerful, short-range pull that binds protons and neutrons together inside a nucleus.">strong nuclear force</span>. It beats electric push easily, but only works when particles are almost touching. Neutrons add extra strong-force pull without adding electric push, acting as glue.</p>',
      ].join(''),
    },
    {
      title: 'Unstable atoms and half-life',
      body: [
        '<p>Think of a huge pile of coins. Toss them all, remove every coin that lands heads, then toss the rest again. You can never tell which coin will go next, yet each round removes about half of those left. Unstable nuclei behave in a similar way.</p>',
        '<p>The number of protons decides which element an atom is — carbon always has 6. The number of neutrons can vary, making different <span class="term" data-def="Versions of the same element with the same number of protons but different numbers of neutrons.">isotopes</span> of the same element. Carbon-12 (6 neutrons) is completely stable. Carbon-14 (8 neutrons) is unstable and eventually turns into nitrogen-14.</p>',
        '<p>No one can predict when a single unstable nucleus will decay. It has no internal clock and does not age. In a big crowd, however, the average rate is rock-steady. In one <span class="term" data-def="The time it takes for half of the remaining unstable nuclei in a sample to decay.">half-life</span>, half of the remaining unstable nuclei decay. After two half-lives, a quarter remain; after three, an eighth.</p>',
        '<p>Different isotopes decay at wildly different speeds. Iodine-131 has a half-life of about 8.0 days. Carbon-14 has a half-life of about 5 730 years, and uranium-238 about 4.47 billion years.</p>',
      ].join(''),
    },
    {
      title: 'Turning mass into energy',
      body: [
        '<p>Step into sunlight and feel the warmth on your skin. That energy comes from nuclei changing deep inside the Sun. Weigh a helium nucleus carefully and you find a surprise: it weighs slightly less than the two protons and two neutrons that build it.</p>',
        '<p>That missing mass did not vanish. It was released as energy when those particles locked tightly together. Even a tiny loss of mass frees a vast amount of energy.</p>',
        '<ul> <li><strong><span class="term" data-def="Joining light nuclei, such as hydrogen, into heavier ones like helium, which releases energy.">Nuclear fusion</span></strong> joins light nuclei such as hydrogen into heavier ones like helium. Deep in the Sun’s core, fusion turns about 4 million tonnes of mass into radiant energy every second, powering sunlight and life on Earth.</li> <li><strong><span class="term" data-def="Splitting a very heavy nucleus, such as uranium-235, into lighter pieces when struck by a neutron.">Nuclear fission</span></strong> splits very heavy nuclei such as uranium-235 when a neutron strikes them. Splitting makes lighter fragments, extra neutrons that sustain a chain reaction, and heat used to spin turbines in nuclear power stations.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Decay types and E = mc²', deeper: true,
      body: [
        '<p>The strong nuclear force reaches only a few femtometres (10<sup>−15</sup> m). When an unstable nucleus decays, it sheds particles or light to become steadier. Carbon-14 transforms into nitrogen-14 by emitting an electron (beta decay). Heavy nuclei can shed a cluster of two protons and two neutrons (alpha decay) or release high-energy gamma photons.</p>',
        '<p>The link between missing mass and released energy is Albert Einstein’s equation <em>E</em> = <em>mc</em><sup>2</sup>. Because the speed of light squared (<em>c</em><sup>2</sup>) is enormous, even a tiny loss of mass releases huge energy. Quantum physics explains why decay is strictly random, while the half-life <em>t</em><sub>½</sub> fixes the crowd’s average rate.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1896, Henri Becquerel discovered that uranium salts fogged photographic plates wrapped in black paper, and in 1898 Marie and Pierre Curie discovered the intensely radioactive elements polonium and radium. In 1902 and 1903, Ernest Rutherford and Frederick Soddy proved that radioactive decay actually turns one element into another at a constant fractional rate.</p>',
        '<p>In 1909 Hans Geiger and Ernest Marsden, working under Rutherford, fired alpha particles at sheets of metal. Almost all passed nearly straight through very thin gold foil. Yet from a thicker plate of platinum about one in 8 000 bounced back. In 1911 Rutherford explained the result: almost all of the atom’s mass sits in a tiny, dense nucleus at its centre. In the late 1940s, Willard Libby turned carbon-14’s slow decay into radiocarbon dating (he used a half-life of about 5 570 years; later measurements give 5 700 to 5 730), letting archaeologists measure the age of ancient wood, bone and cloth.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“A crowd of atoms” shows at most 400 atoms instead of the 10<sup>20</sup> or more in a real sample, so chance makes the blue curve wobble around the grey one. Every atom decays in a single step to a stable one. Uranium-238 really passes through a whole chain of other radioactive atoms before it ends as lead-206.</p>',
        '<p>A nucleus is not a heap of little balls, and you can never point to the neutron that changed. In beta decay an almost invisible particle, an antineutrino, leaves together with the electron. About one in nine potassium-40 atoms takes another way and becomes argon-40.</p>',
        '<p>In “The mummy” the machine shows far too many carbon-14 atoms, and the ages come straight from the half-life of 5 730 years. Real laboratories correct them with a curve made from tree rings and other dated samples. The doses in “The banana” are averages. They differ from place to place and from flight to flight.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Sunlight starts as nuclear fusion in the Sun’s core, turning about 4 million tonnes of mass into energy every second.',
    'Archaeologists date ancient wood, cloth and fossils up to about 50 000 years old by measuring how much carbon-14 remains.',
    'Hospitals use short-lived iodine-131 (half-life 8.0 days) for medical imaging and targeted thyroid treatments.',
    'Tiny traces of naturally radioactive potassium-40 sit in bananas, soil and your own body, decaying harmlessly all the time.',
  ],
  misconception: {
    wrong: 'After two half-lives, a radioactive sample has completely disappeared.',
    right: 'Each half-life cuts whatever is left in half: 50 % remains after one half-life, 25 % after two, 12.5 % after three, and so on.',
  },
  relation: {
    formula: '<i>N</i>(<i>t</i>) = <i>N</i><sub>0</sub> (½)<sup><i>t</i> / <i>t</i><sub>½</sub></sup>',
    meaning: 'The expected number of undecayed nuclei N(t) remaining from an initial sample N₀ after elapsed time t, where t½ is the isotope’s half-life.',
  },
  tryThis: [
    'Press “Wait one half-life”. About half of the golden atoms turn blue, and the red dot on the curve drops to about one half.',
    'Press “Wait one half-life” again. Roughly a quarter is left. It does not drop to zero.',
    'Slide “Atoms at the start” down to 25 and press “Take fresh atoms” a few times before you wait. Now chance shows: the blue curve strays from the grey one.',
    'Choose “One nucleus” and press “Let one nucleus decay”. Compare carbon-14 with uranium-238, which loses four particles at once.',
    'Choose “The mummy” and slide “Years since death” past 50,000. Hardly any carbon-14 is left, so the method ends there.',
  ],
  predict: {
    question: 'A sample of unstable nuclei waits for two half-lives. How much of the sample is still undecayed?',
    options: [
      'None: every nucleus has decayed',
      'About a quarter of the nuclei',
      'About half of the nuclei',
    ],
    answer: 1,
    check: 'Press “Wait one half-life” twice, then read how many atoms are left.',
    explain: 'Each half-life halves whatever is left: about 50 % after one and about 25 % after two. Chance moves the count a little, but the sample does not run out.',
  },
  quiz: [
    {
      q: 'You could watch one single carbon-14 nucleus. When would it decay?',
      options: [
        'Exactly 5 730 years from now',
        'At a random moment no one can predict',
        'Only once it has grown old enough',
      ],
      answer: 1,
      why: 'A single unstable nucleus has no internal clock and does not age, so its moment of decay is random. Only the average rate of a big crowd is steady.',
    },
    {
      q: 'You pick up a stone. Where in its atoms does nearly all of its weight sit?',
      options: [
        'In the electrons around the edge',
        'Spread evenly through each atom',
        'In the tiny nucleus at the centre',
      ],
      answer: 2,
      why: 'More than 99.9 percent of an atom’s mass sits in its nucleus, which is tens of thousands of times narrower than the atom. The rest is a cloud of electrons that weighs almost nothing.',
    },
    {
      q: 'Sunlight warms your skin. Where does that energy first come from?',
      options: [
        'Hydrogen nuclei joining into helium',
        'Gas burning with oxygen, like a fire',
        'Heavy uranium nuclei splitting apart',
      ],
      answer: 0,
      why: 'Deep in the Sun’s core, hydrogen nuclei fuse into helium. The helium weighs slightly less, and that missing mass is released as energy.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 3, section 10.2: Nuclear Binding Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/10-2-nuclear-binding-energy' },
    { title: 'Chemistry 2e, section 21.3: Radioactive Decay', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay' },
    { title: 'Astronomy 2e, section 16.2: Mass, Energy, and the Theory of Relativity', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/16-2-mass-energy-and-the-theory-of-relativity' },
    { title: 'Decay radiation results: carbon-14 (NuDat 3)', by: 'National Nuclear Data Center', url: 'https://www.nndc.bnl.gov/nudat3/decaysearchdirect.jsp?nuc=14C&unc=NDS' },
  ],
};
