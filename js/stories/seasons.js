export default [
  {
    slug: 'why-is-summer-warm',
    q: 'Why is it warm in summer and cold in winter?',
    path: ['seasons', 'light-color', 'heat'],
    answer: 'Because Earth leans. In June the northern half leans towards the Sun: the Sun climbs high, its light falls steeply on the ground, and the days are long. Half a year later it leans away, and everything is the other way round. The distance to the Sun is not the reason.',
    steps: [
      { title: 'It is not the distance', text: 'Earth’s path around the Sun is almost a perfect circle. We are closest in early January, in the middle of the northern winter. So being near cannot be what makes summer.', view: 'home', set: { mode: 'orbit', run: false, lean: true, lat: 50, day: 3 }, memos: [{ at: 'near', title: 'Early January: 147 million km', text: 'The closest point of the year.' }, { at: 'far', title: 'Early July: 152 million km', text: 'The farthest, and warm in the north.' }] },
      { title: 'Earth leans, always the same way', text: 'Earth spins around a line that is tilted by 23.4 degrees. It keeps pointing at the same star all year. So in June the northern half leans towards the Sun, and in December away from it.', view: 'home', set: { run: true }, hold: 14, memos: [{ at: 'axis', title: 'The axis', text: 'It does not swing around. Only our place beside the Sun changes.' }] },
      { title: 'June: long days in the north', text: 'The Sun shines from the right. The ring marks everything 50 degrees north, about as far as Paris or Vancouver. Most of the ring is in the light, so each turn of the Earth gives 16 hours of day.', view: 'globe', set: { mode: 'globe', run: false, day: 172 }, memos: [{ at: 'ring', title: 'Yellow is day, blue is night', text: 'The longer the yellow part, the longer the day.' }] },
      { title: 'A high Sun warms best', text: 'Stand on that ring at noon in June. The Sun is high, and a beam of light lands on a small patch of ground. All its energy goes into that patch.', view: 'patch', set: { mode: 'sky' }, act: 'noon', memos: [{ at: 'patch', title: 'Light packed tightly', text: 'The patch is hardly wider than the beam.' }] },
      { title: 'December: a low Sun, a short day', text: 'Same place, same Sun, same beam. But now it comes in at a slant and spreads over three times as much ground. And the Sun is up for only 8 hours.', view: 'patch', set: { day: 355 }, ease: 3, hold: 12, memos: [{ at: 'patch', title: 'Light spread thin', text: 'Each piece of ground gets much less warmth.' }] },
      { title: 'Now take the lean away', text: 'If Earth stood upright, the Sun would take the same path through the sky every day. The day would last 12 hours all year, and the seasons would be gone.', view: 'sky', set: { lean: false, run: true }, act: 'noon', hold: 12, memos: [{ at: 'top', title: 'Never higher, never lower', text: 'The daylight line under the scene goes flat too.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 4.2: The Seasons', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/4-2-the-seasons' },
      { title: 'Misconstruals or more? The interactions of orbit diagrams and explanations of the seasons', by: 'V. R. Lee', year: 2010, url: 'https://digitalcommons.usu.edu/itls_facpub/258/' },
      { title: 'What Causes the Seasons?', by: 'NASA Space Place', url: 'https://spaceplace.nasa.gov/seasons/en/' },
    ],
  },
  {
    slug: 'why-does-the-sun-not-set-in-an-arctic-summer',
    q: 'Why does the Sun not set in an Arctic summer?',
    path: ['seasons', 'navigation', 'body-clock'],
    answer: 'In June the top of the leaning Earth points towards the Sun. Places near the pole then stay on the sunlit side during the whole turn of the Earth. The Sun only goes round the sky, low in the north at midnight, without sinking below the horizon.',
    steps: [
      { title: 'Midnight, and the Sun is up', text: 'This is a place 70 degrees north, at the top of Norway, on 21 June. The clock says midnight. The Sun stands just above the northern horizon.', view: 'horizon', set: { mode: 'sky', run: false, lean: true, lat: 70, day: 172 }, act: 'midnight', memos: [{ at: 'sunNow', title: 'The midnight Sun', text: 'About 3 degrees up: two fingers held at arm’s length.' }] },
      { title: 'Follow it for a day', text: 'The Sun goes all the way round the sky. It is highest in the south at noon and lowest in the north at midnight. It never touches the ground.', view: 'sky', act: 'spin', hold: 17, memos: [{ at: 'top', title: 'Noon', text: 'Even now it is only 43 degrees high, so the summer stays cool.' }] },
      { title: 'Seen from space', text: 'Sunlight comes from the right, and the North Pole leans into it. As Earth turns, the person walks around the whole ring without ever reaching the dark side.', view: 'north', set: { mode: 'globe' }, hold: 13, memos: [{ at: 'ring', title: 'All yellow', text: 'No part of this ring is in the shadow.' }] },
      { title: 'Go south and night returns', text: 'At 55 degrees north the ring dips into the dark for about seven hours. The border is the Arctic Circle, at about 66 and a half degrees. Only north of it can the Sun stay up all night.', set: { lat: 55 }, ease: 3, memos: [{ at: 'night', title: 'A short night', text: 'Edinburgh and Copenhagen are about this far north.' }] },
      { title: 'Half a year later: no day at all', text: 'In December the pole leans away. Now the ring at 70 degrees north never reaches the light. The Sun stays below the horizon for about two months.', set: { lat: 70, day: 355 }, ease: 3, hold: 12, memos: [{ at: 'ring', title: 'All blue', text: 'At noon there is only a glow, like after sunset.' }] },
      { title: 'How do people sleep?', text: 'Better than you might think. A study of 21,000 people aged 40 and older in Tromsø found that they sleep about as long in summer as in winter. The researchers suggest that the many lamps of the town may help.', view: 'horizon', set: { mode: 'sky', day: 172 }, act: 'midnight', memos: [{ at: 'place', text: 'Reindeer keep a daily rhythm too, even when it never gets dark.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 4.2: The Seasons', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/4-2-the-seasons' },
      { title: 'Sleep in the land of the midnight sun and polar night: The Tromsø study', by: 'B. Sivertsen et al.', year: 2020, url: 'https://hdl.handle.net/11250/2755604' },
      { title: 'Circadian rhythmicity persists through the Polar night and midnight sun in Svalbard reindeer', by: 'W. Arnold et al.', year: 2018, url: 'https://doi.org/10.1038/s41598-018-32778-4' },
      { title: 'Midnight Sun to Polar Night: A Model of Seasonal Light in the Barents Sea', by: 'S. Connan-McGinty et al.', year: 2022, url: 'https://doi.org/10.1029/2022ms003198' },
    ],
  },
];
