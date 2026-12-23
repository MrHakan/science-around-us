export default [
  {
    slug: 'why-dont-you-fall-through-the-floor',
    q: 'Atoms are nearly empty, so why don’t you fall through the floor?',
    path: ['atomic-structure', 'electric-charge', 'quantum'],
    answer: 'Because the space inside an atom is not free. Its electrons are spread through all of it like a cloud, and electrons refuse to share the same place and state. When the clouds of your shoe meet those of the floor, they push back until they carry your weight.',
    steps: [
      { title: 'It looks empty in there', text: 'A carbon atom: a tiny centre and six electrons around it. The centre holds nearly all the mass, yet it is tens of thousands of times narrower than the atom. We draw it far too big so you can see it.', view: 'home', set: { mode: 'build', cloud: false, protons: 6, neutrons: 6, electrons: 6 }, act: 'carbon', memos: [{ at: 'nucleus', title: 'The nucleus', text: 'If the atom were a football stadium, this would be a pea.' }] },
      { title: 'But electrons are not little balls', text: 'An electron has no exact place until something catches it. It is spread out, thicker here and thinner there. The clouds of six electrons fill the whole atom.', set: { cloud: true }, hold: 11, memos: [{ at: 'shell', title: 'A cloud', text: 'Each dot marks a place where an electron could be found.' }] },
      { title: 'Now stand on the floor', text: 'Under your shoe, the clouds at the bottom of the sole meet the clouds at the top of the boards. Your weight presses them together a tiny bit.', view: 'shoe', set: { mode: 'floor', press: 0, rule: true }, memos: [{ at: 'person', title: 'You', text: 'The atoms on the right are this spot, enlarged about three billion times.' }, { at: 'gap', title: 'Cloud meets cloud', text: 'The overlap is drawn in red.' }] },
      { title: 'A million people on your shoe', text: 'No two electrons may have the same place and state. Squeezed ones are forced to move faster, and that costs energy. So the push back grows steeply: a million times the load brings the atoms only a fifth closer.', view: 'touch', set: { press: 6 }, ease: 5, hold: 14, memos: [{ at: 'gap', title: 'The clouds push back', text: 'A little more overlap gives a lot more push.' }] },
      { title: 'Switch that rule off', text: 'Suppose electrons could all share one place. The electric pull between nuclei and electrons would then drag everything together. Your shoe would sink into the floor, and all matter would shrink into a dense lump.', set: { press: 0, rule: false }, ease: 0.5, hold: 12, memos: [{ at: 'sole', title: 'Not in our world', text: 'This is the only impossible scene here. The rule has passed every test so far.' }] },
      { title: 'What touching means', text: 'Back to the real world. Your weight and the push from the clouds are equal, so you stay up. That push is all you ever feel when you touch something. Your nuclei never meet the floor’s.', view: 'shoe', set: { rule: true }, memos: [{ at: 'gap', title: 'In balance', text: 'The nuclei stay about a third of a millionth of a millimetre apart.' }] },
    ],
    sources: [
      { title: 'The Role of the Exclusion Principle for Atoms to Stars: A Historical Account', by: 'N. Straumann', year: 2004, url: 'https://arxiv.org/abs/quant-ph/0403199' },
      { title: 'The Pauli Exclusion Principle and the Problems of Its Experimental Verification', by: 'I. G. Kaplan', year: 2020, url: 'https://doi.org/10.3390/sym12020320' },
      { title: 'Search for a remnant violation of the Pauli exclusion principle in a Roman lead target', by: 'K. Piscicchia et al.', year: 2020, url: 'https://doi.org/10.1140/epjc/s10052-020-8040-5' },
      { title: 'University Physics Volume 3, section 8.4: The Exclusion Principle and the Periodic Table', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/8-4-the-exclusion-principle-and-the-periodic-table' },
    ],
  },
  {
    slug: 'what-makes-gold-gold',
    q: 'What makes gold gold, and not lead?',
    path: ['atomic-structure', 'periodic-table', 'nuclear'],
    answer: 'Seventy-nine protons. That number alone makes an atom gold; lead has 82. The protons hold the electrons in place, and the electrons give gold its colour and its calm chemistry. Changing the number takes far more energy than any fire or acid can give.',
    steps: [
      { title: 'One atom of gold', text: 'A nucleus of 79 protons and 118 neutrons sits in the middle. Around it, 79 electrons fill six shells.', view: 'home', set: { mode: 'build', cloud: false }, act: 'gold', memos: [{ at: 'nucleus', title: '79 red balls', text: 'Count the protons and you know the element. Nothing else decides it.' }] },
      { title: 'Take an electron or two', text: 'Fire, acid and electricity can only move electrons. Take three away and the atom is charged and behaves differently, but it is still gold. Give them back and it is as before.', set: { electrons: 76 }, ease: 2, memos: [{ at: 'shell', title: 'Chemistry happens here', text: 'Only the outer electrons are easy to move.' }] },
      { title: 'Add three protons', text: 'Now change the nucleus. With 80 protons it is mercury, with 81 thallium, with 82 lead. Each step makes a new metal with its own colour, weight and melting point.', view: 'nucleus', set: { protons: 82, neutrons: 126, electrons: 82 }, ease: 5, hold: 12, memos: [{ at: 'nucleus', title: '82 protons: lead', text: 'Protons decide how many electrons the atom holds, and how tightly.' }] },
      { title: 'Why the number shows', text: 'White light holds all colours. The electrons in gold can swallow blue light, so mostly yellow and red come back to your eye. The strong pull of 79 protons sets this: it drives gold’s inner electrons to over half the speed of light.', view: 'light', set: { mode: 'colour', metal: 'gold' }, hold: 15, memos: [{ at: 'swallowed', title: 'Blue goes in', text: 'Its energy fits a step that gold’s electrons can climb.' }, { at: 'eye', text: 'What is left looks golden.' }] },
      { title: 'Lead does not choose', text: 'Lead takes a bit of every colour, so it looks grey. Alchemists tried for centuries to turn it into gold by heating and mixing. None of that ever reaches a nucleus.', set: { metal: 'lead' }, memos: [{ at: 'metal', title: 'Dull grey', text: 'Three protons more, and a different metal.' }] },
      { title: 'It has been done', text: 'At the CERN laboratory near Geneva, lead nuclei race past each other at almost the speed of light. Now and then one loses three protons and is gold for a blink. All of it from four years weighed 29 trillionths of a gram.', view: 'home', set: { mode: 'build', electrons: 79, protons: 79 }, ease: 4, hold: 14, memos: [{ at: 'nucleus', title: 'Three protons out', text: 'Lead turns into gold, at a cost far above its worth.' }] },
    ],
    sources: [
      { title: 'Proton emission in ultraperipheral Pb–Pb collisions at √sNN = 5.02 TeV', by: 'ALICE Collaboration', year: 2025, url: 'https://arxiv.org/abs/2411.07058' },
      { title: 'ALICE detects the conversion of lead into gold at the LHC', by: 'CERN', year: 2025, url: 'https://home.cern/news/news/physics/alice-detects-conversion-lead-gold-lhc' },
      { title: 'Relativistic effects on the linear optical properties of Au, Pt, Pb and W', by: 'K. Glantschnig, C. Ambrosch-Draxl', year: 2010, url: 'https://doi.org/10.1088/1367-2630/12/10/103048' },
      { title: 'Chemistry 2e, section 2.3: Atomic Structure and Symbolism', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism' },
    ],
  },
];
