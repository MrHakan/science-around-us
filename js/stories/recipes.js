export default [
  {
    slug: 'why-does-a-candle-under-a-glass-go-out',
    q: 'Why does a candle under a glass go out before the air is used up?',
    path: ['recipes', 'reactions', 'gas-laws'],
    answer: 'A flame needs enough oxygen every moment to stay hot. Of every 100 bits of air, 21 are oxygen. When only 16 or 17 of them are left, the flame gets too little, cools below the point where wax vapour burns, and dies. Most of the oxygen is still there.',
    steps: [
      { title: 'A candle in open air', text: 'The candle stands in a plate of water. As long as fresh air can flow in from the room, it burns for hours.', view: 'candle', set: { mode: 'candle', glass: 1, tall: false, air: true }, act: 'again', memos: [{ at: 'flameSpot', title: 'What burns', text: 'Not the solid wax: the heat first turns it into vapour.' }] },
      { title: 'Put a glass over it', text: 'Now no fresh air gets in. The balls stand for 100 bits of the air inside: 21 are oxygen, the red ones. The rest is nitrogen, which takes no part in the fire. Each red ball the flame uses turns dark.', act: 'cover', hold: 12, memos: [{ at: 'oxygen', title: 'Oxygen', text: 'About one part in five of all air.' }] },
      { title: 'The flame shrinks and dies', text: 'After less than half a minute it is over. Count the red balls: roughly 17 of the 21 are still there. The oxygen has become too thin, so the flame made less heat than it lost.', view: 'wick', hold: 14, memos: [{ at: 'oxygen', title: 'Still plenty left', text: 'As much oxygen as on a mountain 2000 metres high.' }] },
      { title: 'Why does the water rise?', text: 'Many books say the water takes the place of the used oxygen. That is mostly wrong. The flame warmed the air, and some of it bubbled out under the rim. When it goes out, the rest cools and shrinks. Steam from the flame turns into droplets on the glass. So water moves in.', view: 'waterline', hold: 13, memos: [{ at: 'waterIn', title: 'Cooling and condensing', text: 'The used oxygen explains only a small part of this rise.' }] },
      { title: 'A recipe with fixed numbers', text: 'One molecule of candle wax needs 38 molecules of oxygen, no more and no less. So a glass twice as large lets the candle burn about twice as long. The oxygen is the ingredient that runs short, never the wax.', view: 'candle', set: { glass: 2.2 }, act: 'cover', hold: 14, memos: [{ at: 'dome', title: 'Twice the air', text: 'Follow the curve below: it falls half as fast.' }] },
      { title: 'Which candle goes out first?', text: 'Two candles, one taller. Hot used air rises and gathers under the roof of the glass. The taller flame stands in it first and dies first. In a room full of smoke the better air is near the floor, too.', set: { glass: 1.4, tall: true }, act: 'cover', hold: 16, memos: [{ at: 'tallwick', title: 'The taller one loses', text: 'Up here the oxygen runs low first.' }] },
    ],
    sources: [
      { title: 'A sensor-based study of the candle-under-glass experiment', by: 'P. Frallicciardi et al.', year: 2026, url: 'https://doi.org/10.1088/1361-6404/ae7519' },
      { title: 'Notes of an Enquiry into the Nature and Physiological Action of Black-Damp', by: 'J. S. Haldane', year: 1895, url: 'https://doi.org/10.1098/rspl.1894.0146' },
      { title: 'Chemistry 2e, section 4.4: Reaction Yields', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields' },
    ],
  },
  {
    slug: 'how-does-an-airbag-fill-in-time',
    q: 'How does an airbag fill in the blink of an eye?',
    path: ['recipes', 'collisions', 'gas-laws'],
    answer: 'No pump is that fast. A sensor lights a charge of solid powder, which falls apart into gas in about 30 thousandths of a second. The amount is weighed exactly: about 130 grams of the classic powder gives enough nitrogen for a bag of 60 litres.',
    steps: [
      { title: 'Less time than a blink', text: 'The car drives at 50 kilometres an hour. In a crash it stops within about 70 thousandths of a second, but the head flies on. Even a blink of the eye takes longer.', view: 'bag', set: { mode: 'bag', grams: 130, inside: true }, act: 'again', memos: [{ at: 'head', title: 'Nothing holds the head', text: 'The belt holds the chest, not the head.' }] },
      { title: 'The gas waits as a solid', text: 'Behind the wheel sits a steel can with pills of powder, here enlarged. As a solid it takes up about five spoonfuls. As a gas it needs a thousand times that room.', memos: [{ at: 'inflator', title: 'About 130 grams', text: 'The classic powder, sodium azide, holds only sodium and nitrogen.' }] },
      { title: 'Crash, fifty times slowed down', text: 'After 12 thousandths of a second the sensor fires. The pills burn, nitrogen shoots into the bag, and the bag is full before the head arrives.', view: 'wheel', act: 'crash', hold: 9, memos: [{ at: 'cushion', title: 'Nitrogen', text: 'The same harmless gas as most of the air.' }] },
      { title: 'Counting for safety', text: 'Two units of powder give three molecules of nitrogen. 130 grams are 2 moles of powder, so 3 moles of gas, and those fill about 73 litres. A 60 litre bag gets firm, but not hard. The chart shows it filling.', view: 'bag', memos: [{ at: 'cushion', text: 'Holes in the back let gas out again, so the head sinks in softly.' }] },
      { title: 'Too little powder', text: 'With 50 grams the recipe gives only 28 litres. The bag stays limp and the head reaches the wheel. Too much powder would make it as hard as a ball. The mass decides, so it is weighed for every bag.', set: { grams: 50 }, act: 'crash', hold: 13, memos: [{ at: 'head', title: 'Not enough gas', text: 'The powder ran out long before the bag was full.' }] },
      { title: 'New powder, same counting', text: 'Sodium azide is poisonous, so newer cars use other solids, for example guanidine nitrate. They give nitrogen, steam and carbon dioxide. The counting of atoms and moles works the same way.', set: { grams: 130 }, act: 'crash', speed: 0.6, memos: [{ at: 'inflator', text: 'A different recipe with the same rule: weigh first, then trust the numbers.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 4.3: Reaction Stoichiometry', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry' },
      { title: 'Airbags as Real-Life Applications for Science', by: 'C. A. Rock, B. A. Whitworth', year: 2021, url: 'https://doi.org/10.1080/00368555.2021.12293599' },
      { title: 'Chemistry 2e, section 9.3: Stoichiometry of Gaseous Substances, Mixtures, and Reactions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/9-3-stoichiometry-of-gaseous-substances-mixtures-and-reactions' },
    ],
  },
];
