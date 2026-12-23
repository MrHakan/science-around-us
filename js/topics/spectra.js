export default {
  id: 'spectra',
  title: 'Spectra: fingerprints of light',
  field: 'physics',
  simple: [
    'Spread light out by colour, and you get its spectrum. It tells you what gave off the light.',
    'Every element glows only in certain colours, because its electrons can only jump between fixed levels.',
    'The same colours are missing from light that has passed through a cool gas. This is how we know what stars are made of.',
  ],
  sections: [
    {
      title: 'Light taken apart',
      body: [
        '<p>A glass prism turns white light into a band of colours. Such a band is called a <span class="term" data-def="Light spread out by colour, from violet to red and beyond.">spectrum</span>. A rainbow is one, painted by raindrops. Colour stands for the length of the light waves: violet waves are short, red ones are almost twice as long.</p>',
        '<p>Not every light has all colours. The Sun and an old light bulb have, or nearly so. Look at a neon sign through a prism, and you see only thin lines with darkness in between. Which lines they are depends on the gas in the lamp. If the gas is dense, as in most orange street lamps, the lines blur into broad bands.</p>',
      ].join(''),
    },
    {
      title: 'Why atoms choose their colours',
      body: [
        '<p>An electron in an atom can have only certain energies. We call them <span class="term" data-def="The fixed energies that an electron in an atom can have.">energy levels</span>. Think of a staircase: you can stand on a step, but not between two steps.</p>',
        '<p>Heat, electricity or light can lift the electron to a higher step. Soon it falls down again and gives off the difference as one portion of light. A tall step makes violet or invisible ultraviolet light, a small one red or infrared. As the steps are always the same, the colours are too.</p>',
        '<p>Each element has its own staircase, because each nucleus pulls on its electrons with a different strength. So each element has its own set of lines, like a fingerprint. Hydrogen, with a single electron, has the simplest one.</p>',
      ].join(''),
    },
    {
      title: 'Dark lines tell the same story',
      body: [
        '<p>The staircase also works upwards. Send light of all colours through a cool gas. The atoms take out just those portions that lift their electrons by a step. They soon give the light off again, but in all directions. In the beam that goes straight on, thin dark lines are left. This is called <span class="term" data-def="The taking up of light by matter; in a gas only certain colours are taken.">absorption</span>.</p>',
        '<p>Sunlight carries thousands of such lines, made by the outer gas of the Sun. They tell us which elements are there and how much there is of most of them. Helium hides, because this gas is too cool to bring out its lines. Its share is worked out from the way the Sun trembles. By weight the outer Sun is about three quarters hydrogen and one quarter helium. All other elements together make up less than two percent. Dark lines also tell us about stars whose light has travelled for billions of years.</p>',
      ].join(''),
    },
    {
      title: 'Colours in the sky',
      body: [
        '<p>Firework makers use the lines as paint. They mix metal salts into small lumps that burn at about 2,000 degrees. Strontium shines red, barium green, sodium yellow, and copper blue. Purple is a mixture of red and blue. Golden and white sparks work in another way. They are tiny pieces of solid metal, and hot solids glow in all colours at once.</p>',
        '<p>Laboratories use the same trick with more care. They heat a sample until it glows and read from the lines which metals are in drinking water, steel or paint.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The energy levels of hydrogen are <i>E</i><sub>n</sub> = −13.6 / <i>n</i>² electronvolts, with <i>n</i> = 1, 2, 3 … The zero is an electron that is just free. A jump from level <i>m</i> down to level <i>n</i> gives light with 1/<i>λ</i> = <i>R</i> · (1/<i>n</i>² − 1/<i>m</i>²) and <i>R</i> = 1.097 · 10<sup>7</sup> per metre.</p>',
        '<p>From 3 to 2: 1/<i>λ</i> = 1.097 · 10<sup>7</sup> · (1/4 − 1/9) = 1.524 · 10<sup>6</sup> per metre, so <i>λ</i> = 656 nanometres, a deep red. From 4 to 2 it is 486 nanometres, blue-green. All jumps down to level 1 are ultraviolet.</p>',
        '<p>One portion of light of the wavelength <i>λ</i> carries <i>E</i> = 1,240 / <i>λ</i> electronvolts, if <i>λ</i> is given in nanometres.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1814 the glassmaker Joseph Fraunhofer in Bavaria tested his prisms with sunlight and found hundreds of dark lines. He named the strongest with letters and used them to measure glass. Around 1860 Robert Bunsen and Gustav Kirchhoff in Heidelberg heated salts in a clean gas flame and noticed that every metal has its own bright lines, in the same places as some of Fraunhofer’s dark ones. With this method they soon discovered two new elements, caesium and rubidium.</p>',
        '<p>In 1868 a yellow line was seen at the edge of the Sun that fitted no known element. It was named helium, after the Greek word for the Sun, and found on Earth in 1895. Niels Bohr explained the lines of hydrogen in 1913 with fixed orbits. Cecilia Payne showed in 1925 that stars are mostly hydrogen.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The board shows about sixty of the many thousand lines of sunlight, at their true places but drawn a little too wide, and the darkness of the lines is simplified. Two groups in the red come from oxygen in our own air. A simple prism could never spread light so finely. Real instruments use fine gratings and several mirrors.</p>',
        '<p>The electron on its ring is Bohr’s old picture. It gives the right energies, but an electron does not really circle like a planet. It is spread out as a cloud. The distances of the rings grow as they should, with the square of the number. The colours of the flames come from the strongest lines and bands only, and a real firework also contains white and yellow light that makes them paler.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'When salty water boils over onto a gas flame, the flame turns yellow: that is sodium.',
    'Orange-yellow street lamps contain sodium vapour. In their light, a red car looks brown.',
    'Energy-saving lamps have a few bright lines instead of a full rainbow. The back of a CD shows them.',
    'Rovers on Mars vaporise bits of rock with a laser and read the elements from the flash.',
  ],
  misconception: {
    wrong: 'To know what a star is made of, we would need a piece of it.',
    right: 'Its light is enough. The lines in the spectrum show which elements are there, how many, how hot the gas is and even how fast the star moves.',
  },
  relation: {
    formula: '<sup>1</sup>/<sub><i>λ</i></sub> = <i>R</i> · ( <sup>1</sup>/<sub><i>n</i><sup>2</sup></sub> − <sup>1</sup>/<sub><i>m</i><sup>2</sup></sub> )',
    meaning: 'λ is the wavelength of the light, n the number of the inner level and m that of the outer level of a hydrogen atom. R is a fixed number, about 10.97 million per metre.',
  },
  tryThis: [
    'Under “Compare with glowing” choose sodium, then iron. Look for the dark twin of every bright line.',
    'Switch off “Cooler gas around the Sun”. All dark lines are gone.',
    'Choose “Hydrogen atom” and set the “Outer level” to 3, 4, 5 and 6. Four visible lines gather on the ruler, closer and closer together.',
    'Now set the “Inner level” to 1. The light jumps into the ultraviolet.',
    'Choose “Flame test” and click the dishes. Then choose “Firework” and press “Launch” to see the same colours in the sky.',
  ],
  predict: {
    question: 'An electron in hydrogen falls from level 3 to level 2 and gives off red light. What light comes from a fall from level 4 to level 2?',
    options: [
      'Deeper red, because the way is longer',
      'Blue-green light, with more energy',
      'The same red, because the atom is the same',
    ],
    answer: 1,
    check: 'Choose “Hydrogen atom” with the “Inner level” 2 and change the “Outer level” from 3 to 4.',
    explain: 'The fall is deeper, so more energy is set free. More energy means a shorter wave: 486 instead of 656 nanometres, which is blue-green.',
  },
  quiz: [
    {
      q: 'You see two street lamps, both yellow. One shows a full rainbow in a prism, the other a single yellow line. What does that tell you?',
      options: [
        'The second one is much further away',
        'The first one is broken',
        'The second one contains a glowing gas',
      ],
      answer: 2,
      why: 'A single line comes from atoms of a gas, here sodium, that jump between fixed levels. A full rainbow comes from something hot and solid or from a mix of phosphors.',
    },
    {
      q: 'Why are there dark lines in sunlight?',
      options: [
        'Atoms in the outer gas of the Sun take certain colours out',
        'The Sun does not make these colours at all',
        'Dust between the Sun and the Earth blocks them',
      ],
      answer: 0,
      why: 'The bright surface gives off all colours. On the way out, the light passes cooler gas, and each kind of atom takes just the portions that lift its electrons.',
    },
    {
      q: 'What makes a red firework red?',
      options: [
        'The stars are painted with red dye',
        'Strontium salt, whose electrons give off red light',
        'Red-hot paper that burns up in the air',
      ],
      answer: 1,
      why: 'A dye would burn at once. The heat lifts electrons in strontium compounds to higher levels, and their way back gives off a few red and orange colours only.',
    },
  ],
  sources: [
    { title: 'Astronomy 2e, section 5.5: Formation of Spectral Lines', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/5-5-formation-of-spectral-lines' },
    { title: 'University Physics Volume 3, section 6.4: Bohr’s Model of the Hydrogen Atom', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-4-bohrs-model-of-the-hydrogen-atom' },
    { title: 'Compendium solar spectrum formation', by: 'R. J. Rutten', year: 2021, url: 'https://arxiv.org/abs/2103.02369' },
    { title: 'The solar chemical composition', by: 'M. Asplund et al.', year: 2004, url: 'https://arxiv.org/abs/astro-ph/0410214' },
    { title: 'The Chemical Composition of the Sun', by: 'M. Bergemann, K. Lodders, H. Palme', year: 2025, url: 'https://arxiv.org/abs/2503.05402' },
  ],
};
