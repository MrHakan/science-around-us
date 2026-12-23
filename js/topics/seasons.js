export default {
  id: 'seasons',
  title: 'Day, night and seasons',
  field: 'earth',
  simple: [
    'Day and night happen because Earth spins like a top, turning each place into sunlight and then into shadow.',
    'Seasons happen because Earth leans to one side as it goes round the Sun, changing how high the Sun climbs and how long days last.',
    'When the northern half leans toward the Sun in June, it has summer while the southern half has winter.',
  ],
  sections: [
    {
      title: 'Why the Sun rises and sets',
      body: [
        '<p>Every morning the Sun seems to climb up the eastern sky and sink in the west by evening. In reality, the Sun stays put while Earth turns beneath your feet.</p>',
        '<p>Earth spins once round an imaginary line through its poles called its <span class="term" data-def="The imaginary straight line running through the North and South Poles that Earth spins around.">axis</span>. One full turn relative to the Sun takes 24 hours. The side facing the Sun has day, and the side turned away has night.</p>',
        '<p>As Earth turns, it also travels in a huge loop round the Sun. One full trip takes about 365.25 days, which is why we add an extra leap day every four years.</p>',
      ].join(''),
    },
    {
      title: 'The lean that makes the seasons',
      body: [
        '<p>Stand outside at midday in June and again in December, and you will notice two big differences. In summer, the Sun climbs much higher in the sky, and daylight lasts far longer.</p>',
        '<p>Both changes come from one simple fact: Earth does not spin upright. Its axis is tilted by about 23.4 degrees, and it keeps pointing the same way in space all year long.</p>',
        '<p>In June, the northern <span class="term" data-def="One half of Earth, either north or south of the Equator.">hemisphere</span> leans toward the Sun. Six months later, on the opposite side of the orbit, the same lean points the northern half away from the Sun. Because the two halves lean in opposite ways, summer in Europe or North America is winter in Australia and Argentina.</p>',
      ].join(''),
    },
    {
      title: 'High Sun, long days, warm ground',
      body: [
        '<p>A high Sun warms the ground much more than a low Sun. Picture shining a torch straight down onto a table: all its light lands in a small, bright circle.</p>',
        '<p>Now tilt the torch to a low angle. The same amount of light spreads over a wide oval, so each patch of table gets less energy. Sunlight does the same thing on Earth’s curved surface.</p>',
        '<p>In Istanbul, at 41 degrees north, the noon Sun reaches about 72 degrees high in late June and stays up for about 15 hours. In late December it climbs to only about 26 degrees and gives about 9 hours and 15 minutes of daylight. Higher rays and longer days work together to make summer warm.</p>',
      ].join(''),
    },
    {
      title: 'Solstices, equinoxes and the polar circles',
      body: [
        '<p>Four dates mark the turning points of the year. Around 21 June and 21 December are the <span class="term" data-def="Either of the two days in the year when Earth’s tilt leans most directly toward or away from the Sun.">solstices</span>, when one hemisphere gets its longest day and the other gets its shortest.</p>',
        '<p>Halfway between them, around 20 March and 22 to 23 September, are the <span class="term" data-def="Either of the two days in the year when neither pole leans toward the Sun, so day and night are nearly equal everywhere.">equinoxes</span>. On those days neither pole leans toward the Sun, and day and night are roughly 12 hours long everywhere on Earth.</p>',
        '<p>Near the Equator, the Sun stays high all year, so seasons are mild and days stay close to 12 hours. Near the poles the change is extreme: north of the Arctic Circle, at 66.6 degrees north, the Sun does not set at all at midsummer and does not rise at midwinter.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People tracked the Sun’s yearly climb and fall thousands of years ago to know when to plant crops. Stone monuments such as Stonehenge lined up with the solstice sunrise and sunset. Ancient sundials tracked the solstices by the length of the noon shadow.</p>',
        '<p>In the third century BCE, ancient Greek astronomers measured the tilt of Earth’s path from the height of the noon Sun in summer and winter. Later, precise measurements of Earth’s orbit showed that Earth is actually closest to the Sun in early January (about 147.1 million kilometres) and farthest in early July (about 152.1 million kilometres) — a change of only about 3 %. That small change cannot explain the seasons, and it runs opposite to northern summer, confirming that axial tilt is the real cause.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The latitude where the Sun shines directly overhead at noon is called the Sun’s <span class="term" data-def="The latitude on Earth where the Sun sits straight overhead at noon on a given day.">declination</span>. It swings smoothly between +23.44° in June and −23.44° in December.</p>',
        '<p>One true turn of Earth against the distant stars (a sidereal day) takes 23 hours and 56 minutes. Because Earth also moves forward along its orbit each day, it must turn a little extra to face the Sun again, making a solar day 24 hours.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “The year”, sizes and distances are not to scale. If Earth were a marble, the Sun would be a ball as tall as a person, nearly 200 metres away. The shape of the orbit and the lean are right.</p>',
        '<p>“Sunlight in a whole day” is the energy that arrives at the top of the air, averaged over day and night. Clouds, air, land and sea change what you feel. Water and ground also warm up and cool down slowly, which is why the hottest weeks usually come in July or August and not on 21 June.</p>',
        '<p>“The sky” treats the Sun as a point and ignores how air bends its light. Together, the width of the Sun and the bending add about 10 minutes to a real day at middle latitudes, and more near the poles. The clock shows Sun time: at “Stop at noon” the Sun is always exactly south or north, while a real clock can differ by an hour or more.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'In Europe or North America, your shadow at midday is short in June and stretches long across the pavement in December.',
    'Streetlights switch on around 5 pm in midwinter and stay off past 8 pm in midsummer.',
    'Solar panels on roofs in the northern hemisphere tilt toward the south to face the midday Sun square on.',
    'People in Sydney celebrate New Year in high summer while people in London wrap up for winter.',
  ],
  misconception: {
    wrong: 'Summer is warm because Earth moves closer to the Sun.',
    right: 'Earth is actually closest to the Sun in early January, during northern winter. Seasons come from Earth’s 23.4-degree tilt, not from distance.',
  },
  relation: {
    formula: '<i>h</i><sub>noon</sub> = 90° − |<i>φ</i> − <i>δ</i>|',
    meaning: 'Noon Sun height h<sub>noon</sub> depends on your latitude φ and the Sun’s declination δ (from −23.4° in December to +23.4° in June). In the northern hemisphere when φ ≥ δ, this simplifies to 90° − latitude + declination.',
  },
  tryThis: [
    'Press “21 June” and then “21 December”. The white axis keeps pointing the same way, but it now leans away from the Sun.',
    'Choose “The globe” and press the two dates again. In June the ring at 50° north is mostly yellow (day), in December mostly blue (night).',
    'Choose “The sky” and press “Stop at noon”. The same beam of light covers about three times as much ground on 21 December as on 21 June.',
    'Press “21 June” and drag “How far north” past 67°. The Sun’s path stays above the ground all day: the midnight Sun.',
    'Switch “Earth leans” off. The daylight line under the scene goes flat at 12 hours, all year and everywhere.',
  ],
  predict: {
    question: 'Northern summer is warm. In early July, is Earth closer to the Sun than in early January, or farther away?',
    options: [
      'Closer to the Sun than in January',
      'Farther from the Sun than in January',
      'At exactly the same distance as in January',
    ],
    answer: 1,
    check: 'Switch “Let the year run” off. Drag “Day of the year” to early January, then to early July, and read “Distance to the Sun”.',
    explain: 'Earth is about 147 million km from the Sun in early January and about 152 million km in early July. Northern summer comes when Earth is farthest away, so distance cannot cause the seasons. The lean does.',
  },
  quiz: [
    {
      q: 'It is December. London is cold and dark, while friends in Sydney are at the beach. Why?',
      options: [
        'Australia is closer to the Sun in December',
        'The southern half leans toward the Sun in December',
        'Ocean currents keep Australia warm all year round',
      ],
      answer: 1,
      why: 'Earth’s axis keeps pointing the same way in space. In December the southern half leans toward the Sun, so it gets a high Sun and long days, while the northern half leans away and has winter.',
    },
    {
      q: 'In London, your shadow at noon is short in June and long in December. Why does the low winter Sun warm the ground less?',
      options: [
        'Its light is spread over a bigger patch of ground',
        'The Sun itself gives out less light in winter',
        'Its light has to pass through colder winter air',
      ],
      answer: 0,
      why: 'A low Sun hits the ground at a slant, like a tilted torch: the same beam spreads over a wider patch, so each square metre gets less energy. Shorter winter days add to the effect.',
    },
    {
      q: 'You visit northern Norway, well north of the Arctic Circle, in late June. What will you see at midnight?',
      options: [
        'The Sun has set, but the sky stays light',
        'It is dark, like midnight anywhere else',
        'The Sun is still above the horizon',
      ],
      answer: 2,
      why: 'North of the Arctic Circle, the northern lean keeps the Sun above the horizon all day and night around midsummer. This is the midnight sun. Around midwinter the opposite happens and the Sun does not rise.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e, section 4.2 — The Seasons', url: 'https://openstax.org/books/astronomy-2e/pages/4-2-the-seasons' },
    { title: 'NASA Space Place — What Causes the Seasons?', url: 'https://spaceplace.nasa.gov/seasons/en/' },
    { title: 'NASA — Earth Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html' },
  ],
};
