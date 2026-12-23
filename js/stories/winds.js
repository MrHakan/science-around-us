export default [
  {
    slug: 'why-does-the-wind-blow',
    q: 'Why does the wind blow?',
    path: ['winds', 'atmosphere', 'heat'],
    answer: 'Because the Sun does not warm everything equally. Over warm ground the air swells, gets lighter and rises, so the pressure there is a little lower. Cooler, heavier air from the side flows in to fill the gap. That flow is the wind. It works on a beach and on the whole Earth, whose turning also bends the winds.',
    steps: [
      { title: 'A calm morning', text: 'A quarter past seven at the coast. Land and sea are equally warm, and the air hardly moves. The child cannot get the kite to fly.', view: 'home', set: { mode: 'coast', hour: 7.25, west: 'sea', clouds: false }, ease: 0, hold: 11, memos: [{ at: 'kite', title: 'No wind', text: 'The kite hangs on its string.' }] },
      { title: 'The land gets hot first', text: 'Now it is two in the afternoon. The Sun has heated the land to about 30 degrees, and the dry sand on top is hotter still. The sea has stayed at 22. It takes far more heat to warm water, and light and waves spread that heat deep down.', set: { hour: 14 }, ease: 6, hold: 15, memos: [{ at: 'sand', title: 'Hot sand', text: 'Only a thin skin is heated, so it warms fast.' }, { at: 'sea', title: 'Cool sea', text: 'It hardly changes from day to night.' }] },
      { title: 'Warm air rises, cool air flows in', text: 'The warm air over the land swells and rises. There is less air left above the ground, so the pressure drops a little. The heavier air over the sea pushes in: a sea breeze. Air always flows towards the lower pressure.', view: 'beach', hold: 15, memos: [{ at: 'inflow', title: 'The wind', text: 'Cool air from the sea, about as fast as a cyclist.' }, { at: 'aloft', title: 'Way back', text: 'Higher up the air returns to the sea.' }] },
      { title: 'At night it turns round', text: 'After sunset the land cools quickly, and by three in the morning it is colder than the sea. Now the air rises over the water, and a weak wind blows from the land. Fishermen used it to sail out before dawn.', view: 'home', set: { hour: 3 }, ease: 0, hold: 14, memos: [{ at: 'low', title: 'Lower pressure', text: 'This time it lies over the warmer sea.' }] },
      { title: 'Take the sea away', text: 'Afternoon again, but with land on both sides. Everything is equally hot, no side has lower pressure, and there is no wind to speak of. It is the difference that counts, not the heat.', set: { hour: 14, west: 'land' }, ease: 0, hold: 13, memos: [{ at: 'kite', title: 'Hot, and calm', text: 'Same Sun, same heat, no difference: no wind.' }] },
      { title: 'The same on the whole Earth', text: 'The equator gets much more sunlight than the poles. So air rises there, and winds blow in from north and south. The turning of the Earth bends them: to the right in the north, to the left in the south.', view: 'globe', set: { mode: 'globe', spin: 1, month: 4, belts: false }, ease: 0, hold: 15, memos: [{ at: 'trades', title: 'Trade winds', text: 'Bent winds that carried sailing ships to America.' }, { at: 'equator', title: 'Rising air', text: 'A ring of clouds and rain.' }] },
    ],
    sources: [
      { title: 'Sea and Lake Breezes: A Review of Numerical Studies', by: 'E. T. Crosman, J. D. Horel', year: 2010, url: 'https://doi.org/10.1007/s10546-010-9517-9' },
      { title: 'The influence of synoptic wind on land–sea breezes', by: 'M. Allouche et al.', year: 2023, url: 'https://doi.org/10.1002/qj.4552' },
      { title: 'Origin of Wind', by: 'US National Weather Service', url: 'https://www.noaa.gov/jetstream/synoptic/origin-of-wind' },
    ],
  },
  {
    slug: 'why-are-deserts-where-they-are',
    q: 'Why are the great deserts all on the same two belts?',
    path: ['winds', 'water-cycle', 'atmosphere'],
    answer: 'Because air sinks there. Warm, damp air rises at the equator and rains out its water. High up it flows away, and at about 30 degrees north and south it comes down again. Sinking air gets warmer and dries out, so clouds dissolve. Under it lie the Sahara, Arabia, the Kalahari and the deserts of Australia.',
    steps: [
      { title: 'Two dry belts', text: 'Look for the sand-coloured land. The Sahara and Arabia lie on one belt, at about 25 degrees north. The Kalahari and the deserts of Australia lie at the same distance south. This is no accident.', view: 'globe', set: { mode: 'globe', spin: 1, month: 4, belts: true }, ease: 0, memos: [{ at: 'sahara', title: 'The Sahara', text: 'Almost as large as the United States.' }, { at: 'rainbelt', title: 'The rain belt', text: 'And here lie the great rainforests.' }] },
      { title: 'At the equator the air goes up', text: 'Follow one kilogram of air. Over the rainforest it is warm and holds about 19 grams of water. It rises, cools, and cannot hold the water any longer. The water falls as rain.', view: 'belt', set: { mode: 'belt', trip: 0, damp: 80 }, act: 'go', hold: 12, memos: [{ at: 'tower', title: 'Thunder clouds', text: 'Up to 15 kilometres high.' }, { at: 'jar', title: 'Its water', text: 'Glass: what it could hold. Blue: what it has.' }] },
      { title: 'High up: ice cold and dry', text: 'At 15 kilometres the air has about minus 70 degrees. Almost all of its water is gone. It cannot rise farther, so it drifts away towards the north.', set: { trip: 52 }, ease: 3, hold: 12, memos: [{ at: 'parcel', title: 'Almost empty', text: 'Only about a thousandth of the water is left.' }] },
      { title: 'Down again, hot and thirsty', text: 'At about 30 degrees north the air sinks. The pressure grows, squeezes it and makes it warm. Warm air could hold a lot of water, but this air has hardly any. Clouds dissolve, and the Sun shines day after day.', view: 'desert', set: { trip: 85 }, ease: 5, hold: 15, memos: [{ at: 'dunes', title: 'Desert', text: 'The air could hold about ten times the water it has.' }, { at: 'parcel', title: '36 °C', text: 'Hot, and very dry.' }] },
      { title: 'Why does it sink just there?', text: 'Stop the Earth. Now the air runs all the way to the poles, in one large loop, and the dry belts are gone. On the turning Earth the air high up is bent aside into a strong west wind and cannot get past about 30 degrees.', view: 'globe', set: { mode: 'globe', belts: true, spin: 0 }, ease: 4, hold: 16, memos: [{ at: 'cells', title: 'One big loop', text: 'On Venus, which turns very slowly, the loops reach much closer to the poles.' }] },
      { title: 'The belts move with the seasons', text: 'Start the Earth again and let the year run. The rain belt follows the Sun, and the dry belts go with it. South of the Sahara this brings one rainy season a year. Mountains and cold seas make deserts in other places too.', view: 'globe', set: { spin: 1 }, ease: 0, act: 'year', hold: 16, memos: [{ at: 'rainbelt', title: 'North in summer', text: 'About ten degrees north in August.' }] },
    ],
    sources: [
      { title: 'Is Hadley Cell Expanding?', by: 'T. Xian et al.', year: 2021, url: 'https://doi.org/10.3390/atmos12121699' },
      { title: 'Width of the Hadley cell in simple and comprehensive general circulation models', by: 'D. M. W. Frierson et al.', year: 2007, url: 'https://doi.org/10.1029/2007GL031115' },
      { title: 'The Global Precipitation Climatology Project (GPCP) Monthly Analysis (New Version 2.3) and a Review of 2017 Global Precipitation', by: 'R. F. Adler et al.', year: 2018, url: 'https://doi.org/10.3390/atmos9040138' },
      { title: 'Biology 2e, section 44.3: Terrestrial Biomes', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/44-3-terrestrial-biomes' },
    ],
  },
];
