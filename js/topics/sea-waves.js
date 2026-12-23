export default {
  id: 'sea-waves',
  title: 'Wind, waves and the Beaufort scale',
  field: 'earth',
  simple: [
    'Most waves at sea are made by wind dragging on the water surface.',
    'Stronger wind, blowing for longer over more open water, makes higher and longer waves, while the water itself only turns in small circles.',
    'Sailors judge the wind from the look of the sea, from a mirror-flat calm at force 0 to hurricane force 12.',
  ],
  sections: [
    {
      title: 'How wind builds waves',
      body: [
        '<p>Blow across a cup of tea and small ripples appear. Wind does the same to the sea. It drags on the water surface and pushes it up into waves.</p>',
        '<p>Three things decide how big the waves grow. The first is the wind speed. The second is how long the wind keeps blowing. The third is the <span class="term" data-def="The distance of open water that the wind blows across in one direction.">fetch</span>, the stretch of open water under the wind.</p>',
        '<p>A strong wind across a small bay makes short, choppy waves. The same wind blowing over an ocean for a day or two builds huge, long waves. In the end the waves stop growing, because breaking crests lose energy as fast as the wind adds it. Sailors call this a <span class="term" data-def="A sea where the wind has blown long enough over enough open water that the waves grow no bigger.">fully developed sea</span>.</p>',
      ].join(''),
    },
    {
      title: 'The wave moves on, the water stays',
      body: [
        '<p>Watch a gull resting on the sea. Waves pass under it, but the gull does not race toward the shore. It rises and moves forward a little, then sinks and moves back.</p>',
        '<p>The water in a wave does the same thing. Each bit of water turns in a small circle as the wave goes by. What travels across the sea is the wave’s energy, not the water. The circles shrink quickly with depth. About half a <span class="term" data-def="The distance from one wave crest to the next.">wavelength</span> down, the water hardly moves.</p>',
        '<p>Longer waves travel faster. Waves whose crests pass 10 seconds apart race along at about 16 metres per second, or 30 knots. When waves leave the wind that made them, they become <span class="term" data-def="Long, smooth, regular waves that have travelled away from the storm that made them.">swell</span>. Swell can cross a whole ocean and reach a beach on a calm, sunny day.</p>',
      ].join(''),
    },
    {
      title: 'Reading the sea: the Beaufort scale',
      body: [
        '<p>Sailors have long judged the wind by the look of the sea. The <span class="term" data-def="A scale of wind strength at sea from force 0, calm, to force 12, hurricane force.">Beaufort scale</span> gives each look a number from 0 to 12.</p>',
        '<p>In the open sea, force 0 leaves the water flat like a mirror. At force 4, a moderate breeze, foamy crests called white horses appear often, and waves are about 1 metre high. At force 8, a gale, spray blows off the crests, and waves are about 5.5 metres high. At force 12, hurricane force, the air fills with foam and spray, and waves reach 14 metres or more.</p>',
        '<p>Wind at sea is given in <span class="term" data-def="A speed of one nautical mile per hour, about 1.85 kilometres per hour.">knots</span>. A gale blows at 34 to 40 knots. Forecasts give wave size as the <span class="term" data-def="The average height of the highest third of the waves, close to what an experienced sailor would report.">significant wave height</span>. Most waves are lower than this. Now and then a single wave about twice as high comes along.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>In deep water, a wave’s period <i>T</i> (the seconds between two crests) sets its speed and length: <i>c</i> = <i>gT</i>/2π ≈ 1.56 <i>T</i> m/s and <i>L</i> = <i>gT</i>²/2π ≈ 1.56 <i>T</i>² m, with <i>g</i> = 9.81 m/s². A 10-second wave is about 156 m long.</p>',
        '<p>The lab sizes the sea with two rules fitted to measurements. A fully developed sea (Pierson and Moskowitz) has <i>H</i><sub>s</sub> ≈ 0.21 <i>U</i>²/<i>g</i>, where <i>U</i> is the wind speed 19.5 m above the sea, about 2.6 % more than the usual 10 m wind. Its peak waves travel a little faster than the wind. While the fetch <i>F</i> is too short, the sea follows the JONSWAP rules: <i>gH</i><sub>s</sub>/<i>U</i>² ≈ 0.0016 (<i>gF</i>/<i>U</i>²)<sup>1/2</sup> and <i>gT</i>/<i>U</i> ≈ 0.286 (<i>gF</i>/<i>U</i>²)<sup>1/3</sup>. The time a wind needs to build that sea comes from the US Army Corps of Engineers’ Coastal Engineering Manual.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Francis Beaufort, a British naval officer, wrote down his wind scale in 1805. He described each force by its effect on the sails of a warship. Similar scales were in use before him. Later the descriptions were changed to the look of the sea, so that any ship could use them.</p>',
        '<p>How waves grow was measured at sea. Willard Pierson and Lionel Moskowitz used wave records from weather ships in the North Atlantic and published the fully developed sea in 1964. The Joint North Sea Wave Project (JONSWAP) measured waves growing with distance from the coast and was published in 1973.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Open sea:</strong> a real sea mixes hundreds of wave trains; the lab adds about thirty, sampled from the measured spread of energy, and shows large waves a little faster than life. Its heights are averages from measurements, and real seas scatter around them. Swell from distant storms, currents and gusts are left out. The rogue wave is made by steering the wave trains so that they meet; at sea this happens by chance. With “One tidy row of waves” heights are exaggerated.</p>',
        '<p><strong>Beach:</strong> speed, length and height of the waves are calculated for each depth, with breaking where the height reaches 0.78 of the depth. The curl itself is drawn, not calculated. The slope is drawn several times steeper than it is, and currents along the shore and rip currents are missing.</p>',
        '<p><strong>Tsunami:</strong> the wave follows the shallow-water equations over a simplified seabed, a hundred times faster than real time. Heights are drawn about 250 times larger than depths, and the sideways shift of the water about 500 times larger. Real tsunamis spread out in two dimensions, bend around islands and are funnelled by bays.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'On a windy day a pond only ripples, while the open sea nearby builds real waves: the sea has far more fetch.',
    'Surfers watch for swell from storms far away. It can arrive on a calm, sunny day.',
    'Marine forecasts give the wind as a Beaufort force or in knots, and the waves as a significant wave height in metres.',
    'A fishing float bobs up and down as waves pass, but stays in almost the same place.',
  ],
  misconception: {
    wrong: 'In a wave, the water itself travels across the ocean.',
    right: 'The wave’s energy travels. Each bit of water only turns in a small circle and ends up almost where it started.',
  },
  relation: {
    formula: '<i>c</i> = <i>gT</i> / 2π',
    meaning: 'In deep water a wave’s speed c depends on its period T, the seconds between two crests: c ≈ 1.56 × T metres per second (g = 9.81 m/s²). Longer waves travel faster.',
  },
  tryThis: [
    'Follow one crest and then the ship. The crest runs on to the right; the ship stays almost in place.',
    'Drag “Wind speed” from 5 to 20 m/s. The Beaufort force climbs from 3 to 8, and the waves grow higher and longer.',
    'Switch on “One tidy row of waves” and watch the red dots: water goes round in circles that shrink with depth.',
    'Choose “Beach” and change “Slope of the beach”. On a gentle slope the waves spill; on a steep one the crest curls over.',
    'Choose “Tsunami” and press “Shake the seabed”. Read the speed over deep water, and again near the houses.',
  ],
  predict: {
    question: 'A steady gale blows over the sea. If the open water it crosses were 10 km long instead of 1000 km, what would happen to the waves?',
    options: [
      'Just as high: the wind speed alone decides',
      'Much lower: the waves have too little room to grow',
      'Higher: a short stretch of water makes steeper waves',
    ],
    answer: 1,
    check: 'Leave “Wind speed” at 20 m/s and drag “Open water under the wind” from 1000 km down to 10 km.',
    explain: 'Over 10 km the waves reach only about 1 m, against about 7 m over 1000 km in a day. Waves keep growing while the wind pushes them across open water, so short stretches of water stay calmer.',
  },
  quiz: [
    {
      q: 'A beach ball floats beyond the breaking waves while a long swell rolls past it toward the beach. What does the ball do?',
      options: [
        'It rides each wave all the way to the shore',
        'It bobs up, forward, down and back, staying nearly in place',
        'It is pulled out to sea by every passing wave',
      ],
      answer: 1,
      why: 'A wave carries energy, not water. Each passing wave moves the ball in a small loop, forward on the crest and back in the trough, so it ends up almost where it started.',
    },
    {
      q: 'Force 8 is forecast for two hours. A sailor in a small, sheltered bay expects far smaller waves than out at sea. Why?',
      options: [
        'Wind always drops to nothing inside a bay',
        'Water in a bay is heavier and harder to lift',
        'Waves need time and open water to grow, and the bay has little of either',
      ],
      answer: 2,
      why: 'Wave height depends on wind speed, on how long it blows and on the fetch. A short blow over a small bay cannot build the big waves that a long fetch allows.',
    },
    {
      q: 'Two sets of waves come from the same distant storm: one with crests 6 seconds apart, one with crests 12 seconds apart. Which set reaches your beach first?',
      options: [
        'The 12-second waves, because longer waves travel faster',
        'The 6-second waves, because shorter waves are quicker',
        'Both together, because all waves travel at one speed',
      ],
      answer: 0,
      why: 'In deep water a wave’s speed grows with its period: 12-second waves travel about twice as fast as 6-second waves. So the long swell arrives first, ahead of the shorter waves.',
    },
  ],
  sources: [
    { title: 'UK Met Office — The Beaufort wind force scale', url: 'https://www.metoffice.gov.uk/weather/guides/coast-and-sea/beaufort-scale' },
    { title: 'NOAA Ocean Service — Why does the ocean have waves?', url: 'https://oceanservice.noaa.gov/facts/wavesinocean.html' },
    { title: 'Introduction to Physical Oceanography, 16.4: Ocean-Wave Spectra', by: 'R. H. Stewart, LibreTexts', url: 'https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Physical_Oceanography_(Stewart)/16:_Ocean_Waves/16.4:_Ocean-Wave_Spectra' },
    { title: 'US National Weather Service — Marine forecast questions (significant wave height)', url: 'https://www.weather.gov/marine/faq' },
  ],
};
