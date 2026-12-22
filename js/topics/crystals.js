export default {
  id: 'crystals',
  title: 'Crystals and snowflakes',
  field: 'chemistry',
  simple: [
    'In a crystal, the particles are lined up in the same pattern over and over again, in all directions.',
    'A crystal grows particle by particle. Newcomers settle best in gaps, so layers fill up and the faces stay flat.',
    'That is why salt grains are cubes and snowflakes have six sides: the outside shows the pattern inside.',
  ],
  sections: [
    {
      title: 'Order you can hold in your hand',
      body: [
        '<p>Sprinkle some salt on a dark plate and look closely. The grains are tiny cubes. Catch a snowflake on a cold glove and you may see a star with six arms. Nobody carved them. They grew that way.</p>',
        '<p>Both are <span class="term" data-def="A solid whose particles are lined up in the same pattern over and over again, in all directions.">crystals</span>. Their particles are not in a jumble. They are lined up in a pattern that repeats in every direction, called a <span class="term" data-def="The regular arrangement of particles in a crystal. A small block of it, repeated in all directions, makes up the whole crystal.">lattice</span>. Think of floor tiles, but in three dimensions.</p>',
        '<p>Crystals are more common than you may think. Sugar, sand, ice, most stones and all everyday metals are made of them. In metal and stone the crystals are small and grown into one another, so you rarely notice them. Glass is the exception: its particles stay in a jumble. Many plastics are a bit of both, with small crystals in a jumble.</p>',
      ].join(''),
    },
    {
      title: 'One particle at a time',
      body: [
        '<p>Crystals grow from something that moves: a melt, a vapour or a solution. Salt water is a good example. Water can hold only so much salt. When some of the water dries away, there is more salt in it than it can keep. The solution is now <span class="term" data-def="Holding more dissolved material than it can keep for long. The surplus tends to come out as crystals.">supersaturated</span>.</p>',
        '<p>Even then, a crystal has trouble starting. A handful of particles must come together in the right order by chance, and most such clusters fall apart again. This first step is called <span class="term" data-def="The first step of a new crystal: a few particles come together in the right pattern and stay together.">nucleation</span>. A speck of dust or a scratch in the glass makes it easier. That is why sugar crystals form on a string, and snow crystals on dust.</p>',
        '<p>Once a seed exists, growth is easy. Particles land on it, wander about and leave again, or stay.</p>',
      ].join(''),
    },
    {
      title: 'Why the faces are flat',
      body: [
        '<p>Where does a new particle stay? Where it has the most neighbours to hold on to. Alone on a smooth face it is held from below only. In the corner of an unfinished row it is held from several sides at once.</p>',
        '<p>So gaps fill first. A row is completed, then the layer, and only then does the next layer start. It is like laying bricks. The result is a flat face with a straight edge.</p>',
        '<p>The angles come from the lattice. Sodium and chloride pack in rows that cross at right angles, which gives cubes. Water molecules in ice join in rings of six, which gives corners of 120 degrees. The outside of a crystal is a greatly enlarged picture of its smallest block.</p>',
      ].join(''),
    },
    {
      title: 'Slow and large, or fast and fine',
      body: [
        '<p>If particles arrive slowly, few crystals start and each has time to grow large and even. In a cave in Naica, Mexico, crystals of gypsum have reached about eleven metres. They took hundreds of thousands of years.</p>',
        '<p>If particles arrive in a rush, many small crystals start at once. Cooks use this. Ice cream is frozen quickly and stirred, so that its ice crystals stay too small to feel.</p>',
        '<p>Speed also changes the shape. When supply is short, corners and edges get more than their share, because they stick out. They run ahead, and the crystal grows arms. That is how a snowflake turns from a plain six-sided plate into a star.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1611 Johannes Kepler wrote a small book for a friend, asking why snowflakes always have six corners. He guessed that it had to do with the way small, equal balls are packed. That was three hundred years before anyone could check.</p>',
        '<p>In 1912 Max von Laue and his colleagues sent X-rays through a crystal and saw a regular pattern of spots. One year later William Lawrence Bragg used such patterns to work out where the atoms sit in salt. It was one of the first crystal structures ever solved. The same method later showed the shape of DNA and of thousands of proteins.</p>',
        '<p>In the 1930s Ukichiro Nakaya grew snow crystals in a cold laboratory in Japan, on the tip of a rabbit hair. He showed that temperature and moisture decide their form. A snow crystal, he wrote, is a letter from the sky.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The snowflake grows by a simple rule on a grid of six-sided cells: vapour spreads out, and cells next to ice freeze when enough has reached them. It gives plates, stars and branches much like real ones, but the cells are not molecules, and a real flake has some 10<sup>18</sup> of those. The switch between plates and columns is not worked out by the rule. It is put in from measurements. Real columns are often hollow, too.</p>',
        '<p>Every flake here is perfectly even. In a real cloud the air differs a little from arm to arm, flakes bump into each other and lose branches.</p>',
        '<p>In “Ice, close up” you see a single layer, seen from above, and whole rings settle at a time. In “Salt” the water molecules are left out, and particles that have settled never leave again. In reality they come and go all the time; growth is what remains.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Honey turns grainy after some months: sugar crystals grow in it. Gentle warmth melts them again.',
    'Frost ferns on a cold window are ice crystals growing along the glass, starting at scratches and dust.',
    'Flaky sea salt crunches because it grew fast, on the surface of hot salt water, as thin, hollow pyramids.',
    'Ice cream that has thawed and frozen again feels gritty, because its small ice crystals have become large.',
    'Quartz crystals keep time in most watches: they vibrate at a very steady pace.',
  ],
  misconception: {
    wrong: 'Snowflakes are frozen raindrops.',
    right: 'A frozen raindrop is a clear little ball, called an ice pellet. A snowflake starts as a frozen cloud droplet with a speck of dust in it, far smaller than a raindrop. From then on it grows straight from water vapour, molecule by molecule.',
  },
  relation: {
    formula: '<i>S</i> = <i>c</i> / <i>c</i><sub>max</sub>',
    meaning: 'S compares how much is dissolved (c) with the most the water can keep (c<sub>max</sub>). Below 1 crystals dissolve, above 1 they grow. In thin glass tubes, salt water gave its first crystals only at about S = 1.6.',
  },
  tryThis: [
    'Grow one snowflake with “Moisture” at 100 % and one at 5 %. The first becomes a feathery star, the second a flat plate with six straight sides.',
    'Set “Temperature of the cloud” to −5 °C and press “Start a new crystal”. When the column is one millimetre long, change to −15 °C: a star grows on each end. Such crystals really fall from the sky.',
    'Show “Ice, close up” and press “Finish growing” with “How fast particles arrive” at 0 %, then at 100 %. Compare the edges.',
    'Show “Salt”, start a new crystal and watch one face from the side. New layers seldom begin before the last one is full.',
  ],
  predict: {
    question: 'A star-shaped snow crystal is half grown. Then it drifts into much drier air. What happens to its six arms?',
    options: [
      'Only the lowest arm changes, the others go on as before',
      'All six change in the same way at the same time',
      'The arms fall off, and a cube is left',
    ],
    answer: 1,
    check: 'Press “Start a new crystal”, wait ten seconds, then pull “Moisture” down to 5 %.',
    explain: 'The arms do not signal to each other. They are so close together that all six meet the same air at the same time, so they answer alike: here with broad, plate-like ends.',
  },
  quiz: [
    {
      q: 'You want to grow one large, clear salt crystal at home. What should you do?',
      options: [
        'Heat the salty water in a pan until it is dry',
        'Stir the salty water all day long',
        'Let the salty water dry very slowly on a quiet shelf',
      ],
      answer: 2,
      why: 'Slow drying gives each particle time to find a gap, and only few crystals start. Heating and stirring make many small, uneven ones.',
    },
    {
      q: 'Why does a grain of salt have square corners?',
      options: [
        'Its particles sit in rows that cross at right angles',
        'It is cut into cubes at the salt works',
        'Water presses on it equally from all sides',
      ],
      answer: 0,
      why: 'Sodium and chloride take turns in rows left and right, up and down, front and back. Complete layers of such rows have flat faces and square corners.',
    },
    {
      q: 'Which of these is NOT made of crystals?',
      options: [
        'A steel spoon',
        'A window pane',
        'A sugar cube',
        'An ice cube',
      ],
      answer: 1,
      why: 'Window glass is a solid without a pattern: its atoms are in a jumble. Steel, sugar and ice all consist of crystals, even if you cannot see them one by one.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, 10.6 — Lattice Structures in Crystalline Solids', url: 'https://openstax.org/books/chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids' },
    { title: 'Kenneth G. Libbrecht (2019) — Snow Crystals', url: 'https://arxiv.org/abs/1910.06389' },
    { title: 'Désarnaud et al. (2014) — Metastability Limit for the Nucleation of NaCl Crystals in Confinement', url: 'https://doi.org/10.1021/jz500090x' },
    { title: 'Van Driessche et al. (2011) — Ultraslow growth rates of giant gypsum crystals', url: 'https://doi.org/10.1073/pnas.1105233108' },
    { title: 'Nobel Prize in Physics 1915 — William Bragg and Lawrence Bragg', url: 'https://www.nobelprize.org/prizes/physics/1915/summary/' },
  ],
};
