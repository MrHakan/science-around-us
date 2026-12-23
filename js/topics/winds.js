export default {
  id: 'winds',
  title: 'Winds and climate zones',
  field: 'earth',
  simple: [
    'Warm air rises and cooler air flows in below it. This flow along the ground is the wind.',
    'The Sun heats the equator most, so huge loops of air run between the equator and the poles.',
    'Where air rises it rains a lot, and where it sinks the sky stays clear. That is why rainforests and deserts lie in belts.',
  ],
  sections: [
    {
      title: 'Wind is air on its way to lower pressure',
      body: [
        '<p>On a sunny day at the beach the sand burns your feet, while the sea is still cool. The hot sand warms the air above it. Warm air swells and becomes lighter, so it rises. Now a little less air presses on the ground there. We say that the <span class="term" data-def="The weight of all the air above a place, pressing on every surface.">air pressure</span> is lower.</p>',
        '<p>The air over the sea is cooler and heavier. It pushes towards the place with the lower pressure, and you feel a breeze from the sea. Higher up, the air flows back. At night the land cools faster than the sea, and the wind turns round.</p>',
        '<p>Every wind works like this. The larger the difference in pressure over the same distance, the stronger the wind.</p>',
      ].join(''),
    },
    {
      title: 'The great loops',
      body: [
        '<p>The Earth has one large warm place, the <span class="term" data-def="The line round the middle of the Earth, equally far from both poles.">equator</span>, and two cold ones, the poles. Air rises near the equator, flows away high up, sinks at about 30 degrees north and south, and returns along the ground. This loop is called a <span class="term" data-def="A loop of air: up near the equator, down at about 30 degrees north or south, and back along the ground.">Hadley cell</span>. Two weaker loops follow on the way to each pole.</p>',
        '<p>If the Earth stood still, the winds would blow straight north or south. But it turns, and so the air is bent: to the right on the northern half, to the left on the southern half. The wind that returns to the equator therefore comes from the east. Sailors called it the trade wind. In Europe and most of the United States the wind comes mostly from the west.</p>',
      ].join(''),
    },
    {
      title: 'Why deserts lie on two belts',
      body: [
        '<p>Warm air can hold much more water than cold air. When damp air rises over the rainforest it cools, and most of its water falls as rain. By the time it has reached a height of 15 kilometres, it is almost perfectly dry.</p>',
        '<p>At about 30 degrees it sinks again. Sinking air is squeezed by the growing pressure and gets warmer, by nearly ten degrees for every kilometre. Now it could hold a lot of water, but it has none. No clouds form. Under these two belts of sinking air lie most of the great hot deserts.</p>',
        '<p>Not every desert has the same cause. Some lie behind mountains that catch the rain, and some lie beside cold seas.</p>',
      ].join(''),
    },
    {
      title: 'Seasons of wind and rain',
      body: [
        '<p>The belts move with the Sun. In July the rain belt lies north of the equator, in January south of it. Places near its edge have one wet and one dry season.</p>',
        '<p>In South Asia the shift is extreme. In summer the rain belt moves far north over the land, and a damp wind blows in from the ocean for months. This is the <span class="term" data-def="A wind that changes its direction with the seasons and brings heavy rain for part of the year.">monsoon</span>.</p>',
        '<p>People long took it for a giant sea breeze. But India is hotter in May, before the rain comes, than in July, when it rains most. So hot land alone does not explain it.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1686 the astronomer Edmond Halley drew the first map of the trade winds, from the notes of sailors. George Hadley explained in 1735 why they come from the east: the ground at the equator moves faster than the air that arrives there. His reasoning was not quite right, but his loop of air was. In 1856 William Ferrel worked out how the turning of the Earth bends every wind.</p>',
        '<p>Weather balloons later showed the strong west winds at a height of ten kilometres. In 1980 Isaac Held and Arthur Hou used simple physics to find out why the loops stop near 30 degrees. Satellites and balloons suggest that the Hadley cells have become a little wider since about 1980, which pushes the dry belts towards the poles. How much of this comes from the warming of the climate is still being studied.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“A day at the coast” computes the flow of the air, but in two dimensions and in a layer drawn many times too thick. It has no other wind that blows over the land, and it leaves out the turning of the Earth, which makes a real sea breeze swing to the side in the course of a day.</p>',
        '<p>“Winds of the world” shows averages. The real air is full of whirls, and the middle loop is hardly visible in a single day. The width of the loops follows a simple rule from theory, and the rain curve does not change with the sliders: it is the measured average of the years 1991 to 2020. In “From rainforest to desert” one bit of air makes the whole journey alone. In nature it mixes with its neighbours and needs some weeks. While it sinks, it gives off heat to space, or it would arrive far too hot.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Glider pilots and storks look for warm air that rises over dark fields.',
    'A wind blows from the kitchen when you open the window in winter: cold air in below, warm air out above.',
    'Planes from America to Europe are about an hour faster than on the way back, because of the west wind high up.',
    'Kite surfers wait for the afternoon, when the sea breeze is strongest.',
  ],
  misconception: {
    wrong: 'It is hottest and driest at the equator, so the deserts should be there.',
    right: 'At the equator the air rises and rains nearly every day. The great deserts lie at about 20 to 30 degrees, where dry air sinks.',
  },
  relation: {
    formula: '<i>a</i> = (1 ⁄ <i>ρ</i>) · Δ<i>p</i> ⁄ Δ<i>x</i> and <i>f</i> = 2 Ω sin <i>φ</i>',
    meaning: 'Air of density ρ is pushed the harder, the more the pressure p changes over a distance x. The turning of the Earth (Ω) bends moving air. The effect f is zero at the equator and largest at the poles (latitude φ).',
  },
  tryThis: [
    'In “A day at the coast”, press “Let a day pass” and watch the kite change sides.',
    'Set “On the left lies” to “More land”. It is just as hot, but the wind is gone.',
    'Choose “Winds of the world” and press “Stop the Earth”. The winds run straight, and one loop reaches the poles.',
    'Press “Let a year pass”. The ring of clouds wanders north and south with the Sun.',
    'Choose “From rainforest to desert” and press “Follow the air”. Compare the glass with the water in it.',
  ],
  predict: {
    question: 'You stop the Earth from turning, but the Sun still heats the equator most. What happens to the winds along the ground?',
    options: ['They stop blowing', 'They run straight from the poles to the equator', 'They all turn round and blow to the poles'],
    answer: 1,
    check: 'Choose “Winds of the world” and press “Stop the Earth”. Watch the white streaks.',
    explain: 'The heat difference still drives the wind. Only the bending is gone, so the air takes the straight way, in one large loop on each half of the globe.',
  },
  quiz: [
    {
      q: 'You camp on a beach. In the afternoon the wind came from the sea. What do you expect late in a clear, calm night?',
      options: ['The same wind, but stronger', 'Strong wind along the coast', 'A weak wind from the land'],
      answer: 2,
      why: 'At night the land gets cooler than the sea. The air now rises over the water, and air from the land flows out.',
    },
    {
      q: 'Why does sinking air bring clear skies?',
      options: ['It gets warmer, so clouds dissolve', 'It blows the clouds out to sea', 'It is too heavy to carry clouds'],
      answer: 0,
      why: 'Sinking air is squeezed and warms up. Warm air can hold more water vapour, so the droplets of a cloud evaporate.',
    },
    {
      q: 'Which place would you expect to get the most rain in a year?',
      options: ['A place at 25° north', 'A place near the equator', 'A place near the north pole'],
      answer: 1,
      why: 'Near the equator warm, damp air rises all year. At 25° dry air sinks, and polar air is too cold to hold much water.',
    },
  ],
  sources: [
    { title: 'The monsoon system: Land–sea breeze or the ITCZ?', by: 'S. Gadgil', year: 2018, url: 'https://doi.org/10.1007/s12040-017-0916-x' },
    { title: 'Nonlinear Axially Symmetric Circulations in a Nearly Inviscid Atmosphere', by: 'I. M. Held, A. Y. Hou', year: 1980, url: 'https://doi.org/10.1175/1520-0469(1980)037<0515:NASCIA>2.0.CO;2' },
    { title: 'Is Hadley Cell Expanding?', by: 'T. Xian et al.', year: 2021, url: 'https://doi.org/10.3390/atmos12121699' },
    { title: 'GPCP Version 2.3 Combined Precipitation Data Set (the rain curve)', by: 'R. F. Adler et al., NOAA PSL', year: 2003, url: 'https://psl.noaa.gov/data/gridded/data.gpcp.html' },
    { title: 'Global Atmospheric Circulations', by: 'US National Weather Service', url: 'https://www.noaa.gov/jetstream/global/global-atmospheric-circulations' },
  ],
};
