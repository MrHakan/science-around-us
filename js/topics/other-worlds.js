export default {
  id: 'other-worlds',
  title: 'Other worlds: Venus, Mars and the giants',
  field: 'earth',
  simple: [
    'Planets and moons grew from the same cloud, but size, distance from the Sun and air made each of them different.',
    'Thick air can turn a planet into an oven. Thin air lets water boil or freeze away.',
    'The giants far out have no ground to stand on, but they have rings and icy moons full of surprises.',
  ],
  sections: [
    {
      title: 'Three rocky neighbours',
      body: [
        '<p>Venus, Earth and Mars are made of the same kinds of rock. They began in a similar way, with hot ground, volcanoes and steam. Today one is an oven, one has oceans, and one is a frozen desert. Two things made most of the difference: how large the planet is, and how much sunlight it gets.</p>',
        '<p>A large planet pulls strongly enough to hold on to its <span class="term" data-def="The layer of gas around a planet, held by its gravity.">atmosphere</span>. It also stays hot inside for longer. A small one cools down, and its air slowly gets lost in space.</p>',
      ].join(''),
    },
    {
      title: 'Venus: too much blanket',
      body: [
        '<p>Venus is almost a twin of the Earth in size. But its ground is 464 °C hot. The reason is its air, which is almost pure carbon dioxide and presses 91 times harder than ours. This gas lets visible light through but swallows heat. That is the <span class="term" data-def="Some gases in the air let sunlight in but hold back part of the heat on its way out.">greenhouse effect</span>, here at full strength.</p>',
        '<p>Surprisingly, the ground of Venus gets little sun. White clouds throw back three quarters of the light. It is not the amount of sunlight that makes it so hot, but how badly the heat gets out.</p>',
      ].join(''),
    },
    {
      title: 'Mars: a river without water',
      body: [
        '<p>Mars has dry valleys with side valleys, like rivers seen from a plane. In Jezero crater one of them ends in a <span class="term" data-def="Land that a river builds from sand and mud where it flows into a lake or a sea.">delta</span>. A rover landed there in 2021 and found layers of mud and round pebbles. So water ran here for a long time, more than three and a half billion years ago.</p>',
        '<p>Then the air grew thin. Mars is only half as wide as the Earth and pulls weakly, so most of its air escaped into space. How much its lost magnetic shield mattered is still debated. Today there is ice at the poles and in the ground, but no lake could last.</p>',
      ].join(''),
    },
    {
      title: 'Giants, rings and moons of ice',
      body: [
        '<p>Jupiter and Saturn are balls of hydrogen and helium. If you dropped into them, you would find thicker and thicker gas, but no ground. All four giants have rings. Those of Saturn are the brightest, because they are made of clean ice. Each piece is a tiny moon on its own path.</p>',
        '<p>Their larger moons are worlds of their own. Europa hides an ocean of salt water under its ice. Titan has thick air, rain and lakes, but the liquid is <span class="term" data-def="The main part of natural gas. It becomes a liquid at about 160 degrees below zero.">methane</span>. You could walk there without a pressure suit, though not without very warm clothes and something to breathe.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Until the late 1950s many people imagined swamps under the clouds of Venus. Then radio telescopes picked up far more heat than expected, and later the Soviet Venera landers measured it on the spot. Venera 13 worked for 127 minutes in 1982.</p>',
        '<p>In 1859 James Clerk Maxwell proved with mathematics that the rings of Saturn can be neither solid nor liquid. In 1895 James Keeler measured their speeds from the colours of their light: the inner parts move faster, as single pieces must. From 2004 to 2017 the probe Cassini circled Saturn. At the end it flew between the rings and the planet, which made it possible to weigh the rings: about two fifths of the mass of the small moon Mimas. In 2005 its lander Huygens stood on Titan, among round pebbles of ice.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Stand on another world” gravity and falling times are real, but the landscapes are invented from the pictures of probes. Nobody could stand on Venus, whatever the suit. The sizes of the Sun and Jupiter in the sky are roughly right, a little enlarged.</p>',
        '<p>In “Mercury and Venus” the air is treated as one even, grey blanket. Its thickness is set so that today’s value gives the measured 464 °C. Real gases swallow some colours of heat and let others pass, and currents carry heat as well. The red dots get through far more easily than real heat does. The clouds stay as they are when the gas is taken away.</p>',
        '<p>In “A river on Mars” heights are stretched, and one lake stands for a longer story with floods and dry times. In “Saturn’s rings” only about a thousand of countless pieces are drawn. The pieces close by drift hundreds of times too fast, or you would see no movement. The moon that breaks up has no gravity of its own from that moment on.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The bright “evening star” is Venus. Its white clouds make it shine, the same clouds that hide the oven below.',
    'Mars looks reddish even without a telescope, because its dust is full of rust.',
    'Saturn’s rings show in a small telescope. Every 15 years they seem to vanish for a few days, when we look at their edge.',
    'A muddy river running into a lake builds the same fan on Earth as the one in Jezero crater.',
  ],
  misconception: {
    wrong: 'The nearer a planet is to the Sun, the hotter it is.',
    right: 'Distance is only one part. Venus is hotter than Mercury although it gets little more than a quarter of the sunlight, because its thick air holds the heat back.',
  },
  relation: {
    formula: '<i>T</i><sup>4</sup> = <i>T</i><sub>0</sub><sup>4</sup> (1 + ¾ <i>D</i>)',
    meaning: 'T is the temperature of the ground, T<sub>0</sub> the temperature it would have without a greenhouse effect (both in kelvin), and D the thickness of the blanket for heat. For Venus D is about 140, for the Earth less than 1.',
  },
  tryThis: [
    'Choose “Europa” and press “Drop a stone”. Compare it with the pale stone that falls as on the Earth.',
    'Go through all five worlds and read “In numbers”. Where would you feel lightest?',
    'Choose “Mercury and Venus” and switch on “Night”. One thermometer falls, the other does not move.',
    'Choose “A river on Mars” and press “Let the river run”. Stop at 3.5 billion years and switch on “Cut the delta open”.',
    'Choose “Saturn’s rings”, press “Mark a line across the rings” and switch on “Turn like one solid plate”.',
  ],
  predict: {
    question: 'Venus loses all of its greenhouse gas but keeps its bright clouds. How warm would the ground become?',
    options: [
      'Still far above 100 °C, it is so near the Sun',
      'About as warm as on the Earth',
      'Colder than a freezer',
    ],
    answer: 2,
    check: 'Choose “Mercury and Venus” and drag “Greenhouse gas on Venus” down to 0.',
    explain: 'It drops to about −45 °C. The clouds throw back so much light that Venus takes in less sunshine than the Earth. Only the greenhouse gas makes it an oven.',
  },
  quiz: [
    {
      q: 'You find a rock on Mars that is full of round, smooth pebbles. What do they tell you?',
      options: [
        'Water rolled them along for a long time',
        'They fell from the sky as melted drops',
        'Strong storms polished them in place',
      ],
      answer: 0,
      why: 'Stones lose their corners when they are rolled and knocked together in flowing water. Wind on Mars moves dust and sand, but its thin air cannot roll pebbles.',
    },
    {
      q: 'Why does the ground of Mercury get so cold at night although the planet is close to the Sun?',
      options: [
        'Mercury is too small to become warm',
        'It has no air that could hold the heat',
        'Its nights are colder because space is colder there',
      ],
      answer: 1,
      why: 'Without air, the bare rock sends its heat straight out into space. A night on Mercury also lasts almost three months, so there is plenty of time to cool down.',
    },
    {
      q: 'What would happen if you tried to stand on Jupiter?',
      options: [
        'You would stand on ice under the clouds',
        'You would float on top like on a cushion',
        'You would sink into thicker and thicker gas',
      ],
      answer: 2,
      why: 'Jupiter has no solid surface under its clouds. The gas gets denser and hotter with depth, and no ship or person could survive the pressure.',
    },
  ],
  sources: [
    { title: 'Astronomy 2e, section 10.3: The Massive Atmosphere of Venus', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/10-3-the-massive-atmosphere-of-venus' },
    { title: 'Astronomy 2e, section 12.5: Planetary Rings (and Enceladus)', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/12-5-planetary-rings-and-enceladus' },
    { title: 'Perseverance rover reveals an ancient delta-lake system and flood deposits at Jezero crater, Mars', by: 'N. Mangold et al.', year: 2021, url: 'https://doi.org/10.1126/science.abl4051' },
    { title: 'Planetary Fact Sheet – Metric', by: 'NASA', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
    { title: 'Measurement and implications of Saturn’s gravity field and ring mass', by: 'L. Iess et al.', year: 2019, url: 'https://doi.org/10.1126/science.aat2965' },
  ],
};
