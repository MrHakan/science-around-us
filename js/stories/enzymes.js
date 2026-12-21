export default [
  {
    slug: 'why-do-cut-apples-go-brown',
    q: 'Why do cut apples go brown?',
    path: ['enzymes', 'redox', 'acids-bases'],
    answer: 'The knife breaks open cells and mixes things that were kept apart. An enzyme from one part of the cell meets its target from another part, and oxygen from the air joins in. Together they make brown pigments. Lemon juice stops it, because the enzyme cannot work when it is that sour.',
    steps: [
      { title: 'Fresh from the knife', text: 'A cut apple is pale at first. On the right are two of its cells, hugely enlarged. The knife has torn open the upper one. The lower one is still whole.', view: 'apple', set: { mode: 'apple', mins: 0, care: 'none' }, memos: [{ at: 'mixed', title: 'Mixed up', text: 'Here everything that was sorted before now floats together.' }] },
      { title: 'Two rooms in one cell', text: 'In a whole cell, the violet dots lie in a large inner room. They are colourless plant substances called phenols. The green lumps outside are an enzyme that could change them, but it cannot reach them.', view: 'juice', hold: 14, memos: [{ at: 'whole', title: 'Kept apart', text: 'As long as these rooms stay closed, the apple stays pale.' }] },
      { title: 'The knife lets them meet', text: 'In the broken cell they meet, and oxygen drifts in from the air. The enzyme grabs a phenol and joins it with oxygen. The new molecules then hook together into large brown ones.', set: { mins: 30 }, ease: 8, hold: 16, memos: [{ at: 'air', title: 'Oxygen from the air', text: 'Without it the enzyme can do nothing.' }] },
      { title: 'Only the cut goes brown', text: 'All over the cut face, broken cells turn brown within half an hour. Below the surface the cells are whole, so scrape off a thin layer and the apple is pale again.', view: 'slice', hold: 12, memos: [{ at: 'brownAt', title: 'Safe to eat', text: 'It looks tired, but browning alone does not make an apple harmful.' }] },
      { title: 'Lemon juice stops it', text: 'The same half hour, but with lemon juice. The acid changes the shape and charge of the enzyme’s pocket, so phenols no longer fit. The vitamin C in the juice also turns the first products back.', view: 'apple', set: { care: 'lemon' }, hold: 14, memos: [{ at: 'mixed', title: 'Too sour to work', text: 'Yellow is the acid. The grey enzyme is still there, but idle.' }] },
      { title: 'Heat works too', text: 'Boil the apple first and it stays pale as well. Heat shakes the enzyme until it unravels, and an unravelled enzyme has no pocket. That is one reason why vegetables are often dipped in boiling water before freezing.', set: { care: 'boiled' }, hold: 13, memos: [{ at: 'mixed', title: 'Unravelled', text: 'The protein is still there, but its shape is lost for good.' }] },
    ],
    sources: [
      { title: 'Enzymatic browning: The role of substrates in polyphenol oxidase mediated browning', by: 'A. Tilley et al.', year: 2023, url: 'https://doi.org/10.1016/j.crfs.2023.100623' },
      { title: 'Polyphenol Oxidases in Crops: Biochemical, Physiological and Genetic Aspects', by: 'F. Taranto et al.', year: 2017, url: 'https://doi.org/10.3390/ijms18020377' },
      { title: 'Enzymatic Browning, Polyphenol Oxidase Activity, and Polyphenols in Four Apple Cultivars: Dynamics during Fruit Development', by: 'D. F. Holderbaum et al.', year: 2010, url: 'https://doi.org/10.21273/hortsci.45.8.1150' },
    ],
  },
  {
    slug: 'why-is-a-very-high-fever-dangerous',
    q: 'Why is a very high fever dangerous?',
    path: ['enzymes', 'homeostasis', 'immunity'],
    answer: 'Your body runs on proteins folded into exact shapes. An ordinary fever does not harm them, and it helps you fight germs. But above about 41 degrees the most delicate ones begin to shake open and stick together. Cells stop working properly, first in the brain, and fast cooling is needed.',
    steps: [
      { title: 'Normal: 37 degrees', text: 'Each small bundle on the right is a protein, folded into its own shape. Some are enzymes, some are pumps or tiny motors. The shape is what makes them work.', view: 'fever', set: { mode: 'fever', body: 37, help: true }, memos: [{ at: 'crowd', title: 'A folded string', text: 'Every protein is one long chain, wound up into a bundle.' }] },
      { title: 'An ordinary fever', text: 'During an infection your brain turns the temperature up on purpose, usually to between 38 and 40 degrees. Everything jiggles a bit more, but the proteins hold. For most people this is unpleasant, not dangerous.', set: { body: 39 }, ease: 4, hold: 14, memos: [{ at: 'glassAt', title: 'Still under control', text: 'Your brain also has a brake. A fever from an infection rarely passes 41 degrees.' }] },
      { title: 'Cells have repair helpers', text: 'Around 41 degrees the first delicate proteins shake loose. Cells are ready for that. Barrel-shaped helpers catch them, shield them and let them fold again.', set: { body: 41.3 }, ease: 4, hold: 14, memos: [{ at: 'helper', title: 'A shelter for folding', text: 'In heat your cells quickly make more of these helpers.' }] },
      { title: 'Above that, too many open', text: 'One or two degrees more, and far more proteins open than the helpers can catch. Unfolded chains are sticky inside. They cling to each other and form clumps that can no longer do any work.', view: 'clump', set: { body: 42.8 }, ease: 5, hold: 15, memos: [{ at: 'opened', title: 'Tangled up', text: 'It is the first step of what happens to egg white in a hot pan.' }] },
      { title: 'The brain suffers first', text: 'Now cells fail and small blood vessels start to leak. The person becomes confused, may faint or have a seizure. The hotter it gets and the longer it lasts, the more damage is done.', view: 'fever', hold: 13, memos: [{ at: 'person', title: 'An emergency', text: 'Confusion in a very hot person means: call for help and start cooling at once.' }] },
      { title: 'Mostly it is not a fever', text: 'Such temperatures nearly always come from outside heat or hard effort: a heatwave, a closed car, a race in the sun. The brain wants to cool down but cannot. That is heat stroke, and quick cooling saves lives.', set: { body: 38 }, ease: 5, hold: 15, memos: [{ at: 'glassAt', title: 'Cooled in time', text: 'With fast cooling most people recover. Young babies with any fever should see a doctor.' }] },
    ],
    sources: [
      { title: 'The pathophysiological basis and consequences of fever', by: 'E. J. Walter et al.', year: 2016, url: 'https://doi.org/10.1186/s13054-016-1375-5' },
      { title: 'Cellular effects of hyperthermia: relevance to the minimum dose for thermal damage', by: 'J. R. Lepock', year: 2003, url: 'https://doi.org/10.1080/0265673031000065042' },
      { title: 'Heat stroke', by: 'T. Hifumi et al.', year: 2018, url: 'https://doi.org/10.1186/s40560-018-0298-4' },
    ],
  },
];
