export default {
  id: 'weather-maps',
  title: 'Highs, lows and fronts',
  field: 'earth',
  simple: [
    'Every line on a weather map joins places where the barometer reads the same. Crowded lines mean a strong wind.',
    'Air is pushed from high pressure to low pressure, but the turning Earth bends it, so the wind travels around a low instead of into it.',
    'A front is the edge between two air masses. Where cold air pushes under warm air, the warm air is lifted, and it rains.',
  ],
  sections: [
    {
      title: 'What the lines mean',
      body: [
        '<p>Air presses on everything, and the pressure is not the same everywhere. A map of the weather draws lines through places with the same pressure, usually four <span class="term" data-def="The unit of air pressure used in weather. Pressure at sea level is about 1013 of them.">hectopascal</span> apart. They are called <span class="term" data-def="A line on a weather map joining places where the air pressure is the same.">isobars</span>.</p>',
        '<p>Where they crowd together, the pressure changes quickly over a short distance, and the push on the air is strong. That is where the wind blows hardest. Halve the gap and the wind roughly doubles.</p>',
        '<p>An L marks a centre of low pressure, an H one of high pressure. Around the L air spirals in and rises; around the H it sinks and spreads out.</p>',
      ].join(''),
    },
    {
      title: 'Why the wind circles instead of filling',
      body: [
        '<p>If only the push mattered, air would run straight into every low and fill it within hours. It does not, because the Earth turns under the moving air. Anything that travels is bent to the right in the northern half of the world and to the left in the southern half.</p>',
        '<p>The faster the air goes, the stronger this bending. It grows until it balances the push, and then the air travels along the isobars, with the low on its left in the north. Pilots and forecasters call that the geostrophic wind.</p>',
        '<p>Near the ground, trees, houses and waves slow the air down. Slower air is bent less, so the push wins a little and the wind slides inwards across the lines: about 30 degrees over land, about 10 over the open sea, and more over hills. That slow leak into the low feeds the rising air that makes its clouds.</p>',
      ].join(''),
    },
    {
      title: 'Fronts: where two air masses meet',
      body: [
        '<p>Large bodies of air keep the warmth and the moisture of the place they came from. Where two of them meet, they do not mix much. The edge between them is a <span class="term" data-def="The boundary between two air masses of different temperature. It is drawn on the map as a line with triangles or half-circles.">front</span>.</p>',
        '<p>Cold air is heavier. At a cold front it pushes in under the warm air like a wedge and lifts it steeply. The lifted air cools, its water turns to cloud, and a narrow band of heavy showers passes. Behind it the air is colder, the sky clears and the wind swings round.</p>',
        '<p>At a warm front it is the other way round: warm air climbs over cold air along a much gentler slope. The cloud arrives hours before the rain does, flat and grey, and the rain is light and long.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The push on the air per kilogram is (1/<i>ρ</i>)(Δ<i>p</i>/Δ<i>n</i>): four hectopascal over 200 kilometres with <i>ρ</i> = 1.2 kg/m³ gives 0.0017 m/s². The bending of the Earth is <i>f V</i>, with <i>f</i> = 2<i>Ω</i> sin <i>φ</i>, which is 0.000112 per second at 50 degrees.</p>',
        '<p>Setting them equal gives the geostrophic wind <i>V</i> = (1/<i>ρf</i>)(Δ<i>p</i>/Δ<i>n</i>), here 15 m/s or 54 km/h. Near the ground the lab adds a drag <i>kV</i>; the wind then crosses the isobars by the angle arctan(<i>k</i>/<i>f</i>) and is slower by the factor <i>f</i>/√(<i>f</i>² + <i>k</i>²).</p>',
        '<p>Around a low the path is curved, so part of the push goes into the turn: the balance becomes push = <i>V</i>²/<i>R</i> + <i>fV</i> + <i>kV</i>. That is why the wind in a tight low is weaker than the straight-line value.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The barometer came from Torricelli in 1643, but a map of pressure needs many readings at the same hour, and that needed the telegraph. From the 1860s on, weather services collected readings by wire and drew the first daily maps.</p>',
        '<p>Fronts came later. During and after the First World War, Vilhelm Bjerknes and his group in Bergen saw that the weather of the north comes in waves on the boundary between polar and tropical air. They named the boundaries after the battle lines of the war. Their picture of a low with a warm and a cold front is still drawn today.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The map is a made-up pair of a low and a high, 1,200 kilometres across, not a real weather situation. The drag is chosen so that the wind crosses the isobars by the measured angles; in truth the drag does not simply follow the latitude as it does here, so the angle changes less with latitude than the lab suggests.</p>',
        '<p>The slice through the front is a cartoon of the Norwegian picture: one slope, one rain band, a town that only feels what passes over it. Real fronts are ragged, their speed changes, and the air above them is doing its own things. Temperature, pressure and wind at the town follow smooth curves that we fitted to the typical traces, not to one measured day.</p>',
        '<p>Nothing here forecasts anything. Where a low will be tomorrow comes out of a computer that solves the equations of the air on a grid, which is a different job from reading a map.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A barometer at home that falls quickly means a low is coming, and with it wind and rain.',
    'Sailors say “low on the left”: stand with your back to the wind in the north and the low is on your left side.',
    'When a cold front has gone over, the air is often strikingly clear and you can see far.',
    'Aircraft fly around the big lows of the North Atlantic, or use their tailwind on the way east.',
    'A long band of cloud reaching from horizon to horizon is usually a front, not a single cloud.',
  ],
  misconception: {
    wrong: 'The wind blows straight from the high into the low, like water running downhill.',
    right: 'It would, if the Earth stood still. The turning Earth bends the moving air until it travels along the lines, and only friction lets it leak slowly into the low.',
  },
  relation: {
    formula: '<i>V</i> = (1/<i>ρf</i>) · Δ<i>p</i>/Δ<i>n</i>',
    meaning: 'The wind above the ground is as strong as the pressure changes over distance, divided by the density of the air and by the turning of the Earth at that latitude.',
  },
  tryThis: [
    'Pull “Isobars this far apart” from 600 km down to 80 km. The arrows grow and the point in the chart climbs.',
    'Switch “Ground below” between “Open sea” and “Hills” and watch the angle at which the wind crosses the lines.',
    'Set “Latitude” to −40. The arrows now circle the low the other way round.',
    'Choose “One parcel of air” and switch “The Earth turns” off. The parcel runs straight into the low.',
    'Choose “A front goes past”, press “Let the front pass”, and watch the temperature and the wind vane in the town.',
  ],
  predict: {
    question: 'The lines on the map lie twice as close together as yesterday. What does that mean for the wind?',
    options: ['About half as strong', 'About twice as strong', 'The same, but from another direction'],
    answer: 1,
    check: 'Set “Isobars this far apart” to 400 km, then to 200 km, and read the wind at the ground.',
    explain: 'The same step in pressure over half the distance pushes the air twice as hard, and the wind that balances it is about twice as fast. Crowded lines mean wind.',
  },
  quiz: [
    {
      q: 'You stand in Europe with your back to the wind. Where is the low pressure?',
      options: ['Somewhere to your left', 'Straight ahead of you', 'Somewhere to your right'],
      answer: 0,
      why: 'In the northern half of the world the wind travels with the low on its left. With the wind at your back, that is your left hand, a little behind it because of friction.',
    },
    {
      q: 'A cold front is forecast for the afternoon. What will you notice as it passes?',
      options: ['A long, light drizzle and slowly rising warmth', 'Thickening cloud with no wind change', 'A short heavy shower, then cooler air and a wind that swings'],
      answer: 2,
      why: 'The cold wedge lifts the warm air steeply, so the rain band is narrow and heavy. Behind it comes colder air, a clearer sky and a wind from a new direction.',
    },
    {
      q: 'Why does air not simply fill a low until the pressure is the same everywhere?',
      options: ['Because the air is too thin at the centre', 'Because the turning Earth bends the moving air sideways', 'Because low pressure holds the air back'],
      answer: 1,
      why: 'Moving air is bent, to the right in the north and the left in the south. It ends up circling the low instead of running into it, and only friction lets it leak slowly inwards.',
    },
  ],
  sources: [
    { title: 'Getting a Handle on the Wind (METEO 3 course notes)', by: 'Penn State University', year: 2024, url: 'https://courses.ems.psu.edu/meteo3/node/2226' },
    { title: 'JetStream: Air Pressure', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/atmosphere/air-pressure' },
    { title: 'JetStream: Air Masses', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/synoptic/air-masses' },
    { title: 'JetStream: The Norwegian Cyclone Model', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/synoptic/norwegian-cyclone-model' },
    { title: 'Aviation Weather, Advisory Circular 00-6A, chapter 4: Wind', by: 'Federal Aviation Administration', year: 1975, url: 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC%2000-6A%20Chap%204-6.pdf' },
  ],
};
