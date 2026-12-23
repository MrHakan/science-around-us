export default {
  id: 'titration',
  title: 'Measuring acids and holding pH steady',
  field: 'chemistry',
  simple: [
    'You can measure an acid by dripping in a base until the acid is used up. A dye shows the moment by changing colour.',
    'Some mixtures, called buffers, catch added acid or base, so the pH hardly moves.',
    'Your blood is such a mixture. Lungs and kidneys help it to stay at nearly the same pH all your life.',
  ],
  sections: [
    {
      title: 'How much acid is in there?',
      body: [
        '<p>Bite into a lemon, and your mouth pulls together. An orange is milder. But how large is the difference, in numbers? The method is like counting: take a base, the opposite of an acid, and let it drip into the juice until nothing of the acid is left.</p>',
        '<p>Acid and base cancel each other out. The acid gives away hydrogen, the base takes it, and water is formed. If you know the strength of the base, you only have to read off how much of it you needed. This method is called <span class="term" data-def="Measuring the amount of a substance by adding a second one of known strength until the reaction is complete.">titration</span>.</p>',
        '<p>How do you know when to stop? A few drops of dye tell you. Such a dye is called an <span class="term" data-def="A dye that changes colour at a certain pH.">indicator</span>. Near the end, one drop is enough to turn the whole flask pink.</p>',
      ].join(''),
    },
    {
      title: 'Sour is not the same as strong',
      body: [
        '<p>The <span class="term" data-def="A number for how acidic a liquid is. 7 is neutral, lower is acidic, higher is basic. One step means a factor of ten.">pH</span> tells how much hydrogen is loose in a liquid at this moment. But the acids in fruit and vinegar are weak. They keep most of their hydrogen and let go of it only when some is missing.</p>',
        '<p>That is why two juices can have nearly the same pH and still hold very different amounts of acid. While you drip in base, the molecules let go of one hydrogen after another. The pH climbs slowly. Only when the last one is gone does the curve shoot up.</p>',
      ].join(''),
    },
    {
      title: 'A sponge for acid',
      body: [
        '<p>Put half a teaspoon of strong acid into a glass of pure water, and its pH falls by five steps. Put the same amount into a <span class="term" data-def="A mixture that catches added acid or base and so keeps the pH nearly steady.">buffer</span>, and it falls by only half a step.</p>',
        '<p>A buffer holds two kinds of particles in large numbers. One kind has a hydrogen to give away, the other has a free place for one. Add acid, and the free places catch it. Add base, and the others hand over their hydrogen. This works until one of the two kinds is used up. Then the pH falls or jumps as in water.</p>',
      ].join(''),
    },
    {
      title: 'The most careful buffer is you',
      body: [
        '<p>At rest your blood stays between pH 7.35 and 7.45. A hard sprint can push it down to about 7.2, but after about half an hour it is back. If it stayed outside this narrow range, the tools inside your cells would stop working well.</p>',
        '<p>The main catcher in blood is bicarbonate, the same particle as in baking soda. When it catches acid, it turns into carbon dioxide and water.</p>',
        '<p>Here blood has an advantage over any glass flask: the carbon dioxide can leave. You breathe it out. If there is too much acid, you breathe deeper without thinking about it. The kidneys work more slowly. They put acid into the urine and make new bicarbonate.</p>',
        '<p>Food changes the pH of your urine, but not that of your blood. A lemon does not make your blood acidic, and “alkaline” water does not make it basic.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1700s, French makers of soda and vinegar tested their goods by adding drops until the fizzing stopped. In 1791 François Descroizilles built the first measuring tube for this purpose. Around 1855 Karl Friedrich Mohr gave the burette nearly its modern form: a straight tube with a scale, closed at the bottom by a clip on a piece of rubber hose. Today a tap does that job.</p>',
        '<p>Lawrence Henderson worked out in 1908 how bicarbonate and carbon dioxide keep blood steady. Karl Hasselbalch wrote the rule with logarithms in 1916. In the polio epidemic of 1952 in Copenhagen, doctors used it to see from the blood which patients needed help with breathing. This was the beginning of intensive care.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Burette” computes the pH from the balance of all charges, with measured values for each acid. It ignores that charged particles also influence each other, which shifts real curves by one or two tenths. Juice also contains small amounts of other acids. In the enlarged view, 36 yellow balls stand for all the acid in the flask.</p>',
        '<p>“Your blood” follows bicarbonate and carbon dioxide only. Real blood has more buffers, above all the red pigment haemoglobin. The answer of the lungs follows a rule of thumb that doctors use. The sprint and the lemon are typical values, and people differ. After a real sprint the pH needs about half an hour to come back, not a few minutes as here.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Aquarium owners count drops until a dye changes colour. This tells them how much acid the water can catch.',
    'Wine makers titrate grape juice to decide on the day of the harvest.',
    'Shampoo and skin cream contain a buffer that keeps them near the pH of skin.',
    'Fizzy antacid tablets work with bicarbonate, the catcher that is also in your blood.',
  ],
  misconception: {
    wrong: 'Sour food makes your blood acidic, and alkaline water makes it healthier.',
    right: 'Blood keeps its pH within a tenth of a step, whatever you eat. Lungs and kidneys remove what is too much. Only the urine changes.',
  },
  relation: {
    formula: 'pH = p<i>K</i><sub>a</sub> + log ([A<sup>−</sup>] ⁄ [HA])',
    meaning: 'The Henderson–Hasselbalch equation. A⁻ is the form that can catch hydrogen, HA the form that already holds it. In blood pKₐ is 6.1 and the ratio is 20 to 1, which gives pH 7.4.',
  },
  tryThis: [
    'Set the tap to “Drops” and watch the flask. Pink clouds appear and vanish, until at 45 mL the colour stays.',
    'Choose “Strong acid” and compare the curves. It stays low for a long time and then jumps almost straight up at 25 mL.',
    'Choose “Vinegar” and set “Base added” to 12.5 mL, half of what is needed. The pH is 4.8, the value where half of the acid has let go.',
    'Pick “Unknown” and press “Fresh sample”. Find out how much acid is in it before you read the result.',
    'In “Water and buffer”, press “Add 1 mL of acid” five times. The fifth is too much for the buffer.',
  ],
  predict: {
    question: 'Vinegar and a strong acid hold the same amount of acid. Vinegar has the higher pH. Which one needs more base to turn the dye pink?',
    options: ['The strong acid', 'Vinegar', 'Both need the same'],
    answer: 2,
    check: 'Open the tap with “Vinegar”, then with “Strong acid”, and read the millilitres at the jump.',
    explain: 'Both jump at 25 mL. Base also takes the hydrogen that a weak acid still holds. The pH shows what is loose, titration counts everything.',
  },
  quiz: [
    {
      q: 'You breathe very fast for a minute and feel dizzy. What has happened in your blood?',
      options: ['Too much carbon dioxide has left it', 'Too much oxygen has made it acidic', 'It has lost all of its bicarbonate'],
      answer: 0,
      why: 'Carbon dioxide is acid in the form of a gas. If too much of it leaves, the blood turns slightly basic, and that makes you dizzy.',
    },
    {
      q: 'While titrating, a pink cloud appears where the drop lands and then disappears. What does that mean?',
      options: ['The dye is too old', 'The base is too weak to work', 'There is still acid left in the flask'],
      answer: 2,
      why: 'Around the drop the base wins for a moment. Once it is stirred in, the remaining acid uses it up and the dye loses its colour again.',
    },
    {
      q: 'A buffer keeps its pH steady when you add acid. What happens if you go on adding more and more?',
      options: ['It gets stronger and stronger', 'At some point its pH falls quickly', 'It turns the acid into a base'],
      answer: 1,
      why: 'Every caught hydrogen takes one free place. When all places are taken, further acid stays loose and the pH falls as in pure water.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 14.7: Acid-Base Titrations', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations' },
    { title: 'Chemistry 2e, section 14.6: Buffers', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/14-6-buffers' },
    { title: 'Anatomy and Physiology 2e, section 26.4: Acid-Base Balance', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance' },
    { title: 'Anatomy and Physiology 2e, section 26.5: Disorders of Acid-Base Balance', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/26-5-disorders-of-acid-base-balance' },
    { title: 'Acid-base status of arterial and femoral-venous blood during and after intense cycle exercise', by: 'J. I. Medbø et al.', year: 2009, url: 'https://doi.org/10.12697/akut.2009.14.06' },
  ],
};
