export default {
  id: 'atmosphere',
  title: 'The air above us',
  field: 'earth',
  simple: [
    'We live at the bottom of an ocean of air. It has weight, and that weight presses on everything.',
    'The higher you climb, the less air is left above you. So the air gets thinner and its push gets weaker.',
    'The ground heats the air from below, so high places are cold, although they are a little nearer the Sun.',
  ],
  sections: [
    {
      title: 'At the bottom of an ocean of air',
      body: [
        '<p>Air seems like nothing, but it is stuff made of molecules, and it has weight. The air in an ordinary living room weighs about as much as a grown person. All the air above one square metre of ground weighs about ten tonnes, as much as two elephants.</p>',
        '<p>That weight presses on everything down here. The push is called <span class="term" data-def="The push of the air on every surface it touches. It comes from the weight of all the air above.">air pressure</span>. We do not notice it, because it comes from all sides and our bodies push back equally hard.</p>',
        '<p>The whole layer of air round the Earth is called the <span class="term" data-def="The layer of gas that surrounds a planet and is held by its gravity.">atmosphere</span>. Gravity holds it in place. About four fifths of it is nitrogen and one fifth is oxygen.</p>',
      ].join(''),
    },
    {
      title: 'Thinner and thinner, without an edge',
      body: [
        '<p>Air can be squeezed. The lowest air carries the weight of everything above it, so it is packed most tightly. Higher up there is less weight on top, and the molecules sit farther apart.</p>',
        '<p>At a height of 5.5 km, half of all the air is already below you. Airliners fly at about 11 km, above more than three quarters of it. There is no edge where the air stops. It fades away, and at about 100 km people say that space begins.</p>',
        '<p>Compared with the Earth, this is a very thin skin. On a globe as big as a football, three quarters of the air would fit in a layer thinner than a thumbnail.</p>',
        '<p>The mix hardly changes on the way up. On top of Mount Everest one fifth of the air is still oxygen. But one breath holds only about a third as many molecules, and that is why climbers gasp.</p>',
      ].join(''),
    },
    {
      title: 'Why it gets colder as you climb',
      body: [
        '<p>Sunlight passes through clear air without warming it much. It warms the ground, and the ground warms the air that touches it. So the heating starts at the bottom.</p>',
        '<p>Warm air rises. As it rises, less air presses on it, and it swells. To swell it must push other air aside, and that uses up some of its warmth. On average the air gets about 6.5 °C colder with every kilometre.</p>',
        '<p>So a summer day with 25 °C in the valley can mean snow on a peak four kilometres higher.</p>',
      ].join(''),
    },
    {
      title: 'A warm layer high up',
      body: [
        '<p>At about 11 km the cooling stops. Here the <span class="term" data-def="The lowest layer of the air, about 11 km thick on average. Nearly all clouds and weather are in it.">troposphere</span> ends, the layer with nearly all the clouds and weather. Above it lies the <span class="term" data-def="The calm layer of air from about 11 to 50 km, which gets warmer with height because of its ozone.">stratosphere</span>, and there it gets warmer again as you go up.</p>',
        '<p>The reason is a gas called ozone. It takes up ultraviolet light from the Sun, which heats the air around it and protects us below. Warm air on top of cold air is a stable pile: nothing wants to rise. That is why storm clouds spread out flat when they reach this height.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1643 Evangelista Torricelli filled a glass tube with mercury and turned it upside down in a bowl. The mercury stayed up, about 76 cm high. He understood that the weight of the air outside was holding it. Five years later Blaise Pascal asked his brother-in-law Florin Périer to carry such a tube up the Puy de Dôme, a mountain in France. The mercury dropped by about 8 cm on the way up, so there really was less air above.</p>',
        '<p>For a long time people thought that the air gets colder all the way into space. Around 1900 Léon Teisserenc de Bort sent up more than 200 balloons with instruments, many of them at night so that sunlight could not disturb the thermometers. Above 11 km the cooling stopped. In 1902 he and Richard Assmann in Berlin both reported a new layer, the stratosphere.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Up to 50 km</strong> uses the “standard atmosphere”, an average for the middle latitudes. The real air changes with the season and the place: over the equator the weather layer reaches 16 km, near the poles only about 8. Ozone is far rarer than its dots suggest, at most about ten molecules in a million.</p>',
        '<p><strong>Mountain:</strong> the air round the mountain always cools by 6.5 °C for each kilometre, and cloud starts to form in the bubble at 1.4 km. On real days both vary, and on a still winter night the valley can even be colder than the slope.</p>',
        '<p><strong>Starlight:</strong> all the restless air sits in one layer, 10 km up. It is really spread over the whole height, much of it near the ground. The bending is drawn thousands of times too strong and the twinkling is slowed down. Colours, which make low stars flash red and blue, are left out.</p>',
        '<p><strong>On a plane:</strong> the temperature of the gas stays the same, and the packet stretches only as far as its shape allows. The cabin has the thinnest air the rules allow, as at 2,400 metres. On measured flights it was mostly denser, as at 1,500 to 2,000 metres, and some newer aircraft never go above 1,800.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Your ears pop in a fast lift or on a mountain road, because the pressure outside changes faster than inside.',
    'Water boils at about 90 °C at 3,000 metres, so potatoes take longer to cook in the mountains.',
    'A yoghurt pot bought in the valley has a bulging lid when you open it at the mountain hut.',
    'Footballs fly farther in Mexico City, 2,200 metres up, because the thinner air slows them less.',
  ],
  misconception: {
    wrong: 'Mountain tops have less oxygen in the air than the seaside, so the mix must be different.',
    right: 'The mix is the same: one fifth is oxygen everywhere. But the air is thinner, so each breath holds fewer molecules of everything.',
  },
  relation: {
    formula: '<i>P</i> ≈ <i>P</i><sub>0</sub> · ½<sup><i>h</i> / 5.5 km</sup>',
    meaning: 'The pressure P halves with about every 5.5 km of height h. P<sub>0</sub> is the pressure at sea level, about 1013 hectopascals. In the cold air above 11 km it halves a little faster, about every 4.5 km.',
  },
  tryThis: [
    'Press “Send it up”. The balloon swells as the air round it gets thinner. Watch the temperature fall, stop falling and rise again.',
    'Drag “Height” to 5.5 km and read “Air below you”. Half of all the air is already beneath the balloon.',
    'Choose “Mountain” and move “Climb to” slowly from 0 to 8.8 km. Compare the bubble with its ring, and count the dots in the two boxes.',
    'Choose “Starlight” and switch “Light from” between a star and a planet. The brightness curve jumps for one and stays nearly flat for the other.',
    'Choose “On a plane” and press “Close the bottle and land”. The cabin pressure rises on the way down, and the bottle gets dented.',
  ],
  predict: {
    question: 'A balloon with a thermometer rises from the ground to a height of 35 km. How does the temperature change on the way?',
    options: [
      'It gets colder all the way up',
      'It gets warmer all the way up',
      'It falls first and then rises again',
    ],
    answer: 2,
    check: 'In “Up to 50 km”, press “Send it up” and follow the red dot on the curve. Then drag “Height” to 50 km.',
    explain: 'It falls to about −57 °C at 11 km, stays there, and then climbs again. The ground heats the air from below, and ozone heats it from above. The coldest air lies in between.',
  },
  quiz: [
    {
      q: 'It is 20 °C at the lake. About how cold is it on a mountain top three kilometres above the lake?',
      options: [
        'About 0 °C',
        'About 17 °C',
        'About −30 °C',
      ],
      answer: 0,
      why: 'On average the air cools by about 6.5 °C with every kilometre. Three kilometres make almost 20 degrees.',
    },
    {
      q: 'You drink your water on a high mountain and close the empty bottle. Down at the sea it is dented. Why?',
      options: [
        'The cold on the mountain made the plastic soft',
        'Some of the air inside has leaked out',
        'The air at the sea presses harder on it',
      ],
      answer: 2,
      why: 'The bottle still holds thin mountain air. Down here the air outside is denser and pushes harder, so it squeezes the bottle until both sides match.',
    },
    {
      q: 'Why do climbers on the highest mountains often carry bottles of oxygen?',
      options: [
        'Oxygen is heavy, so it stays down in the valleys',
        'Each breath up there holds far fewer molecules',
        'Very cold air cannot get into the lungs',
      ],
      answer: 1,
      why: 'One fifth of the air is oxygen at every height we can climb to. But the air is so thin that a lungful holds only about a third as many molecules.',
    },
  ],
  sources: [
    { title: 'Earth’s Atmosphere: A Multi-layered Cake', by: 'NASA', year: 2019, url: 'https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/' },
    { title: 'OpenStax University Physics Vol. 1, ch. 14.1 — Fluids, Density, and Pressure', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-1-fluids-density-and-pressure' },
    { title: 'a most surprising discovery', by: 'G. Ohring', year: 1964, url: 'https://doi.org/10.1175/1520-0477-45.1.12' },
    { title: '100 Years of Progress in Understanding the Stratosphere and Mesosphere', by: 'M. P. Baldwin et al.', year: 2019, url: 'https://doi.org/10.1175/AMSMONOGRAPHS-D-19-0003.1' },
    { title: 'U.S. Standard Atmosphere, 1976', by: 'NOAA, NASA, US Air Force', year: 1976, url: 'https://ntrs.nasa.gov/citations/19770009539' },
  ],
};
