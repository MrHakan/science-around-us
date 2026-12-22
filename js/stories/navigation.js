export default [
  {
    slug: 'how-does-a-ship-know-where-it-is',
    q: 'How does a ship know where it is?',
    path: ['navigation', 'signals', 'relativity'],
    answer: 'Two angles fix any place on Earth: how far north or south, and how far east or west. Sailors used to read them from the stars and a good clock. Today a receiver listens to satellites that call out the time. Each delay gives a distance, and only one place fits them all.',
    steps: [
      { title: 'Two numbers are enough', text: 'There are no street names at sea. So sailors count how far they are north of the equator and how far west of Greenwich, near London. Both are angles, seen from the centre of the Earth.', view: 'home', set: { mode: 'grid', lat: 38, lon: -30, clock: 12 }, memos: [{ at: 'latArc', title: '38 degrees north', text: 'This is the latitude.' }, { at: 'lonArc', title: '30 degrees west', text: 'This is the longitude.' }] },
      { title: 'North or south: look at a star', text: 'The Pole Star stands almost exactly above the North Pole. Sail north and it climbs. Its height above the horizon, in degrees, is your latitude. Watch the arrow and the round horizon.', view: 'ship', set: { lat: 62 }, ease: 5, hold: 13, memos: [{ at: 'pole', title: 'Always the same direction', text: 'Only the ship’s horizon tilts as it sails around the ball.' }] },
      { title: 'East or west: ask a clock', text: 'Earth turns 15 degrees every hour. If the Sun is highest over your ship when it is 14:00 in Greenwich, noon has needed two hours to reach you. So you are 30 degrees west.', view: 'home', set: { lat: 38, clock: 14 }, ease: 5, hold: 14, memos: [{ at: 'noon', title: 'It is noon on this line', text: 'It moves west as the Earth turns. For this you need a clock that stays right for months.' }] },
      { title: 'Today: listen to satellites', text: 'About 30 GPS satellites circle the Earth. Each keeps calling: here I am, and this is the time. The call takes about seven hundredths of a second to arrive. That delay gives the distance.', view: 'gps', set: { mode: 'gps', sats: 1, err: 0 }, memos: [{ at: 'sat', title: '20,200 km up', text: 'The ship only listens. The satellite never hears from it.' }] },
      { title: 'Three rings cross in one place', text: 'One distance puts the ship somewhere on a ring. A second satellite adds another ring, and they cross in only two places. A third one leaves a single place. That is where the ship is.', view: 'fix', set: { sats: 3 }, ease: 3, memos: [{ at: 'fixed', title: 'Here', text: 'The only spot that has the right distance to all three.' }] },
      { title: 'But the clock must be right', text: 'Suppose the clock in your receiver is wrong by two thousandths of a second. Each distance is then wrong by 600 km, and the rings no longer meet in one point.', set: { err: 2 }, ease: 3, memos: [{ at: 'ring', title: 'Ring too large', text: 'Light travels 300 km in a thousandth of a second.' }] },
      { title: 'So a fourth one sets the clock', text: 'With a fourth satellite, only one clock error makes all the rings meet. The receiver finds it and corrects itself. That is why a cheap phone can know the time as well as an atomic clock.', set: { sats: 4 }, memos: [{ at: 'fixed', title: 'Right again', text: 'Satellite clocks also gain 38 millionths of a second a day, as relativity predicts. GPS allows for that.' }] },
    ],
    sources: [
      { title: 'Space Segment', by: 'GPS.gov', url: 'https://www.gps.gov/space-segment' },
      { title: 'Relativity in the Global Positioning System', by: 'N. Ashby', year: 2003, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5253894/' },
      { title: 'What is longitude?', by: 'NOAA Ocean Service', url: 'https://oceanservice.noaa.gov/facts/longitude.html' },
      { title: 'Assessing Cyber Challenges of Maritime Navigation', by: 'A. Androjna et al.', year: 2020, url: 'https://doi.org/10.3390/jmse8100776' },
    ],
  },
  {
    slug: 'why-do-planes-fly-curved-routes',
    q: 'Why do long flights look curved on the map?',
    path: ['navigation', 'seasons', 'scale'],
    answer: 'Because the Earth is a ball and the map is flat. The shortest way over a ball runs along a circle around its centre. When the ball is unrolled into a map, that short way turns into a curve, and the line that looks straight is really longer.',
    steps: [
      { title: 'A strange detour', text: 'A plane from Istanbul to New York follows the orange line. On this map it swings far to the north. The white line looks much shorter. Why not fly that one?', view: 'route', set: { mode: 'route', route: 'nyc', flat: 1 }, act: 'race', memos: [{ at: 'short', title: 'The way planes go', text: 'It looks like a detour.' }, { at: 'straight', title: 'Straight on the map', text: 'It keeps to nearly the same distance from the equator.' }] },
      { title: 'Let two planes race', text: 'Both start in Istanbul and fly equally fast. The one on the orange curve reaches New York first. Its way is 8,030 km long. The way along the white line is 8,620 km.', act: 'race', hold: 13, memos: [{ at: 'short', title: 'Almost 600 km shorter', text: 'That saves about 40 minutes.' }] },
      { title: 'Roll the map up again', text: 'On the globe you can see it. The orange line runs straight ahead, like a string pulled tight. The white one bends away to the south, and that is the real detour.', view: 'north', set: { flat: 0 }, ease: 5, hold: 14, memos: [{ at: 'short', title: 'The shortest way over a ball', text: 'Part of a circle around the centre of the Earth.' }] },
      { title: 'What a flat map must do', text: 'No ball can be made flat without stretching it. This map stretches everything near the poles, more and more. It keeps compass directions right, which sailors loved, but sizes are badly wrong.', view: 'route', set: { flat: 1 }, ease: 5, hold: 14, memos: [{ at: 'greenland', title: 'Greenland', text: 'Here it looks about half as big as Africa. In truth Africa is 14 times bigger.' }] },
      { title: 'London to Tokyo, past the Arctic', text: 'Here the short way climbs to 71 degrees north and saves 1,800 km, about two hours. Real flights also make use of the wind, avoid storms and go around closed air space, so they rarely follow the line exactly.', set: { route: 'tyo' }, act: 'race', hold: 13, memos: [{ at: 'short', title: 'High in the north', text: 'South of the equator it bends the other way, towards the South Pole.' }] },
    ],
    sources: [
      { title: 'The Mercator Projections', by: 'P. Osborne', year: 2013, url: 'https://doi.org/10.5281/zenodo.35392' },
      { title: 'Mercator’s Projection – a Breakthrough in Maritime Navigation', by: 'D. Smetanová et al.', year: 2016, url: 'https://doi.org/10.17818/nm/2016/si19' },
      { title: 'Great Circles on Mercator’s Chart', by: 'J. Snyder', year: 2007, url: 'https://doi.org/10.3840/07000702' },
    ],
  },
];
