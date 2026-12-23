const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'populations',
  title: 'How populations grow',
  field: 'biology',
  simple: [
    'When every living thing leaves more than one successor, numbers do not just rise. They double again and again.',
    'Doubling looks harmless for a long time and then becomes enormous within a few steps.',
    'Food and room run out sooner or later. Then growth slows down, stops, or ends in a crash.',
  ],
  sections: [
    {
      title: 'Doubling fools us',
      body: [
        '<p>Fold a sheet of paper in half, and again, and again. If you could do it 42 times, the pile would reach the Moon. Nobody guesses that, because nothing much happens during the first ten folds.</p>',
        `<p>Living things multiply in the same way. Two bacteria leave four, four leave eight. The more there are, the more are added. This is called ${term('exponential growth', 'Growth by the same factor in every step of time, for example doubling every twenty minutes.')}. A gut bacterium with plenty of food doubles about every twenty minutes. After two days without limits, its offspring would weigh thousands of times as much as the Earth.</p>`,
      ].join(''),
    },
    {
      title: 'Why it never goes on',
      body: [
        '<p>The bacteria in a flask run out of food after about half a day. In the wild there is also disease, there are hunters, and there is not enough room. Growth slows down as it gets crowded. The curve bends and becomes an S.</p>',
        `<p>The number that a place can feed for a long time is called its ${term('carrying capacity', 'The largest number of a kind of living thing that a place can support for a long time.')}. If the food grows back quickly, a population settles near that number.</p>`,
        '<p>If the food grows back slowly, it can end badly. In 1944, 29 reindeer were brought to an island in the Bering Sea. By 1963 there were 6,000, and they had grazed off the lichen, which needs decades to recover. One hard winter later almost all were dead.</p>',
      ].join(''),
    },
    {
      title: 'And people?',
      body: [
        '<p>For most of history there were fewer than a billion of us. Many children were born, and many died young. Then clean water, vaccines and better harvests let more children live. Families stayed large for another generation or two, and numbers shot up: from 2.5 billion in 1950 to more than 8 billion today.</p>',
        `<p>But people are not bacteria. As more children survive and more girls go to school, families choose to have fewer children. The world average has dropped from five per woman in 1950 to about 2.2. Around ${term('replacement level', 'The number of children per woman, about 2.1, at which each generation is just as large as the one before.')}, 2.1, a population stays the same in the long run.</p>`,
        '<p>Numbers still rise for some decades, because there are so many young adults. The UN expects a peak of about 10.3 billion in the 2080s. Whether people have half a child more or less on average makes a difference of billions.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>If numbers grow by a fixed share <i>r</i> of what is there, they follow <i>N</i> = <i>N</i><sub>0</sub> e<sup><i>rt</i></sup>. The time to double is about 70 divided by the growth in per cent. At 2 per cent a year, a population doubles in 35 years. That was the world’s pace in the 1960s. Today it is below 0.9 per cent.</p>',
        '<p>With a limit <i>K</i>, growth is multiplied by the free share (1 − <i>N</i>/<i>K</i>). That is the logistic equation. It is fastest when the place is half full. Fishing fleets use this: a stock that is kept at about half its natural size gives the largest catch.</p>',
        '<p>For people one looks at age groups one by one. Each group moves up by five years, some die, and women between 15 and 49 have children. That is how the UN calculates, and the lab does it too.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1798 Thomas Malthus warned that people multiply faster than their food. He was wrong about food, which has grown faster since then, but his thought helped Darwin and Wallace to the idea of natural selection. Pierre-François Verhulst wrote down the S-shaped curve in 1838 and later named it logistic.</p>',
        '<p>In the 1930s Georgy Gause grew single-celled animals in small tubes and measured exactly this curve. In 1929 Warren Thompson described how countries pass from many births and deaths to few of both. Nearly every country has since gone the same way, some within a single generation.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“One bacterium” assumes that every cell is one cubic micrometre and divides on time. Of course the heap would starve, heat up and crush itself long before. The flask holds food for about two thousand billion cells.</p>',
        '<p>“Reindeer island” is a small model with one herd and one pasture, tuned to the four counts that exist. Researchers disagree about the share of hunger and of weather in the crash of the winter of 1963 to 1964. Survivors were nearly all females, so the herd died out later.</p>',
        '<p>“All of us” starts from the UN’s age groups for 2025. With the UN’s own middle path for births, it stays within about 2 per cent of the UN forecast. It treats the world as one country, and it knows no wars, no plagues and no surprises.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Leftover rice that stands warm all day can go from a few bacteria to millions.',
    'A single pair of rabbits brought to a new country can become a plague within a few decades.',
    'Money with 3 per cent interest doubles in about 23 years, by the same rule.',
    'Schools close in some regions and are built in others: births twenty years ago decide it.',
  ],
  misconception: {
    wrong: 'The number of people grows because families in poor countries become larger and larger.',
    right: 'Families shrink almost everywhere. Numbers still rise because many young people are now at the age of having children.',
  },
  relation: {
    formula: 'd<i>N</i>/d<i>t</i> = <i>r</i><i>N</i>(1 − <i>N</i>/<i>K</i>)',
    meaning: 'Growth depends on how many there are (N), on their growth rate r and on the room that is left. K is the carrying capacity. For small N the bracket is nearly 1 and growth is exponential.',
  },
  tryThis: [
    'Press “Play” and watch the things beside the heap: a grain of salt, a football, a house, the Moon.',
    'Set “Hours” to 20 and switch on “Food for one litre only”. The heap shrinks to the size of a sugar cube.',
    'Choose “Reindeer island” and drag the year from 1944 to 1970. Red dots are the numbers that people really counted.',
    'Change “Pasture” to grass that comes back every summer. Now the herd levels off instead of crashing.',
    'Choose “All of us”, set the year to 2100 and move “Children per woman from 2050 on” between 1.5 and 2.5.',
  ],
  predict: {
    question: 'From tomorrow on, every woman in the world has only two children. What does the number of people do over the next thirty years?',
    options: ['It falls from the first year on', 'It stays exactly as it is', 'It goes on rising for decades'],
    answer: 2,
    check: 'Choose “All of us”, set the children to 2.0 and drag the year from 2025 to 2055.',
    explain: 'There are far more young adults than old people. They have children while few people die. Only when the large groups grow old does the number stop rising.',
  },
  quiz: [
    {
      q: 'Water lilies double every day and cover a pond in 30 days. When is the pond half covered?',
      options: ['On day 29', 'On day 15', 'On day 20'],
      answer: 0,
      why: 'If they double every day, half a pond becomes a full pond in one day. That is why growth like this surprises people so late.',
    },
    {
      q: 'Deer are brought to an island without hunters. What will probably happen in the long run?',
      options: ['Their number grows for ever', 'They grow until food becomes scarce', 'They have only as many young as the island can feed'],
      answer: 1,
      why: 'Animals do not plan ahead. Numbers rise until hunger, disease or hard winters stop them. If the pasture recovers slowly, a crash follows.',
    },
    {
      q: 'Why did the world population grow so fast after 1950?',
      options: ['Women had far more babies than before', 'People moved into the cities', 'Far fewer children died'],
      answer: 2,
      why: 'Births per woman hardly rose, from 4.9 to 5.3 at most. Vaccines, clean water and food kept children alive, while families became smaller only later.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 45.3: Environmental Limits to Population Growth', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/45-3-environmental-limits-to-population-growth' },
    { title: 'World Population Prospects 2024', by: 'United Nations, Population Division', year: 2024, url: 'https://population.un.org/wpp/' },
    { title: 'Human population growth and the demographic transition', by: 'J. Bongaarts', year: 2009, url: 'https://doi.org/10.1098/rstb.2009.0137' },
    { title: 'The Introduction, Increase, and Crash of Reindeer on St. Matthew Island', by: 'D. R. Klein', year: 1968, url: 'https://doi.org/10.2307/3798981' },
    { title: 'St. Matthew Island reindeer crash revisited: Their demise was not nigh—but then, why did they die?', by: 'F. L. Miller et al.', year: 2005, url: 'https://doi.org/10.7557/2.25.4.1783' },
  ],
};
