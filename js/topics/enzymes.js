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
        '<p>Every reaction has an energy hurdle called its <span class="term" data-def="The minimum energy colliding molecules need before chemical bonds can break and reform.">activation energy</span>. Colliding molecules must clear that hurdle before bonds can break and reform. An enzyme opens a lower-energy route. A typical one then handles about ten molecules a second at gentle temperatures, and the fastest more than a million.</p>',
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
        '<p>Warming a solution makes molecules move faster and collide more often. Enzyme speed rises with temperature — up to a limit. Most human enzymes work best at body temperature or a little above it. When it gets much hotter, vigorous jiggling snaps the weak hydrogen bonds holding the protein’s fold together.</p>',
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
        '<p>The enzymes are drawn as strings of about a hundred balls. A real one has several hundred building blocks, folded into its own exact shape. All three kinds share one temperature curve here. In reality some enzymes give up early, while others survive boiling. Real speed also depends on how much of the target there is, and levels off once every pocket is busy.</p>',
        '<p>In the lab, enzymes fold up again when you lower the temperature, so that you can keep exploring. In reality strong heat usually ruins them for good: you cannot unboil an egg.</p>',
        '<p>In “Cut apple” the numbers for browning are typical, not exact, since apple varieties differ a lot. “Hot body” shows only the most delicate proteins. Most of the proteins in a cell still hold at 43 °C, but losing the weakest few is enough to harm it.</p>',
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
    'Press “Boil (75 °C)”. The enzymes unravel into loose strings. The molecules above them move faster than ever, but nothing splits them.',
    'Press “Best settings”, then slide “Temperature” down to 5 °C. The enzymes keep their shape, but the work slows to a crawl.',
    'Choose “Pepsin (stomach)” and press “Stomach acid (pH 2)”. Pepsin works at full speed. Choose “Amylase (saliva)” in the same acid and it stops.',
    'Press “Best settings” and switch on “Add a blocker”. Red plugs sit in two of the three pockets, and the speed drops to about a third.',
    'Choose “Cut apple” and slide “Minutes since the cut” to 60. Then compare the four choices under “Treatment”.',
  ],
  predict: {
    question: 'You heat the enzymes from 37 °C to 75 °C. Molecules now move much faster. What happens to the reaction?',
    options: [
      'It speeds up, as molecules collide more often',
      'It stops, as the enzymes lose their shape',
      'It speeds up at first, then levels off',
    ],
    answer: 1,
    check: 'Press “Boil (75 °C)”, then watch the enzymes and the “Working speed”.',
    explain: 'Heat makes molecules move faster, but far above body temperature it also shakes the enzymes’ folds apart. The pocket is lost, nothing can dock, and the reaction stops.',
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
    { title: 'Biology 2e, section 6.5: Enzymes', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/6-5-enzymes' },
    { title: 'Chemistry 2e, section 12.7: Catalysis', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/12-7-catalysis' },
    { title: 'Nobel Prize in Chemistry 1962 — Max Perutz and John Kendrew', url: 'https://www.nobelprize.org/prizes/chemistry/1962/summary/' },
  ],
};
