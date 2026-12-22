export default [
  {
    slug: 'why-are-party-balloons-filled-with-helium',
    q: 'Why are balloons filled with helium, not hydrogen?',
    path: ['periodic-table', 'pressure-buoyancy', 'reaction-energy'],
    answer: 'Both gases are far lighter than air, and hydrogen even lifts a little more. But hydrogen burns: one spark, and it joins with oxygen from the air in a burst of flame. Helium has a full outer shell of electrons. It reacts with practically nothing, so it cannot catch fire.',
    steps: [
      { title: 'Both of them float', text: 'Two balloons, each 30 centimetres wide. Hydrogen and helium are much lighter than the air they push aside. The hydrogen balloon can carry about 16 grams, rubber included. The helium one carries about 15.', view: 'balloons', set: { mode: 'balloon', size: 30 }, memos: [{ at: 'lifts', title: 'Nearly the same lift', text: 'What counts is how much lighter they are than air.' }] },
      { title: 'Pairs and loners', text: 'Look inside. Hydrogen atoms go about in pairs, because each is one electron short of a full shell. Helium atoms fly alone.', view: 'inside', memos: [{ at: 'inh', title: 'Hydrogen', text: 'Two atoms sharing two electrons.' }, { at: 'inhe', title: 'Helium', text: 'A full shell already: it needs no partner.' }] },
      { title: 'Helium’s place on the map', text: 'Helium stands at the top of the last column, home of the noble gases. The tiles now show how hard it is to pull an electron off. Helium is the highest tower of all.', view: 'corner', set: { mode: 'table', by: 'ion', colour: 'family', z: 2 }, hold: 11, memos: [{ at: 'tile', title: 'Hands off my electrons', text: 'Nothing grips its electrons harder. So there is nothing to react with.' }] },
      { title: 'Bring a flame', text: 'The hydrogen meets oxygen from the air and burns all at once, much faster than shown here. What remains is water (red with two white). Then the flame reaches the helium: the balloon pops, and that is all.', view: 'balloons', act: 'flame', hold: 15, memos: [{ at: 'fire', title: 'Two atoms of H, one of O', text: 'A spark too weak to feel is enough to start it.' }] },
      { title: 'Gone for good', text: 'Set free, helium rises and mixes into the air. In the end it leaks away into space. Our supply was made deep underground, over millions of years, by radioactive rock. Hospitals need it to cool their scanners.', memos: [{ at: 'free', title: 'Too light to keep', text: 'Every party balloon uses up a little of it.' }] },
    ],
    sources: [
      { title: 'Minimum ignition energy of hydrogen-air mixtures at ambient and cryogenic temperatures', by: 'S. Cui et al.', year: 2023, url: 'https://doi.org/10.1016/j.ijhydene.2023.01.115' },
      { title: 'Helium Production and Possible Projection', by: 'S. Mohr, J. Ward', year: 2014, url: 'https://doi.org/10.3390/min4010130' },
      { title: 'Chemistry 2e, section 6.5: Periodic Variations in Element Properties', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/6-5-periodic-variations-in-element-properties' },
    ],
  },
  {
    slug: 'why-does-gold-never-rust',
    q: 'Why does gold never rust?',
    path: ['periodic-table', 'redox', 'bonding'],
    answer: 'Rust forms when a metal hands electrons to oxygen. Iron gives them up willingly. Gold holds its outer electrons more tightly than any other metal, almost as greedily as oxygen itself. So oxygen gains nothing by staying, and gold keeps its shine for thousands of years.',
    steps: [
      { title: 'Ten years in the rain', text: 'An iron nail and a gold ring lie outside, with their atoms drawn large behind them. The nail turns brown and crumbles. The ring looks as it did on the first day.', view: 'rain', set: { mode: 'rust', years: 10 }, ease: 5, hold: 13, memos: [{ at: 'nail', title: 'Iron', text: 'Rusting.' }, { at: 'ring', title: 'Gold', text: 'Unchanged.' }] },
      { title: 'Iron lets go', text: 'Watch the iron surface. Oxygen lands, and iron atoms pass electrons to it (blue dots). Joined together they form rust, which is loose and flaky, so more oxygen gets through to the metal below.', view: 'iron', set: { years: 20 }, ease: 9, hold: 13, memos: [{ at: 'oxide', title: 'Rust', text: 'Iron and oxygen, locked together. Water helps the electrons move.' }] },
      { title: 'Gold says no', text: 'Oxygen touches the gold just as often, but it bounces off or drifts away again. Bound to gold it would sit less comfortably than free in the air.', view: 'goldside', memos: [{ at: 'bounce', title: 'No deal', text: 'No electrons change hands.' }] },
      { title: 'The tallest metal', text: 'Here each tile shows how strongly an element pulls on shared electrons. Oxygen and fluorine tower at the top right. Among the metals, gold stands highest of all.', view: 'low', set: { mode: 'table', by: 'en', colour: 'family', z: 79 }, hold: 12, memos: [{ at: 'tile', title: 'Gold: 2.54', text: 'Iron has 1.83. The closer to oxygen’s 3.44, the less oxygen can take.' }] },
      { title: 'Found shining', text: 'That is why gold can be picked out of a river as bright metal, while iron must be won back from its ore. Gold is not beyond reach, though: a mix of two strong acids dissolves it.', view: 'metals', memos: [{ at: 'tile', title: 'Good neighbours', text: 'Platinum, next door, is almost as hard to tarnish.' }] },
    ],
    sources: [
      { title: 'Chemical Causes of Metal Nobleness', by: 'K. P. Kepp', year: 2020, url: 'https://doi.org/10.1002/cphc.202000013' },
      { title: 'Chemistry 2e, section 17.6: Corrosion', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-6-corrosion' },
      { title: 'PubChem Periodic Table: Electronegativity', by: 'NIH, National Library of Medicine', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/electronegativity/' },
    ],
  },
];
