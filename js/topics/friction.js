export default {
  id: 'friction',
  title: 'Friction and grip',
  field: 'physics',
  simple: [
    'Friction is the force between two surfaces that touch. It works against sliding, whichever way you push.',
    'Even smooth surfaces touch only at tiny high points. There their atoms come close and hold on to each other.',
    'Without friction you could not walk, brake, tie a knot or hold a cup. With too much of it, machines wear out.',
  ],
  sections: [
    {
      title: 'The force that waits',
      body: [
        '<p>Put a book on a table and push it gently with one finger. It does not move. Something pushes back exactly as hard as you do: <span class="term" data-def="The force between two touching surfaces that works against sliding.">friction</span>.</p>',
        '<p>Push harder, and friction gets stronger too. But it has a limit. Beyond that limit the book suddenly slides, and then it is easier to keep moving than it was to start. The friction of things at rest is called <span class="term" data-def="Friction between surfaces that do not slide yet. It grows with your push, up to a limit.">static friction</span>. The weaker friction of sliding things is called sliding friction.</p>',
        '<p>You use static friction with every step. Your foot pushes back against the ground, and friction pushes you forward. On ice the limit is very low, and your foot slides away.</p>',
      ].join(''),
    },
    {
      title: 'Surfaces are mountains',
      body: [
        '<p>To your finger a table feels smooth. Under a microscope it looks like a mountain range. When two such surfaces lie on each other, only the highest peaks meet. The area that really touches can be thousands of times smaller than the area you see.</p>',
        '<p>At these peaks the materials are squeezed very hard and their atoms come close together. Many of them stick to each other. To slide, you have to tear these little joints apart, again and again. That costs energy, and the surfaces get warm. Rub your hands and you can feel it.</p>',
        '<p>Press harder, and the peaks are flattened and more of them touch. So friction grows with the weight on top. The size of the surface matters much less. A brick is about as hard to push flat as on its edge.</p>',
      ].join(''),
    },
    {
      title: 'Taking friction away',
      body: [
        '<p>To make something slide easily, you keep the peaks apart. A film of oil does this in an engine, and a film of water does it on a wet floor. Such a layer is called a <span class="term" data-def="A substance such as oil that keeps two surfaces apart, so that they slide easily.">lubricant</span>.</p>',
        '<p>Ice brings its own. The outermost molecules of ice are only loosely held and move about, even in the cold. That is why ice is slippery, and why it is much less slippery at −50 °C.</p>',
        '<p>On a road you want the opposite. A film of water under a tyre can lift the whole car. Grooves in the rubber let the water escape, so that rubber and road can touch.</p>',
      ].join(''),
    },
    {
      title: 'Getting really close',
      body: [
        '<p>Why do two blocks of wood not stick together, if atoms attract each other? Because almost none of their atoms are close enough. The attraction between neutral atoms reaches only about a millionth of a millimetre.</p>',
        '<p>The gecko solves this with hairs that are extremely fine at the end. The tips bend into every small valley of the surface. Millions of them get close enough, and their tiny attractions add up. Engineers copy the idea to make tapes that stick without glue and can be used again and again.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Leonardo da Vinci pulled blocks over tables around 1500. He noted that friction grows with the weight and does not depend on the size of the area. His notebooks stayed unread. Guillaume Amontons found the same rules again in 1699, and Charles-Augustin de Coulomb studied them in detail in the 1780s.</p>',
        '<p>The rule about the area was a riddle until Philip Bowden and David Tabor explained it around 1940. The area that really touches is tiny, and it grows with the load. That is the area that counts.</p>',
        '<p>Michael Faraday suggested in 1859 that ice is covered by a thin liquid film. It took more than a century until instruments could look at the surface of ice and show how loose its molecules are. In 2000 Kellar Autumn and his colleagues measured the force of one single gecko hair.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Block on a plank” each pair of surfaces has two fixed friction numbers from a textbook table. Real values change with dirt, dampness, temperature and time. The bumps in the magnifier are drawn far too high, and far more of them touch than in reality.</p>',
        '<p>The ice shows a few hundred molecules in simple rows. Real ice is built of six-sided rings. The friction curve follows measurements with a steel ball on ice. Its rise close to zero degrees is an estimate, because it depends on the shape of the blade. The red arrow stops growing below about −70 °C. The warming by the sliding itself, which matters at skating speed, is not shown.</p>',
        '<p>The tyre uses one rule from aircraft tests for the speed at which water carries the wheel, and a rough estimate of how much water the grooves can take. Real tyres differ. A rough road also helps to drain the water.</p>',
        '<p>In “Gecko” all sizes in the closer views are sketches. The atoms are drawn as simple balls, and the clouds shift far more slowly than in nature.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'You can write with a pencil because friction rubs thin layers of graphite off onto the paper.',
    'Violin strings sing because the bow grips them and lets go, hundreds of times a second.',
    'A knot, a screw and a woven shirt all hold together only through friction.',
    'Dry hands open a jar more easily than soapy ones, because soap keeps skin and lid apart.',
  ],
  misconception: {
    wrong: 'Friction comes only from roughness, so the smoothest surfaces always slide best.',
    right: 'Very smooth, clean surfaces can stick strongly, because more of their atoms come close together. Polished metal can even weld itself together in space.',
  },
  relation: {
    formula: '<i>F</i><sub>max</sub> = <i>μ</i> · <i>N</i>',
    meaning: 'The most that friction can hold is a number μ, which depends on the two materials, times the force N that presses them together. On a slope the block slips when the tangent of the angle is larger than μ.',
  },
  tryThis: [
    'Press “Tilt until it slips”. Wood on wood holds up to about 27 degrees, then it slides and does not stop.',
    'Change “Weights on the block” from 1 to 4 and tilt again. More bumps touch, but the block slips at the same angle.',
    'Choose “Ice” and drag “Temperature of the ice” to −90 °C. The loose orange molecules disappear and friction rises more than thirty times.',
    'Choose “Tyre” and turn the view so that you look from below. Set “Depth of the grooves” to 0 and raise “Speed” until nothing touches.',
    'Choose “Gecko”, zoom to “Toe” and raise “Angle of the hairs” past 30 degrees. The toe rolls up and lets go.',
  ],
  predict: {
    question: 'A wooden block starts to slip when the plank is tilted to 27 degrees. You put four weights on it instead of one. When does it slip now?',
    options: [
      'Earlier, because it is pulled down harder',
      'At the same angle as before',
      'Later, because it is pressed on harder',
    ],
    answer: 1,
    check: 'Press “Tilt until it slips” with “Weights on the block” at 1, then at 4, and compare the angle.',
    explain: 'It slips at the same angle. The pull downhill is four times stronger, but the block is also pressed on four times harder, so friction can hold four times more.',
  },
  quiz: [
    {
      q: 'You try to push a heavy wardrobe. It does not move at all. What is friction doing?',
      options: [
        'Nothing, because friction acts only on moving things',
        'It pushes back harder than you push',
        'It pushes back exactly as hard as you push',
      ],
      answer: 2,
      why: 'If friction were stronger than your push, the wardrobe would move towards you. Static friction matches your push until it reaches its limit. Then the wardrobe slides.',
    },
    {
      q: 'Racing cars drive on smooth tyres when it is dry, but change to grooved tyres when it rains. Why?',
      options: [
        'Grooves let the water out from under the tyre',
        'Grooves make the rubber grip a dry road better',
        'Grooves cool the tyre down in the rain',
      ],
      answer: 0,
      why: 'On a dry road the full, smooth surface gives most contact. On a wet road the water must get away, or it lifts the tyre off the ground.',
    },
    {
      q: 'Why can a gecko cling to smooth glass, while your hand slides off?',
      options: [
        'Its feet make a sticky liquid that dries fast',
        'Its fine hairs bring far more atoms close to the glass',
        'Its toes work like small suction cups',
      ],
      answer: 1,
      why: 'Gecko feet are dry, and they hold even where there is no air to press on a suction cup. Skin is too stiff and bumpy to come that close to the glass everywhere.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 6.2: Friction', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/6-2-friction' },
    { title: 'Molecular probes reveal deviations from Amontons’ law in multi-asperity frictional contacts', by: 'B. Weber et al.', year: 2018, url: 'https://doi.org/10.1038/s41467-018-02981-y' },
    { title: 'Friction on Ice: How Temperature, Pressure, and Speed Control the Slipperiness of Ice', by: 'R. W. Liefferink et al.', year: 2021, url: 'https://doi.org/10.1103/PhysRevX.11.011025' },
    { title: 'Evidence for van der Waals adhesion in gecko setae', by: 'K. Autumn et al.', year: 2002, url: 'https://doi.org/10.1073/pnas.192252799' },
  ],
};
