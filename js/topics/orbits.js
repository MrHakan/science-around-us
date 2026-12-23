export default {
  id: 'orbits',
  title: 'Orbits: falling round and round',
  field: 'earth',
  simple: [
    'An orbit is a fall that never ends: something moves sideways so fast that it keeps missing the ground.',
    'The farther out it is, the weaker the pull, so a slower speed is enough and one round takes longer.',
    'Weather satellites, the Moon, the planets and every spacecraft on its way to Mars follow this one rule.',
  ],
  sections: [
    {
      title: 'Up there, things still fall',
      body: [
        '<p>Many people think that a satellite stays up because there is no gravity in space. That is not so. At 400 kilometres, where the space station flies, the Earth pulls almost as hard as on the ground: 89 percent. A satellite that stood still up there would drop like a stone.</p>',
        '<p>But it does not stand still. It races sideways at 7.7 kilometres per second. That is London to Paris in 45 seconds. While it falls a little, it also moves a long way on, and the round Earth curves away beneath it. If the two match, the satellite never gets any closer to the ground. We call such a path an <span class="term" data-def="The path of a body that keeps falling around a planet or a star without hitting it.">orbit</span>.</p>',
        '<p>No engine is needed for that. There is almost no air to slow the satellite down, so it keeps its speed.</p>',
      ].join(''),
    },
    {
      title: 'Too slow, right, too fast',
      body: [
        '<p>The launch speed decides the shape of the path. Too slow, and the satellite hits the ground. At one exact speed the path is a circle. A little faster, and it becomes an <span class="term" data-def="A stretched circle. The path of every planet has this shape.">ellipse</span>, an oval that leads far out and back again.</p>',
        '<p>Above a certain limit it never returns. This limit is the <span class="term" data-def="The speed that is just enough to leave a planet for good, without any further push.">escape speed</span>. It is 11.2 kilometres per second from the ground, more than ten times as fast as a rifle bullet.</p>',
      ].join(''),
    },
    {
      title: 'Higher means slower',
      body: [
        '<p>Farther out the pull is weaker. A lower speed is enough to stay up there, and the way round is longer. The space station needs 92 minutes for one round, a navigation satellite twelve hours, the Moon 27 days.</p>',
        '<p>At 35,786 kilometres one round takes exactly as long as one turn of the Earth. Seen from the ground, such a <span class="term" data-def="Staying above one place on the equator, because one round lasts as long as one turn of the Earth.">geostationary</span> satellite stands still in the sky. Television dishes point at one of these, so nobody has to turn them.</p>',
      ].join(''),
    },
    {
      title: 'Faster near the Sun',
      body: [
        '<p>Planets move by the same rules. The path of the Earth is a circle that is stretched a tiny bit. In early January we are five million kilometres closer to the Sun than in July. On the way in, the Sun pulls us forwards and we get faster. On the way out it holds us back.</p>',
        '<p>The rule behind it is easy to draw. A line from the Sun to the planet sweeps over equal areas in equal times. Near the Sun the slice is short and wide, far away it is long and thin.</p>',
      ].join(''),
    },
    {
      title: 'How to reach a moving planet',
      body: [
        '<p>A flight to Mars is also an orbit around the Sun. The spacecraft leaves the Earth a little faster than the Earth itself moves. Its path becomes an oval that just touches the path of Mars on the other side. The way takes about 259 days.</p>',
        '<p>Mars moves on in the meantime, so the aim must be ahead of it. The right day for departure comes back only every 26 months. Engineers call it the <span class="term" data-def="The days on which a spacecraft can leave and still meet its target.">launch window</span>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Tycho Brahe measured the position of Mars for years, without a telescope. Johannes Kepler tried to fit a circle to these numbers and failed by a tiny angle, about a quarter of the width of the full Moon. He took the difference seriously. In 1609 he published two rules: planets move on ellipses with the Sun in one focus, and the line to the Sun sweeps equal areas in equal times. The third rule followed in 1619: the square of the time for one round grows with the cube of the distance.</p>',
        '<p>Isaac Newton showed in 1687 that all three follow from one law, a pull that weakens with the square of the distance. Walter Hohmann worked out the cheapest way between two orbits in 1925, long before anything had flown into space.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “A satellite” the pull is that of a perfect ball, and there is no air. In reality the very thin air at 400 kilometres makes the space station sink slowly, and it has to be pushed up again from time to time. The satellite is drawn about 100,000 times too big. The model runs hundreds of times faster than reality, for the two higher orbits even thousands of times.</p>',
        '<p>In “The Earth’s year” the shape of the path is true, but Sun and Earth are drawn far too big, and the Earth turns too slowly. The dates of the seasons move with the calendar by a day or so.</p>',
        '<p>In “Flight to Mars” both planets move on circles in one plane. The real path of Mars is stretched and slightly tilted, so real flights take between six and ten months. The pull of the planets on the spacecraft is left out, and so are the small corrections on the way: the model counts a pass within four and a half million kilometres as an arrival.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Satellite dishes in one town all point the same way, at a satellite that circles in step with the turning Earth.',
    'The space station crosses the evening sky in a few minutes and is back about an hour and a half later.',
    'Your phone finds its position with satellites that go round the Earth twice a day.',
    'Spring and summer in the north last a week longer than autumn and winter. You can count it in any calendar.',
  ],
  misconception: {
    wrong: 'Satellites stay up because there is no gravity in space.',
    right: 'At the height of the space station gravity is almost as strong as here. Satellites fall all the time, but they move sideways so fast that they miss the ground.',
  },
  relation: {
    formula: '<i>v</i> = √(<i>GM</i>⁄<i>r</i>)  and  <i>T</i><sup>2</sup> ∝ <i>r</i><sup>3</sup>',
    meaning: 'The speed v for a circle of radius r around a body of mass M, and the time T for one round. G is the constant of gravity. Four times as far from the centre means half the speed and eight times the time.',
  },
  tryThis: [
    'Drag “Launch speed” down to 5. The satellite comes down after a short curve.',
    'Press “Speed for a circle”, then add half a kilometre per second. The circle turns into an oval, and the curve below shows how high it climbs.',
    'Find the escape speed at 400 km: raise “Launch speed” until the readout says that it never comes back.',
    'Choose “The Earth’s year” and stretch the path to 0.5. Both coloured slices change their shape but stay equally large.',
    'Choose “Flight to Mars”, move “Day of departure” by two months and press “Launch”. By how much do you miss?',
  ],
  predict: {
    question: 'A satellite flies on a circle at 400 km. A second one is to circle 50 times higher up. What speed does it need?',
    options: [
      'More speed, because it is so high',
      'Less speed, because the pull is weaker',
      'The same speed, or it would fall down',
    ],
    answer: 1,
    check: 'Set “Height above the ground” to 20,200 km, press “Speed for a circle” and read the speed.',
    explain: 'It needs only 3.9 instead of 7.7 kilometres per second. Far out the Earth pulls less, so a slower sideways movement is enough to keep missing it.',
  },
  quiz: [
    {
      q: 'A small tool slips out of an astronaut’s hand during a space walk. Where does it go?',
      options: [
        'It drops straight down to the Earth',
        'It stays on nearly the same orbit as the station',
        'It stops at once and is left behind',
      ],
      answer: 1,
      why: 'The tool already moves as fast as the station. It keeps falling round the Earth beside it. Only the thin air brings it lower, little by little, over the following months.',
    },
    {
      q: 'Why does a television dish on a balcony not have to follow its satellite across the sky?',
      options: [
        'The satellite hangs still because gravity ends there',
        'The satellite is too far away for its movement to show',
        'The satellite goes round once while the Earth turns once',
      ],
      answer: 2,
      why: 'At 35,786 kilometres one round takes about one day. The satellite moves at three kilometres per second, exactly in step with the ground beneath it.',
    },
    {
      q: 'Your team misses the launch window for Mars by half a year. What is the sensible plan?',
      options: [
        'Wait until the planets stand right again',
        'Launch anyway and steer harder on the way',
        'Launch when Mars is nearest to the Earth',
      ],
      answer: 0,
      why: 'The right position comes back after about 26 months. Steering cannot make up for more than a hundred million kilometres, and when Mars is nearest it is already too late to leave.',
    },
  ],
  sources: [
    { title: 'Astronomy 2e, section 3.5: Motions of Satellites and Spacecraft', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/3-5-motions-of-satellites-and-spacecraft' },
    { title: 'University Physics Volume 1, section 13.5: Kepler’s Laws of Planetary Motion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/13-5-keplers-laws-of-planetary-motion' },
    { title: 'Chapter 4: Trajectories (Basics of Space Flight)', by: 'NASA', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter4-1/' },
  ],
};
