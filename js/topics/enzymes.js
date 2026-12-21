export default {
  id: 'enzymes',
  title: 'Enzymes',
  field: 'biology',
  simple: [
    'Enzymes are folded protein molecules that speed up chemical reactions in living things, inside cells and in places like your gut, without getting used up.',
    'Each enzyme has a shaped pocket that fits one target molecule, helps it react, and releases the finished pieces.',
    'You rely on enzymes to digest food, keep cells running, and even lift stains in biological washing powder.',
  ],
  sections: [
    {
      title: 'Why life needs helpers',
      body: [
        '<p>Chew a piece of plain bread for thirty seconds and it begins to taste faintly sweet. Inside your mouth, proteins called <span class="term" data-def="A folded protein that speeds up a specific chemical reaction in living things (inside cells or, like digestive enzymes, outside them) without being used up.">enzymes</span> are already splitting starch into smaller sugars.</p>',
        '<p>At body temperature, most chemical reactions inside a cell would crawl far too slowly to keep you alive. Enzymes act as biological <span class="term" data-def="A substance that speeds up a chemical reaction without being consumed by it.">catalysts</span>. They speed reactions up by a million times or more without being used up.</p>',
        '<p>Every reaction has an energy hurdle called its <span class="term" data-def="The minimum energy colliding molecules need before chemical bonds can break and reform.">activation energy</span>. Colliding molecules must clear that hurdle before bonds can break and reform. An enzyme opens a lower-energy route, letting thousands of reactions happen every second at gentle temperatures.</p>',
      ].join(''),
    },
    {
      title: 'A shaped pocket that flexes',
      body: [
        '<p>An enzyme works because of its exact three-dimensional shape. Folded into its surface is a sculpted pocket called the <span class="term" data-def="The shaped pocket on an enzyme where its target molecule fits and reacts.">active site</span>. Its shape and electric charges match one specific target molecule, the <span class="term" data-def="The specific target molecule that an enzyme binds and turns into products.">substrate</span>.</p>',
        '<p>Early biochemists pictured the active site as a rigid lock and the substrate as its key. Today we know the fit flexes. When the substrate docks, the enzyme hugs gently around it — a squeeze called <span class="term" data-def="The slight change in an enzyme\'s shape as it hugs its substrate, straining chemical bonds so they react more easily.">induced fit</span>.</p>',
        '<p>That gentle squeeze strains the substrate’s bonds so they break or join far more easily. The enzyme then releases the finished <span class="term" data-def="The new molecules released after an enzyme completes a reaction.">products</span> and is ready for the next molecule.</p>',
      ].join(''),
    },
    {
      title: 'Why heat and acid shut enzymes down',
      body: [
        '<p>Warming a solution makes molecules move faster and collide more often. Enzyme speed rises with temperature — up to a limit. Above an enzyme’s optimum (about 37 °C for most human enzymes), vigorous jiggling snaps the weak hydrogen bonds holding the protein’s fold together.</p>',
        '<p>The active site collapses in a process called <span class="term" data-def="The unfolding of a protein\'s shape by heat or wrong acidity, which destroys its active site.">denaturation</span>, and enzyme activity plunges sharply.</p>',
        '<p>Acidity — measured by <span class="term" data-def="A scale measuring how acidic or alkaline a liquid is, from strong acid near 0 to neutral at 7 and alkaline up to 14.">pH</span> — also shifts electric charges on amino acids around the active site. That is why digestive enzymes are tuned to different organs. Pepsin thrives near pH 2 in stomach acid, salivary amylase works best near pH 7 in the mouth, and trypsin peaks near pH 8 in the alkaline small intestine.</p>',
      ].join(''),
    },
    {
      title: 'Blocking enzymes to control chemistry',
      body: [
        '<p>Cells control their chemistry by slowing or blocking specific enzymes with <span class="term" data-def="A molecule that binds to an enzyme and slows or stops its reaction.">inhibitors</span>. A competitive inhibitor resembles the real substrate closely enough to sit in the active site without reacting.</p>',
        '<p>While it occupies the pocket, genuine substrates cannot bind. Many everyday medicines — including aspirin, statins and penicillin — work by inhibiting a targeted enzyme.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1897 Eduard Buchner ground up yeast cells and showed that the cell-free juice still fermented sugar into alcohol, proving enzymes are ordinary chemical catalysts rather than a mysterious vital force inside living cells (Nobel Prize in Chemistry 1907). In 1926 James Sumner crystallised urease and showed it was a protein.</p>',
        '<p>By the 1960s X-ray crystallography — pioneered on proteins by Max Perutz and John Kendrew (Nobel Prize in Chemistry 1962) and applied to lysozyme by David Phillips in 1965 — revealed the cleft of an active site down to individual atoms.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Real enzyme speed also depends on substrate concentration, levelling off once every active site is busy (Michaelis–Menten kinetics), and many enzymes need non-protein helpers such as vitamins or metal ions. In reality, severe heat denaturation is usually irreversible — you cannot unboil an egg — whereas the lab lets enzymes refold when you lower the temperature so you can keep exploring.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Chewing plain bread for thirty seconds makes it taste faintly sweet as salivary amylase splits starch into smaller sugars.',
    'Biological washing powders contain enzymes tuned to digest grease and protein stains at 30–40 °C without boiling the wash.',
    'A high fever above 41 °C is dangerous partly because human enzymes begin to unfold and slow vital cell reactions.',
    'Cut apples turn brown when an enzyme meets oxygen; lemon juice slows browning by dropping the pH far outside that enzyme’s comfort zone.',
  ],
  misconception: {
    wrong: 'High heat kills enzymes in the same way it kills bacteria.',
    right: 'Enzymes are molecules, not living organisms. High heat denatures them — it shakes their folded protein chain out of shape so the active site no longer fits the substrate.',
  },
  relation: {
    formula: 'E + S ⇌ ES → E + P',
    meaning: 'An enzyme E binds its substrate S to form an enzyme–substrate complex ES, converts it into product P, and emerges unchanged to work again.',
  },
  tryThis: [
    'Click “Boil (75 °C)”. The enzymes unravel into loose ribbons and stop splitting substrates even though molecules move faster.',
    'Click “Best settings”, then drag Temperature down to 5 °C. Molecules move slowly so products form slowly, yet the enzymes stay folded.',
    'Switch Enzyme to “Pepsin (pH 2)”, then click “Stomach (pH 2)”. Stomach acid activates pepsin while shutting down saliva’s amylase.',
    'Switch on “Blocker molecule (inhibitor)” and watch red triangles plug active sites and cut the product rate.',
  ],
  predict: {
    question: 'You heat the enzymes from 37 °C to 75 °C. Molecules now move much faster. What happens to the reaction?',
    options: [
      'It speeds up, as molecules collide more often',
      'It stops, as the enzymes lose their shape',
      'It speeds up at first, then levels off',
    ],
    answer: 1,
    check: 'Click “Boil (75 °C)”, then watch the enzyme shapes and the Working speed readout.',
    explain: 'Heat makes molecules move faster, but above about 37 °C it also shakes the enzymes’ folds apart. The active site is lost, so substrates cannot dock and new products stop forming.',
  },
  quiz: [
    {
      q: 'You chew a piece of plain bread for thirty seconds, and it starts to taste faintly sweet. Why?',
      options: [
        'An enzyme in saliva splits starch into sugars',
        'Your tongue tastes better the longer you chew',
        'Warmth in your mouth melts the starch into sugar',
      ],
      answer: 0,
      why: 'Saliva contains amylase, an enzyme that splits starch into smaller sugars. Without the enzyme, this reaction would crawl far too slowly to taste.',
    },
    {
      q: 'Pepsin digests protein in your stomach, but it stops working once food moves on into the small intestine. Why?',
      options: [
        'It is used up after one reaction, like fuel',
        'Its shape suits stomach acid near pH 2, not the alkaline gut',
        'It has already been killed by the stomach acid',
      ],
      answer: 1,
      why: 'Each enzyme is tuned to the acidity of its organ. Pepsin works best near pH 2. In the alkaline small intestine its active site changes and it stops working, while trypsin, which peaks near pH 8, takes over.',
    },
    {
      q: 'Some medicines contain a molecule shaped much like an enzyme’s real target. How can that slow the enzyme down?',
      options: [
        'It kills the enzyme, the way bleach kills germs',
        'It uses up the enzyme, so the body must make more',
        'It sits in the pocket, so the real target cannot get in',
      ],
      answer: 2,
      why: 'A competitive inhibitor looks enough like the real substrate to sit in the active site without reacting. While it fills the pocket, genuine substrates cannot bind, so the reaction slows.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, ch. 6 — Metabolism', url: 'https://openstax.org/books/biology-2e/pages/6-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 12 — Kinetics', url: 'https://openstax.org/books/chemistry-2e/pages/12-introduction' },
    { title: 'Nobel Prize in Chemistry 1962 — Max Perutz and John Kendrew', url: 'https://www.nobelprize.org/prizes/chemistry/1962/summary/' },
  ],
};
