export default [
  {
    slug: 'how-does-blood-keep-its-ph',
    q: 'How does your blood stay at the same pH, even after a lemon?',
    path: ['titration', 'breathing', 'kidneys'],
    answer: 'Blood carries bicarbonate, which catches acid and turns it into carbon dioxide. Your lungs breathe that out, and your kidneys slowly make new bicarbonate. The acid of a lemon is burned like sugar anyway. So the pH of blood stays between 7.35 and 7.45, and after a hard sprint it soon comes back there.',
    steps: [
      { title: 'Two glasses, both neutral', text: 'The left glass holds pure water, the right one water with a buffer, a mixture that can catch acid. A dye shows how acidic each one is. Green means neutral, about pH 7.', view: 'pair', set: { mode: 'pair', dose: 0, power: 100 }, memos: [{ at: 'plain', text: 'Nothing here can catch acid.' }, { at: 'sponge', text: 'Looks the same, but is prepared.' }] },
      { title: 'A little acid in both', text: 'The same half teaspoon of strong acid goes into each glass. Pure water jumps to pH 1.6 and turns red. The buffered water hardly notices.', set: { dose: 2.5 }, ease: 4, hold: 12, memos: [{ at: 'needle2', title: 'Down by five steps', text: 'Each step of pH means ten times more acid.' }, { at: 'holder', title: 'Caught', text: 'Red hydrogen sits on a buffer particle and does no harm.' }] },
      { title: 'Blood has a buffer of its own', text: 'In blood the catcher is bicarbonate, blue. There are about twenty of them for every dissolved carbon dioxide, black. When bicarbonate catches acid, it turns into carbon dioxide and water.', view: 'blood', set: { mode: 'blood', breath: 'auto', lungsOn: true }, memos: [{ at: 'bicarb', title: 'Bicarbonate', text: 'About one and a half grams in every litre of blood.' }] },
      { title: 'The lungs throw acid out', text: 'Carbon dioxide is the acid in the form of a gas, and you breathe it out. If the blood gets a touch too acidic, the brain makes you breathe deeper, and more of it leaves.', view: 'chest', act: 'sprint', hold: 13, memos: [{ at: 'lungsNote', title: 'After a sprint', text: 'Muscles release acid, and the pH dips to about 7.2. That is one reason you pant.' }] },
      { title: 'And a lemon?', text: 'Its acid passes the stomach and reaches the blood bit by bit. The curve dips so little that you hardly see it. Your cells then burn citric acid like sugar, to water and carbon dioxide.', view: 'blood', set: { breath: 'auto' }, act: ['again', 'lemon'], hold: 15, memos: [{ at: 'bicarb', title: 'Hardly fewer', text: 'Even all its acid at once would use only about an eighth.' }] },
      { title: 'Breathe too fast on purpose', text: 'Now too much carbon dioxide leaves. The blood turns too basic within minutes, and people feel dizzy with tingling fingers. It is not lack of air: they have breathed out too much acid.', set: { breath: 'fast' }, hold: 13, memos: [{ at: 'lungsNote', title: 'Twice as much air as needed', text: 'Calm, slow breaths bring the curve back.' }] },
      { title: 'The kidneys tidy up', text: 'A day of food also leaves acid that is no gas, so the lungs cannot breathe it out. The kidneys put it into the urine and make fresh bicarbonate. Watch the blue curve climb back over one day.', view: 'chest', set: { breath: 'auto' }, act: ['again', 'wait'], hold: 14, memos: [{ at: 'kidneysNote', title: 'Slow and thorough', text: 'This is why urine is often acidic while blood never is.' }] },
    ],
    sources: [
      { title: 'Anatomy and Physiology 2e, section 26.4: Acid-Base Balance', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/26-4-acid-base-balance' },
      { title: 'Acid-base status of arterial and femoral-venous blood during and after intense cycle exercise', by: 'J. I. Medbø et al.', year: 2009, url: 'https://doi.org/10.12697/akut.2009.14.06' },
      { title: 'Acid-Base Balance: Part I. Physiology', by: 'J. McNamara, L. I. G. Worthley', year: 2001, url: 'https://doi.org/10.1016/s1441-2772(23)00613-0' },
    ],
  },
  {
    slug: 'how-do-you-measure-how-sour-something-is',
    q: 'How do you measure how sour a lemon is?',
    path: ['titration', 'acids-bases', 'evidence'],
    answer: 'You drip a base of known strength into the juice until all the acid is used up. A dye turns pink at that moment. From the amount of base you can work out the amount of acid: a lemon has about 50 to 60 grams of citric acid per litre of juice.',
    steps: [
      { title: 'Five millilitres of lemon juice', text: 'A teaspoon of juice goes into the flask, with some water and two drops of a dye. The tube above holds a base, the opposite of an acid. Its strength is known exactly.', view: 'home', set: { mode: 'drip', sample: 'lemon', dye: 'phph', tap: 'shut', added: 0 }, act: 'again', memos: [{ at: 'juice', title: 'Colourless for now', text: 'This dye turns pink only when no acid is left.' }, { at: 'needle', text: 'The juice starts at about pH 2.3.' }] },
      { title: 'Why the pH alone is not enough', text: 'Look at the acid from close up. Most of its hydrogen, red, is still tied to the molecules. A pH meter counts only the few loose ones. We want to know them all.', view: 'box', memos: [{ at: 'holder', title: 'Still tied up', text: 'Yellow: acid molecules, each holding its hydrogen.' }, { at: 'loose', title: 'Loose', text: 'Only these count for the pH. Your tongue also notices the acid that is still tied up.' }] },
      { title: 'Drop by drop', text: 'Each drop of base takes some hydrogen away and turns it into water. A pink cloud appears where the drop lands, and vanishes as soon as it is stirred in. There is still acid left.', view: 'flask', set: { tap: 'drops', added: 34 }, ease: 5, hold: 13, memos: [{ at: 'cloud', title: 'Pink for a moment', text: 'Base wins here briefly, then the acid catches up.' }] },
      { title: 'One drop turns it', text: 'Near 45 millilitres the acid runs out. Suddenly there is nothing left to catch the base. The curve shoots up, and a single drop colours the whole flask.', set: { added: 45.6, tap: 'shut' }, ease: 5, hold: 13, memos: [{ at: 'juice', title: 'Pink, and it stays', text: 'Close the tap now and read the scale.' }] },
      { title: 'Now it is arithmetic', text: 'The base used is as much as the acid that was there. 45 millilitres used up 4.5 thousandths of a mole of hydrogen. That makes 58 grams of citric acid in a litre of juice, about twelve teaspoons.', view: 'tube', memos: [{ at: 'level', title: 'Read the scale here', text: 'To a tenth of a millilitre: two drops.' }] },
      { title: 'Compare with an orange', text: 'Here twice as much juice needs only 15 millilitres of base. Orange juice has about a sixth of the acid of lemon juice. Food labs test juice, wine and milk in this way every day.', view: 'home', set: { sample: 'orange', added: 15.3 }, ease: 5, hold: 13, memos: [{ at: 'needle', text: 'The pH differs by about one step, the amount of acid six times.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 4.5: Quantitative Chemical Analysis', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-5-quantitative-chemical-analysis' },
      { title: 'Chemistry 2e, section 14.7: Acid-Base Titrations', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations' },
      { title: 'A Chemical Basis for Sour Taste Perception of Acid Solutions and Fresh-Pack Dill Pickles', by: 'E. R. Da Conceicao Neta et al.', year: 2007, url: 'https://doi.org/10.1111/j.1750-3841.2007.00400.x' },
      { title: 'Main Organic Acid Distribution of Authentic Citrus Juices in Turkey', by: 'F. Karadeniz', year: 2004, url: 'https://doi.org/10.55730/1300-011x.2173' },
    ],
  },
];
