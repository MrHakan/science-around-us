export default [
  {
    slug: 'what-happens-to-bread-after-you-eat-it',
    q: 'What happens to a slice of bread after you eat it?',
    path: ['digestion', 'enzymes', 'cell-energy'],
    answer: 'Bread is mostly starch: long chains of sugar. Enzymes in your mouth, stomach and small intestine cut the chains into single sugars, small enough to pass through the gut wall into your blood. The blood takes them to your cells as fuel. Only the fibre travels on.',
    steps: [
      { title: 'Mostly chains of sugar', text: 'A slice of bread holds nearly 20 grams of starch, drawn here as white chains. Violet chains are protein, green ones are fibre. While you chew, a cutting enzyme in your saliva already gets to work.', view: 'mouth', set: { mode: 'gut', run: false, fat: 1, fibre: 3 }, act: 'bread', memos: [{ at: 'mouth', title: 'Starch', text: 'Each real chain holds thousands of sugar units. We draw eight.' }] },
      { title: 'Down into the stomach', text: 'The stomach kneads the bread into a thick soup. Your saliva’s enzyme goes on cutting inside the lumps until the acid stops it. The acid also unfolds the bread’s protein, and a second enzyme starts cutting that.', view: 'belly', set: { time: 26 }, ease: 4, hold: 14, memos: [{ at: 'stomach', title: 'Two to four hours in here', text: 'Hardly anything crosses into the blood from here.' }] },
      { title: 'Cut down to single sugars', text: 'Now the soup trickles into the small intestine. Fresh enzymes from the pancreas and from the gut wall cut the last pieces. What remains of the starch is glucose, a small sugar.', view: 'small', set: { time: 50 }, ease: 4, hold: 14, memos: [{ at: 'small', title: 'The main workshop', text: 'Several metres of tube, folded into your belly.' }] },
      { title: 'Through the wall', text: 'The gut wall is covered in tiny fingers, less than a millimetre tall. A sugar that touches one is taken in, turns gold here, and is swept away by the blood inside.', view: 'finger', set: { mode: 'villi', villi: 100 }, act: 'reset', hold: 14, memos: [{ at: 'finger', title: 'A villus', text: 'Millions of these give food an enormous wall to touch.' }, { at: 'blood', text: 'Blood runs up and down inside every finger.' }] },
      { title: 'What if the wall were flat?', text: 'Flatten the fingers and the same sugars drift past with far less wall to land on. Much less gets through each second. In coeliac disease the villi really do shrink, and food is poorly absorbed.', view: 'villi', set: { villi: 0 }, ease: 3, hold: 12, memos: [{ at: 'sugar', text: 'Most sugars now drift by without touching anything.' }] },
      { title: 'Fibre goes all the way', text: 'The blood brings the glucose to your cells, which burn it for energy. Your enzymes cannot cut fibre, so it moves on to the large intestine. There, bacteria feed on part of it. The rest leaves a day or more later.', view: 'large', set: { mode: 'gut', time: 85, fibre: 14 }, ease: 4, hold: 14, memos: [{ at: 'food', title: 'Food for bacteria', text: 'They turn some fibre into small acids that feed the gut wall.' }] },
    ],
    sources: [
      { title: 'The important role of salivary α-amylase in the gastric digestion of wheat bread starch', by: 'D. Freitas et al.', year: 2018, url: 'https://hal.inrae.fr/hal-02628760' },
      { title: 'Intestinal villi and crypt density robustly maximizes nutrient absorption', by: 'M. Garic et al.', year: 2025, url: 'https://arxiv.org/abs/2507.03472' },
      { title: 'Gut Microbiota and Short Chain Fatty Acids: Implications in Glucose Homeostasis', by: 'P. Portincasa et al.', year: 2022, url: 'https://doi.org/10.3390/ijms23031105' },
      { title: 'Anatomy and Physiology 2e, section 23.7: Chemical Digestion and Absorption', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look' },
    ],
  },
  {
    slug: 'why-does-your-stomach-not-digest-itself',
    q: 'Why doesn’t your stomach digest itself?',
    path: ['digestion', 'acids-bases', 'cells'],
    answer: 'A layer of sticky mucus keeps the acid and the enzymes off the wall. The cells below push an acid-killer, bicarbonate, into that layer, so any acid that sinks in is cancelled out before it arrives. And the cells themselves are replaced every few days.',
    steps: [
      { title: 'Strong enough to digest meat', text: 'Stomach juice is a strong acid, and it carries an enzyme that cuts protein. Your stomach is itself made of protein. So why is it still there?', view: 'wall', set: { mode: 'wall', mucus: 100 }, act: 'reset', memos: [{ at: 'acid', title: 'Acid and cutters', text: 'Red: acid. Violet hooks: the enzyme pepsin, which cuts protein.' }] },
      { title: 'A coat of slime', text: 'The wall wears a layer of mucus, a jelly thinner than a fingernail. In the juice above, everything is stirred. Inside the jelly nothing flows, so acid can only creep. The large enzyme hardly gets in at all.', view: 'gel', memos: [{ at: 'gel', title: 'Mucus', text: 'Mostly water, held still by long sticky molecules.' }] },
      { title: 'Acid meets its opposite', text: 'The cells push bicarbonate into the jelly from below. It is the same thing that makes baking soda fizz. Where acid and bicarbonate meet, both vanish into water and carbon dioxide.', view: 'gel', speed: 0.5, hold: 13, memos: [{ at: 'gel', title: 'Cancelled halfway', text: 'Acid at the top of the layer, close to neutral at the bottom.' }] },
      { title: 'Take the coat away', text: 'Without the jelly, the stirred juice sweeps the bicarbonate away and acid lands straight on the cells. They turn brown: damaged. This is how a stomach ulcer begins.', view: 'wall', set: { mucus: 0 }, ease: 2.5, hold: 14, memos: [{ at: 'cells', title: 'Burnt', text: 'A real ulcer is an open sore in this wall.' }] },
      { title: 'Repair it', text: 'With the layer back, new cells replace the damaged ones. A healthy stomach renews its surface every few days. Most ulcers come from a bacterium, <i>Helicobacter pylori</i>, or from long use of painkillers such as ibuprofen. Doctors can treat both.', view: 'wall', set: { mucus: 100 }, ease: 2, hold: 15, memos: [{ at: 'cells', title: 'New cells', text: 'The surface layer is one of the fastest renewed in your body.' }] },
    ],
    sources: [
      { title: 'Gastroduodenal mucus bicarbonate barrier: protection against acid and pepsin', by: 'A. Allen, G. Flemström', year: 2005, url: 'https://doi.org/10.1152/ajpcell.00102.2004' },
      { title: 'Anatomy and Physiology 2e, section 23.4: The Stomach', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach' },
      { title: 'Peptic Ulcers (Stomach or Duodenal Ulcers)', by: 'NIDDK, National Institutes of Health', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers' },
    ],
  },
];
