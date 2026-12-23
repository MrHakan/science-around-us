export default [
  {
    slug: 'how-does-air-get-into-your-lungs',
    q: 'How does air get into your lungs?',
    path: ['breathing', 'gas-laws', 'muscles'],
    answer: 'You do not suck air in with your lungs; they have no muscle for that. A dome of muscle under them, the diaphragm, pulls flat and the ribs swing out. The chest gets roomier, the pressure inside drops a little below that of the room, and the air outside flows in by itself.',
    steps: [
      { title: 'A breath, seen through the skin', text: 'Every blue dot is a sip of air. With each breath a few dozen of them stream down the windpipe into two soft, pink lungs, and out again. You do this about 20,000 times a day.', view: 'home', set: { mode: 'chest', open: true, ribs: false, depth: 1.2, rate: 12 }, memos: [{ at: 'lung', title: 'No muscle here', text: 'A lung cannot pull. It is a springy sponge that follows the chest around it.' }] },
      { title: 'The muscle that does the work', text: 'Under the lungs lies the diaphragm, a thin dome of muscle. When it tightens, it flattens and sinks. The ribs swing up and out at the same time. In a quiet breath the dome moves only one or two centimetres.', view: 'dome', set: { ribs: true, depth: 1.6, rate: 10 }, memos: [{ at: 'dome', title: 'Pulling down', text: 'The red arrow is the pull. When it stops, the dome springs back up.' }] },
      { title: 'More room, less pressure', text: 'The same air in a bigger space pushes less on its walls. The pressure in the lungs falls below that of the room, by about a thousandth. That is enough: air flows from the higher pressure to the lower one.', view: 'home', set: { ribs: false, depth: 1.6, rate: 12 }, memos: [{ at: 'pressure', title: 'Watch the red line', text: 'It dips while you breathe in and rises while you breathe out.' }, { at: 'nose', text: 'The air is pushed in from outside, not dragged in by the lungs.' }] },
      { title: 'Test it: close the way in', text: 'Now nose and mouth are shut. The muscle pulls just as hard, but almost nothing moves. The trapped air is stretched and its pressure falls until it holds the muscle back. No air can take the new room.', set: { open: false }, hold: 12, memos: [{ at: 'pressure', title: 'Much lower now', text: 'Seven times the usual dip, and still no breath.' }] },
      { title: 'The same trick in a bottle', text: 'Two balloons hang in a bottle whose floor is a rubber skin. Pull the skin down and the balloons fill, though nobody blows into them. You can build this with a plastic bottle and two balloons.', view: 'jar', set: { mode: 'jar', open: true, pull: 95 }, ease: 4, memos: [{ at: 'skinRubber', title: 'The diaphragm', text: 'It makes the bottle bigger inside.' }, { at: 'balloon', title: 'The lungs', text: 'The room’s air pushes them open.' }] },
    ],
    sources: [
      { title: 'The Process of Breathing', by: 'OpenStax, Anatomy and Physiology 2e, ch. 22.3', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/22-3-the-process-of-breathing' },
      { title: 'Clinical review: Respiratory mechanics in spontaneous and assisted ventilation', by: 'D. C. Grinnan, J. D. Truwit', year: 2005, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1297597/' },
    ],
  },
  {
    slug: 'why-do-you-have-to-breathe',
    q: 'What makes you gasp when you hold your breath?',
    path: ['breathing', 'titration', 'homeostasis'],
    answer: 'Mostly it is not a lack of oxygen but too much carbon dioxide. The gas you make piles up in the blood and turns it slightly more acid. Cells in the brain stem taste the acid and send stronger and stronger orders to the diaphragm, until you cannot hold it any longer.',
    steps: [
      { title: 'A quiet pace nobody sets', text: 'You breathe without thinking of it, even asleep. The orders come from the brain stem, where the brain meets the neck. Two nerves carry them down to the diaphragm.', view: 'hold', set: { mode: 'hold', over: false }, act: 'reset', memos: [{ at: 'stem', title: 'Brain stem', text: 'The pacemaker of your breathing.' }] },
      { title: 'Hold it', text: 'One deep breath, then stop. The body goes on burning food, so it goes on using oxygen and making carbon dioxide. Neither can be traded with the air outside now. One second here is six real ones.', act: 'hold', hold: 12, memos: [{ at: 'lungHold', title: 'A store for a few minutes', text: 'The air in here is about five litres. Its oxygen shrinks slowly.' }] },
      { title: 'Carbon dioxide makes acid', text: 'Carbon dioxide joins with water in the blood and gives acid, as it does in fizzy water. The change is small, from about pH 7.4 to 7.3, but the cells of the brain stem are very sensitive to it.', view: 'stem', act: 'hold', hold: 12, memos: [{ at: 'acid', title: 'Orange: acid', text: 'It grows with every second you hold on.' }] },
      { title: 'The brain stem takes over', text: 'The orders get louder. First you feel an urge, then the diaphragm starts to jerk by itself, and at last you gasp. In this model that happens after about a minute, with plenty of oxygen left.', view: 'hold', act: 'hold', hold: 14, memos: [{ at: 'stem', title: 'Alarm', text: 'It rings for carbon dioxide long before the oxygen is gone.' }] },
      { title: 'Why panting first is dangerous', text: 'Fast, deep breaths blow carbon dioxide out but store hardly any extra oxygen. The alarm then rings far too late: here the blue line reaches the fainting level first. Under water that kills good swimmers, so never do it.', set: { over: true }, act: 'hold', hold: 24, memos: [{ at: 'faint', title: 'No warning', text: 'The brain runs out of oxygen while you still feel fine.' }] },
    ],
    sources: [
      { title: 'Breath-holding and its breakpoint', by: 'M. J. Parkes', year: 2006, url: 'https://doi.org/10.1113/expphysiol.2005.031625' },
      { title: 'Neural Control of Breathing and CO2 Homeostasis', by: 'P. G. Guyenet, D. A. Bayliss', year: 2015, url: 'https://doi.org/10.1016/j.neuron.2015.08.001' },
      { title: 'Assessing and ensuring patient safety during breath-holding for radiotherapy', by: 'M. J. Parkes et al.', year: 2014, url: 'https://doi.org/10.1259/bjr.20140454' },
      { title: 'Causes of loss of consciousness during underwater swimming', by: 'A. B. Craig Jr', year: 1961, url: 'https://doi.org/10.1152/jappl.1961.16.4.583' },
    ],
  },
  {
    slug: 'why-is-it-hard-to-breathe-on-everest',
    q: 'Why is it so hard to breathe on Mount Everest?',
    path: ['breathing', 'atmosphere', 'blood'],
    answer: 'The air on Everest holds the same share of oxygen as at the beach, 21 percent. But it is spread three times thinner, so each breath brings only a third of the oxygen, and it is pushed into the blood less hard. Even used climbers leave the summit with blood little more than half full.',
    steps: [
      { title: 'At the beach', text: 'The big window shows one air sac in a lung. You have several hundred million of them, each a fifth of a millimetre wide. Red dots of oxygen cross into the blood, and 97 of 100 seats on the red cells are taken.', view: 'high', set: { mode: 'high', height: 0, used: false, bottle: false }, memos: [{ at: 'sacAir', title: 'Red: oxygen', text: 'Many dots, so many bump into the thin wall and get through.' }, { at: 'climber', text: 'All the air above presses the air down here together.' }] },
      { title: 'Halfway up, less air in each breath', text: 'At the height of La Paz, a city in Bolivia, the air pressure is a third lower. There are fewer red dots in the sac. The blood still fills well, because the curve below is flat at the top.', set: { height: 3640 }, ease: 4, memos: [{ at: 'sacAir', text: 'The air is still 21 % oxygen. There is only less of it.' }] },
      { title: 'Higher up, the curve turns steep', text: 'Near the height of base camp each step up costs more oxygen than the one before. The blood leaves the lung darker. Visitors get headaches and sleep badly, and the best cure for bad altitude sickness is to go down at once.', view: 'sac', set: { height: 5400 }, ease: 4, memos: [{ at: 'cells', title: 'Darker blood', text: 'Red cells with empty seats turn from bright to dark red.' }] },
      { title: 'The summit without warning', text: 'Put a person from the beach straight on the summit and only a small part of the seats fill. That person would faint within minutes and die soon after. Aeroplanes carry oxygen masks for this reason.', view: 'high', set: { height: 8849 }, ease: 3, memos: [{ at: 'summit', title: 'One third', text: 'The pressure up here is a third of that at the sea.' }] },
      { title: 'After weeks of waiting', text: 'Climbers go up slowly. Their bodies learn to breathe much faster. That blows carbon dioxide out and leaves more room for oxygen in the sacs. Now the blood is a little more than half full, enough to creep on.', view: 'sac', set: { used: true }, memos: [{ at: 'sacAir', title: 'Fewer grey dots', text: 'Less carbon dioxide in the sac means more room for oxygen.' }] },
      { title: 'Oxygen from a bottle', text: 'Most climbers breathe extra oxygen near the top. It is like walking one to three thousand metres lower, depending on the flow and on how hard they breathe. The body still works at the edge of what it can do.', view: 'high', set: { bottle: true }, memos: [{ at: 'seat', text: 'The curve is steep here, so a little more oxygen fills many seats.' }] },
    ],
    sources: [
      { title: 'Arterial Blood Gases and Oxygen Content in Climbers on Mount Everest', by: 'M. P. W. Grocott et al.', year: 2009, url: 'https://doi.org/10.1056/NEJMoa0801581' },
      { title: 'Prediction of barometric pressures at high altitudes with the use of model atmospheres', by: 'J. B. West', year: 1996, url: 'https://doi.org/10.1152/jappl.1996.81.4.1850' },
      { title: 'Red cell function at extreme altitude on Mount Everest', by: 'R. M. Winslow, M. Samaja, J. B. West', year: 1984, url: 'https://doi.org/10.1152/jappl.1984.56.1.109' },
      { title: 'Simple, accurate equations for human blood O2 dissociation computations', by: 'J. W. Severinghaus', year: 1979, url: 'https://doi.org/10.1152/jappl.1979.46.3.599' },
    ],
  },
];
