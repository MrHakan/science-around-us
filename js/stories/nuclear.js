export default [
  {
    slug: 'how-do-we-know-how-old-a-mummy-is',
    q: 'How do we know how old a mummy is?',
    path: ['nuclear', 'atomic-structure', 'evidence'],
    answer: 'By counting. The air holds a tiny share of radioactive carbon-14, and every living thing takes it in. After death no more arrives, and what is there slowly decays: half of it in 5,730 years. The share left in a pinch of linen, hair or bone shows how long ago it stopped living.',
    steps: [
      { title: 'A pinch of linen is enough', text: 'This mummy was wrapped in linen, and linen is made from flax, a plant. The plant died when it was harvested, usually not long before the burial. So a few threads hold a clock that has been running ever since.', view: 'linen', set: { mode: 'mummy', age: 3300 }, hold: 12, memos: [{ at: 'linen', title: 'The sample', text: 'A few milligrams will do.' }] },
      { title: 'Radioactive carbon is made in the sky', text: 'High in the air, rays from space knock neutrons loose. When a neutron hits a nitrogen atom, the atom can turn into carbon-14. It behaves like ordinary carbon, but one day it will break down.', view: 'sky', set: { mode: 'air', alive: 'yes' }, ease: 0, hold: 13, memos: [{ at: 'strike', title: 'New carbon-14', text: 'A moment ago this atom was nitrogen.' }] },
      { title: 'You eat it every day', text: 'The new carbon joins with oxygen and mixes into the air. Plants take it in, and people and animals eat the plants. So all living things hold nearly the same share of carbon-14 as the air: about one in a million million carbon atoms.', view: 'field', hold: 14, memos: [{ at: 'plant', title: 'Plants', text: 'They build themselves from the carbon in the air.' }, { at: 'body', title: 'You', text: 'Each meal brings new carbon-14.' }] },
      { title: 'Death stops the supply', text: 'A dead body takes in nothing more. The carbon-14 it holds breaks down, atom by atom, and turns back into nitrogen. Ordinary carbon stays as it is. So the share of carbon-14 gets smaller and smaller.', set: { alive: 'no' }, ease: 0, hold: 13, memos: [{ at: 'body', title: 'Fewer and fewer', text: 'What decays is not replaced.' }] },
      { title: 'Half is gone after 5,730 years', text: 'No one can say when a single atom will break down. But a crowd is reliable. After 5,730 years about half of the carbon-14 has gone. After the same time again, half of the rest has gone, too. This time is called the half-life.', view: 'home', set: { mode: 'crowd', iso: 'c14', count: 400, passed: 0 }, act: 'wait', ease: 0, hold: 14, memos: [{ at: 'halfway', title: 'After 5,730 years', text: 'About half of the atoms are left.' }, { at: 'tray', title: 'Blue: nitrogen', text: 'These have already decayed.' }] },
      { title: 'Count what is left', text: 'A machine sends the carbon atoms of the sample through a magnet, and carbon-14 lands in its own cup. Here 67 percent is left, so the flax grew about 3,300 years ago. Tree rings help to correct the result, because the share in the air was not always the same.', view: 'counter', set: { mode: 'mummy', age: 3300 }, ease: 0, hold: 15, memos: [{ at: 'gold', title: 'Carbon-14', text: 'The heaviest, so it curves the least.' }, { at: 'rings', title: 'Tree rings', text: 'Wood whose year is known.' }] },
    ],
    sources: [
      { title: 'Radiocarbon-Based Chronology for Dynastic Egypt', by: 'C. Bronk Ramsey et al.', year: 2010, url: 'https://doi.org/10.1126/science.1189395' },
      { title: 'The IntCal20 Northern Hemisphere Radiocarbon Age Calibration Curve (0–55 cal kBP)', by: 'P. J. Reimer et al.', year: 2020, url: 'https://doi.org/10.1017/RDC.2020.41' },
      { title: 'A new model of cosmogenic production of radiocarbon 14C in the atmosphere', by: 'G. A. Kovaltsov et al.', year: 2012, url: 'https://doi.org/10.1016/j.epsl.2012.05.036' },
      { title: 'Applications of Radiocarbon Dating Method', by: 'I. Hajdas', year: 2009, url: 'https://doi.org/10.1017/S0033822200033713' },
    ],
  },
  {
    slug: 'are-bananas-radioactive',
    q: 'Are bananas really radioactive?',
    path: ['nuclear', 'evidence', 'nutrition'],
    answer: 'Yes, but only a little. Bananas contain potassium, which your body needs, and a tiny part of all potassium is radioactive. In one banana about 13 atoms break down every second. That is far too little to harm you. In your own body it happens about 8,000 times a second.',
    steps: [
      { title: 'Yes, one atom at a time', text: 'Every second, about 13 atoms in this banana break down, and nearly every one throws out a tiny particle. The picture runs ten times slower, so that you can see them one by one. In a real banana you cannot see, feel or taste any of it.', view: 'banana', set: { mode: 'banana', look: 'banana' }, hold: 13, memos: [{ at: 'track', title: 'One atom broke down', text: 'The blue ball is an electron that shot out.' }] },
      { title: 'The reason is potassium', text: 'Bananas are rich in potassium, which your nerves and muscles need. Each violet ball here is one potassium atom. Nearly all of them last for ever. But one in about 8,500 is potassium-40. It is older than the Earth, and it is not stable.', view: 'atoms', set: { look: 'atoms' }, ease: 0, hold: 14, memos: [{ at: 'rare', title: 'Potassium-40', text: 'It has one neutron more than most others.' }] },
      { title: 'What happens inside', text: 'In the nucleus of potassium-40, a neutron can turn into a proton. An electron shoots out, and the atom is now calcium. It is a very slow process: after 1.25 billion years, half of the potassium-40 is still there.', view: 'nucleus', set: { mode: 'nucleus', iso: 'k40' }, act: 'decay', ease: 0, hold: 14, memos: [{ at: 'changed', title: 'Was a neutron', text: 'Now it is a proton, so the element has changed.' }, { at: 'electron', title: 'Electron', text: 'This is the radiation.' }] },
      { title: 'You do it, too', text: 'An adult carries about 140 grams of potassium, and some carbon-14 as well. Together they make about 8,000 decays a second, as many as 600 bananas. One more banana hardly matters: your body keeps its potassium level steady and gets rid of the extra.', view: 'you', set: { mode: 'banana', look: 'you' }, ease: 0, hold: 14, memos: [{ at: 'yourbody', title: 'Your body', text: 'It has always been a little radioactive.' }, { at: 'snack', title: 'Banana', text: 'Only 13 decays a second.' }] },
      { title: 'Counted in bananas', text: 'One banana gives a dose of about 0.1 microsievert. An average day brings as much as about 70 bananas, mostly from the ground, the air and space. A flight across the Atlantic equals 800. To fall ill, you would need the dose of about ten million, all at once.', view: 'piles', set: { look: 'piles' }, ease: 0, hold: 15, memos: [{ at: 'pileday', title: 'An average day', text: 'About 7 microsieverts in Britain, whatever you eat.' }, { at: 'pileflight', title: 'One long flight', text: 'High up, less air shields you from space.' }] },
    ],
    sources: [
      { title: 'Natural Radioactivity in Food', by: 'US Environmental Protection Agency', url: 'https://www.epa.gov/radtown/natural-radioactivity-food' },
      { title: 'Ionising radiation: dose comparisons', by: 'UK Health Security Agency', url: 'https://www.gov.uk/government/publications/ionising-radiation-dose-comparisons/ionising-radiation-dose-comparisons' },
      { title: 'The 40K activity of one gram of potassium', by: 'S. B. Samat et al.', year: 1997, url: 'https://doi.org/10.1088/0031-9155/42/2/012' },
      { title: 'Chemistry 2e, section 21.3: Radioactive Decay', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/21-3-radioactive-decay' },
    ],
  },
];
