export default {
  id: 'radar-sonar',
  title: 'Seeing with echoes: radar and sonar',
  field: 'physics',
  simple: [
    'Radar and sonar work like shouting in the mountains. Send out a short signal, wait for the echo, and the time tells you how far away the rock is.',
    'Radar uses radio waves. They pass through fog and darkness and show a ship the coast, buoys and other ships.',
    'Under water radio waves die out at once. There sound does the job: it measures depths and finds shoals of fish, wrecks and submarines.',
  ],
  sections: [
    {
      title: 'Distance from time',
      body: [
        '<p>Clap your hands in front of a distant wall, and the clap comes back. The longer it takes, the further away the wall is. A radar does the same with a short burst of radio waves, called a <span class="term" data-def="A very short burst of a wave. A ship’s radar sends pulses that last less than a millionth of a second.">pulse</span>. Radio waves run at the speed of light. An echo from one nautical mile away is back after about twelve millionths of a second.</p>',
        '<p>The antenna sends its pulse as a narrow beam and turns all the time. So the radar knows two things about every echo: how far away it is and in which direction. It draws a bright dot at that place. After one turn, the coast, the buoys and the other ships stand on the screen like on a map.</p>',
      ].join(''),
    },
    {
      title: 'Why fog does not matter',
      body: [
        '<p>Fog is made of water droplets, about a hundredth of a millimetre wide. Light waves are smaller still, so every droplet throws the light in all directions. A ship’s radar uses waves about three centimetres long. For such a wave, a fog droplet is hardly there.</p>',
        '<p>Raindrops are much larger. They do send back echoes, and heavy rain can hide a small boat. Large ships therefore carry a second radar with waves of ten centimetres, which rain troubles less. Radar also cannot look through hills, and because the Earth is round, low things behind the <span class="term" data-def="The distance at which a radar beam just touches the curved surface of the sea. Low things behind it stay hidden.">radar horizon</span> stay hidden. That is why the antenna sits as high as possible.</p>',
      ].join(''),
    },
    {
      title: 'Under water, only sound gets through',
      body: [
        '<p>Salt water conducts electricity. A radio wave sets up small currents in it and loses its power within a centimetre. Light does better, but even in clear sea hardly any is left below 200 metres. Sound is different. It is a push that travels from water to water, and it can be heard over many kilometres.</p>',
        '<p>An <span class="term" data-def="A device in the ship’s bottom that sends a click down and measures the depth from the time until the echo returns.">echo sounder</span> sends a click straight down and times the echo from the sea floor. Sound runs at about 1500 metres per second in the sea. If the echo takes one second, the way down and up is 1500 metres, so the sea is 750 metres deep. Finding things with sound under water is called <span class="term" data-def="Finding things under water with sound, by their echoes or by listening to the noise they make.">sonar</span>.</p>',
      ].join(''),
    },
    {
      title: 'Painting the sea floor',
      body: [
        '<p>One click gives one depth. Survey ships therefore send many narrow beams at once, spread out like a fan. This <span class="term" data-def="An echo sounder that sends many narrow beams at once, so that it measures a wide strip of the sea floor in one go.">multibeam sounder</span> measures a strip about four times as wide as the water is deep. Strip by strip, a picture of the sea floor appears, with valleys, volcanoes and wrecks.</p>',
        '<p>The crew has to know how fast sound is running that day. It is faster in warm water, in salty water and under high pressure. With the wrong speed, every depth would be wrong. By April 2026, 28.7 percent of the sea floor had been measured like this. Of the rest we have only a blurred picture.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The distance is <i>d</i> = <i>vt</i>/2: speed times half the time. Two things in the same direction show as two only if they lie more than half a pulse apart, <i>c</i>·<i>τ</i>/2. A pulse of 0.1 millionths of a second gives 15 metres, one of 1 millionth gives 150 metres. Rules of the International Maritime Organization ask for 40 metres or better at short range.</p>',
        '<p>The radar horizon in nautical miles is about 2.2 √<i>h</i>, with the height of the antenna in metres. For a target of height <i>H</i> it is 2.2 (√<i>h</i> + √<i>H</i>). An ordinary atmosphere bends the beam down a little. That is already included, as if the Earth were one third larger.</p>',
        '<p>For the speed of sound, the lab uses the equation of K. V. Mackenzie from 1981. At 13 °C, 35 grams of salt per kilogram and little depth it gives 1500 m/s; at 0 °C 1449 m/s and at 30 °C 1545 m/s. Every 100 metres of depth add 1.6 m/s.</p>',
      ].join(''),
    },
    {
      title: 'How it began', deeper: true,
      body: [
        '<p>For centuries, seafarers measured depth with a lead weight on a line. In the 1920s ships began to use echo sounders. In 1922 a ship of the US Navy, the Stewart, recorded depths all the way across the Atlantic. Soon charts showed that the deep-sea floor is not flat, but full of mountains.</p>',
        '<p>Christian Hülsmeyer showed in 1904 in Germany that a ship can be noticed by its radio echo. Radar with short pulses, which also gives the distance, was developed in several countries in the 1930s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The radar picture is worked out from the model beside it: beam width of two degrees, pulse length, hills that cast shadows, an antenna 20 metres high, rain, and flicker from waves close to the ship. The strength of each echo is chosen, not calculated. Hills, ships and buoys are drawn too large in the model. Small echoes are drawn a little larger on the screen, as real radars do too. Real screens also show false echoes, and modern ones add names from <span class="term" data-def="Automatic identification system: ships send their name, place and course by radio, and others receive it.">AIS</span>.</p>',
        '<p>In “Radar horizon” heights are drawn about 80 times too large. In “Depth of the sea” the temperature is the same from top to bottom. In real seas it changes with depth, and then sound also bends. In “Under water” the light is blue light in very clear ocean water, and the sound has 12,000 vibrations per second. We count only what the water swallows. The signal also gets weaker because it spreads out. Radio waves many kilometres long do get some metres deep, and navies use them to call submarines.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Parking sensors in a car bumper beep faster as the echo comes back sooner.',
    'Bats hunt insects in the dark with calls that are too high for our ears.',
    'Weather services use radar to see rain clouds. The echoes come from the drops.',
    'Anglers use small echo sounders. The air in a fish’s swim bladder gives a clear echo.',
    'An ultrasound scan of a baby in the womb is a kind of sonar.',
  ],
  misconception: {
    wrong: 'Radar can see everything, by day and night and even under water.',
    right: 'Radar passes through fog and darkness, but not through hills or water, and not round the curve of the Earth. Under water, ships and submarines use sound instead.',
  },
  relation: {
    formula: '<i>d</i> = <i>v</i> · <i>t</i> / 2',
    meaning: 'The distance d is the speed v of the signal times half of the time t until the echo is back. For radar v is the speed of light, for sonar about 1500 metres per second.',
  },
  tryThis: [
    'Switch Fog off. Find the island, the sandbank and the two ships near the coast on the screen, then switch the fog on again.',
    'Move Length of the pulse to 1.2 µs. The dots on the screen grow long, and the two ships to the right become one.',
    'Choose “Radar horizon” and set Distance of the target to 20. Now raise Height of the antenna until the echo comes back.',
    'Choose “Depth of the sea” and switch on Fan of many beams. Watch how the ship paints the floor and finds the wreck.',
    'Set Temperature of the water to 30 °C. The echo comes back sooner, and the display shows less depth than there really is.',
  ],
  predict: {
    question: 'An echo sounder reckons with 1500 metres per second. The ship sails into cold, fresh water, where sound is slower. What will the display show?',
    options: [
      'Too little depth',
      'Too much depth',
      'The right depth, as the sea floor has not changed',
    ],
    answer: 1,
    check: 'Choose “Depth of the sea”, set the temperature to 2 °C and the salt to 0. Compare the two depths.',
    explain: 'Slower sound takes longer to come back. The sounder does not know that. It takes the longer time for a longer way and shows about six percent too much.',
  },
  quiz: [
    {
      q: 'The echo of a click from the sea floor comes back after 2 seconds. Sound runs at 1500 metres per second. How deep is the sea?',
      options: [
        '3000 metres',
        '750 metres',
        '1500 metres',
      ],
      answer: 2,
      why: 'In 2 seconds the sound covers 3000 metres, but that is the way down and up again. The depth is half of it.',
    },
    {
      q: 'Why can a ship’s radar see another ship in fog when your eyes cannot?',
      options: [
        'Its waves are much longer than the droplets are wide',
        'Its beam is so hot that it dries the fog',
        'Its waves are faster than light',
      ],
      answer: 0,
      why: 'Fog droplets scatter light well, because light waves are smaller than the droplets. Radar waves are over a thousand times longer than the droplets are wide and run past them.',
    },
    {
      q: 'Why does a submarine deep under water not use radar?',
      options: [
        'Radar would be too loud',
        'Salt water swallows radio waves within centimetres',
        'Radar works only by daylight',
      ],
      answer: 1,
      why: 'Sea water conducts electricity and uses up the energy of radio waves almost at once. Sound travels through water for many kilometres.',
    },
  ],
  sources: [
    { title: 'Radar Navigation and Maneuvering Board Manual (Pub. 1310)', by: 'National Imagery and Mapping Agency', year: 2001, url: 'https://www.sliderulemuseum.com/Manuals/Pub1310_RadarNavigationAndManeuveringBoardManual.pdf' },
    { title: 'Revised performance standards for radar equipment: resolution MSC.192(79)', by: 'International Maritime Organization', year: 2004, url: 'https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MSCResolutions/MSC.192(79).pdf' },
    { title: 'Nine-term equation for sound speed in the oceans', by: 'K. V. Mackenzie', year: 1981, url: 'https://doi.org/10.1121/1.386920' },
    { title: 'Multibeam Bathymetry', by: 'Woods Hole Oceanographic Institution', url: 'https://www.whoi.edu/know-your-ocean/ocean-topics/ocean-tech/acoustics/multibeam-bathymetry/' },
    { title: 'Global seabed mapping reaches new milestone as five million square kilometres added in a year', by: 'Seabed 2030', year: 2026, url: 'https://seabed2030.org/?p=3108' },
  ],
};
