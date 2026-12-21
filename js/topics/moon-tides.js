export default {
  id: 'moon-tides',
  title: 'The Moon: phases and tides',
  field: 'earth',
  simple: [
    'The Moon does not make its own light — half of it is always lit by the Sun, and its changing shape is how much of that lit half we see.',
    'The Moon’s gravity pulls harder on the near side of Earth than on the far side, stretching the oceans into two bulges.',
    'As Earth spins beneath those bulges, most coasts see two high tides and two low tides roughly every day.',
  ],
  sections: [
    {
      title: 'Why the Moon changes shape',
      body: [
        '<p>Watch the Moon over a month and it seems to grow from a thin sliver into a bright round disk, then shrink back to nothing. The Moon itself does not change shape, and no shadow is covering it.</p>',
        '<p>The Moon shines because sunlight bounces off its rocky surface. At every moment, half of the Moon faces the Sun and is bright, while the other half faces away in darkness. As the Moon orbits Earth, we view that sunlit half from different angles, creating its <span class="term" data-def="The repeating shapes of the sunlit part of the Moon seen from Earth over a month.">phases</span>.</p>',
        '<p>At new moon, the Moon sits between Earth and the Sun, so its dark side faces us. About two weeks later, at full moon, it sits on the far side of Earth, so we see the whole lit face. The full cycle takes about 29.5 days, and the Moon always keeps the same side turned toward Earth.</p>',
      ].join(''),
    },
    {
      title: 'Shadows make eclipses, not phases',
      body: [
        '<p>Many people guess that a crescent moon is Earth’s shadow falling across the Moon. That only happens during a lunar <span class="term" data-def="When one body blocks sunlight from another. In a lunar eclipse the Moon passes into Earth’s shadow; in a solar eclipse the Moon hides the Sun from part of Earth.">eclipse</span>, when the Moon turns dim and copper-red for a few hours.</p>',
        '<p>Eclipses do not happen every month because the Moon’s orbit is tilted by about 5 degrees compared with Earth’s path round the Sun. On most orbits the Moon passes slightly above or below Earth’s shadow, and its own shadow misses Earth.</p>',
      ].join(''),
    },
    {
      title: 'Why the sea rises and falls twice a day',
      body: [
        '<p>Spend a day at an ocean beach and the waterline will creep high up the sand, then pull far back, twice before the next morning. These steady rises and falls are the <span class="term" data-def="The regular rise and fall of ocean water caused by the uneven gravitational pull of the Moon and the Sun.">tides</span>.</p>',
        '<p>Gravity weakens with distance. The Moon pulls slightly harder on the ocean facing it than on Earth’s centre, drawing water into a bulge on the near side. It also pulls Earth’s centre slightly harder than the ocean on the far side, leaving a second bulge behind on the opposite side.</p>',
        '<p>Earth spins beneath these two bulges once a day. Because the Moon moves forward in its orbit while Earth turns, a coast passes under two high tides about every 24 hours and 50 minutes — roughly 12 hours and 25 minutes apart.</p>',
      ].join(''),
    },
    {
      title: 'Spring tides, neap tides and coastlines',
      body: [
        '<p>The Sun is vastly heavier than the Moon, yet it is far away, so its tidal pull on Earth is only about 46 percent as strong as the Moon’s. Even so, it makes a clear difference every two weeks.</p>',
        '<p>At new moon and full moon, the Sun, Earth and Moon line up. Their tidal pulls add together to produce extra-large <span class="term" data-def="Tides with the largest difference between high and low water, happening near new and full moon when Sun and Moon line up.">spring tides</span>. At first and third quarter, the Sun and Moon pull at right angles, partly cancelling each other to make smaller <span class="term" data-def="Tides with the smallest difference between high and low water, happening near quarter moons when Sun and Moon pull at right angles.">neap tides</span>.</p>',
        '<p>Coastline shape decides how big a tide actually gets. Funnel-shaped bays such as the Bay of Fundy in Canada can see water rise and fall by up to about 16 metres. Almost enclosed seas such as the Mediterranean see tides of only a few tens of centimetres along most coasts. In the Bosphorus the tide is just a few centimetres.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Sailors and coastal towns linked high tides to the Moon’s phases for thousands of years, long before anyone knew how gravity worked. In 1687 Isaac Newton used his law of universal gravitation to explain why there are two bulges rather than one: tides come from the difference in gravitational pull across Earth’s diameter, which drops off with the cube of distance.</p>',
        '<p>Astronomers also worked out why the phase cycle (about 29.5 days) is longer than the Moon’s true orbit around Earth (about 27.3 days). While the Moon goes once around Earth, Earth moves roughly a twelfth of the way around the Sun, so the Moon needs about two extra days to line up with the Sun again.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The diagram is not to scale: the real Moon sits about 30 Earth widths away, and the Sun is nearly 400 times farther still. Ocean tidal bulges are also hugely exaggerated — in the open ocean they are less than a metre high, not a thick ring around Earth. Real tides are delayed by friction and steered by continents and seabed depth, so high water rarely lines up directly under the Moon on a real coast.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Harbour boats rest on mud at low tide and float high beside the pier six hours later.',
    'A half-lit moon is easy to spot in the afternoon sky around first quarter, because it then sits a quarter of the way round the sky from the Sun.',
    'Coastal flood warnings are most common when a storm arrives during a spring high tide at new or full moon.',
    'Tide tables shift about 50 minutes later each day as the Moon advances along its orbit.',
  ],
  misconception: {
    wrong: 'The Moon’s phases happen because Earth’s shadow covers part of the Moon.',
    right: 'Half of the Moon is always lit by the Sun; phases are the changing fraction of that sunlit half we see from Earth. Earth’s shadow causes lunar eclipses, not monthly phases.',
  },
  relation: {
    formula: 'tidal stretch ∝ <sup><i>M</i></sup>⁄<sub><i>d</i><sup>3</sup></sub>',
    meaning: 'Tidal stretching grows with a body’s mass M and shrinks with the cube of its distance d. Because the Moon is so much closer than the Sun, its smaller mass still wins by more than two to one.',
  },
  tryThis: [
    'Drag the Moon around its orbit or move the Day slider and watch the “Seen from Earth” circle change phase.',
    'Click “New” or “Full” to line up Sun, Earth and Moon: watch the ocean bulge stretch into a big spring tide.',
    'Click “1st quarter” to put the Moon at right angles to the Sun: the Sun’s pull works against the Moon, making a small neap tide.',
    'Switch off “Show Sun’s tidal pull” to compare the combined ocean bulge with the Sun’s smaller dashed oval.',
  ],
  predict: {
    question: 'From Earth the Moon looks like a thin crescent. Seen from far above, how much of the Moon is lit by the Sun?',
    options: [
      'Just the crescent; Earth’s shadow covers the rest',
      'Half of it: the side that faces the Sun',
      'Almost none, as it sits between us and the Sun',
    ],
    answer: 1,
    check: 'Click “Reset” for a crescent at day 4.5, then compare the Moon in the top-down view with “Moon seen from Earth”.',
    explain: 'The top-down view always shows half the Moon lit, on the side facing the Sun. The phase is how much of that lit half faces Earth. Earth’s shadow plays no part.',
  },
  quiz: [
    {
      q: 'The Moon goes round Earth every month. Why is there not a lunar eclipse at every full moon?',
      options: [
        'The Moon’s tilted orbit usually carries it past Earth’s shadow',
        'Earth’s shadow is too short to reach the Moon most months',
        'Lunar eclipses only happen in winter, when nights are long',
      ],
      answer: 0,
      why: 'The Moon’s orbit is tilted by about 5 degrees compared with Earth’s path round the Sun. Most months, the full moon passes just above or below Earth’s shadow, so no eclipse happens.',
    },
    {
      q: 'On a coast with two tides a day, high tide comes at 8:00 in the morning. When is the next high tide?',
      options: [
        'At about 8:00 tomorrow morning',
        'At about 8:25 this evening',
        'At exactly 8:00 this evening',
      ],
      answer: 1,
      why: 'Earth spins beneath two tidal bulges, but the Moon moves on along its orbit meanwhile. So high tides come about 12 hours and 25 minutes apart, not exactly 12 hours.',
    },
    {
      q: 'Tides along a coast are biggest around new moon and full moon. Why?',
      options: [
        'The Moon is always closest to Earth at those times',
        'The Moon pulls harder when its face is fully lit',
        'The Sun and Moon line up, so their pulls add together',
      ],
      answer: 2,
      why: 'At new and full moon, the Sun, Earth and Moon line up. The Sun’s tidal pull, about 46 percent of the Moon’s, adds to it and makes spring tides. At quarter moons the pulls partly cancel.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 4.5 — Phases and Motions of the Moon', url: 'https://openstax.org/books/astronomy-2e/pages/4-5-phases-and-motions-of-the-moon' },
    { title: 'OpenStax Astronomy 2e, section 4.6 — Ocean Tides and the Moon', url: 'https://openstax.org/books/astronomy-2e/pages/4-6-ocean-tides-and-the-moon' },
    { title: 'NOAA — Tides and Water Levels Tutorial', url: 'https://oceanservice.noaa.gov/education/tutorial_tides/welcome.html' },
    { title: 'NASA Science — Moon Phases', url: 'https://science.nasa.gov/moon/moon-phases/' },
  ],
};
