export default {
  id: 'water-cycle',
  title: 'Weather and the water cycle',
  field: 'earth',
  simple: [
    'The Sun drives a nonstop loop that lifts water from the oceans into the air and returns it as rain and snow.',
    'When damp air rises, it expands and cools until invisible water vapour turns into tiny droplets that make a cloud.',
    'That same rising and sinking air, steered by Earth’s spin and mountains, creates winds, sea breezes and rain.',
  ],
  sections: [
    {
      title: 'Water on a nonstop loop',
      body: [
        '<p>Watch a puddle after a summer shower and it vanishes in an hour. The water is not gone: warmth from the Sun has turned it into an invisible gas called <span class="term" data-def="Water in its invisible gas form, mixed into the air around you.">water vapour</span>.</p>',
        '<p>The same process runs across the whole planet. Sunlight warms the oceans, lakes and soil so water <span class="term" data-def="Changes from liquid water into invisible water vapour gas.">evaporates</span> into the sky. Winds carry that vapour over land, where it forms clouds and falls back as rain or snow. Rivers and underground water then carry it back to the sea.</p>',
        '<p>About 97 percent of Earth’s water is salty ocean water, and most of the fresh water is locked in ice caps and glaciers. A single water molecule spends on average only about nine days in the air before falling back to the surface.</p>',
      ].join(''),
    },
    {
      title: 'Why rising air makes clouds',
      body: [
        '<p>Take a cold drink outside on a humid day and tiny water beads appear on the glass. Warm air can hold more water vapour than cold air — about 7 percent more for every degree Celsius warmer. When damp air touches the cold glass, it cools until it can no longer hold all its vapour.</p>',
        '<p>Clouds form in much the same way. As air rises into thinner air higher up, it expands and cools by about 10 degrees Celsius for each kilometre it climbs. Once it reaches its <span class="term" data-def="The temperature at which air becomes full of water vapour, so any further cooling turns vapour into liquid droplets.">dew point</span>, the vapour <span class="term" data-def="Changes from invisible water vapour gas into tiny liquid water droplets.">condenses</span> onto microscopic specks of dust and sea salt, forming countless tiny droplets, about a hundred million in each cubic metre, that we see as a cloud.</p>',
        '<p>Condensing releases heat back into the air. Because of that extra warmth, cloudy rising air cools more slowly — only about 5 to 6 degrees per kilometre instead of 10. That flat level where cooling meets the dew point is why cumulus clouds often have crisp, flat bottoms.</p>',
      ].join(''),
    },
    {
      title: 'Wind, sea breezes and rain shadows',
      body: [
        '<p>Stand on a coast on a sunny afternoon and you often feel a cool breeze blowing in from the water. Land heats up faster than the sea under sunlight, so warm air rises over the shore and cooler sea air flows in to replace it. At night the land cools faster, and the breeze reverses.</p>',
        '<p>On a larger scale, air flows from high-pressure regions toward low-pressure regions. Earth’s spin curves these moving winds, making air spiral anticlockwise around a low-pressure storm in the northern hemisphere and clockwise in the southern hemisphere.</p>',
        '<p>Mountains push moist air straight upward. The rising air cools, builds clouds and drops rain or snow on the side facing the wind. After crossing the peak, the now-drier air sinks down the far slope and warms at the full 10 degrees per kilometre, arriving as a warm, dry <span class="term" data-def="A warm, dry wind that flows down the sheltered far side of a mountain after rain has fallen on the upwind slope.">föhn</span> wind in the mountain’s rain shadow.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>For centuries many thinkers believed underground ocean passages pumped seawater up into mountain springs. In the late 1600s, Pierre Perrault and Edme Mariotte measured rainfall across the Seine river basin in France and compared it with the river’s flow. They found that rain and snow delivered several times more water than the river carried to the sea, proving that the Sun-driven water cycle feeds rivers.</p>',
        '<p>In the 1800s and 1900s, mountain stations, weather balloons and laboratory cloud chambers revealed why rising air cools at steady rates and showed that droplets need tiny dust or salt particles to start forming.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Sea to mountain:</strong> the moving air does not mix with its surroundings, and everything that condenses falls as rain before the far side. In real clouds some droplets survive the peak and evaporate on the way down, and mixing and sunshine also warm the lee side. The cooling rate inside a cloud changes with temperature; the lab uses a fixed 5.5 °C per kilometre. The mountain is steeper than most.</p>',
        '<p><strong>Inside a cloud:</strong> drops are drawn thousands of times too large and far too few. Their falling speeds are calculated from weight and air drag, but anything faster than half a metre per second is shown slowed down. Joining drops grow much faster than in nature, where rain takes about twenty minutes or more to form. Ice is left out.</p>',
        '<p><strong>Lawn at night:</strong> the grass temperature comes from a balance of infrared light, heat from the air and heat set free by the dew. The underside of the table is taken to be as warm as the air. Wind, warmth from the soil and the water that plants press out of their own leaf tips are left out.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Your breath turns into a brief white mist on a frosty morning as warm, damp air cools past its dew point.',
    'Flat-bottomed puffy clouds mark the exact height where rising warm air first cools to saturation.',
    'Coastal towns enjoy cool afternoon sea breezes because land warms faster than the ocean.',
    'One side of a coastal mountain range is often covered in green forest while the sheltered far side is dry grassland or desert.',
  ],
  misconception: {
    wrong: 'Clouds are made of water vapour.',
    right: 'Water vapour is an invisible gas. Clouds are made of countless tiny liquid water droplets or ice crystals that formed when vapour cooled and condensed.',
  },
  relation: {
    formula: 'cloud base ≈ 125 m × (<i>T</i> − <i>T</i><sub>dew</sub>)',
    meaning: 'The height where clouds begin to form grows by about 125 metres for every 1 °C gap between surface air temperature T and its dew point T<sub>dew</sub>.',
  },
  tryThis: [
    'Follow the orange balloonful of air over the mountain: it cools on the way up, a cloud forms, and it comes down warmer than it started.',
    'Raise “Relative humidity” to 90 %. The cloud base drops to about 200 metres and the far side gets warmer, about 32 °C.',
    'Lower “Relative humidity” to 25 %. The air never cools to its dew point, so no cloud forms and both sides have the same temperature.',
    'Choose “Inside a cloud” and make the drop width bigger. At about 0.2 mm the drops fall faster than the air rises.',
    'Choose “Lawn at night” and drag “Hours after sunset”. Then switch on “Cloudy night” and see the dew disappear.',
  ],
  predict: {
    question: 'Air at 22 °C rises over the mountain, forms a cloud and drops rain. How warm is it when it reaches the bottom of the far side?',
    options: [
      'Colder than 22 °C, chilled by the peak',
      'The same 22 °C it started with',
      'Warmer than 22 °C, and drier',
    ],
    answer: 2,
    check: 'Follow the orange balloonful of air down the far slope, or read “Far side” under the lab.',
    explain: 'It arrives at about 29 °C. Going up inside the cloud, condensing vapour released heat, so the air cooled only about 5.5 °C per km. Coming down dry, it warms by almost 10 °C per km: a warm, dry föhn wind.',
  },
  quiz: [
    {
      q: 'You take a cold can out of the fridge on a humid day. Soon its outside is covered in water drops. Where did they come from?',
      options: [
        'Water leaking through the metal of the can',
        'Water vapour in the air turning to liquid',
        'The cold metal sweating out moisture',
      ],
      answer: 1,
      why: 'The air holds invisible water vapour. Air touching the cold can cools below its dew point, so some vapour condenses into drops on the metal. Clouds form by the same process.',
    },
    {
      q: 'A white, fluffy cloud drifts overhead. What is it actually made of?',
      options: [
        'Tiny drops of liquid water or ice',
        'Water vapour, the gas form of water',
        'Smoke and dust lifted up from the ground',
      ],
      answer: 0,
      why: 'Water vapour is an invisible gas. You see a cloud because rising air cooled to its dew point and the vapour condensed into countless tiny droplets or ice crystals.',
    },
    {
      q: 'One side of a coastal mountain range is green forest, while the far side is dry desert. Why?',
      options: [
        'The far side gets more sunshine and dries out',
        'The soil on the far side cannot hold rain',
        'Rising air drops its rain on the side facing the wind',
      ],
      answer: 2,
      why: 'Moist air pushed up the slope facing the wind cools, forms clouds and rains there. Once over the peak, the drier air sinks and warms, leaving the far side in a rain shadow.',
    },
  ],
  sources: [
    { title: 'USGS Water Science School — The Water Cycle', url: 'https://www.usgs.gov/special-topics/water-science-school/science/water-cycle' },
    { title: 'The residence time of water in the atmosphere revisited', by: 'R. van der Ent, O. Tuinenburg', year: 2017, url: 'https://doi.org/10.5194/hess-21-779-2017' },
    { title: 'NOAA JetStream — An Online School for Weather', url: 'https://www.noaa.gov/jetstream' },
    { title: 'Met Office — How Weather Works', url: 'https://www.metoffice.gov.uk/weather/learn-about/weather/how-weather-works' },
    { title: 'NASA Earth Observatory — The Water Cycle', url: 'https://science.nasa.gov/earth/earth-observatory/the-water-cycle/' },
  ],
};
