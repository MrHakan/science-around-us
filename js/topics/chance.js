export default {
  id: 'chance',
  title: 'Chance and probability',
  field: 'physics',
  simple: [
    'A single throw is luck. Thousands of throws make a shape that comes out the same every time.',
    'Rare coincidences become likely as soon as there are many chances for them: in a class of 23, two people probably share a birthday.',
    'A test for a rare illness says yes to many healthy people, simply because there are so many of them.',
  ],
  sections: [
    {
      title: 'Luck adds up to a shape',
      body: [
        '<p>Drop a ball onto a board full of pegs. At every peg it goes left or right with the same <span class="term" data-def="A number between 0 and 1 that says how often something happens in the long run: 0.5 means half of the time.">chance</span>, and after ten pegs it drops into a bin. Where one ball lands, nobody can say. Where a thousand balls land is the same every time: a heap, high in the middle and thin at the edges.</p>',
        '<p>Nothing steers them. To reach the far left a ball must go left ten times in a row, and there is exactly one such path. To reach the middle it needs five of each, and there are 252 ways to do that. The middle is crowded with paths.</p>',
        '<p>This is why an average of many measurements is steadier than one: the errors have the same kind of heap, called a <span class="term" data-def="The bell-shaped heap that many small, independent effects add up to.">bell curve</span>, and they cancel. Four times as many measurements halve the spread of the average.</p>',
        '<p>But chance has no memory. Five balls to the left do not make the next one go right. The heap settles because later balls are added, not because earlier ones are corrected.</p>',
      ].join(''),
    },
    {
      title: 'Coincidences need only many chances',
      body: [
        '<p>In a class of 23 the chance that two share a birthday is about half. That feels wrong, because you think of yourself against 22 others. The question is about every pair: 23 people make 253 pairs, and each pair is a fresh chance.</p>',
        '<p>With 50 people a match is almost certain, 97 times in 100. And yet the chance that somebody shares <em>your</em> birthday stays small, because that is only 49 pairs. The same group, two different questions, two very different answers.</p>',
        '<p>A coincidence that would be striking for one chosen pair is ordinary once every pair is allowed. That is worth remembering whenever something looks like a sign.</p>',
      ].join(''),
    },
    {
      title: 'Why a positive test can mean little',
      body: [
        '<p>Take an illness that one person in a thousand has, and a good test: it finds 99 of 100 ill people and clears 95 of 100 healthy ones. A thousand people are tested, nobody of them with symptoms.</p>',
        '<p>The one ill person is found by the test, which is called its <span class="term" data-def="The share of ill people that a test finds. A test with 99 per cent misses one ill person in a hundred.">sensitivity</span>. But five per cent of the 999 healthy people, about 50, also get a positive answer. Of the 51 positives, one is really ill. A positive result means a chance of about one in fifty.</p>',
        '<p>Nothing is wrong with the test. The reason is that almost everybody tested is healthy, so even a small share of mistakes is a large number of people. Thinking in people, not in per cent, makes this easy to see, and that is why doctors test people with symptoms and confirm a positive with a second, different test.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The board: the chance of <i>k</i> steps to the right out of <i>n</i> is C(<i>n</i>, <i>k</i>)/2<sup><i>n</i></sup>. Its spread is √<i>n</i>/2 bins, so the heap grows with the square root of the number of rows while the board grows with the number of rows. The average of <i>N</i> measurements has a spread smaller by √<i>N</i>.</p>',
        '<p>Birthdays: the chance that all <i>n</i> are different is 365/365 × 364/365 × … × (365 − <i>n</i> + 1)/365. One minus that is the chance of a match: 11.7 % for 10 people, 50.7 % for 23, 97.0 % for 50.</p>',
        '<p>Tests: with a share <i>p</i> ill, a test that finds a share <i>s</i> of them and clears a share <i>t</i> of the healthy, the chance that a positive person is ill is <i>sp</i>/(<i>sp</i> + (1 − <i>t</i>)(1 − <i>p</i>)). This is Bayes’s rule, written in people rather than in per cent.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Probability began with gambling questions in the 1650s, in letters between Blaise Pascal and Pierre de Fermat. Jacob Bernoulli then proved what everyone had assumed: that the measured share settles on the true chance as the throws go on. His book appeared in 1713, eight years after his death.</p>',
        '<p>The bell-shaped curve came from de Moivre in 1733 and was put to work by Gauss and Laplace. Francis Galton described the board with the pegs in a book of 1889. He set the pegs in the pattern called a quincunx, like the five dots on a die, and the board still goes by that name.</p>',
        '<p>How to reason backwards, from what happened to the chances behind it, was worked out by Thomas Bayes. His friend Richard Price found the essay among his papers after his death, and it was printed in 1763. Doctors still get it wrong today, unless the numbers are given as people out of a thousand.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The board uses an evenly balanced left-or-right choice at every peg and no bouncing: a real quincunx has slightly unfair pegs and balls that jostle. The bins hold at most a few hundred balls on screen, although the count goes on.</p>',
        '<p>The birthdays are drawn evenly from 365 days. In reality births are not spread evenly over the year, and twins sit in the same class. Both make a match a little more likely. Leap days change the chance by almost nothing.</p>',
        '<p>The test scene rounds to whole people, so the numbers jump a little as you drag the sliders. A real test is not one number either: it can be made to find more of the ill at the cost of more wrong alarms. And a screening programme is judged on much more than this one figure.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A weather forecast of “30 per cent rain” is a statement about many such days, not about this afternoon.',
    'Lottery numbers that came up last week are no less likely this week.',
    'In a football league the table after three matches says little; after thirty it says a lot.',
    'Two people in your street with the same rare illness is less remarkable than it sounds, because there are very many streets.',
    'Shops advertise “up to 70 per cent off”, which is a statement about the best case, not about the average.',
  ],
  misconception: {
    wrong: 'After a run of heads, tails is due.',
    right: 'The coin has no memory. The share evens out because later throws are added, not because earlier ones are made up for.',
  },
  relation: {
    formula: 'P(ill | positive) = <i>sp</i> / (<i>sp</i> + (1 − <i>t</i>)(1 − <i>p</i>))',
    meaning: 'What a positive result is worth depends on how common the illness is (p), how well the test finds it (s) and how well it clears the healthy (t).',
  },
  tryThis: [
    'Press “Drop a handful” a few times and watch the bars climb towards the red curve.',
    'Set “Rows of pegs” to 4, then to 14. The heap widens, but its shape stays the same.',
    'Choose “Two with one birthday” and press “A new class” ten times. Count how often there is a match.',
    'Pull “People in the class” to 10 and press “A new class” ten times again.',
    'Choose “A test for a rare illness” and pull “The test clears the healthy” from 95 to 99.5 per cent.',
  ],
  predict: {
    question: 'An illness that one person in a thousand has. A test finds 99 of 100 ill people and clears 95 of 100 healthy people. You test positive. What is the chance that you are ill?',
    options: ['About 99 in 100', 'About 1 in 2', 'About 1 in 50'],
    answer: 2,
    check: 'Choose “A test for a rare illness”, leave the sliders as they are, and read the last two lines of numbers.',
    explain: 'Of a thousand people, one is ill and is found. About 50 healthy people are wrongly positive. So 51 people get a yes, and one of them is ill.',
  },
  quiz: [
    {
      q: 'You toss a fair coin and get heads six times in a row. What is the chance of heads on the next toss?',
      options: ['A half, as always', 'Less than a half, because tails is due', 'More than a half, because the coin seems biased'],
      answer: 0,
      why: 'The coin has no memory of the six throws. A long run is surprising beforehand, but once it has happened the next throw is still an even chance.',
    },
    {
      q: 'Thirty people are at a party. How likely is it that two of them share a birthday?',
      options: ['About one in twelve', 'About seven in ten', 'About one in a hundred'],
      answer: 1,
      why: 'Thirty people make 435 pairs, and each pair is a chance of a match. The chance of at least one is about 70 in 100, far more than most people guess.',
    },
    {
      q: 'Why does a very accurate test for a rare illness still give many wrong positive answers?',
      options: ['Because rare illnesses are harder to measure', 'Because the healthy are so many that a small share of them is a large number', 'Because the test gets worse as the illness gets rarer'],
      answer: 1,
      why: 'The test behaves the same in every case. Five per cent of 999 healthy people is about 50 people, while there is only one ill person to find.',
    },
  ],
  sources: [
    { title: 'Statistics, section 3.1: Terminology', by: 'OpenStax', url: 'https://openstax.org/books/statistics/pages/3-1-terminology' },
    { title: 'Natural frequencies improve Bayesian reasoning in simple and complex inference tasks', by: 'U. Hoffrage et al.', year: 2015, url: 'https://doi.org/10.3389/fpsyg.2015.01473' },
    { title: 'Natural Inheritance (the board with pins, page 63)', by: 'F. Galton', year: 1889, url: 'https://archive.org/details/naturalinherita01galtgoog' },
    { title: 'An Essay towards solving a Problem in the Doctrine of Chances', by: 'T. Bayes, R. Price', year: 1763, url: 'https://zenodo.org/records/1432246' },
    { title: 'Position paper on screening for breast cancer by the European Society of Breast Imaging', by: 'F. Sardanelli et al.', year: 2017, url: 'https://doi.org/10.1007/s00330-016-4612-z' },
  ],
};
