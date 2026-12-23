export default {
  id: 'gravity',
  title: 'Gravity and orbits',
  field: 'physics',
  simple: [
    'Every piece of matter pulls on every other piece of matter. Bigger masses pull harder, and distance weakens the pull quickly.',
    'An orbit is not a place without gravity. A satellite falls toward Earth while moving sideways so fast that it keeps missing the ground.',
    'Gravity gives you your weight, keeps the Moon and satellites circling Earth, and pulls on the oceans to raise daily tides.',
  ],
  sections: [
    {
      title: 'One pull everywhere',
      body: [
        '<p>Drop a stone and it speeds up downward at about 9.8 metres per second squared. Look up at the Moon and it seems completely different, gliding across the sky without ever falling down. In fact, the stone and the Moon obey the exact same force: <span class="term" data-def="The force by which every piece of matter pulls on every other piece of matter.">gravity</span>.</p>',
        '<p>Every piece of matter pulls on every other piece of matter. More mass means a stronger pull. Greater distance weakens the pull quickly: double the distance between two centres, and the pull drops to a quarter.</p>',
        '<p>Near Earth’s surface, we call Earth’s pull <span class="term" data-def="The pull of gravity on an object, measured as a force in newtons.">weight</span>, a force measured in newtons. Your <span class="term" data-def="The amount of matter in an object, measured in kilograms. It stays the same anywhere in the universe.">mass</span> is the amount of matter in you, measured in kilograms. Your mass stays the same on Earth, on the Moon, or in deep space, even when your weight changes.</p>',
      ].join(''),
    },
    {
      title: 'An orbit is falling sideways',
      body: [
        '<p>Imagine a cannon on a very tall mountain, high above the air. Fire a cannonball slowly and it curves down and hits the ground. Fire it faster and it travels farther before landing, because Earth’s surface curves away beneath it.</p>',
        '<p>At an altitude of 400 kilometres, one special sideways speed is about 7.7 kilometres per second. At that speed, the cannonball’s downward curve matches the curve of the Earth. It keeps falling toward Earth’s centre, yet it keeps missing the ground.</p>',
        '<p>That endless sideways fall is an <span class="term" data-def="A curved path around a planet or star, kept going by falling sideways fast enough to miss the surface.">orbit</span>. The International Space Station circles Earth this way once every 92 minutes. Astronauts inside float not because gravity is gone, but because they and the station fall together.</p>',
        '<p>Fire faster still and the path stretches into a long oval. Reach Earth’s <span class="term" data-def="The lowest speed needed to break free of a planet’s gravity so you never fall back.">escape velocity</span> — about 11.2 kilometres per second from the surface, or about 10.9 kilometres per second from 400 kilometres up — and gravity can never pull the craft back.</p>',
      ].join(''),
    },
    {
      title: 'Gravity pulls the oceans too',
      body: [
        '<p>Because gravity weakens with distance, the Moon pulls slightly harder on the side of Earth facing it than on Earth’s centre. It also pulls slightly harder on Earth’s centre than on the far side.</p>',
        '<p>That small difference stretches the oceans along the Earth–Moon line. It creates two high-water bulges — one facing the Moon and one on the opposite side.</p>',
        '<p>As Earth spins once a day beneath those bulges, most coastlines see two high tides and two low tides roughly every 24 hours and 50 minutes. The Sun adds a smaller tidal stretch of its own. At full and new moon, it lines up with the Moon to create extra-high spring tides.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Isaac Newton made the leap that a falling stone and the orbiting Moon obey the same force, and pictured the mountain cannon to explain orbits. In 1687 he showed in his <em>Principia</em> that an inverse-square law of gravity reproduces Johannes Kepler’s three laws of planetary motion, which Kepler had worked out from Tycho Brahe’s decades of naked-eye observations. Yet Newton did not know the strength of the gravitational constant <i>G</i>, because everyday objects pull on each other far too weakly to notice.</p>',
        '<p>In 1798 Henry Cavendish hung two small lead balls on a delicate torsion wire beside two heavy lead spheres and measured the tiny twist caused by their mutual pull. That experiment weighed the Earth and pinned down <i>G</i>. In 1846 astronomers even predicted the position of the unseen planet Neptune from small gravitational tugs on Uranus before pointing a telescope and finding it there.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab treats Earth as a smooth, non-rotating sphere with no air, so the cannonball never burns up or slows down. Real low-Earth satellites still brush thin outer air and need occasional boosts. The pulls of the Sun and the other planets are left out, and so are the tiny corrections from Einstein’s general relativity. But the real mass and radius of Earth are used, so the speeds and times match reality.</p>',
        '<p>In the “Moon” scene, Earth and Moon are drawn six times too big, or you would hardly see them, and the orbit is a circle; the real one is slightly oval. In the drop test, the things are drawn about three times too big and fall at half speed. The red arrow of the feather is drawn much too long compared with that of the iron ball. In a real space station, a trace of air and other small effects leave a tiny push of about a millionth of normal weight.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Weighing groceries on a spring scale measures Earth’s gravitational pull on their mass.',
    'Ocean tides rise and fall twice a day because the Moon pulls slightly harder on the near side of Earth than on the far side.',
    'GPS and weather satellites stay up without burning fuel because they fall sideways fast enough to keep missing Earth.',
    'An astronaut floating inside a space station is not free of gravity — both astronaut and station are falling together at the same rate.',
  ],
  misconception: {
    wrong: 'Astronauts float on the International Space Station because there is no gravity in space.',
    right: 'At the station’s 400 km altitude, Earth’s gravity is still about 89 % as strong as on the ground. Astronauts float because they and the station are falling together around Earth.',
  },
  relation: {
    formula: '<i>F</i> = <i>G</i> <sup><i>m</i><sub>1</sub><i>m</i><sub>2</sub></sup>⁄<sub><i>r</i><sup>2</sup></sub>',
    meaning: 'The gravitational pull F between two masses m₁ and m₂ separated by centre-to-centre distance r. G is Newton’s gravitational constant, 6.67 × 10⁻¹¹ N·m²/kg².',
  },
  tryThis: [
    'Press “Space station speed”. The orbit closes in about 92 minutes, and gravity up there still has 89 % of its ground value.',
    'Bring “Launch speed” down to 6 km/s, then to 3. The ball now hits the ground, and the slower one lands closer.',
    'Drag “Launch speed” past 10.9 km/s. The path opens up and never loops back.',
    'Set “Show” to “Moon” and switch off “The Earth pulls”. The Moon leaves in a straight line.',
    'Press “Cut the lift rope” and watch the scale. Then set “Cabin” to “Space station” and compare.',
  ],
  predict: {
    question: 'The cannonball circles Earth 400 km up, the height where astronauts float inside the space station. How strong is gravity up there?',
    options: [
      'Zero, which is why astronauts float',
      'About half as strong as on the ground',
      'Almost as strong as on the ground',
    ],
    answer: 2,
    check: 'Press “Space station speed” and read “Pull of gravity”.',
    explain: 'It reads about 8.7 m/s², 89 % of its strength on the ground. The cannonball stays up only because it moves sideways fast enough to keep missing Earth.',
  },
  quiz: [
    {
      q: 'You take a 2 kg bag of rice to the Moon. What happens to it there?',
      options: [
        'Its mass stays 2 kg, but its weight changes',
        'Its mass and its weight both stay the same',
        'Its mass and its weight both get smaller',
      ],
      answer: 0,
      why: 'Mass is the amount of matter, so the rice still holds 2 kg anywhere. Weight is the pull of gravity on that mass, and the Moon pulls more weakly than Earth.',
    },
    {
      q: 'GPS satellites circle Earth for years. They fire small thrusters only now and then, to correct their place. What keeps them up the rest of the time?',
      options: [
        'They are too high for Earth’s gravity to reach',
        'They fall sideways fast enough to keep missing Earth',
        'Thin air up there holds them up like a balloon',
      ],
      answer: 1,
      why: 'Gravity still pulls on them. They are falling all the time, but they move sideways so fast that Earth’s surface keeps curving away beneath them.',
    },
    {
      q: 'A seaside town has a high tide one morning. About how many high tides does it get each day?',
      options: [
        'One, when the Moon is overhead',
        'One, when the Sun is highest in the sky',
        'Two, from water bulges on opposite sides of Earth',
      ],
      answer: 2,
      why: 'The Moon stretches the oceans into two bulges, one facing it and one on the far side. Earth spins under both, so most coasts get two high tides about every 24 hours 50 minutes.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 13.1: Newton’s Law of Universal Gravitation', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/13-1-newtons-law-of-universal-gravitation' },
    { title: 'University Physics Volume 1, section 13.6: Tidal Forces', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/13-6-tidal-forces' },
    { title: 'University Physics Volume 1, section 13.4: Satellite Orbits and Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/13-4-satellite-orbits-and-energy' },
  ],
};
