export default {
  id: 'brain',
  title: 'A map of the brain',
  field: 'biology',
  simple: [
    'The brain is a soft, folded organ of about 1.4 kilograms with some 86 billion nerve cells.',
    'Different regions have different jobs, such as seeing, moving or remembering, but every task needs many of them together.',
    'It never rests. Awake or asleep, it uses about as much power as a small lamp.',
  ],
  sections: [
    {
      title: 'A folded sheet with many districts',
      body: [
        '<p>The brain looks like a large walnut. Its surface, the <span class="term" data-def="The thin, folded outer layer of the brain where seeing, thinking and planning take place.">cortex</span>, is a sheet only three millimetres thick. It is folded so that a lot of it fits into the skull. Spread out it would be the size of a pillowcase.</p>',
        '<p>The sheet has districts. At the back it deals with what you see. At the temples it handles sounds, words and faces. A strip across the top moves the muscles, and the strip behind it feels touch. Behind the forehead you plan, decide and hold yourself back.</p>',
        '<p>Below lies older ground. The brain stem keeps you breathing. The <span class="term" data-def="The small, finely folded part at the back of the brain that fine-tunes movement and balance.">cerebellum</span>, the small brain, makes movements smooth. The <span class="term" data-def="A curved structure deep in the temple lobe that is needed to form new memories.">hippocampus</span>, named after the seahorse, is needed to form new memories.</p>',
      ].join(''),
    },
    {
      title: 'Nobody works alone',
      body: [
        '<p>Catch a ball. The back of the brain sees it, the top works out where it will be, the forehead decides to catch, the movement strip gives the order, and the small brain corrects the hand on its way. All this takes half a second. No district could do it alone.</p>',
        '<p>The left half of the brain steers the right half of the body and the other way round. In most people language is mainly on the left. But the idea that some people are “left-brained” and others “right-brained” has no support. Thick cables of nerve fibres join the two halves, and everybody uses both.</p>',
        '<p>The map is not fixed for ever. If a part is damaged, neighbours can sometimes learn its job, above all in children. Practice also shifts the borders.</p>',
      ].join(''),
    },
    {
      title: 'The night shift',
      body: [
        '<p>During sleep the brain follows a programme that repeats about every ninety minutes. In deep sleep the cells fire in step, and slow waves roll over the cortex. The day’s memories are played back and stored. In <span class="term" data-def="A stage of sleep with rapid eye movements, vivid dreams and relaxed muscles.">dream sleep</span> the brain is almost as busy as by day, while the body lies still.</p>',
        '<p>Too little sleep makes it harder to learn, to pay attention and to stay calm. A short night does not only take away hours. It cuts off the end of the programme, where most of the dreams are.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The brain has 2 percent of the body’s mass but takes about 20 percent of its energy at rest. For a person who uses 100 watts that is 20 watts, or 1.7 million joules a day, as much as in four bananas. Hard thinking adds about one watt.</p>',
        '<p>One firing of a nerve cell costs the energy of roughly a billion ATP molecules. With its budget the cortex can afford that only about one percent of its cells are strongly active at the same time.</p>',
        '<p>Of the 86 billion nerve cells about 69 billion sit in the small brain and only 16 billion in the cortex. Each cell in the cortex has several thousand connections.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1861 Paul Broca examined the brain of a man who seemed to understand what was said to him but could say only “tan”. A place in the left forehead lobe was destroyed. In the 1930s the surgeon Wilder Penfield touched the brains of awake patients with a weak current during operations. A finger twitched or a cheek tingled, and he drew the map of the two strips.</p>',
        '<p>In 1953 Henry Molaison lost large parts of both hippocampi in an operation against epilepsy. From then on he could not keep new facts or events for more than a few minutes, although his hands could still learn new skills. In the same year Eugene Aserinsky and Nathaniel Kleitman described the rapid eye movements of dream sleep. Since the 1980s scanners show the blood flow in the working brain.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The shape is a real scan, but the borders of the regions are smoother in the lab than in anatomy books, and each has many smaller fields with jobs of their own. The levels of activity are typical patterns put together from many studies. They are not a measurement of one person. Left and right light up together here, although a wave of the right hand is steered mostly by the left side.</p>',
        '<p>The night is an average one. Real nights differ, and everyone wakes up a few times without remembering it. The brain waves are simulated, not recorded. The stream of fluid is drawn as in the first studies, and researchers still discuss how strong it is.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'You can walk and talk at once, because walking runs almost by itself: the spinal cord helps to keep the rhythm, and the small brain smooths the steps.',
    'A smell can bring back a memory in a flash: the smell nerves end close to the hippocampus.',
    'Helmets protect the brain because it is soft and bumps against the skull in a crash.',
    'Learning just before going to sleep often works better than learning late into the night.',
  ],
  misconception: {
    wrong: 'We use only ten percent of our brain.',
    right: 'We use all of it, though not every cell at the same moment. Scanner pictures show only the extra work of a task, so the rest looks idle.',
  },
  relation: {
    formula: '20 W ÷ 100 W = 20 % of the energy for 2 % of the mass',
    meaning: 'Per gram the brain uses about ten times as much power as the rest of the resting body, whether you think hard or not.',
  },
  tryThis: [
    'In “Regions at work”, go through “What the person does”. Watch which region glows more, and note that no region goes dark.',
    'Switch on “Show only what is extra, like a scanner”. The same brain suddenly looks almost empty.',
    'Under “Silence one region” choose “Seahorse” and read what is lost.',
    'Switch on “Cut in half” and choose “Getting a fright”. A small almond-shaped region deep inside lights up.',
    'Choose “A night asleep” and press “Sleep through the night”. Compare the waves at the bottom in deep sleep and in dream sleep.',
  ],
  predict: {
    question: 'You solve a hard puzzle instead of daydreaming. How much more energy does your brain use?',
    options: ['Only about a twentieth more', 'About twice as much', 'About ten times as much'],
    answer: 0,
    check: 'Choose “Daydreaming”, read the watts, then choose “Talking to a friend” and compare.',
    explain: 'The brain goes from about 20 to 21 watts. Most of its energy pays for work that never stops, whether you notice it or not.',
  },
  quiz: [
    {
      q: 'After an accident a person has healthy eyes but cannot see. Which part of the brain may be injured?',
      options: ['The part behind the forehead', 'The part at the back of the head', 'The strip across the top'],
      answer: 1,
      why: 'Signals from the eyes travel to the very back of the brain. If that region does not work, no picture forms, even if the eyes are perfect.',
    },
    {
      q: 'A newspaper shows a brain with one red spot: “This is where love sits”. What is wrong?',
      options: ['Nothing, scanners measure feelings directly', 'Love is felt in the heart, not in the brain', 'The spot shows only a small extra; many regions take part'],
      answer: 2,
      why: 'The picture shows where blood flow rose a little compared with another task. All other regions are working as well, and feelings involve many of them.',
    },
    {
      q: 'You sleep only five hours before a test. Which kind of sleep loses the largest share?',
      options: ['Dream sleep, which comes late in the night', 'Deep sleep, which comes late in the night', 'All kinds, each by the same share'],
      answer: 0,
      why: 'Deep sleep gathers in the first hours, dream sleep in the last ones. An early alarm therefore takes a large part of your dream sleep but hardly any deep sleep.',
    },
  ],
  sources: [
    { title: 'Biology 2e, ch. 35.3: The Central Nervous System', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/35-3-the-central-nervous-system' },
    { title: 'Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain', by: 'F. A. C. Azevedo et al.', year: 2009, url: 'https://doi.org/10.1002/cne.21974' },
    { title: 'Appraising the brain’s energy budget', by: 'M. E. Raichle, D. A. Gusnard', year: 2002, url: 'https://doi.org/10.1073/pnas.172399499' },
    { title: 'About Sleep’s Role in Memory', by: 'B. Rasch, J. Born', year: 2013, url: 'https://doi.org/10.1152/physrev.00032.2012' },
  ],
};
