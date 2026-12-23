export default [
  {
    slug: 'where-does-rain-come-from',
    q: 'Where does rain come from?',
    path: ['water-cycle', 'heat', 'water'],
    answer: 'Mostly from the sea. The Sun warms the water and some of it drifts into the air as an invisible gas. When that air rises it cools, and the gas turns into tiny cloud droplets. Droplets join up until they are heavy enough to fall as rain, and rivers carry the water back.',
    steps: [
      { title: 'The Sun lifts water out of the sea', text: 'Sunlight warms the surface. Molecules break free one by one and mix into the air as water vapour, a gas you cannot see. The salt stays behind.', view: 'sea', set: { mode: 'mountain', humidity: 65, warmth: 22, peak: 2.5 }, memos: [{ at: 'sea', title: 'Evaporation', text: 'Every blue dot is water in the form of gas. Real vapour is invisible.' }] },
      { title: 'Rising air gets colder', text: 'The wind pushes the damp air up the mountain. Higher up the air is thinner, so it spreads out, and spreading out costs it warmth.', view: 'home', hold: 13, memos: [{ at: 'parcel', title: 'One balloonful of air', text: 'It cools by about 10 °C for every kilometre it climbs.' }] },
      { title: 'A cloud appears', text: 'Cold air can hold less vapour than warm air. At a certain height it is full, and the extra vapour turns into droplets on specks of dust and salt. That height is the flat underside of the cloud.', view: 'slope', hold: 13, memos: [{ at: 'base', title: 'Full of water', text: 'Here the air has cooled to about 14 °C.' }] },
      { title: 'Droplets join into drops', text: 'A cloud droplet is far too light to fall as rain. But the larger ones sink through the small ones, touch them and swallow them. In cold clouds, growing ice crystals do much of this work, and the rain starts out as snow.', view: 'cube', set: { mode: 'cloud', collide: true, updraft: 0.5 }, hold: 17, memos: [{ at: 'big', title: 'Growing by collision', text: 'One raindrop holds the water of about a million cloud droplets.' }] },
      { title: 'It rains, and the loop closes', text: 'The heavy drops fall on the slope. Streams collect the water and bring it back to the sea. On average a water molecule spends only about eight to ten days in the air before it falls again.', view: 'sea', set: { mode: 'mountain' }, hold: 14, memos: [{ at: 'rain', title: 'Rain', text: 'A third of the vapour in this air falls out before the peak.' }, { at: 'river', title: 'Back to the sea', text: 'The same water, ready for another round.' }] },
    ],
    sources: [
      { title: 'The residence time of water in the atmosphere revisited', by: 'R. van der Ent, O. Tuinenburg', year: 2017, url: 'https://doi.org/10.5194/hess-21-779-2017' },
      { title: 'Are turbulence effects on droplet collision–coalescence a key to understanding observed rain formation in clouds?', by: 'K. K. Chandrakar et al.', year: 2024, url: 'https://doi.org/10.1073/pnas.2319664121' },
      { title: 'The role of air turbulence in warm rain initiation', by: 'L.-P. Wang, W. W. Grabowski', year: 2009, url: 'https://doi.org/10.1002/asl.210' },
      { title: 'The Water Cycle', by: 'NASA Science', url: 'https://science.nasa.gov/earth/earth-observatory/the-water-cycle/' },
    ],
  },
  {
    slug: 'why-do-clouds-float',
    q: 'Clouds weigh hundreds of tonnes, so why do they float?',
    path: ['water-cycle', 'atmosphere', 'forces-motion'],
    answer: 'A cloud is not one heavy thing. Its water is spread over about a hundred million billion droplets, each so small that it sinks only about a centimetre per second. The air in a cloud usually rises faster than that, so the droplets are carried along. When they grow large, they do fall: that is rain.',
    steps: [
      { title: 'As heavy as a full jumbo jet', text: 'A fair-weather cloud one kilometre wide, high and deep holds about 500 tonnes of water. Gathered together, all of it would make a single drop only ten metres across.', view: 'kilo', set: { mode: 'cloud', collide: false, size: -1.7, updraft: 0 }, memos: [{ at: 'all', title: 'All the water', text: 'The whole cloud’s water, drawn at the same scale. Look closely: it is tiny.' }] },
      { title: 'Spread very thin', text: 'Now take one cubic metre from the cloud. It holds half a gram of water, about ten large raindrops. The air in the same space weighs a whole kilogram: two thousand times more.', view: 'cube', memos: [{ at: 'drop', title: 'A droplet', text: 'A fiftieth of a millimetre wide. Real ones are far smaller and more numerous than drawn here.' }] },
      { title: 'They do fall, but very slowly', text: 'Gravity pulls on each droplet. But something this small has a lot of surface for its weight, so the air holds it back. In still air it sinks about one centimetre in a second.', hold: 12, memos: [{ at: 'fall', title: 'Slow fall', text: 'At this speed it needs a whole day to come down one kilometre.' }] },
      { title: 'Rising air carries them', text: 'Clouds form where air rises, often at half a metre per second or more. That is forty times faster than the droplets sink, so up they go. Droplets that leave the damp air dry up and vanish.', set: { updraft: 0.5 }, hold: 12, memos: [{ at: 'lift', title: 'Rising air', text: 'The same air that cooled and made the cloud.' }] },
      { title: 'Bigger drops win', text: 'Let the drops grow to two millimetres. Now they weigh a million times more and fall at almost 7 metres per second. No gentle breeze can hold them, and it rains.', set: { size: 0.3 }, ease: 4, hold: 14, memos: [{ at: 'fall', title: 'Too heavy to carry', text: 'Weight grows faster with size than the drag of the air does.' }] },
    ],
    sources: [
      { title: 'Aerosol effect on the mobility of cloud droplets', by: 'I. Koren et al.', year: 2015, url: 'https://doi.org/10.1088/1748-9326/10/10/104011' },
      { title: 'Quantifying the effect of aerosol on vertical velocity and effective terminal velocity in warm convective clouds', by: 'G. Dagan et al.', year: 2018, url: 'https://doi.org/10.5194/acp-18-6761-2018' },
      { title: 'How Much Does a Cloud Weigh?', by: 'U.S. Geological Survey', url: 'https://www.usgs.gov/special-topics/water-science-school/science/how-much-does-a-cloud-weigh' },
      { title: 'University Physics Volume 1, section 14.7: Viscosity and Turbulence', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/14-7-viscosity-and-turbulence' },
    ],
  },
  {
    slug: 'why-is-the-grass-wet-on-a-dry-morning',
    q: 'Why is the grass wet after a dry night?',
    path: ['water-cycle', 'heat', 'phase-changes'],
    answer: 'The water comes out of the air. On a clear night grass sends its heat up into the sky and becomes colder than the air around it. Air touching the cold blades can no longer hold all its water vapour, and some of it turns into drops: dew.',
    steps: [
      { title: 'After sunset', text: 'It is a calm, clear evening. Grass and air both have 15 °C and everything is dry. The air holds water vapour, but you cannot see it.', view: 'lawn', set: { mode: 'lawn', hours: 0, damp: 75, cloudy: false }, memos: [{ at: 'grass', title: 'Dry grass', text: 'As warm as the air, for now.' }] },
      { title: 'Grass sends its heat to the sky', text: 'Everything warm gives off invisible infrared light. With no Sun and no clouds, much less comes back from the sky, so the grass cools. It drops below the temperature of the air.', set: { hours: 5 }, ease: 6, hold: 14, memos: [{ at: 'heat', title: 'Infrared light', text: 'Heat leaving for the cold sky. Your eyes cannot see it, but a heat camera can.' }] },
      { title: 'Water settles on the blades', text: 'Air that touches a cold blade cools too. Below its dew point it cannot keep all its vapour, and drops grow. The same thing happens on a cold bottle from the fridge.', view: 'blades', set: { hours: 9 }, ease: 6, hold: 15, memos: [{ at: 'dew', title: 'Dew', text: 'It does not fall from above. It forms right here, out of the air.' }] },
      { title: 'Hardly any under the table', text: 'The table is much warmer than the clear sky, and its underside shines infrared light down on the grass. So the grass below stays warmer, and very little dew forms there. Look under a garden table one morning.', view: 'table', memos: [{ at: 'dry', title: 'Sheltered from the sky', text: 'The table is not keeping water off the grass. It is keeping the grass warm.' }] },
      { title: 'Now bring in clouds', text: 'Clouds send infrared light back, like a blanket over the whole lawn. The grass stays warm, and in the morning it is dry. A windy night does the same by stirring in warmer air.', view: 'lawn', set: { cloudy: true }, hold: 13, memos: [{ at: 'sky', title: 'Heat comes back', text: 'A wet lawn in the morning tells you the night was clear and calm.' }] },
    ],
    sources: [
      { title: 'Control of Dew and Frost Formations on Leaf by Radiative Cooling', by: 'T. Matsui et al.', year: 1981, url: 'https://doi.org/10.2525/ecb1963.19.51' },
      { title: 'The role of dew and radiation fog inputs in the local water cycling of a temperate grassland during dry spells in central Europe', by: 'Y. Li et al.', year: 2021, url: 'https://doi.org/10.5194/hess-25-2617-2021' },
      { title: 'Dew as a sustainable non-conventional water resource: a critical review', by: 'M. Tomaszkiewicz et al.', year: 2015, url: 'https://doi.org/10.1139/er-2015-0035' },
      { title: 'University Physics Volume 2, section 1.6: Mechanisms of Heat Transfer', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer' },
    ],
  },
];
