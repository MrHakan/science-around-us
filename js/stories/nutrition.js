export default [
  {
    slug: 'where-does-fat-go-when-you-lose-weight',
    q: 'Where does the fat go when you lose weight?',
    path: ['nutrition', 'reactions', 'circulation'],
    answer: 'Most of it leaves through your mouth and nose. Your cells burn fat with oxygen from the air. The carbon in it turns into carbon dioxide, which you breathe out. The rest becomes water. Of ten kilograms of fat, about 8.4 leave as breath.',
    steps: [
      { title: 'A store of fuel', text: 'Body fat is a store of fuel. One molecule of it is three long chains of carbon (black) and hydrogen (white), with a little oxygen (red). When you use more energy than you eat, your body opens this store.', view: 'chain', set: { mode: 'fat', burned: 0 }, memos: [{ at: 'molecule', title: 'One fat molecule', text: 'All of its atoms are drawn. None of them will be lost.' }] },
      { title: 'Burning takes air', text: 'Your cells burn fat slowly and without a flame. For every fat molecule they need 78 molecules of oxygen. Your lungs take them in and your blood delivers them.', view: 'fat', set: { burned: 30 }, ease: 5, hold: 13, memos: [{ at: 'oxygen', title: 'Oxygen', text: 'It weighs almost three times as much as the fat it burns.' }] },
      { title: 'The carbon is breathed out', text: 'Each carbon atom leaves with two oxygen atoms, as carbon dioxide. The blood carries it to your lungs, and out it goes. This happens with every breath, even while you sleep.', view: 'breath', set: { burned: 75 }, ease: 6, hold: 13, memos: [{ at: 'mouth', title: 'The way out', text: 'Most of the fat you lose passes here.' }] },
      { title: 'The hydrogen becomes water', text: 'The white hydrogen atoms join oxygen too, and make water. It mixes with the water already in your body and leaves in urine, sweat and breath.', view: 'fat', set: { burned: 100 }, ease: 4, memos: [{ at: 'water', title: '52 water molecules', text: 'That is what one fat molecule leaves behind.' }] },
      { title: 'The sum in kilograms', text: 'Burn ten kilograms of fat and you take in 29 kilograms of oxygen. Out come 28 kilograms of carbon dioxide and 11 of water. Of the fat itself, 8.4 kilograms are breathed out.', view: 'stacks', act: 'burn', hold: 14, memos: [{ at: 'stackIn', title: 'In', text: 'Fat from your body, oxygen from the air.' }, { at: 'stackOut', title: 'Out', text: 'Both sides weigh exactly the same.' }] },
      { title: 'So can you pant it away?', text: 'No. Breathing harder brings more oxygen, but cells burn only as much fuel as they need for their work. Many people think the fat turns into energy. The energy is set free, but every atom is still there.', view: 'breath', set: { burned: 60 }, ease: 3, hold: 13, memos: [{ at: 'mouth', text: 'More work in the cells means more carbon dioxide here, not the other way round.' }] },
    ],
    sources: [
      { title: 'When somebody loses weight, where does the fat go?', by: 'R. Meerman, A. J. Brown', year: 2014, url: 'https://doi.org/10.1136/bmj.g7257' },
      { title: 'Why is it so hard to lose fat? Because it has to get out through your nose! An exercise physiology laboratory on oxygen consumption, metabolism, and weight loss', by: 'E. Merritt', year: 2021, url: 'https://doi.org/10.1152/advan.00006.2021' },
    ],
  },
  {
    slug: 'why-did-sailors-get-scurvy',
    q: 'Why did sailors get scurvy?',
    path: ['nutrition', 'enzymes', 'evidence'],
    answer: 'On long voyages they ate no fresh food, so they ran out of vitamin C. The body needs it to build collagen, the rope-like protein that holds skin, gums and blood vessels together. Without it the ropes come apart. Oranges and lemons cured it within days.',
    steps: [
      { title: 'Weeks away from land', text: 'Sailors on long voyages lived on ship’s biscuit and salted meat. After two or three months many grew weak, their gums bled and old wounds opened again. On one ship in the 1740s, at least 380 of 510 men died of it.', view: 'deck', set: { mode: 'trial', day: 0 }, hold: 14, memos: [{ at: 'sick', title: 'Scurvy', text: 'On many long voyages it killed more men than storms or battles.' }] },
      { title: 'A rope inside you', text: 'Your body is held together by collagen, a rope made of three twisted strands. An enzyme ties small links to the strands, drawn in red, and they keep the rope tight. That enzyme needs vitamin C.', view: 'strands', set: { mode: 'rope', weeks: 0 }, memos: [{ at: 'pin', title: 'A link', text: 'One oxygen and one hydrogen atom, put on with the help of vitamin C.' }] },
      { title: 'The store runs out', text: 'You keep about one and a half grams of vitamin C in your body and lose about 3 per cent of it each day. After two months most of it is gone. New rope gets no links and falls apart at body temperature.', view: 'strands', set: { weeks: 10 }, ease: 6, hold: 14, memos: [{ at: 'strand', text: 'No links, no rope: only loose strands.' }] },
      { title: 'Vessels start to leak', text: 'Collagen also wraps your blood vessels. When it is not repaired, the thinnest ones tear and blood seeps out. That is why gums bleed and bruises spread.', view: 'vesselWall', set: { weeks: 12 }, memos: [{ at: 'leak', title: 'Blood leaks out', text: 'Bleeding gums were the famous sign.' }] },
      { title: 'A fair test at sea', text: 'In 1747 the ship’s doctor James Lind took twelve sick sailors. All ate the same, but each pair got a different remedy every day. After six days the two with oranges and lemons were almost well.', view: 'deck', set: { mode: 'trial', day: 7 }, ease: 5, hold: 15, memos: [{ at: 'fruit', title: 'Two oranges, one lemon', text: 'One man was fit for duty and the other nursed the rest.' }, { at: 'others', text: 'Vinegar, acid and sea water cured nobody.' }] },
      { title: 'It takes very little', text: 'The British navy handed out lemon juice from 1795, almost fifty years later. Vitamin C itself was only found around 1930. Most animals make their own. Humans cannot, but an orange a day is more than enough.', view: 'rope', set: { mode: 'rope', weeks: 0 }, act: 'orange', hold: 14, memos: [{ at: 'strand', title: 'Tight again', text: 'With vitamin C back, new collagen holds.' }] },
    ],
    sources: [
      { title: 'Lind and Scurvy: 1747 to 1795', by: 'U. Tröhler', year: 2005, url: 'https://doi.org/10.1177/014107680509801120' },
      { title: 'Sailors’ scurvy before and after James Lind – a reassessment', by: 'J. H. Baron', year: 2009, url: 'https://doi.org/10.1111/j.1753-4887.2009.00205.x' },
      { title: 'Role of prolyl hydroxylation in the molecular interactions of collagens', by: 'P. Rappu et al.', year: 2019, url: 'https://doi.org/10.1042/ebc20180053' },
      { title: 'Scurvy: Rediscovering a Forgotten Disease', by: 'M. H. Gandhi et al.', year: 2023, url: 'https://doi.org/10.3390/diseases11020078' },
    ],
  },
];
