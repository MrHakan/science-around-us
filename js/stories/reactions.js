export default [
  {
    slug: 'where-does-the-wood-go-when-it-burns',
    q: 'Where does the wood go when it burns?',
    path: ['reactions', 'reaction-energy', 'mole'],
    answer: 'Into the air. The carbon and hydrogen atoms of the wood join oxygen from the air and drift away as carbon dioxide and water vapour, two gases you cannot see. Not one atom is destroyed. If you caught all the gas, it would weigh more than the log did.',
    steps: [
      { title: 'A log on a scale', text: 'This log is one kilogram of dry wood, and it has just caught fire. The needle shows its weight.', view: 'log', set: { mode: 'log', burned: 6, dome: false }, memos: [{ at: 'scale', title: 'One kilogram', text: 'One full turn of this dial is three kilograms.' }] },
      { title: 'It seems to vanish', text: 'The log shrinks and the needle falls almost to zero. All that stays behind is a little heap of ash, about one hundredth of the wood.', set: { burned: 100 }, ease: 9, hold: 14, memos: [{ at: 'ash', title: 'About 10 grams', text: 'Ash is the minerals the tree drew from the soil. They do not burn.' }] },
      { title: 'Now look closely', text: 'Go back to the burning log. Oxygen molecules from the air keep arriving at the hot wood. Carbon dioxide and water vapour stream away from it.', view: 'surface', set: { burned: 45 }, ease: 0, hold: 13, memos: [{ at: 'oxygen', title: 'Oxygen comes in', text: 'Two red atoms.' }, { at: 'gas', title: 'Carbon dioxide leaves', text: 'One dark carbon atom from the wood, two oxygen atoms.' }] },
      { title: 'Follow the atoms', text: 'Here is one link of the long chains that wood is made of, with six oxygen molecules. The links break, the atoms regroup, and everything is still there: 33 atoms before, 33 after.', view: 'home', set: { mode: 'atoms', rx: 'wood' }, act: 'react', hold: 14, memos: [{ at: 'before', title: 'A piece of wood', text: 'Carbon, hydrogen and oxygen atoms.' }, { at: 'after', title: 'Only gases', text: 'Six carbon dioxide and five water molecules.' }] },
      { title: 'Now catch the gases', text: 'Burn the same log under a sealed glass dome filled with oxygen. The log still shrinks to ash, but the needle does not move at all.', view: 'dome', set: { mode: 'log', dome: true, burned: 100 }, act: 'burn', hold: 14, memos: [{ at: 'scale', title: 'Nothing is lost', text: 'Wood and oxygen before, gases and ash after: 2.4 kilograms both times.' }] },
      { title: 'More gas than wood', text: 'One kilogram of dry wood takes about 1.4 kilograms of oxygen from the air. It leaves as 1.8 kilograms of carbon dioxide and half a kilogram of water. A growing tree runs this backwards and builds wood out of air and water.', memos: [{ at: 'dome', title: 'The missing wood', text: 'It is all in here, as an invisible gas.' }] },
    ],
    sources: [
      { title: 'A Review of Factors Affecting the Burning Behaviour of Wood for Application to Tall Timber Construction', by: 'A. I. Bartlett et al.', year: 2018, url: 'https://doi.org/10.1007/s10694-018-0787-y' },
      { title: 'Misconceptions among Middle School Students Regarding the Conservation of Mass during Combustion', by: 'A. Basheer et al.', year: 2018, url: 'https://doi.org/10.29333/ejmste/91664' },
      { title: 'Chemistry 2e, section 4.1: Writing and Balancing Chemical Equations', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations' },
    ],
  },
  {
    slug: 'why-do-baking-soda-and-vinegar-fizz',
    q: 'Why do baking soda and vinegar fizz?',
    path: ['reactions', 'acids-bases', 'mixtures'],
    answer: 'The acid in vinegar pulls baking soda apart. Its atoms regroup into water, a dissolved salt and carbon dioxide. Carbon dioxide is a gas, so it needs far more room than the powder did, and it rushes out of the liquid as bubbles.',
    steps: [
      { title: 'Powder above, vinegar below', text: 'The flask holds 100 millilitres of vinegar. A teaspoon of baking soda waits in the balloon on top. As long as they do not touch, nothing happens.', view: 'flask', set: { mode: 'fizz', soda: 5, vinegar: 100 }, memos: [{ at: 'powder', title: 'Baking soda', text: 'About five grams of white powder.' }, { at: 'liquid', title: 'Vinegar', text: 'Water with about one twentieth of an acid in it.' }] },
      { title: 'Tip it in', text: 'The powder falls into the vinegar and the whole liquid starts to foam at once.', view: 'bubbles', act: 'mix', speed: 0.7, hold: 8, memos: [{ at: 'liquid', title: 'New bubbles', text: 'This gas was not there before. It is being made right now.' }] },
      { title: 'Atoms change partners', text: 'The acid hands over one hydrogen atom. The baking soda cannot keep itself together with it and splits. Out come a water molecule and a carbon dioxide molecule. What is left stays dissolved.', view: 'home', set: { mode: 'atoms', rx: 'fizz' }, act: 'react', hold: 14, memos: [{ at: 'before', title: 'Vinegar’s acid', text: 'The hydrogen at its end is held loosely.' }, { at: 'co2', title: 'Carbon dioxide', text: 'Its carbon and its oxygen both come from the powder.' }] },
      { title: 'A gas needs room', text: 'Together in the powder, these atoms filled less than a teaspoon. As a free gas they fill more than a litre. The balloon catches it all.', view: 'flask', set: { mode: 'fizz' }, act: 'mix', hold: 14, memos: [{ at: 'balloon', title: 'Carbon dioxide', text: 'The same gas as in fizzy drinks and in your breath.' }] },
      { title: 'Why it stops', text: 'Now twice the powder, but only half the vinegar. The balloon ends up smaller. When every acid molecule is used up, the fizz ends, and the rest of the powder lies at the bottom.', set: { soda: 10, vinegar: 50 }, act: 'mix', ease: 0, hold: 15, memos: [{ at: 'powder', title: 'Powder left over', text: 'No acid, no reaction. More soda alone changes nothing.' }] },
    ],
    sources: [
      { title: 'A simple pedagogical limiting reactant kitchenette experiment including a simple algorithm', by: 'K. W. Omari, J. B. Mandumpal', year: 2023, url: 'https://doi.org/10.1515/cti-2022-0028' },
      { title: 'Chemistry 2e, section 4.2: Classifying Chemical Reactions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-2-classifying-chemical-reactions' },
      { title: 'Chemistry 2e, section 4.4: Reaction Yields', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields' },
    ],
  },
];
