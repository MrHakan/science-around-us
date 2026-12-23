export default [
  {
    slug: 'why-do-satellites-not-fall-down',
    q: 'Why do satellites not fall down?',
    path: ['orbits', 'gravity', 'circular-motion'],
    answer: 'They do fall, all the time. But a satellite also moves sideways at nearly eight kilometres per second. While it falls towards the Earth, the round Earth curves away beneath it by the same amount, so it goes round and round without coming any lower.',
    steps: [
      { title: 'There is gravity up there', text: 'Let go of a satellite 400 kilometres up, without any sideways speed. It drops straight down. At that height the Earth still pulls with 89 percent of the strength it has on the ground.', view: 'drop', set: { mode: 'launch', height: 'low', speed: 0, falls: true }, ease: 0, act: 'launch', speed: 0.065, hold: 12, memos: [{ at: 'craft', title: 'Straight down', text: 'It hits the ground after about five minutes.' }] },
      { title: 'Push it sideways', text: 'At 6.5 kilometres per second it flies a long curve, but it still comes down. White lines show where it would go without the pull. Red arrows show how far it falls meanwhile.', view: 'top', set: { speed: 6.5 }, ease: 0, act: 'launch', speed: 0.21, hold: 12, memos: [{ at: 'lands', title: 'Too slow', text: 'It falls faster than the ground curves away.' }] },
      { title: 'The ground curves away', text: 'Now 7.67 kilometres per second. The satellite falls as much as before. But it gets so far in that time that the round Earth has dropped away by just as much.', view: 'top', set: { speed: 7.67 }, ease: 0, act: 'launch', speed: 0.45, hold: 13, memos: [{ at: 'fall', title: 'Fallen in eight minutes', text: 'About 900 kilometres. The ground is now that much lower as well.' }] },
      { title: 'Falling, once round', text: 'Fall after fall adds up to a circle. After 92 minutes it is back, at the same height and the same speed. It needs no engine for that, because there is almost no air to slow it down.', view: 'home', speed: 1.1, hold: 12, memos: [{ at: 'craft', title: 'Engine off', text: 'Only one force acts on it: the pull of the Earth.' }] },
      { title: 'Faster: an oval, or goodbye', text: 'With 9.5 kilometres per second it climbs to nearly 16,000 kilometres before it falls back. From this height, 10.9 are enough to leave for good. From the ground it would take 11.2.', view: 'wide', set: { speed: 9.5, falls: false }, ease: 0, act: 'launch', speed: 2.1, hold: 14, memos: [{ at: 'farEnd', title: 'Slowest here', text: 'Climbing costs speed, falling back returns it.' }] },
      { title: 'High up, one round takes a day', text: 'Farther out the pull is weaker, so a slower speed is enough. At 35,786 kilometres a round lasts one day, as long as the Earth needs to turn. The satellite always stands above the same place.', view: 'tv', set: { height: 'tv' }, ease: 0, act: 'circle', speed: 0.8, hold: 14, memos: [{ at: 'antenna', title: 'Never has to move', text: 'That is why dishes for satellite television are fixed to the wall.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 3.4: Orbits in the Solar System', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/3-4-orbits-in-the-solar-system' },
      { title: 'Astronomy 2e, section 3.5: Motions of Satellites and Spacecraft', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/3-5-motions-of-satellites-and-spacecraft' },
      { title: 'University Physics Volume 1, section 13.4: Satellite Orbits and Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/13-4-satellite-orbits-and-energy' },
    ],
  },
  {
    slug: 'how-do-you-fly-to-mars',
    q: 'How do you hit a planet that is moving?',
    path: ['orbits', 'other-worlds', 'forces-motion'],
    answer: 'You aim at the place where the planet will be, not where it is. A flight to Mars takes about eight and a half months. So the spacecraft leaves when Mars is 44 degrees ahead of the Earth, which happens once in about 26 months.',
    steps: [
      { title: 'Start when Mars is closest', text: 'In February 2027 Mars is right next to the Earth, as it is about every 26 months. That sounds like the best day to leave. But the pale ball shows where Mars will be on the day of arrival.', view: 'mars', set: { mode: 'mars', boost: 2.94, day: 414 }, ease: 0, hold: 10, memos: [{ at: 'marsNow', title: 'Mars today', text: 'As near as it gets that year.' }, { at: 'target', text: 'Mars on the day when the spacecraft reaches its path.' }] },
      { title: 'Missed by a long way', text: 'The spacecraft needs about 259 days for half a round. In that time Mars covers only 136 degrees. When the craft gets to the path of Mars, the planet is still far behind.', act: 'launch', speed: 1.05, hold: 13, memos: [{ at: 'probe', title: 'Nobody there', text: 'More than 150 million kilometres away from Mars.' }] },
      { title: 'Why not fly straight?', text: 'The spacecraft starts from the Earth, so it already races round the Sun at 30 kilometres per second. The Sun pulls on it as well. A little extra speed turns the circle of the Earth into a longer oval.', set: { day: 319, boost: 1.2 }, ease: 0, act: 'launch', speed: 0.9, hold: 13, memos: [{ at: 'probe', title: 'Not fast enough', text: 'With only 1.2 kilometres per second extra it turns back before Mars.' }] },
      { title: 'The cheapest path', text: 'With 2.9 kilometres per second extra, the oval touches the path of Mars on the other side of the Sun. A larger push would be quicker, but it would cost far more fuel.', act: 'window', hold: 10, memos: [{ at: 'target', title: 'The meeting point', text: 'Exactly opposite the place where the flight begins.' }] },
      { title: 'Leave when Mars is 44° ahead', text: 'Mars covers 136 degrees in 259 days, the spacecraft half a circle: 180 degrees. So Mars must have a lead of 44 degrees on the day of departure.', hold: 10, memos: [{ at: 'angle', title: 'The launch window', text: 'It fits in late 2026, and then again about every 26 months.' }] },
      { title: 'Now they meet', text: 'Both arrive at the same time. Real missions correct their course a few times with small engines, and they need the strongest rockets only for the first minutes.', act: 'launch', speed: 1.05, hold: 15, memos: [{ at: 'probe', title: 'Arrived', text: 'After 259 days and nearly 600 million kilometres.' }] },
    ],
    sources: [
      { title: 'Launch window analysis in a new perspective with examples of departures from Earth to Mars', by: 'J. R. Thibodeau, V. R. Bond', year: 1972, url: 'https://ntrs.nasa.gov/citations/19720011200' },
      { title: 'Astronomy 2e, section 3.5: Motions of Satellites and Spacecraft', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/3-5-motions-of-satellites-and-spacecraft' },
    ],
  },
  {
    slug: 'why-does-the-earth-hurry-in-january',
    q: 'Why does the Earth hurry in January?',
    path: ['orbits', 'seasons', 'solar-system'],
    answer: 'The path of the Earth is a little stretched, and in early January we are closest to the Sun. On the way in, the Sun’s pull speeds the Earth up; on the way out it slows it down. So we move fastest in January and slowest in July.',
    steps: [
      { title: 'Closest in early January', text: 'Our path round the Sun is almost a circle, but the Sun is not quite in its middle. Around 3 January we are 147 million kilometres away, in July 152 million. The seasons have another cause: the tilt of the Earth.', view: 'near', set: { mode: 'year', stretch: 0.0167, areas: 'month', arrows: false }, ease: 0, act: 'january', speed: 0.22, hold: 12, memos: [{ at: 'earth', title: 'January', text: 'Three percent closer than in July.' }] },
      { title: 'One kilometre per second faster', text: 'In January the Earth covers 30.3 kilometres in a second, in July 29.3. The curve below shows the speed through the year.', view: 'year', act: 'july', speed: 0.35, hold: 11, memos: [{ at: 'earth', title: 'July', text: 'Slower by about 3,600 kilometres per hour.' }] },
      { title: 'Stretch the path to see why', text: 'Here the path is stretched far more than in reality. Now the difference is easy to see: a rush past the Sun, then a slow turn far outside.', view: 'above', set: { stretch: 0.45 }, act: 'july', ease: 3, speed: 0.75, hold: 14, memos: [{ at: 'sunAt', title: 'The Sun is off the middle', text: 'It sits at one of two special points of the oval, called a focus.' }] },
      { title: 'Falling in, climbing out', text: 'On the way in, the pull of the Sun has a part that points forwards. It speeds the planet up, like a ball rolling downhill. On the way out the same pull holds it back.', view: 'above', set: { arrows: true }, act: 'july', speed: 0.8, hold: 15, memos: [{ at: 'earth', title: 'Pull and speed', text: 'Watch the angle between the two arrows.' }] },
      { title: 'Equal slices in equal times', text: 'Johannes Kepler found the exact rule about 400 years ago. The line from the Sun to the planet sweeps over the same area in every 30 days: short and wide near the Sun, long and thin far away.', view: 'above', set: { arrows: false }, act: 'january', speed: 0.45, hold: 13, memos: [{ at: 'january', title: 'Short and wide', text: 'Thirty days near the Sun.' }, { at: 'july', title: 'Long and thin', text: 'Different shape, same area.' }] },
      { title: 'So the northern winter is shorter', text: 'Back to the real path. Because we hurry in January, the half year from September to March lasts 179 days. The summer half, from March to September, has 186.', view: 'year', set: { stretch: 0.0167, areas: 'half' }, act: 'january', speed: 0.6, hold: 13, memos: [{ at: 'equinox', title: 'Day and night equally long', text: 'Count the days in a calendar: spring to autumn is a week longer.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 3.1: The Laws of Planetary Motion', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/3-1-the-laws-of-planetary-motion' },
      { title: 'Kepler’s Differential Equations', by: 'M. Holder', year: 2011, url: 'https://arxiv.org/abs/1105.3964' },
      { title: 'Earth Fact Sheet', by: 'NASA', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html' },
    ],
  },
];
