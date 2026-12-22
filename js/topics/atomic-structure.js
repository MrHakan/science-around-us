export default {
  id: 'atomic-structure',
  title: 'Inside the atom',
  field: 'chemistry',
  simple: [
    'Every atom is built from three tiny pieces: protons and neutrons in the centre, and electrons around the outside.',
    'Protons decide which element it is, neutrons help hold the centre together, and outer electrons drive chemical reactions.',
    'Everything around you — water, table salt, neon signs and your own body — comes from different counts of those three pieces.',
  ],
  sections: [
    {
      title: 'Three building blocks for everything',
      body: [
        '<p>Look around the room: air, wood, glass and your own skin feel nothing alike. Yet every atom in them is built from the same three smaller particles: <span class="term" data-def="A positively charged particle sitting in the central core of an atom.">protons</span>, <span class="term" data-def="An uncharged particle sitting alongside protons in the nucleus, with almost the same mass as a proton.">neutrons</span> and <span class="term" data-def="A tiny, negatively charged particle surrounding the nucleus — about 1 836 times lighter than a proton.">electrons</span>. Everything that separates gold from oxygen or carbon from neon comes down to how many of each are packed together.</p>',
        '<ul> <li><strong>Protons</strong> sit in the central <span class="term" data-def="The tiny, dense core at the centre of an atom, made of protons and neutrons.">nucleus</span> and carry a positive electric charge.</li> <li><strong>Neutrons</strong> sit beside the protons and carry no electric charge. Each has almost the same mass as a proton.</li> <li><strong>Electrons</strong> surround the nucleus and carry a negative charge. An electron is about 1 836 times lighter than a proton.</li> </ul>',
        '<p>The nucleus holds more than 99.9 percent of the atom’s mass, yet it is about 100 000 times narrower than the atom. If you scaled an atom up to a football stadium, the nucleus would be about the size of a peppercorn on the centre spot.</p>',
      ].join(''),
    },
    {
      title: 'Protons name the element, neutrons pick the version',
      body: [
        '<p>The number of protons is the <span class="term" data-def="The number of protons in an atom, which alone decides which element it is.">atomic number</span>, and it alone decides which element an atom is. Any atom with 6 protons is carbon. Add one proton and it becomes nitrogen; remove one and it is boron.</p>',
        '<p>Atoms of the same element can still carry different numbers of neutrons. These lighter or heavier versions are called <span class="term" data-def="Versions of the same element that have the same number of protons but different numbers of neutrons.">isotopes</span>. Most carbon in nature has 6 protons and 6 neutrons, giving a <span class="term" data-def="The total number of protons and neutrons in an atom’s nucleus.">mass number</span> of 12 (carbon-12). A small share has 7 neutrons (carbon-13), which is also stable. Carbon-14 has 8 neutrons and slowly decays radioactively.</p>',
        '<p>Because positive protons push one another apart electrically, neutrons help glue the nucleus together through the strong nuclear force. Too few or too many neutrons makes the nucleus unstable.</p>',
      ].join(''),
    },
    {
      title: 'Electrons set charge and chemistry',
      body: [
        '<p>In a neutral atom, the number of negative electrons matches the number of positive protons, so the charges cancel. If an atom gains or loses electrons, it becomes a charged <span class="term" data-def="An atom that has gained or lost electrons, leaving it with an overall positive or negative electric charge.">ion</span>. Losing an electron leaves a positive ion, like sodium in table salt; gaining one makes a negative ion, like chloride.</p>',
        '<p>For the first 18 elements, a simple picture works well: electrons fill layered <span class="term" data-def="Layers around a nucleus that hold set numbers of electrons, filling from the inside out.">shells</span> from the inside out. The first shell holds up to 2 electrons, the second up to 8, and the third up to 8.</p>',
        '<p>Only the outermost electrons meet neighbouring atoms, so they govern almost all chemical reactions. Elements with a full outer shell — helium (2), neon (2, 8) and argon (2, 8, 8) — barely react at all.</p>',
      ].join(''),
    },
    {
      title: 'Symbols and shorthand', deeper: true,
      body: [
        '<p>Chemists write the atomic number as <em>Z</em> (protons) and the mass number as <em>A</em> = <em>Z</em> + <em>N</em> (protons plus neutrons). Each proton carries a charge of +1, each neutron 0, and each electron −1.</p>',
        '<p>When an atom becomes an ion, its net charge is written as a superscript after the symbol: a sodium atom that loses one electron becomes Na<sup>+</sup>, and a chlorine atom that gains one becomes Cl<sup>−</sup>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>For a century after John Dalton’s atomic theory, atoms were thought to be indivisible. In 1897 J. J. Thomson studied glowing beams inside glass vacuum tubes and showed they were streams of negatively charged particles — electrons — chipped off atoms.</p>',
        '<p>In 1909 Hans Geiger and Ernest Marsden, working with Ernest Rutherford, fired fast positively charged alpha particles at sheets of metal. Almost all passed nearly straight through very thin gold foil. Yet from a thicker plate of platinum about one in 8 000 bounced back. In 1911 Rutherford concluded that the positive charge and mass must be concentrated in a tiny, dense core. Niels Bohr then proposed electron shells in 1913 to explain atomic light, and James Chadwick identified the uncharged neutron in 1932.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Build an atom” the nucleus is drawn tens of thousands of times too wide, or you would not see it. The shells are evenly spaced, smooth bowls; real ones differ in size from element to element and overlap. “Electrons as clouds” blurs each shell evenly in all directions. The real clouds, called orbitals, have lobes and rings.</p>',
        '<p>“Stable” here means a half-life of at least 10<sup>15</sup> years. An unstable nucleus only trembles in the lab. A real one sits still until, at a random moment, it changes. Many mixtures you can set, such as 80 protons without any neutrons, could not exist at all.</p>',
        '<p>“Metal in light” uses rounded measured values for clean, smooth surfaces and only six colours. “Shoe on a floor” replaces the messy surfaces of rubber and wood with two neat blocks of equal atoms, and uses one typical force law between them. Real surfaces touch only on a few high spots, so the pressure there is much higher than the average.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Table salt is made of positive sodium ions (one electron short) locked with negative chloride ions (one extra electron).',
    'Radiocarbon dating measures the slow decay of unstable carbon-14 (6 protons, 8 neutrons) to find the age of ancient wood and bone.',
    'Neon signs glow without burning up because neon’s full outer shell of 8 electrons keeps it unreactive.',
    'Heavy water used in some nuclear reactors replaces ordinary hydrogen-1 with deuterium (hydrogen-2, carrying one neutron).',
  ],
  misconception: {
    wrong: 'Electrons orbit the nucleus on fixed circular tracks like tiny planets around the Sun.',
    right: 'Tracks are only a way of drawing. Real electrons occupy fuzzy, three-dimensional regions of probability called orbitals.',
  },
  relation: {
    formula: '<i>A</i> = <i>Z</i> + <i>N</i>',
    meaning: 'The mass number A equals the number of protons Z (which identifies the element) plus the number of neutrons N. Net charge equals Z minus the number of electrons.',
  },
  tryThis: [
    'Press “+ Proton” once. Carbon turns into nitrogen right away, and the atom becomes an ion with charge +1.',
    'Press “Carbon-14”. Two extra neutrons join the nucleus, and it starts to tremble: this version is unstable.',
    'Press “Sodium ion” and read its shells: 2, 8. Then set protons, neutrons and electrons to 10. That is neon, with the same full shells.',
    'Press “Gold”, then pull the Electrons slider down to 70. It is still gold. Move the Protons slider by one and it is not.',
    'Choose “Shoe on a floor” and raise the number of people to a million. The atoms move only a fifth closer together.',
  ],
  predict: {
    question: 'The atom on screen is carbon, with 6 protons. You add one more proton to its nucleus. What will the atom be?',
    options: [
      'A heavier kind of carbon',
      'A different element, nitrogen',
      'Still carbon, with a charge',
    ],
    answer: 1,
    check: 'Press “+ Proton” once and read the name above the atom.',
    explain: 'The number of protons alone decides the element. With 7 protons the atom is nitrogen. It still has 6 electrons, so it is also a +1 ion.',
  },
  quiz: [
    {
      q: 'Carbon-12 and carbon-14 are both carbon, yet carbon-14 is radioactive. What is different about them?',
      options: [
        'The number of neutrons in the nucleus',
        'The number of protons in the nucleus',
        'The number of electron shells',
      ],
      answer: 0,
      why: 'Both have 6 protons, which is what makes them carbon. Carbon-14 has 8 neutrons instead of 6, so it is heavier and its nucleus is unstable.',
    },
    {
      q: 'In table salt, each sodium atom carries a positive charge. How did it get that charge?',
      options: [
        'It gained an extra proton',
        'It lost one of its electrons',
        'It lost one of its neutrons',
      ],
      answer: 1,
      why: 'Losing a negative electron leaves one more proton than electrons, so the sodium becomes a positive ion. Its protons, and so its element, stay the same.',
    },
    {
      q: 'The neon gas inside a glowing sign does not react with the glass or metal around it. Why not?',
      options: [
        'Neon is a gas, and gases do not react',
        'Neon atoms carry no electric charge',
        'Neon has a full outer shell of electrons',
      ],
      answer: 2,
      why: 'Only the outer electrons take part in reactions. Neon’s shells hold 2 and 8 electrons, both full, so it barely gains, loses or shares electrons.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 2.2: Evolution of Atomic Theory', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/2-2-evolution-of-atomic-theory' },
    { title: 'Chemistry 2e, section 2.3: Atomic Structure and Symbolism', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism' },
    { title: 'University Physics Volume 3, section 8.4: The Exclusion Principle and the Periodic Table', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-4-the-exclusion-principle-and-the-periodic-table' },
    { title: 'Nobel Prize in Physics 1922 — Niels Bohr', url: 'https://www.nobelprize.org/prizes/physics/1922/bohr/facts/' },
    { title: 'PubChem Periodic Table of Elements', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/' },
  ],
};
