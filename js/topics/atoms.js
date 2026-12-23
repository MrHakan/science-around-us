export default {
  id: 'atoms',
  title: 'Everything is made of atoms',
  field: 'physics',
  simple: [
    'Everything around you — air, water, rock and your own body — is made of tiny particles called atoms.',
    'Atoms pull on each other when they are close, push apart when squeezed together, and never stop jiggling.',
    'How fast they jiggle is what we feel as temperature. It decides whether something is a solid, a liquid or a gas.',
  ],
  sections: [
    {
      title: 'Tiny particles that never stop moving',
      body: [
        '<p>The physicist Richard Feynman once asked his students to imagine that all of science was about to be lost, and only one sentence could be saved. He chose this one: <em>all things are made of atoms — little particles that move around in perpetual motion, attracting each other when they are a little distance apart, but repelling upon being squeezed into one another.</em></p>',
        '<p>That sentence explains a lot. Atoms attract each other, so matter holds together. They repel when pushed too close, so your hand does not sink into a table. And they never stop moving.</p>',
        '<p>Often atoms are joined in small groups called <span class="term" data-def="A group of atoms held together. A water molecule is two hydrogen atoms joined to one oxygen atom.">molecules</span>. A water molecule, for example, is one oxygen atom with two hydrogen atoms. On this page, “particles” means atoms or molecules.</p>',
        '<p>The lab above is that sentence turned into a program. It has 160 particles, one rule for how they push and pull, and a dial for how fast they move.</p>',
      ].join(''),
    },
    {
      title: 'How small is small?',
      body: [
        '<p>Atoms are far too small to see, even with an ordinary microscope. A single atom is about a ten-millionth of a millimetre across. A human hair is several hundred thousand atoms wide.</p>',
        '<p>A single drop of water holds about 1 700 000 000 000 000 000 000 water molecules. That is more than the number of grains of sand on all the beaches on Earth, by most estimates.</p>',
        '<p>Because atoms are so small and so many, everyday things look smooth and solid. In fact they are made of countless separate particles.</p>',
      ].join(''),
    },
    {
      title: 'Temperature is motion',
      body: [
        '<p><span class="term" data-def="A measure of how fast, on average, the particles in something are moving.">Temperature</span> tells you how fast the particles in something are moving, on average. The molecules in the air around you fly at about 500 metres per second. They bump into each other billions of times every second.</p>',
        '<p>Heat something and its particles move faster. Cool it and they slow down. At the coldest possible temperature, called <span class="term" data-def="The lowest possible temperature, −273.15 °C, where particles move as little as nature allows.">absolute zero</span> (−273.15 °C), they would almost stop.</p>',
        '<p>This one idea explains many everyday things. A bike tyre gets firmer on a hot day, because faster molecules hit its walls harder. A smell spreads across a room, because the molecules drift and bounce through the air. Sugar dissolves faster in hot tea than in cold.</p>',
      ].join(''),
    },
    {
      title: 'Solid, liquid, gas: a tug of war',
      body: [
        '<p>Whether something is a solid, a liquid or a gas is a tug of war. On one side, attraction pulls the particles together. On the other side, their motion shakes them apart.</p>',
        '<ul> <li><strong>Solid</strong> — attraction wins. Particles stay in fixed places and only wobble. Often they line up in a neat repeating pattern called a <span class="term" data-def="A solid whose particles sit in a regular, repeating pattern, like salt or ice.">crystal</span>.</li> <li><strong>Liquid</strong> — a draw. Particles still touch, but they can slide past each other. A liquid keeps its volume but takes the shape of its container.</li> <li><strong>Gas</strong> — motion wins. Particles fly freely and spread out to fill any space.</li> </ul>',
        '<p>While ice melts, it stays at 0 °C, even though you keep heating it. The energy goes into pulling the particles out of the crystal, not into making them faster. The same thing explains why sweating cools you: when water <span class="term" data-def="Changes from a liquid into a gas.">evaporates</span> from your skin, the fastest molecules escape and carry energy away.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Atoms were an idea for over two thousand years before they were a fact. The turning point was <span class="term" data-def="The random jiggling of tiny grains floating in water or air, caused by molecules knocking into them.">Brownian motion</span>: tiny specks from inside pollen grains jitter randomly in water under a microscope. In 1905 Albert Einstein showed that the jitter is exactly what you would expect if invisible water molecules were constantly knocking the specks about, and predicted how far they should wander.</p>',
        '<p>Jean Perrin measured that wandering in 1908 and used it to count molecules. His numbers matched values found in completely different ways, and the remaining doubters gave in. Perrin won the 1926 Nobel Prize in Physics. Today, scanning tunnelling microscopes can image single atoms on a surface.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Heat it” a single idealised force stands in for all the ways atoms attract, gravity is exaggerated so that everything settles quickly, and 160 atoms do the work of 10<sup>20</sup>. Temperatures are in model units, not degrees. Even so, the mechanism is real: one rule for every atom gives a solid, a liquid and a gas.</p>',
        '<p>“Let a smell loose” shows only the smell and not the far more numerous air molecules it bumps into. In a real room, draughts carry a smell much faster than this slow drifting. In “Squeeze it”, 150 slow molecules stand in for a pump full of fast ones, so everything takes longer than in a real pump, the push as well as the cooling afterwards.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The smell of coffee reaches you across a room — molecules drifting and colliding their way through the air.',
    'A puddle dries up on a cool day: the fastest molecules escape from the surface one by one.',
    'Butter softens on a warm counter as its molecules shake loose from their neighbours.',
    'A balloon left in a cold car shrinks, then plumps up again when it warms.',
  ],
  misconception: {
    wrong: 'Things expand when heated because their atoms get bigger.',
    right: 'The atoms stay the same size. They move faster, so on average they sit a little farther apart.',
  },
  relation: {
    formula: '⟨½<i>mv</i>²⟩ = <sup>3</sup>⁄<sub>2</sub> <i>k</i><sub>B</sub><i>T</i>',
    meaning: 'For a gas, the average kinetic energy of a particle is proportional to the absolute temperature T. k<sub>B</sub> is Boltzmann’s constant, 1.38 × 10⁻²³ J/K.',
  },
  tryThis: [
    'Drag “Temperature” down to 0.1 and the atoms lock into a neat crystal. They still tremble.',
    'Raise it slowly past 0.5. The crystal melts into a puddle that still holds together. Past 1.2 the atoms fly free and fill the box.',
    'Switch on “Colour by speed”. Even in the solid, some atoms are always faster than others.',
    'Choose “Let a smell loose”, close the door and press “Start again”. Then open it, and count how long the first molecules need to reach the nose.',
    'Choose “Squeeze it” and push the handle down. Nobody lit a fire, yet the gas gets hot.',
  ],
  predict: {
    question: 'The atoms are packed into a solid. You turn the temperature right up. What happens to the atoms themselves?',
    options: [
      'They swell up and get bigger',
      'They move faster and spread out',
      'They break into smaller pieces',
    ],
    answer: 1,
    check: 'Press “Boil”, or drag the temperature past 1.2, and watch the size and the speed of the atoms.',
    explain: 'Every atom keeps exactly the same size. Heat only makes them move faster, so they shake loose from their neighbours and fill the box.',
  },
  quiz: [
    {
      q: 'A puddle dries up on a cool day, long before the water could ever boil. How is that possible?',
      options: [
        'The fastest molecules escape from the surface',
        'The Sun breaks the water into hydrogen and oxygen',
        'The ground soaks up all of the water',
      ],
      answer: 0,
      why: 'Speeds vary: even in cool water, a few molecules at the surface move fast enough to break free. That is evaporation, and it happens at any temperature.',
    },
    {
      q: 'You cool the air in a sealed bottle from 20 °C to 0 °C. What happens to its molecules?',
      options: [
        'They stop moving completely',
        'They shrink a little',
        'They move more slowly on average',
      ],
      answer: 2,
      why: 'Temperature measures how fast particles move. At 0 °C the air molecules still fly around at hundreds of metres per second, a little more slowly than before.',
    },
    {
      q: 'Why does a smell spread through a room even when the air seems perfectly still?',
      options: [
        'Your nose pulls the smell molecules toward it',
        'Moving air molecules bump the smell molecules along',
        'Smell molecules rise and then fall like dust',
      ],
      answer: 1,
      why: 'Air molecules are always moving and colliding. They knock the smell molecules in random directions, and over time this spreads them through the room.',
    },
  ],
  sources: [
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 1 — Atoms in Motion', url: 'https://www.feynmanlectures.caltech.edu/I_01.html' },
    { title: 'Chemistry 2e, section 10.1: Intermolecular Forces', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-1-intermolecular-forces' },
    { title: 'University Physics Volume 2, section 2.1: Molecular Model of an Ideal Gas', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/2-1-molecular-model-of-an-ideal-gas' },
    { title: 'What Brown saw and you can too', by: 'P. Pearle et al.', year: 2010, url: 'https://arxiv.org/abs/1008.0039' },
    { title: 'Nobel Prize in Physics 1926 — Jean Baptiste Perrin', url: 'https://www.nobelprize.org/prizes/physics/1926/perrin/facts/' },
  ],
};
