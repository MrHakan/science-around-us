export default [
  {
    slug: 'why-does-the-wind-go-round-a-low',
    q: 'Why does the wind go round a low instead of into it?',
    path: ['weather-maps', 'winds', 'storms'],
    answer: 'Air is pushed from high pressure towards low pressure. But as soon as it moves, the turning Earth bends its path, to the right in the north. The two balance when the air travels along the lines of equal pressure. Only friction near the ground lets it slide slowly inwards.',
    steps: [
      { title: 'One parcel of air', text: 'Here is a flat piece of land with lines of equal pressure, four hectopascal apart. Low pressure lies at the top, high at the bottom. A parcel of air is let go. Nothing is pushing it sideways.', view: 'forces', set: { mode: 'forces', gap: 200, ground: 'land', lat: 50, spin: false }, act: 'blow', hold: 12, memos: [{ at: 'pgf', title: 'The push', text: 'From the high towards the low, straight across the lines.' }] },
      { title: 'Without the turning Earth', text: 'It runs straight into the low and fills it. On a world that did not turn, every low would be gone in a few hours. Ours does turn.', view: 'forces', hold: 11, memos: [{ at: 'parcel', title: 'Straight in', text: 'The push alone can do nothing else.' }] },
      { title: 'The ground turns under it', text: 'Now with the real Earth. The faster the air moves, the more it is bent, to the right in the northern half of the world. The path curves round until the bend holds the push in balance.', view: 'turn', set: { spin: true }, act: 'blow', hold: 14, memos: [{ at: 'cor', title: 'The turn of the Earth', text: 'It always acts across the way the air moves.' }] },
      { title: 'Along the lines, not across them', text: 'In the end the wind blows along the lines, with the low on its left here in the north. High above the ground that is almost exactly so. It is called the geostrophic wind.', view: 'turn', hold: 13, memos: [{ at: 'parcel', title: 'In balance', text: 'Push and bend are equal and opposite.' }] },
      { title: 'Friction lets it leak inwards', text: 'Near the ground, trees, houses and waves hold the air back. Slower air is bent less, so the push wins a little and the wind crosses the lines inwards, by about 30 degrees over land and 10 over the sea.', view: 'home', set: { mode: 'map' }, hold: 14, memos: [{ at: 'low', title: 'The low', text: 'Air spirals in, rises, cools and makes cloud and rain.' }] },
      { title: 'Why lows are wet and highs are dry', text: 'What flows in has to go somewhere, and it goes up. Rising air cools and its water turns to cloud. In the high the opposite happens: air sinks, warms and dries. That is the weather in one picture.', view: 'low', hold: 14, memos: [{ at: 'high', title: 'The high', text: 'Sinking air, dissolving cloud, fair weather.' }] },
    ],
    sources: [
      { title: 'Getting a Handle on the Wind (METEO 3 course notes)', by: 'Penn State University', year: 2024, url: 'https://courses.ems.psu.edu/meteo3/node/2226' },
      { title: 'Aviation Weather, Advisory Circular 00-6A, chapter 4: Wind', by: 'Federal Aviation Administration', year: 1975, url: 'https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC%2000-6A%20Chap%204-6.pdf' },
      { title: 'JetStream: Air Masses', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/synoptic/air-masses' },
    ],
  },
  {
    slug: 'what-happens-when-a-cold-front-passes',
    q: 'What happens when a cold front passes?',
    path: ['weather-maps', 'water-cycle', 'winds'],
    answer: 'A wedge of cold air pushes in under the warm air and lifts it fast. The lifted air cools, its water turns to cloud, and a narrow band of heavy showers goes over. Behind it the wind swings round, the air is colder and the sky clears.',
    steps: [
      { title: 'A warm afternoon', text: 'A slice through the air, twelve kilometres wide at the bottom. It is 21 degrees in the town, the wind is from the south, and far to the west a line of cold air is coming at about 35 kilometres an hour.', view: 'front', set: { mode: 'front', kind: 'cold', hour: 0 }, ease: 0, hold: 12, memos: [{ at: 'vane', title: 'The town', text: 'Thermometer, barometer and wind vane. Their traces are drawn below.' }] },
      { title: 'A wedge, not a wall', text: 'Cold air is heavier, so it does not push the warm air sideways. It slides underneath and lifts it. The blue wedge rises about one metre in seventy along its front.', view: 'wedge', set: { hour: 2 }, ease: 3, hold: 13, memos: [{ at: 'nose', title: 'The cold nose', text: 'Steep, and that is why the lifting is sudden.' }] },
      { title: 'Towers of cloud', text: 'The lifted air cools as it rises. Its water turns to drops, and the cloud grows upwards in towers. The rain band of a cold front is narrow: often only twenty or thirty kilometres wide.', view: 'front', set: { hour: 2.5 }, ease: 2, hold: 13, memos: [{ at: 'cloudtop', title: 'Straight up', text: 'These towers can reach ten kilometres and bring thunder.' }] },
      { title: 'The shower, and the swing', text: 'The front goes over the town. In half an hour the temperature falls by several degrees, the pressure stops falling and starts to rise, and the wind swings from south to west.', view: 'town', set: { hour: 3.2 }, ease: 2.5, hold: 14, memos: [{ at: 'vane', title: 'It swings', text: 'The vane turns clockwise. Sailors call that veering.' }] },
      { title: 'Behind it: clear and cool', text: 'Three hours later the sky is open, the air is twelve degrees instead of twenty-one, and a brisk wind is blowing. The cold air is now over the town, with the warm air far above it.', view: 'front', set: { hour: 6 }, ease: 4, hold: 13, memos: [{ at: 'warm', title: 'Gone east', text: 'The warm air has not vanished: it has been pushed upwards and away.' }] },
      { title: 'A warm front is the other way round', text: 'Here warm air climbs over cold air, and the slope is three times gentler. So the cloud comes hours earlier, flat and grey, and the rain is light and lasts for hours. On the map both are lines, with triangles or half-circles.', view: 'front', set: { kind: 'warm', hour: 4 }, ease: 3, hold: 15, memos: [{ at: 'rain', title: 'Long and light', text: 'Drizzle for half a day instead of a sharp shower.' }] },
    ],
    sources: [
      { title: 'JetStream: Air Masses', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/synoptic/air-masses' },
      { title: 'JetStream: The Norwegian Cyclone Model', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/synoptic/norwegian-cyclone-model' },
      { title: 'Short-term impacts of cold front passage on coastal water quality and material transport', by: 'A. Katkar et al.', year: 2025, url: 'https://doi.org/10.1038/s41598-025-27299-w' },
    ],
  },
  {
    slug: 'what-do-the-lines-on-a-weather-map-mean',
    q: 'What do the lines on a weather map mean?',
    path: ['weather-maps', 'atmosphere'],
    answer: 'Each line joins places with the same air pressure, four hectopascal apart. Where the lines crowd together, the push is strong and so is the wind. The letters mark the centres: L where air rises and it rains, H where it sinks and the sky clears.',
    steps: [
      { title: 'Rings around two centres', text: 'The map is twelve hundred kilometres wide. Every line joins places where the barometer reads the same. Here they lie two hundred kilometres apart, and the wind at the ground is about 30 kilometres an hour.', view: 'home', set: { mode: 'map', gap: 200, ground: 'land', lat: 50 }, hold: 13, memos: [{ at: 'isobar', title: 'Lines of equal pressure', text: 'Four hectopascal from one to the next.' }] },
      { title: 'Crowded lines, strong wind', text: 'Now the same pressure difference over only eighty kilometres. The arrows grow: the wind is well over 60 kilometres an hour. A glance at the spacing tells a sailor more than any number on the map.', view: 'home', set: { gap: 80 }, ease: 3, hold: 13, memos: [{ at: 'table', title: 'Read the gaps', text: 'Half the gap, about twice the wind.' }] },
      { title: 'The sea is smoother', text: 'The same map over the open sea. There is less to hold the air back, so the wind is stronger and follows the lines more closely. Over hills it is weaker and cuts across them at a wider angle.', view: 'home', set: { gap: 200, ground: 'sea' }, ease: 2, hold: 13, memos: [{ at: 'red', title: 'A parcel on its way', text: 'It spirals into the low, slowly.' }] },
      { title: 'Nearer the equator', text: 'At 20 degrees the Earth bends the wind much less. The same crowding of the lines now drives a much stronger wind. Right on the equator there is no bending at all, and lows as we know them cannot form there.', view: 'home', set: { ground: 'land', lat: 20 }, ease: 3, hold: 14, memos: [{ at: 'table', title: 'The turn depends on where you are', text: 'Strongest at the poles, nothing at the equator.' }] },
      { title: 'South of the equator, the other way', text: 'In the southern half of the world the bending goes the other way, so the wind circles a low clockwise. The map looks the same; the arrows do not.', view: 'low', set: { lat: -40 }, ease: 3, hold: 13, memos: [{ at: 'low', title: 'The same low', text: 'Air still spirals in and rises. Only the sense of the turn changes.' }] },
      { title: 'What a forecaster does with it', text: 'Today a computer takes the measurements, chops the air into a grid and works out every box an hour ahead, over and over. The map stays, because it tells a person in one glance where the wind and the rain will be.', view: 'home', set: { lat: 50, gap: 200 }, ease: 3, hold: 15, memos: [{ at: 'table', title: 'Still drawn', text: 'Lines and fronts are a summary made for human eyes.' }] },
    ],
    sources: [
      { title: 'JetStream: Air Pressure', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/atmosphere/air-pressure' },
      { title: 'Getting a Handle on the Wind (METEO 3 course notes)', by: 'Penn State University', year: 2024, url: 'https://courses.ems.psu.edu/meteo3/node/2226' },
      { title: 'JetStream: Synoptic Meteorology', by: 'National Oceanic and Atmospheric Administration', year: 2024, url: 'https://www.noaa.gov/jetstream/synoptic' },
    ],
  },
];
