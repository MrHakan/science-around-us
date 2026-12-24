export default {
  id: 'growth',
  title: 'Doubling, and scales that count in tens',
  field: 'physics',
  simple: [
    'What doubles again and again stays small for a long time and then becomes enormous within a few steps.',
    'The last doubling adds more than all the ones before it together, so early steps matter most.',
    'Sizes that lie very far apart are measured on scales where each step means ten times more.',
  ],
  sections: [
    {
      title: 'Adding and multiplying',
      body: [
        '<p>There are two ways to grow. If you save ten coins every month, your pile grows by the same amount each time. That is even growth, and our feeling is good at it. If your pile grows by a tenth of itself each month, the step itself keeps growing. That is <span class="term" data-def="Growth by the same factor in each step of time, for example doubling every three days.">exponential growth</span>.</p>',
        '<p>At first the two look alike. Ten coins more, or eleven, who would mind? But after five years the even saver has 600 coins added, and the other has more than 300 times the first pile.</p>',
        '<p>The rice on the chessboard is the oldest example. Each square holds one grain more than all the squares before it together. So whatever happened so far, the next step outdoes it.</p>',
      ].join(''),
    },
    {
      title: 'The doubling time',
      body: [
        '<p>The handiest way to describe such growth is its <span class="term" data-def="The time in which something grows to twice its size. It stays the same as long as the growth is steady.">doubling time</span>: how long it takes to become twice as much. There is a rule of thumb: divide 70 by the growth in per cent. Money at 2 per cent a year doubles in 35 years, at 7 per cent in ten. A debt at 20 per cent doubles in less than four.</p>',
        '<p>Ten doublings make about a thousand, twenty a million, thirty a thousand million. That is worth keeping in mind. It lets you see through any such growth without a computer.</p>',
        '<p>In tests people guess far too low, and they are sure of themselves. In one study they did much better when they were told the time to double instead of the growth in per cent. In another it helped to draw the curve on a scale that counts in tens.</p>',
      ].join(''),
    },
    {
      title: 'Why early is cheap',
      body: [
        '<p>An illness that doubles every three days gives you two pieces of bad news. While it is easy to stop, it looks harmless. And when everybody sees it, only a few doublings are left.</p>',
        '<p>Taking away half of what is there wins one doubling, no more. Slowing down the doubling itself works on every step that follows. So the same measure is worth more the earlier it begins. In the lab a start twelve days earlier wins twelve days more.</p>',
        '<p>Nothing doubles for ever. Leaves run out of water, an illness runs out of people it has not reached. Then growth slows down and stops. How that goes is told under “How populations grow”.</p>',
      ].join(''),
    },
    {
      title: 'A ruler for very large and very small',
      body: [
        '<p>A bee weighs a tenth of a gram, a full airliner 300 tonnes. No even ruler can show both. So one uses a scale on which each step multiplies by ten. It is called a <span class="term" data-def="A scale on which equal steps mean equal factors, for example ten times more from mark to mark.">logarithmic scale</span>. The logarithm of a number says how often ten must be multiplied by itself to make it: 2 for a hundred, 6 for a million.</p>',
        '<p>Many well-known numbers are of this kind. Ten decibels more means ten times the power of a sound. One step of pH means ten times the acid. One step of an earthquake means ten times the swing of the ground and about 32 times the energy.</p>',
        '<p>On such a scale, doubling becomes a straight line. That is why researchers draw outbreaks in this way. If the line bends down, the brake is working, long before the daily numbers fall.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out',
      deeper: true,
      body: [
        '<p><strong>The rice</strong> counts 25 milligrams for each grain and a loose heap with slopes of about 34 degrees. Small kinds weigh half as much. A heap of several kilometres would crush its own grains and slide apart. For the harvest we take 553 million tonnes, the forecast of the FAO for 2026/27. From square 13 on, a sack stands for the rice, because it would no longer fit.</p>',
        '<p><strong>The pond</strong> is full with 1,024 leaves, ten doublings. Real water lilies grow more slowly and get in each other’s way long before. We let them double undisturbed until the last leaf fits, which makes the end sharper than in life.</p>',
        '<p>The number of leaves is <i>N</i> = 2<sup><i>t</i>/<i>T</i></sup>, with <i>T</i> for the doubling time. With a growth of <i>r</i> per cent, <i>T</i> = ln 2 / ln(1 + <i>r</i>/100), and for small <i>r</i> this is about 70/<i>r</i>.</p>',
        '<p><strong>The shelf</strong> shows typical weights, and all things are drawn at about the same size. Two bees can differ by half without moving on the scale in tens. That is its weakness: it hides what counts on an ordinary ruler.</p>',
      ].join(''),
    },
    {
      title: 'Multiplying by adding',
      body: [
        '<p>In 1614 the Scottish landowner John Napier published a table that turned multiplying into adding. For each number it gave a second one, and to multiply two numbers you only had to add their partners. Astronomers and sailors were saved years of work.</p>',
        '<p>For more than three hundred years engineers carried two such rulers that slide along each other. The slide rule helped to build bridges and to plan the flights to the Moon. The pocket calculator replaced it in the 1970s.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A debt on a credit card doubles within a few years if you pay back nothing.',
    'A rumour told to two people by everyone who hears it goes round a town in less than twenty steps.',
    'Fold a sheet of paper seven times, and it is already as thick as a notebook.',
    'Two radios playing equally loud are not twice the number of decibels, only three more.',
    'The keys of a piano count in this way: twelve keys further up, the note swings twice as fast.',
  ],
  misconception: {
    wrong: 'If half of the pond took 27 days, the other half will take about 27 more.',
    right: 'With doubling, the second half takes just one more step. If the pond doubles every three days, it is full on day 30.',
  },
  relation: {
    formula: '<i>N</i> = <i>N</i><sub>0</sub> × 2<sup><i>t</i>/<i>T</i></sup>',
    meaning: 'After the time t, the first amount N₀ has doubled as many times as the doubling time T fits into t.',
  },
  tryThis: [
    'Press “Fill square after square” and say stop when you think the king is ruined. Then look at the number.',
    'Pull “Square” to 16, 32 and 48 and note what stands beside the heap each time.',
    'Choose “Leaves on a pond”, set day 24 and press “Take away half” several times. How many days does each time win?',
    'Choose “A scale that counts in tens” and pull “From an even scale to tens” slowly to the left.',
  ],
  predict: {
    question: 'The leaves on a pond double every three days. On day 30 the pond is full. On which day was a quarter of it covered?',
    options: ['Day 8', 'Day 15', 'Day 24'],
    answer: 2,
    check: 'Choose “Leaves on a pond”, set “Doubles every” to 3 days and pull “Day” back from 30 until a quarter is covered.',
    explain: 'One doubling before the end it was half full, on day 27. One more doubling back it was a quarter, on day 24. The first 24 days brought only a quarter.',
  },
  quiz: [
    {
      q: 'An earthquake has magnitude 7, another one 5. How do their energies compare?',
      options: ['The first has about 1,000 times more', 'The first has two fifths more', 'The first has twice as much'],
      answer: 0,
      why: 'Each step means about 32 times the energy. Two steps are 32 times 32, about a thousand.',
    },
    {
      q: 'Something doubles every day. After ten days there are 1,000. How many are there after twenty days?',
      options: ['About 2,000', 'About a million', 'About 10,000'],
      answer: 1,
      why: 'Ten doublings multiply by about a thousand. The next ten do so again: a thousand times a thousand is a million.',
    },
    {
      q: 'Why are outbreaks often drawn on a scale that counts in tens?',
      options: ['It makes the numbers look less frightening', 'It is easier to draw by hand', 'Steady doubling becomes a straight line, so one sees when it slows'],
      answer: 2,
      why: 'On an even scale the curve lies flat for long and then shoots up. On a scale in tens it is straight, and any bend shows at once.',
    },
  ],
  sources: [
    { title: 'College Algebra 2e, section 6.7: Exponential and Logarithmic Models', by: 'OpenStax', url: 'https://openstax.org/books/college-algebra-2e/pages/6-7-exponential-and-logarithmic-models' },
    { title: 'Wheat and Chessboard Problem', by: 'E. W. Weisstein, MathWorld', url: 'https://mathworld.wolfram.com/WheatandChessboardProblem.html' },
    { title: 'Anticipating trajectories of exponential growth', by: 'F. Hutzler et al.', year: 2021, url: 'https://doi.org/10.1098/rsos.201574' },
    { title: 'How to better communicate the exponential growth of infectious diseases', by: 'M. Schonger, D. Sele', year: 2020, url: 'https://doi.org/10.1371/journal.pone.0242839' },
    { title: 'Earthquake Magnitude, Energy Release, and Shaking Intensity', by: 'US Geological Survey', url: 'https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity' },
    { title: 'FAO Cereal Supply and Demand Brief', by: 'Food and Agriculture Organization of the United Nations', url: 'https://www.fao.org/worldfoodsituation/csdb/en/' },
  ],
};
