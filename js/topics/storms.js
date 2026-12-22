export default {
  id: 'storms',
  title: 'Hurricanes and spinning storms',
  field: 'earth',
  simple: [
    'A hurricane is a huge wheel of wind and cloud that draws its strength from warm sea water.',
    'Air streams towards the middle, where the pressure is low. Because the Earth turns, the air bends aside and circles.',
    'North of the equator these storms turn anticlockwise, south of it clockwise. Over land or cold water they die.',
  ],
  sections: [
    {
      title: 'One storm, three names',
      body: [
        '<p>On a satellite picture it looks calm: a white wheel with a hole in the middle. Below, the wind can tear off roofs. In the Atlantic such a storm is called a hurricane, near East Asia a typhoon, and around India and Australia a cyclone. It is the same thing everywhere.</p>',
        '<p>It counts as a hurricane when the wind blows at 119 km/h or more for a whole minute. The strongest pass 250 km/h. Most are 300 to 800 km wide, and they live for about a week.</p>',
        '<p>In the middle is the <span class="term" data-def="The calm, often clear centre of a hurricane, usually 30 to 60 km wide.">eye</span>, where the air is almost still. Round it stands the <span class="term" data-def="The ring of very tall cloud round the eye of a hurricane. Wind and rain are strongest there.">eyewall</span>, a ring of towering cloud with the worst wind and rain. People have gone outside when the eye passed over, thinking that the storm had ended. Half an hour later the other side of the ring hit them.</p>',
      ].join(''),
    },
    {
      title: 'An engine that runs on warm water',
      body: [
        '<p>A pot on the stove shows the first half of the engine: to turn water into vapour, you must put in a lot of heat. Warm sea water does this for the storm. The heat travels up with the vapour.</p>',
        '<p>High up it is cold, and the vapour turns back into drops. Now the heat comes out again. The air gets warmer and lighter, so it rises faster. More moist air is drawn in below to replace it. The storm feeds itself.</p>',
        '<p>For this the sea must be at least about 26 °C, and not only at the surface. That is why hurricanes come in late summer, when the sea is warmest. Over land the fuel is gone, and the wind falls to about a third within a day.</p>',
      ].join(''),
    },
    {
      title: 'Why the air goes round in circles',
      body: [
        '<p>Air always moves from high pressure to low pressure. In a small room it would run straight in. But a storm pulls in air from hundreds of kilometres away, and that takes a day or more. In that time the Earth turns under it.</p>',
        '<p>Seen from the ground, moving air therefore drifts to the right in the northern half of the world, and to the left in the southern half. This is the <span class="term" data-def="The sideways drift of moving air and water as seen from the turning Earth: to the right in the north, to the left in the south.">Coriolis effect</span>. The air misses the middle, passes it on one side and starts to circle.</p>',
        '<p>Then a second thing happens. A skater who pulls in both arms spins faster. Air that comes closer to the middle speeds up in the same way. A lazy drift 500 km out becomes a roaring wind near the eye.</p>',
      ].join(''),
    },
    {
      title: 'Big and slow, small and fast',
      body: [
        '<p>The turning of the Earth is gentle: one turn a day. It only matters for things that are large and take long, such as storms, ocean currents and the winds of the whole planet.</p>',
        '<p>Water in a washbasin is gone in half a minute. The Earth has no time to act on it, so the water goes round the way it was already swirling. Tornadoes are in between. Most are only some tens to hundreds of metres wide, and they get their spin from the thundercloud above them.</p>',
      ].join(''),
    },
    {
      title: 'What does the damage',
      body: [
        '<p>Wind is not the greatest killer. Water is. The storm pushes the sea on to the coast in a flood called a <span class="term" data-def="Sea water that a storm pushes on to the coast, sometimes several metres higher than the normal tide.">storm surge</span>, and it can drop as much rain in two days as many places get in half a year.</p>',
        '<p>In a warmer climate the air holds more vapour and the sea more heat. Scientists expect more rain from each storm, and a larger share of very strong ones. Whether the total number changes is still uncertain.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>After a hurricane in New England in 1821, William Redfield walked through the damaged forests. In one place the trees had fallen towards the north-west, some way farther on they pointed south-east. He concluded that the storm had been a great whirlwind and published this in 1831. Four years later the French engineer Gaspard-Gustave de Coriolis worked out the mathematics of motion as seen from something that turns. He was thinking of water wheels, not of weather.</p>',
        '<p>In 1943 the American pilot Joseph Duckworth flew a small training plane into the eye of a hurricane near Texas, on a dare. Today research aircraft do this regularly and drop instruments into the storm. Together with satellites they have made forecasts of the path about four times better since the 1970s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Hurricane:</strong> height is stretched about ten times, and the eye is drawn larger than it is. The strongest wind follows a rule found from Atlantic storms, and the lab storm reaches 70 percent of it. Real storms also need calm winds high above them and moist air, and they cool the sea under them. That is why so few clusters of cloud ever grow up. The days pass much faster than the clouds turn.</p>',
        '<p><strong>Turning Earth:</strong> the air is pulled in, turned aside and slowed by friction, in real units, but only near the ground. The two places of low pressure always lie at the same distance from the equator.</p>',
        '<p><strong>Draining basin:</strong> the left-over swirl fades with one fixed time, about two and a half hours. For the washbasin a small random swirl is added when the plug is pulled. The tank drains fifty times faster than in reality, but the cross turns at its true speed.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Weather maps show the lows over Europe and North America with winds that circle them anticlockwise.',
    'With your back to the wind in the northern half of the world, the low pressure is on your left.',
    'Stir your tea, take out the spoon, and the swirl goes on long after. A basin remembers the tap in the same way.',
    'Pull in your arms on an office chair that turns, and you speed up like the air near the eye.',
  ],
  misconception: {
    wrong: 'Water in a sink always drains one way in the north and the other way in the south.',
    right: 'In a sink the left-over swirl decides, and it can go either way. The turning Earth decides only for very large and slow things, like storms.',
  },
  relation: {
    formula: '<i>f</i> = 2 <i>Ω</i> sin <i>φ</i>',
    meaning: 'The Coriolis effect grows with the speed Ω at which the Earth turns (one turn a day) and with the latitude φ. It is zero at the equator and largest at the poles. Moving air is pushed sideways with f times its speed.',
  },
  tryThis: [
    'Press “Start a new storm” and watch the curve. In a few days a loose cluster of clouds becomes a hurricane with an eye.',
    'Lower “Sea temperature” to 25 °C. The fuel runs out, the wind drops and the wheel falls apart.',
    'Switch on “Move it over land”. Within a day hardly a storm is left.',
    'Choose “Turning Earth” and switch “The Earth turns” off. The air runs straight into the lows. Switch it on again and the lines curl.',
    'Choose “Draining basin”, change “The tap sent the water” and press “Pull the plug” each time. The whirl follows the tap.',
  ],
  predict: {
    question: 'You fill a washbasin in Boston and one in Sydney in the same way, so that both swirl to the left. You pull both plugs. What happens?',
    options: [
      'They turn in opposite directions',
      'They both turn the same way',
      'Only the one in Boston turns',
    ],
    answer: 1,
    check: 'In “Draining basin”, press “Pull the plug”. Then set “Place” to Sydney and pull again. Compare the two whirls.',
    explain: 'Both turn anticlockwise, because the swirl from the tap is a thousand times stronger than the turning of the Earth. Only the wide tank after a whole day of waiting shows the difference between north and south.',
  },
  quiz: [
    {
      q: 'Why does a hurricane lose its strength when it moves over land?',
      options: [
        'Trees and hills stop the clouds',
        'The land turns more slowly than the sea',
        'It no longer gets heat from warm water',
      ],
      answer: 2,
      why: 'Vapour from the warm sea is the fuel. Rough ground also slows the wind near the surface, but the missing fuel is what ends the storm.',
    },
    {
      q: 'A satellite picture shows a storm with an eye, and it turns clockwise. Where is it?',
      options: [
        'South of the equator',
        'North of the equator',
        'It could be on either side',
      ],
      answer: 0,
      why: 'These storms are so large that the turning Earth always decides: anticlockwise in the north, clockwise in the south.',
    },
    {
      q: 'Singapore lies almost on the equator, in a very warm sea. Why do hurricanes hardly ever form there?',
      options: [
        'The islands around it keep the wind out',
        'The air there gets almost no twist',
        'It rains there on too many days',
      ],
      answer: 1,
      why: 'Near the equator the Coriolis effect is close to zero. Air runs straight into a low and fills it before a wheel can form.',
    },
  ],
  sources: [
    { title: '100 Years of Progress in Tropical Cyclone Research', by: 'K. Emanuel', year: 2018, url: 'https://doi.org/10.1175/AMSMONOGRAPHS-D-18-0016.1' },
    { title: 'How Do We Understand the Coriolis Force?', by: 'A. Persson', year: 1998, url: 'https://doi.org/10.1175/1520-0477(1998)079%3C1373:HDWUTC%3E2.0.CO;2' },
    { title: 'Tropical Cyclone Structure', by: 'NOAA JetStream', url: 'https://www.noaa.gov/jetstream/tropical/tropical-cyclone-introduction/tropical-cyclone-structure' },
    { title: 'National Hurricane Center Forecast Verification', by: 'NOAA National Hurricane Center', url: 'https://www.nhc.noaa.gov/verification/verify5.shtml' },
    { title: 'Tropical Cyclones and Climate Change Assessment: Part II: Projected Response to Anthropogenic Warming', by: 'T. Knutson et al.', year: 2020, url: 'https://doi.org/10.1175/BAMS-D-18-0194.1' },
  ],
};
