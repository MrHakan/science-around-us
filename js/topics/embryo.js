export default {
  id: 'embryo',
  title: 'From one cell to a body',
  field: 'biology',
  simple: [
    'Every person, zebra and oak tree began as a single cell that divided again and again.',
    'All its cells get the same genes. Signals from their neighbours tell them which of these genes to use.',
    'So a body can build itself without a builder, and even patterns such as stripes can appear on their own.',
  ],
  sections: [
    {
      title: 'One cell, the whole plan',
      body: [
        '<p>You were once a single cell, about as big as a grain of fine sand. Today you consist of about thirty trillion cells, and nobody put them in place one by one. How can that work?</p>',
        '<p>The first cell divides into two, then four, then eight. In the first days the ball of cells, called an <span class="term" data-def="A living thing in its first stage. In humans the word is used for the first eight weeks after fertilisation.">embryo</span>, does not even grow. It only gets cut into smaller pieces. Each cell receives a full copy of the genes.</p>',
        '<p>That sounds like a problem. If all cells have the same instructions, why do they not all turn into the same thing? The answer is that no cell uses all of its genes. A nerve cell reads other pages of the book than a skin cell.</p>',
      ].join(''),
    },
    {
      title: 'Where am I? Cells listen to their neighbours',
      body: [
        '<p>The first difference comes from the position. After about five days the embryo is a hollow ball. Cells on the outside become part of the <span class="term" data-def="The organ in the womb that passes food and oxygen from the mother’s blood to the baby.">placenta</span>. The few cells inside become the baby. These inner cells can still turn into every kind of cell in the body. They are <span class="term" data-def="Cells that can keep dividing and can still turn into other kinds of cells.">stem cells</span>.</p>',
        '<p>Later, small groups of cells release signals into their surroundings. Close to the source there is a lot of the signal, and farther away there is less. Each cell measures how much arrives and switches on the genes that fit. Such a signal is called a <span class="term" data-def="A signal substance whose amount tells a cell how far it is from the source, and so what to become.">morphogen</span>.</p>',
        '<p>In your hand, such a signal came from the side of the little finger. A strong signal made a little finger, a weak one an index finger, and hardly any a thumb. The same few signals are used again and again, in the hand, the back and the brain.</p>',
      ].join(''),
    },
    {
      title: 'A body in eight weeks',
      body: [
        '<p>In the third week, the cells arrange themselves in three layers. The outer one makes skin and nerves. The middle one makes muscles, bones and blood, and the inner one makes the gut and lungs. A groove along the back closes into a tube. It becomes the brain and the spinal cord.</p>',
        '<p>Then things move fast. The heart begins to beat after about three weeks. Arms and legs start as small buds. After eight weeks, all organs have been started, and the whole is about three centimetres long.</p>',
        '<p>These weeks are also the most delicate time. Alcohol, some medicines and a few infections can disturb the signals. A vitamin called folic acid helps the tube in the back to close. That is why doctors recommend it even before a pregnancy begins.</p>',
      ].join(''),
    },
    {
      title: 'Patterns that draw themselves',
      body: [
        '<p>Some patterns need no fixed source at all. Imagine two substances in the skin. One is a starter: it makes dark colour and more of itself. It also makes a brake, and the brake spreads faster. Wherever a dark place begins by chance, the brake keeps its surroundings light.</p>',
        '<p>From an even skin, regular stripes or spots appear. They are called <span class="term" data-def="Regular stripes or spots that form by themselves when a slow starter and a fast brake act together.">Turing patterns</span>. The rule is the same for all animals of a kind, but the tiny differences at the start are not. That is why every zebra looks different.</p>',
        '<p>Researchers have found such pairs of signals in mice, for example where hairs grow and where the ridges in the mouth form. For the zebra the idea fits very well, but the substances are not known yet.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>For a long time many people believed that a tiny finished human sat inside the sperm or the egg and only had to grow. In the 1890s Hans Driesch shook apart sea urchin embryos at the two-cell stage: each half made a whole, smaller animal. In 1924 Hilde Mangold and Hans Spemann moved a small piece of one newt embryo to the belly of another, and a second body axis grew there. The piece had given signals to its new neighbours.</p>',
        '<p>In 1952 the mathematician Alan Turing showed that two spreading substances can create a pattern out of nothing. In 1969 Lewis Wolpert explained how cells could read their position from the amount of a signal. At the end of the 1970s Christiane Nüsslein-Volhard and Eric Wieschaus searched thousands of fruit flies for faults in their body plan and found the genes behind it. They shared the 1995 Nobel Prize in Physiology or Medicine with Edward Lewis.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “The first week” the lab stops at 128 cells and cuts the hollow ball open so that you can look inside. A real embryo has about 200 cells when it settles. “Until birth” is a simple sculpture. It is always drawn at the same size, so read the true length below the picture. The number of weeks counts from fertilisation.</p>',
        '<p>“A signal in the hand” gives each finger one fixed limit. In reality it also matters how long a cell receives the signal, and a second, Turing-like process sets the places where fingers form. Without any signal, a mouse grows a single finger, while the lab still draws five.</p>',
        '<p>“Zebra stripes” really calculates how two substances spread and react on a grid of 160 by 80 points, and then wraps the result around the animal. The direction of the stripes, and how they turn at the hip, the neck and the legs, is put in by hand: the starter spreads a little more easily around the body than along it. Why real stripes run this way is still being studied.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Identical twins form when an embryo splits in two within the first two weeks or so.',
    'Some people and many cats are born with extra fingers or toes, often because the signal in the hand or paw was switched on in the wrong place.',
    'A chicken egg kept warm needs only 21 days to turn a pale disc on the yolk into a chick.',
    'A lizard can regrow a tail and a salamander a whole leg. Both use some of the same signals as an embryo.',
  ],
  misconception: {
    wrong: 'Each part of the body gets only the genes it needs.',
    right: 'Nearly every kind of cell holds all the genes. Skin, nerve and muscle differ in which of them are switched on.',
  },
  relation: {
    formula: '<i>c</i>(<i>x</i>) = <i>c</i><sub>0</sub> · e<sup>−<i>x</i>/<i>λ</i></sup>',
    meaning: 'The amount c of a signal falls with the distance x from its source. After the distance λ about 37 per cent is left. λ depends on how fast the signal spreads and how fast it is broken down.',
  },
  tryThis: [
    'Press “Play” and watch the first week. Up to day 4 the ball of cells does not get any bigger.',
    'Choose “Until birth” and slide “Weeks since fertilisation” from 4 to 8. Fingers appear, and the tail disappears.',
    'Choose “A signal in the hand” and raise “Strength of the signal” to 2. The thumb is gone, and there are two little fingers.',
    'Switch on “Second source at the thumb side”. Now you get a mirror hand with eight fingers.',
    'Choose “Zebra stripes” and compare a “Size of the skin at the start” of 1 and 3. Then press “Another zebra”.',
  ],
  predict: {
    question: 'The signal in the hand comes from the little-finger side. What happens if the thumb side releases it too?',
    options: [
      'All fingers grow twice as long',
      'Two thumbs grow side by side',
      'A mirror-image hand grows',
    ],
    answer: 2,
    check: 'Choose “A signal in the hand” and switch on “Second source at the thumb side”. Read the names from left to right.',
    explain: 'Cells near either source get a lot of signal and make a little finger. In the middle there is less. So the fingers run from little to middle and back again, like a mirror image.',
  },
  quiz: [
    {
      q: 'A skin cell and a nerve cell come from the same person. What makes them so different?',
      options: [
        'They have different genes switched on',
        'They were given different genes at birth',
        'They come from different parents',
      ],
      answer: 0,
      why: 'Both cells hold the same DNA. During development, signals switched on one set of genes in the skin cell and another set in the nerve cell.',
    },
    {
      q: 'Suppose two zebras had exactly the same genes. What would the starter and the brake do with their stripes?',
      options: [
        'Make them the same, line for line',
        'Make them similar, but not identical',
        'Give one stripes and the other spots',
      ],
      answer: 1,
      why: 'The genes set the rules, such as how fast the signals spread. Tiny accidents at the start decide where each stripe lands, so the details always differ.',
    },
    {
      q: 'In the first days an embryo goes from one cell to about thirty. What happens to its size?',
      options: [
        'It becomes about thirty times as big',
        'It doubles with every division',
        'It stays almost the same',
      ],
      answer: 2,
      why: 'At first the egg is only divided up into smaller cells. It can grow only after it has settled in the womb and receives food there.',
    },
  ],
  sources: [
    { title: 'OpenStax Biology 2e, section 43.7 — Organogenesis and Vertebrate Axis Formation', url: 'https://openstax.org/books/biology-2e/pages/43-7-organogenesis-and-vertebrate-formation' },
    { title: 'Anatomy and Physiology 2e, section 28.2: Embryonic Development', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/28-2-embryonic-development' },
    { title: 'Nobel Prize in Physiology or Medicine 1995', url: 'https://www.nobelprize.org/prizes/medicine/1995/summary/' },
    { title: 'The chemical basis of morphogenesis', by: 'A. M. Turing', year: 1952, url: 'https://doi.org/10.1098/rstb.1952.0012' },
  ],
};
