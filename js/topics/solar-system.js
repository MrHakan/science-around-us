export default {
  id: 'solar-system',
  title: 'The Solar System',
  field: 'earth',
  simple: [
    'The Solar System is the Sun and everything that circles it: eight planets, their moons, and many smaller bodies.',
    'All planets go round the same way in almost one plane, because they grew in one flat, spinning disc.',
    'Each world pulls with its own strength, so you would weigh less on Mars and more near Jupiter.',
  ],
  sections: [
    {
      title: 'One star and eight planets',
      body: [
        '<p>In the middle is the Sun, a <span class="term" data-def="A huge ball of hot gas that shines by joining small atoms into larger ones.">star</span>. It holds more than 99 percent of all the matter in the Solar System. Its gravity keeps everything else on its path.</p>',
        '<p>Near the Sun lie four small worlds of rock: Mercury, Venus, Earth and Mars. Farther out are the giants. Jupiter and Saturn are made mostly of hydrogen and helium: gas on the outside, pressed into a liquid farther down. Uranus and Neptune are mostly thick, hot fluids of water, ammonia and methane. Between Mars and Jupiter circle more than a million known <span class="term" data-def="A lump of rock or metal, from metres to hundreds of kilometres across, that circles the Sun.">asteroids</span>. Beyond Neptune lie icy bodies such as Pluto, and from there come many <span class="term" data-def="A ball of ice and dust that grows a glowing tail when it comes close to the Sun.">comets</span>.</p>',
      ].join(''),
    },
    {
      title: 'Mostly empty space',
      body: [
        '<p>Pictures cannot show the true distances. Shrink the Sun to a large orange. The Earth is then a grain of sand nine metres away. Jupiter is a pea nearly 50 metres off, and Neptune a peppercorn at almost 300 metres.</p>',
        '<p>The farther out a planet is, the weaker the Sun’s pull and the slower the planet moves. It also has a longer way to go. The Earth needs one year for a round, Jupiter twelve, and Neptune 165.</p>',
      ].join(''),
    },
    {
      title: 'Born from a spinning cloud',
      body: [
        '<p>About 4.6 billion years ago there was only a cloud of gas and dust. It fell together under its own gravity. The cloud was turning a little, and as it shrank it turned faster, like skaters who pull in their arms.</p>',
        '<p>Gas and grains collided again and again. Movements in opposite directions cancelled out, and only the shared spin was left. So the cloud became a flat, spinning <span class="term" data-def="A flat, turning plate of gas and dust around a young star, in which planets can grow.">disc</span> with the young Sun in the middle. In the disc, grains stuck together, clumps collected more grains, and the largest clumps became planets. They still move the way the disc moved.</p>',
        '<p>There are exceptions. Venus turns backwards around itself, and Uranus lies on its side. Large collisions late in their growth are one possible reason. Their paths around the Sun still follow the common direction.</p>',
      ].join(''),
    },
    {
      title: 'What would you weigh there?',
      body: [
        '<p>Your <span class="term" data-def="How much matter something contains, measured in kilograms. It is the same everywhere.">mass</span> is the same everywhere. Your weight is the pull of the world you stand on. It depends on how much matter that world has and how far you are from its centre.</p>',
        '<p>A scale that shows 70 kilograms on Earth would show 26 on Mars and 12 on the Moon. Your muscles would not change at first, so you could jump much higher. Over months, however, muscles and bones that carry less weight become weaker.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>A planet’s year follows from its distance: <i>T</i>² = <i>a</i>³, with the time <i>T</i> in years and the distance <i>a</i> in Earth distances. For Jupiter <i>a</i> = 5.2, so <i>T</i> = √(5.2³) = 11.9 years.</p>',
        '<p>The pull on the surface is <i>g</i> = <i>GM</i>/<i>r</i>². Mars has 0.107 of Earth’s mass and 0.532 of its radius, so its pull is 0.107 / 0.532² = 0.38 of ours. With the same take-off speed <i>v</i>, a jump reaches the height <i>h</i> = <i>v</i>² / 2<i>g</i>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1609 Johannes Kepler showed that the planets move on slightly flattened circles, and faster when they are nearer to the Sun. In 1687 Isaac Newton explained this with gravity. In the 18th century Immanuel Kant and Pierre-Simon Laplace suggested that the planets came from a spinning cloud.</p>',
        '<p>For a long time that was only an idea. Then telescopes found flat discs around young stars. In 2014 the ALMA telescopes in Chile took a picture of the disc around the star HL Tauri. It shows bright rings and dark gaps, which may mark the paths of growing planets. The age of the Solar System comes from meteorites, whose oldest grains formed 4.57 billion years ago.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “The planets” the times and tilts are real, but the distances are squeezed and all bodies are far too large. The paths are drawn as circles; the real ones are slightly flattened.</p>',
        '<p>“How it began” uses a few hundred grains instead of gas and countless specks of dust. Colliding grains take on the average movement of their neighbours. In the lab only a small part falls into the middle. In reality almost everything did. The real change took hundreds of thousands of years, and planets needed millions of years to grow.</p>',
        '<p>In “A jump” every leg push gives the same energy. With less weight you could push a little longer and jump slightly higher. On Jupiter you would hardly be able to jump at all.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The bright “evening star” is no star. It is Venus, lit by the Sun.',
    'On clear nights the Moon and the planets always stand near the same line across the sky. You are looking along the flat disc from inside.',
    'Shooting stars are crumbs from comets and asteroids that burn up in our air.',
  ],
  misconception: {
    wrong: 'There is no gravity on the Moon and on Mars.',
    right: 'Every world pulls. The Moon has one sixth of Earth’s pull, Mars a little over a third. Astronauts on the Moon jumped high, but they always came down again.',
  },
  relation: {
    formula: '<i>T</i>² = <i>a</i>³',
    meaning: 'The time T of one round in years and the distance a from the Sun, counted in Earth distances. A planet four times as far out needs eight years.',
  },
  tryThis: [
    'Raise “Years per second” to 1. Mercury races round the Sun, while Neptune hardly moves.',
    'Switch “Halley’s Comet” off and on, and watch its place in the strip below. It leaves the flat band of the planets and goes round the other way.',
    'Choose “How it began” and press “Start with a cloud”. The thickness falls, and soon all grains go the same way.',
    'Set “Spin of the cloud” to none. Now nothing holds the grains up, and nearly all of them fall into the middle.',
    'Choose “A jump” and press “Jump”. Then set “Space suit” to 80 kg and jump again.',
  ],
  predict: {
    question: 'What happens to the cloud if its grains never collide?',
    options: [
      'It turns into a disc all the same, because it spins',
      'It stays a thick swarm with paths in all directions',
      'All grains fall straight into the middle',
    ],
    answer: 1,
    check: 'Choose “How it began”, switch “Grains collide” off and press “Start with a cloud”.',
    explain: 'Each grain keeps its own tilted path around the middle. Only collisions can cancel the movements up and down and against the spin. Without them the swarm never becomes flat.',
  },
  quiz: [
    {
      q: 'Why do all planets circle the Sun in the same direction?',
      options: [
        'The Sun’s rotation drags them along',
        'They grew in one disc that turned that way',
        'Planets going the other way crashed into Jupiter',
      ],
      answer: 1,
      why: 'Collisions in the early cloud left only one shared direction of movement. The planets grew from that disc and kept its direction. The Sun turns the same way because it came from the same cloud.',
    },
    {
      q: 'You fly to Mars with your bathroom scale. What does it show, compared with home?',
      options: [
        'Less, because Mars pulls less on you',
        'The same, because your body is the same',
        'More, because Mars has almost no air',
      ],
      answer: 0,
      why: 'A scale measures how hard you press on it. Mars pulls with only 38 percent of Earth’s strength. Your mass has not changed, but your weight has.',
    },
    {
      q: 'Planet A is farther from the Sun than planet B. What is true about its year?',
      options: [
        'It is shorter, because there is more room out there',
        'It is equally long, because the Sun is the same',
        'It is longer: a longer way at a lower speed',
      ],
      answer: 2,
      why: 'Far from the Sun the pull is weaker, so a planet moves more slowly. Its path is longer too. Both make its year longer.',
    },
  ],
  sources: [
    { title: 'OpenStax Astronomy 2e — 7.4 Origin of the Solar System', url: 'https://openstax.org/books/astronomy-2e/pages/7-4-origin-of-the-solar-system' },
    { title: 'OpenStax Astronomy 2e — 14.3 Formation of the Solar System', url: 'https://openstax.org/books/astronomy-2e/pages/14-3-formation-of-the-solar-system' },
    { title: 'NASA — Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
    { title: 'OpenStax Astronomy 2e — 7.1 Overview of Our Planetary System', url: 'https://openstax.org/books/astronomy-2e/pages/7-1-overview-of-our-planetary-system' },
    { title: 'IAU Minor Planet Center — Latest Published Data (number of known asteroids)', url: 'https://www.minorplanetcenter.net/mpc/summary' },
  ],
};
