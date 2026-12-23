export default {
  id: 'navigation',
  title: 'Finding your way: latitude, longitude and GPS',
  field: 'earth',
  simple: [
    'Latitude says how far north or south of the equator you are, and longitude how far east or west of Greenwich.',
    'At sea, one nautical mile is one minute of latitude, and a knot is one nautical mile per hour.',
    'The noon Sun gives your latitude, a clock gives your longitude, and today GPS works both out from satellite time signals.',
  ],
  sections: [
    {
      title: 'An address for every place on Earth',
      body: [
        '<p>Imagine lines drawn on a globe. Some circle it from east to west, like the equator. Others run from pole to pole, like the segments of an orange. Together they make a grid, so every place on Earth has its own address.</p>',
        '<p>Your <span class="term" data-def="How far north or south of the equator a place is, as an angle from 0° at the equator to 90° at each pole.">latitude</span> says how far north or south of the equator you are. It runs from 0° at the equator to 90° at each pole. Your <span class="term" data-def="How far east or west of Greenwich a place is, as an angle from 0° up to 180° east or west.">longitude</span> says how far east or west you are. It is counted from the <span class="term" data-def="The north–south line through Greenwich in London from which longitude is counted. It is 0° longitude.">prime meridian</span>, a line through Greenwich in London. Longitude goes up to 180° east or west, on the far side of the world.</p>',
        '<p>Istanbul lies at about 41° north and 29° east. So it is a little less than halfway from the equator to the North Pole.</p>',
      ].join(''),
    },
    {
      title: 'Nautical miles and knots',
      body: [
        '<p>Each degree is split into 60 minutes, like an hour. Sailors made one minute of latitude their unit of distance, the <span class="term" data-def="A unit of distance at sea: 1852 metres, about one minute of latitude.">nautical mile</span>. It is 1852 metres, about 15 percent longer than a mile on land. A ship’s speed is given in <span class="term" data-def="A speed of one nautical mile per hour, about 1.85 kilometres per hour.">knots</span>, or nautical miles per hour. A ship at 12 knots covers 12 nautical miles each hour, about 22 kilometres.</p>',
        '<p>This makes charts easy to use. The latitude scale on the side of a chart is also a distance scale. A navigator measures a distance with a pair of dividers and reads it off that scale in nautical miles. On a globe, the shortest path between two ports is part of a <span class="term" data-def="A circle around a globe whose centre is Earth’s centre. The shortest route between two places follows one.">great circle</span>. On a flat map it often looks curved.</p>',
      ].join(''),
    },
    {
      title: 'Position from the sky and a clock',
      body: [
        '<p>The sky gives you latitude. North of the equator, the Pole Star stands above the horizon at about the same angle as your latitude. Near Istanbul it is about 41° high. The Sun works too. It is highest at local noon, and its height then depends on your latitude and the date. Sailors measure these angles with a <span class="term" data-def="A navigator’s instrument that measures the angle between the Sun or a star and the horizon.">sextant</span>.</p>',
        '<p>A clock gives you longitude. Earth turns once a day, which is 15° every hour. So noon comes later the farther west you are. Say your ship’s clock keeps Greenwich time. If the Sun is highest when it reads two in the afternoon, noon reached you two hours after Greenwich. You are 30° west. This only works with a clock that keeps exact time on a rolling ship, a <span class="term" data-def="A very accurate clock built to keep time at sea, used to find longitude.">chronometer</span>.</p>',
      ].join(''),
    },
    {
      title: 'Compass and GPS',
      body: [
        '<p>A compass needle points to magnetic north, not to the North Pole. The angle between the two is called <span class="term" data-def="The angle between magnetic north and true north. It changes from place to place and slowly from year to year.">variation</span>. It changes from place to place and slowly from year to year, so charts print it. The ship’s own steel also pulls the needle a little, and navigators correct for that too.</p>',
        '<p>GPS satellites circle about 20 200 kilometres up, more than one and a half times the width of Earth. Each one sends out its position and the exact time. Your receiver notes how long each signal took to arrive. The signals travel at the speed of light, so each delay gives a distance. Only one point fits all the distances. A receiver needs at least four satellites, because the fourth one corrects the error of its own clock. Your phone only listens, so the satellites never learn where you are.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>At local noon, with the Sun to the south, latitude = 90° − <i>h</i> + <i>δ</i>, where <i>h</i> is the Sun’s height and <i>δ</i> its declination: the latitude where the Sun is overhead that day, north positive. With the Sun to the north, latitude = <i>h</i> + <i>δ</i> − 90°. A good estimate is <i>δ</i> ≈ −23.44° × cos(360° × (day + 10) / 365), with the day counted from 1 January.</p>',
        '<p>Longitude difference = 15° × time difference in hours: west if your noon comes later than Greenwich noon. One minute of time is 15′ of longitude, which is 15 nautical miles at the equator.</p>',
        '<p>For distance, the lab finds the angle <i>d</i> between two places seen from Earth’s centre: cos <i>d</i> = sin <i>φ</i><sub>1</sub> sin <i>φ</i><sub>2</sub> + cos <i>φ</i><sub>1</sub> cos <i>φ</i><sub>2</sub> cos Δ<i>λ</i>, with latitudes <i>φ</i> and longitude difference Δ<i>λ</i>. Each minute of <i>d</i> is one nautical mile. GPS turns travel time into distance with the speed of light, so a clock error of one millionth of a second means about 300 metres.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Navigators found latitude from the Sun and the Pole Star for centuries. Longitude was much harder, because it needs the time at a home port. In 1714 the British Parliament offered a large reward for a practical method. John Harrison, a carpenter who taught himself clockmaking, spent decades building sea clocks. His fourth, H4, looks like a large pocket watch. On a voyage to Jamaica in 1761–62 it kept time well enough to find longitude, and a trial to Barbados in 1764 confirmed it. In 1765 Parliament voted him 10 000 pounds.</p>',
        '<p>In 1884 a conference in Washington, D.C., chose the meridian through Greenwich as 0° longitude for the world. The first GPS satellite was launched in 1978. Today the GPS zero line runs about 102 metres east of the line marked at Greenwich, because the two were set up in different ways.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab treats Earth as a perfect ball. The real Earth bulges a little at the equator, so a minute of latitude is one nautical mile only on average. The Pole Star is really about two thirds of a degree away from the true pole, and navigators correct for that. The Sun is drawn above the equator, as on 20 March. On other days it stands farther north or south, but noon still comes at the same moment for all places on one line of longitude.</p>',
        '<p>By the clock, however, noon drifts during the year, up to about a quarter of an hour early or late. Without correction, the longitude would be wrong by up to about 4 degrees. Nautical tables give the exact times.</p>',
        '<p>“GPS” shows 24 satellites at their true height. There are usually about 30, and a receiver hears about ten at once. The rings lie on the surface of the Earth. A real receiver works in three dimensions, so it also finds its height, and that is why it always needs four satellites. The slider makes clock errors of thousandths of a second. The clock in a phone can be that wrong before it hears the satellites.</p>',
        '<p>In “Flight routes” both planes fly at 900 kilometres per hour without wind.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A phone map gives your position as two numbers, such as 41.01, 28.98 for Istanbul: latitude and longitude.',
    'Ship and aircraft speeds are given in knots, and distances at sea in nautical miles.',
    'Flights from Europe to North America curve up toward Greenland on a flat map: they follow a great circle.',
    'Hiking maps print the angle between magnetic north and true north, so you can correct your compass.',
  ],
  misconception: {
    wrong: 'GPS satellites track your phone and know where you are.',
    right: 'The satellites only send out their position and the time. Your phone listens and works out its own position. The satellites never hear from it.',
  },
  relation: {
    formula: '<i>φ</i> = 90° − <i>h</i> + <i>δ</i> &nbsp;·&nbsp; Δ<i>λ</i> = 15° × Δ<i>t</i>',
    meaning: 'Latitude φ from the noon Sun’s height h and its declination δ (Sun to the south, north counted positive). Longitude difference Δλ from the time difference Δt, in hours, between your noon and Greenwich noon.',
  },
  tryThis: [
    'Drag “North or south” up and down. The arrow to the Pole Star keeps its direction, but the ship’s horizon tilts, so the star climbs as you go north.',
    'Drag “Clock in Greenwich” one hour later. The yellow noon line moves 15 degrees to the west.',
    'Choose “GPS” and move “Satellites heard” from 1 to 3. One ring, two crossings, then one place.',
    'Set “Your clock is wrong by” to 2 ms: the three rings no longer meet. Then set “Satellites heard” to 4, and they do.',
    'Choose “Flight routes” and drag “Unroll the globe into a map” to 100 %. The short way bends and the long way becomes straight.',
  ],
  predict: {
    question: 'Your ship’s clock keeps Greenwich time. It reads 15:00 when the Sun is highest in the sky. Where is your ship?',
    options: [
      '45° west of Greenwich',
      '45° east of Greenwich',
      '15° west of Greenwich',
    ],
    answer: 0,
    check: 'Set “Clock in Greenwich” to 15:00. Then drag “East or west” until the yellow noon line runs through the ship.',
    explain: 'Earth turns 15° every hour, from west to east. Noon reached Greenwich three hours before it reached you, so you are 3 × 15° = 45° west.',
  },
  quiz: [
    {
      q: 'A ship steams due north at 12 knots for 5 hours. About how much does its latitude change?',
      options: [
        '1 degree, because 60 nautical miles is 60 minutes',
        '12 degrees, because it makes one for each knot',
        '5 degrees, because it makes one for each hour',
      ],
      answer: 0,
      why: 'At 12 knots for 5 hours the ship covers 60 nautical miles. One nautical mile is one minute of latitude, so 60 nautical miles is 60 minutes, or 1 degree.',
    },
    {
      q: 'Far out at sea you have no mobile signal, yet your phone’s map still shows your position. How?',
      options: [
        'Satellites track the phone and send its position back',
        'The phone listens to satellite time signals and works it out',
        'The phone remembers where it last had a mobile signal',
      ],
      answer: 1,
      why: 'GPS satellites only broadcast their position and the exact time. Your phone measures how long the signals took and works out where it must be. It sends nothing to the satellites.',
    },
    {
      q: 'Your chart shows true north straight up, but your compass needle points a few degrees to one side. Why?',
      options: [
        'The ship’s speed swings the needle aside',
        'The needle is pulled toward the nearest coast',
        'Magnetic north and true north are not the same',
      ],
      answer: 2,
      why: 'A compass points to magnetic north, which is not true north. The difference, called variation, depends on where you are and slowly changes. The ship’s own steel can add a little more.',
    },
  ],
  sources: [
    { title: 'NOAA Ocean Service — What is the difference between a nautical mile and a knot?', url: 'https://oceanservice.noaa.gov/facts/nautical-mile-knot.html' },
    { title: 'S. Malys et al. (2015), Why the Greenwich meridian moved', url: 'https://doi.org/10.1007/s00190-015-0844-y' },
    { title: 'Royal Museums Greenwich — Longitude found: the story of Harrison’s timekeepers', url: 'https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem' },
    { title: 'NOAA NCEI — Magnetic declination', url: 'https://www.ncei.noaa.gov/products/magnetic-declination' },
    { title: 'GPS.gov — GPS space segment', url: 'https://www.gps.gov/space-segment' },
  ],
};
