export default {
  id: 'star-distances',
  title: 'How far, how hot, how big: measuring stars',
  field: 'earth',
  simple: [
    'No one can travel to a star, but its light tells us how far, how hot and how big it is.',
    'A near star shifts a little against the far ones while the Earth goes round the Sun. The shift gives the distance.',
    'Colour gives the temperature: red stars are cooler, blue ones are hotter.',
  ],
  sections: [
    {
      title: 'Distance: look from two places',
      body: [
        '<p>Hold up a thumb and look at it with one eye, then with the other. It jumps in front of the wall. The nearer the thumb, the wider the jump. Your brain uses this all day to judge distances.</p>',
        '<p>For stars, astronomers use the path of the Earth. They photograph the same piece of sky in January and in July, from two places 300 million kilometres apart. A nearby star has moved a tiny bit in front of the far ones. Half of this shift is called its <span class="term" data-def="The small shift of a near star against far ones, because we look from different places on the Earth’s path.">parallax</span>.</p>',
        '<p>The angles are extremely small. For Proxima, the nearest star after the Sun, it is like the width of a coin seen from seven kilometres. Its light needs 4.2 years to reach us, so we say that it is 4.2 <span class="term" data-def="The distance that light travels in one year: about 9.5 million million kilometres.">light years</span> away.</p>',
      ].join(''),
    },
    {
      title: 'Brightness: light thins out',
      body: [
        '<p>Farther away, the shift becomes too small to measure. Then brightness helps. Light spreads out on its way. At twice the distance the same light covers four times the area, so each spot gets only a quarter.</p>',
        '<p>If two lamps are the same but one looks four times fainter, it is twice as far away. Astronomers look for stars whose true light is known, for example from the rhythm in which they pulse. Their faintness then shows the distance, even in other galaxies.</p>',
      ].join(''),
    },
    {
      title: 'Colour: the thermometer',
      body: [
        '<p>Iron in a fire first glows dark red, then orange, then yellow. Stars follow the same rule. Hot things give off light, and the hotter they are, the more blue is in it.</p>',
        '<p>Betelgeuse, with about 3,300 degrees, looks reddish. The Sun, with 5,500, is white. Rigel, with 12,000, looks bluish. No star is green to our eyes. A star that sends out most of its light as green also sends plenty of red and blue, and together that looks white.</p>',
      ].join(''),
    },
    {
      title: 'Size: put the two together',
      body: [
        '<p>A cool surface shines weakly, a hot one strongly. So a star that is cool but very bright must have a huge surface. That is a <span class="term" data-def="A star that has swollen up near the end of its life, cool on the outside but very bright.">giant</span>. One that is hot but faint must be tiny. That is a white dwarf, a star about as large as the Earth.</p>',
        '<p>If you sort stars by colour and brightness, most fall on one band. These are stars in the prime of their life, burning hydrogen in their core. On this band, mass decides everything. A star with ten times the mass of the Sun is thousands of times brighter, bluish, and burnt out after some 20 million years. A small red one lives longer than the universe is old.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The Greeks already knew that stars should shift if the Earth moves. As nobody saw it, many concluded that the Earth stands still. In fact the stars were only much farther away than anyone had dared to think. Friedrich Bessel measured the first parallax in 1838, for the star 61 Cygni: 0.31 seconds of arc, close to today’s value of 0.29.</p>',
        '<p>Henrietta Leavitt found in 1912 that certain pulsing stars, the Cepheids, are brighter the slower they pulse. That made them lamps of known strength. Around 1910 Ejnar Hertzsprung and Henry Norris Russell sorted stars by colour and brightness, independently of each other. The diagram bears both names. From 2014 to 2025 the space telescope Gaia measured the parallaxes of more than a billion stars.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Two places, one star” the star is drawn a hundred thousand times too near, or even more, and the shift in the scene is exaggerated. The angle in the readout and the oval in the telescope are to scale with each other. Real stars also move through space on their own, so in photographs the oval becomes a wavy line.</p>',
        '<p>In “Light thins out” no light is lost on the way. In space, dust swallows part of it, and astronomers must correct for that.</p>',
        '<p>In “Colour and heat” and “The shelf of stars” each star glows like an ideal hot body, and the colours are a little stronger than our eyes would see. Sizes on the shelf are worked out from colour and light. Betelgeuse and other giants change their brightness, and their values are uncertain by a third or more. The rule for new stars holds for stars in their prime only.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On a train, the fence beside the track rushes past, while the hills far away seem to come along. That is parallax too.',
    'Your two eyes see slightly different pictures. In a 3D cinema, glasses give each eye its own one.',
    'A bicycle lamp that lights up the road well at five metres hardly helps at twenty.',
    'Light bulbs are sold by colour temperature: 2,700 kelvin is warm and yellowish, 6,500 kelvin is cool and bluish.',
  ],
  misconception: {
    wrong: 'The brightest stars in the sky are the nearest ones.',
    right: 'Some are, like Sirius. But Rigel is a hundred times farther away and only looks bright because it shines like a hundred thousand Suns. Proxima, the nearest of all, is too faint for the naked eye.',
  },
  relation: {
    formula: '<i>d</i> = 3.26 ⁄ <i>p</i>  and  <i>F</i> = <i>L</i> ⁄ (4π<i>d</i><sup>2</sup>)',
    meaning: 'Left: the distance d in light years from the parallax p in seconds of arc. Right: the brightness F that we see from the true light L of a star and its distance d.',
  },
  tryThis: [
    'Choose “Your thumb” and move “Distance of the thumb” to 20 cm. The jump grows to about 18 degrees.',
    'Choose “A star” and go from Proxima to Rigel. The oval in the telescope shrinks until you see nothing.',
    'Choose “Light thins out” and pull the wall to 2 m. The same light now covers four tiles.',
    'Choose “Colour and heat” and press “3,000 K”, then “20,000 K”. Watch how the peak of the curve moves from heat to ultraviolet.',
    'Choose “The shelf of stars” and make “Mass of a new star” larger. It climbs up the band, turns blue, and its life gets short.',
  ],
  predict: {
    question: 'A lamp lights one tile of a wall. You move the wall three times as far away. How much light does each tile get now?',
    options: [
      'A third of the light',
      'A sixth of the light',
      'A ninth of the light',
    ],
    answer: 2,
    check: 'Choose “Light thins out”, set “Distance of the wall” to 3 m and count the tiles in the patch.',
    explain: 'The patch becomes three times as wide and three times as high. Nine tiles share the light that one had before.',
  },
  quiz: [
    {
      q: 'Two stars show the same colour, but one looks a hundred times fainter. Both are of the same kind. What do you conclude?',
      options: [
        'The faint one is a hundred times farther away',
        'The faint one is ten times farther away',
        'The faint one is much cooler',
      ],
      answer: 1,
      why: 'Same kind and same colour means the same true light. Brightness falls with the square of the distance, and ten times ten is a hundred.',
    },
    {
      q: 'A star is reddish and yet gives off more light than almost any other star. What must it be like?',
      options: [
        'Very large',
        'Very hot',
        'Very near to us',
      ],
      answer: 0,
      why: 'Reddish means cool, and each square metre of a cool surface shines weakly. To give off so much light, it needs an enormous surface.',
    },
    {
      q: 'Why do we not notice the parallax of stars with the naked eye?',
      options: [
        'The Earth moves too fast to notice it',
        'The stars move along with the Earth',
        'The stars are so far away that the angle is tiny',
      ],
      answer: 2,
      why: 'Even for the nearest star the angle is like a coin seen from seven kilometres. The eye can only make out angles about eighty times larger than that.',
    },
  ],
  sources: [
    { title: 'Astronomy 2e, section 19.2: Surveying the Stars', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/19-2-surveying-the-stars' },
    { title: 'Astronomy 2e, section 17.1: The Brightness of Stars', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/17-1-the-brightness-of-stars' },
    { title: 'Astronomy 2e, section 18.4: The H–R Diagram', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/18-4-the-h-r-diagram' },
    { title: 'The Gaia mission', by: 'Gaia Collaboration (T. Prusti et al.)', year: 2016, url: 'https://doi.org/10.1051/0004-6361/201629272' },
    { title: 'Last starlight for ground-breaking Gaia', by: 'ESA', year: 2025, url: 'https://www.esa.int/Science_Exploration/Space_Science/Gaia/Last_starlight_for_ground-breaking_Gaia' },
  ],
};
