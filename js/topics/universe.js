export default {
  id: 'universe',
  title: 'The expanding universe',
  field: 'earth',
  simple: [
    'Our Sun sits inside a vast island of stars called a galaxy, and billions of other galaxies fill the universe.',
    'Space itself is stretching, carrying distant galaxies away from each other — the farther away a galaxy is, the faster it moves.',
    'Running that expansion backward points to a hot, dense beginning about 13.8 billion years ago.',
  ],
  sections: [
    {
      title: 'Islands of stars',
      body: [
        '<p>On a very dark night, a pale band of light arches across the sky. That band is our home <span class="term" data-def="A huge collection of billions of stars, gas and dust held together by gravity.">galaxy</span>, the Milky Way, seen from the inside. It holds a few hundred billion stars and stretches about 100 000 light-years across.</p>',
        '<p>Our Milky Way is only one among billions of galaxies scattered through space. Our nearest large neighbour, the Andromeda galaxy, lies about 2.5 million light-years away.</p>',
        '<p>Because light takes time to travel, looking deep into space means looking back in time. When you see Andromeda, you see light that left its stars about 2.5 million years ago.</p>',
      ].join(''),
    },
    {
      title: 'Space itself is stretching',
      body: [
        '<p>Picture raisins mixed into a loaf of bread dough rising in a warm oven. As the dough swells, every raisin moves away from every other raisin. Two raisins twice as far apart move apart twice as fast, because there is twice as much rising dough between them.</p>',
        '<p>Distant galaxies move apart for the same reason. They are not flying like rockets through fixed empty space. Space itself is stretching between them.</p>',
        '<p>As light travels for millions of years through stretching space, its waves stretch too. Longer light waves shift toward the red end of the spectrum, an effect called <span class="term" data-def="The stretching of light waves toward longer, redder wavelengths as space expands.">redshift</span>. The farther away a galaxy is, the more its light stretches on the journey to our telescopes.</p>',
      ].join(''),
    },
    {
      title: 'No centre anywhere',
      body: [
        '<p>When people hear that distant galaxies are moving away from us in every direction, they often wonder whether Earth sits at the middle of the universe. It does not.</p>',
        '<p>Go back to the rising bread dough and imagine standing on any raisin near the edge. Every other raisin still moves away from you, and the farthest ones still recede the fastest.</p>',
        '<p>Click any galaxy in the lab above to move there. Every arrow flips to point straight away from your new home, and every dot still sits on the exact same straight line. Expansion looks identical from everywhere, with no centre.</p>',
      ].join(''),
    },
    {
      title: 'Back to a hot beginning',
      body: [
        '<p>Play a video of rising dough in reverse and the raisins crowd closer together. Run the expanding universe backward in time and all the matter we can see shrinks into a hot, dense early state about 13.8 billion years ago. Scientists call this beginning the <span class="term" data-def="The hot, dense early state from which the universe began expanding about 13.8 billion years ago.">Big Bang</span>.</p>',
        '<p>As that early universe expanded, it cooled down. Simple atoms of hydrogen and helium formed first, and over hundreds of millions of years gravity gathered them into the first stars and galaxies.</p>',
        '<p>A faint, chilled afterglow from that hot beginning still fills every direction in the sky today. Astronomers call it the <span class="term" data-def="Faint, cold microwave light left over from the hot early universe, filling the entire sky.">cosmic microwave background</span>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1927 Georges Lemaître proposed that the universe is expanding, and in 1929 Edwin Hubble published galaxy speeds and distances showing that recession speed rises in step with distance: <i>v</i> = <i>H</i><sub>0</sub><i>d</i>. Modern measurements put the expansion rate <i>H</i><sub>0</sub> near 70 kilometres per second per megaparsec, though different methods find slightly different values between about 67 and 73.</p>',
        '<p>Three strong lines of evidence support the Big Bang: the expansion itself; the cosmic microwave background discovered by Arno Penzias and Robert Wilson in 1965 (1978 Nobel Prize in Physics), now cooled to 2.7 kelvin; and the cosmic ratio of hydrogen to helium (about 3 to 1 by mass), which matches early-universe predictions.</p>',
        '<p>In 1998 astronomers studying distant exploding stars discovered that the expansion is actually speeding up (2011 Nobel Prize in Physics). The unknown cause driving this speedup is called <span class="term" data-def="The unknown cause behind the accelerating expansion of the universe.">dark energy</span>.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Growing space” follows the measured history of the expansion: gravity slowed it early on, and dark energy has been speeding it up over the last few billion years. But the galaxies are drawn far too large and spread out evenly. Real galaxies form a web of clusters and threads with great empty regions in between. They also needed time to form. For the first hundred million years or so there was only gas. The James Webb telescope has found bright galaxies from only about 300 million years after the start.</p>',
        '<p>The orange glow at the start is drawn much too late. In reality the gas turned clear after about 400,000 years, and its glow soon became invisible. That is far too early to show on this slider. The dim spots that follow stand for clumps of dark gas.</p>',
        '<p>“The dark sky” draws each star as a patch that you can see. In reality a distant star is an unimaginably small point. The scene also leaves out that stars burn out, and that expansion weakens their light. The map under the picture is not to scale.</p>',
        '<p>Gravity also binds nearby galaxies into groups and clusters. Our Milky Way and Andromeda are actually pulling toward each other right now; cosmic expansion wins out only over much larger distances between galaxy clusters.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Sunlight that reaches you now left the Sun about 8 minutes ago; light from distant galaxies shows them millions or billions of years in the past.',
    'Raisins in rising bread dough — or ink dots drawn on a stretched rubber band — obey the same distance-speed rule as expanding space.',
    'A small part of the faint radio noise picked up by sensitive microwave antennas comes from the cosmic microwave background.',
    'Because there is no centre to the expansion, observers in any distant galaxy would see the Milky Way rushing away from them.',
  ],
  misconception: {
    wrong: 'The Big Bang was an explosion at one point in empty space.',
    right: 'The Big Bang happened everywhere at once. Space itself is stretching between galaxies, so there is no central point.',
  },
  relation: {
    formula: '<i>v</i> = <i>H</i><sub>0</sub><i>d</i>',
    meaning: 'A distant galaxy’s recession speed v grows in step with its distance d. The expansion rate H₀ is about 70 km/s per megaparsec (about 3.26 million light-years).',
  },
  tryThis: [
    'Change “You stand on” to Galaxy A, or click any galaxy. All arrows now point away from your new place.',
    'Watch the graph while you switch galaxies. The dots still lie on one straight line.',
    'Press “Play from the start”. The same galaxies begin crowded together and drift apart.',
    'Switch on “Show a light wave” and drag “Age of the universe”. The wave gets longer and redder as space grows.',
    'Choose “The dark sky” and drag “Light has been travelling for” to the right. The gaps between the stars fill up.',
  ],
  predict: {
    question: 'From the Milky Way, all distant galaxies move away. You now jump to Galaxy A, far from here. Which way will the arrows on the other galaxies point?',
    options: [
      'Away from the Milky Way, as before',
      'Away from Galaxy A, your new place',
      'Toward Galaxy A, your new place',
    ],
    answer: 1,
    check: 'Set “You stand on” to Galaxy A, then look at the arrows and the graph.',
    explain: 'Every arrow flips to point away from your new home, and the dots stay on one straight line. Expansion looks the same from every galaxy, so there is no centre.',
  },
  quiz: [
    {
      q: 'You spot the Andromeda galaxy with binoculars on a dark night. What are you really seeing?',
      options: [
        'Andromeda exactly as it looks tonight',
        'Light that left it 2.5 million years ago',
        'Light that left it a few years ago',
      ],
      answer: 1,
      why: 'Andromeda is about 2.5 million light-years away, so its light has travelled for about 2.5 million years. You see the galaxy as it was back then.',
    },
    {
      q: 'Galaxy A is twice as far from us as galaxy B. How fast does A move away compared with B?',
      options: [
        'About twice as fast',
        'At the same speed',
        'More slowly, being farther',
      ],
      answer: 0,
      why: 'Twice the distance means twice as much stretching space in between, like raisins in rising dough. So galaxy A moves away about twice as fast.',
    },
    {
      q: 'Almost every distant galaxy is moving away from us. Does that put the Milky Way at the centre of the universe?',
      options: [
        'Yes, the Big Bang started right here',
        'Yes, since they all move away from us',
        'No, every galaxy sees the same thing',
      ],
      answer: 2,
      why: 'Space is stretching everywhere at once. From any galaxy, all the others move away and the farthest move fastest, so there is no centre.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 26.5 — The Expanding Universe', url: 'https://openstax.org/books/astronomy-2e/pages/26-5-the-expanding-universe' },
    { title: 'OpenStax Astronomy 2e, section 29.1 — The Age of the Universe', url: 'https://openstax.org/books/astronomy-2e/pages/29-1-the-age-of-the-universe' },
    { title: 'OpenStax Astronomy 2e, section 29.4 — The Cosmic Microwave Background', url: 'https://openstax.org/books/astronomy-2e/pages/29-4-the-cosmic-microwave-background' },
    { title: 'E. Di Valentino et al. (2021), In the Realm of the Hubble tension − a Review of Solutions', url: 'https://arxiv.org/abs/2103.01183' },
    { title: 'Nobel Prize in Physics 2011 — The Accelerating Universe', url: 'https://www.nobelprize.org/prizes/physics/2011/summary/' },
  ],
};
