export default [
  {
    slug: 'how-does-the-ozone-layer-protect-you',
    q: 'How does the ozone layer protect you?',
    path: ['ozone', 'light-color', 'cell-division'],
    answer: 'It catches the part of sunlight that would harm your cells. High above us floats a thin gas called ozone. It soaks up all of the most dangerous ultraviolet light and about nine tenths of the next kind. Without it, the Sun would burn your skin within a minute and damage the DNA in your cells.',
    steps: [
      { title: 'More than we can see', text: 'The Sun sends us light we can see, and also light we cannot. Ultraviolet is one of the invisible kinds. It carries more energy, and this makes it harmful. There are three sorts of it: A, B and C.', view: 'home', set: { mode: 'shield', ozone: 3 }, act: 'again', memos: [{ at: 'strong', title: 'C is the strongest', text: 'It kills germs. Hospitals use lamps that make it to clean rooms and air.' }] },
      { title: 'A thin gas high above', text: 'Between 15 and 35 kilometres up, there is a little ozone in the air. Here most of the ultraviolet gets stuck. All of C stops, and about nine tenths of B.', view: 'layer', hold: 12, memos: [{ at: 'layer', title: 'Thinner than it looks', text: 'Pressed into one layer at the ground, all this ozone would be 3 millimetres thick.' }] },
      { title: 'How ozone catches light', text: 'An ozone molecule is made of three oxygen atoms. Ultraviolet breaks it apart, and so the light is used up. Soon the loose atom joins an oxygen molecule, and the ozone is back.', view: 'molecule', act: 'again', hold: 14, speed: 0.5, memos: [{ at: 'split', title: 'One atom breaks off', text: 'The energy of the light ends up as heat and warms the air up there.' }] },
      { title: 'What it would do to you', text: 'Your skin cells hold DNA, the plan of your body. Ultraviolet B can glue two of its letters together. Then the cell can no longer read or copy this place properly.', view: 'dna', act: 'again', hold: 10, memos: [{ at: 'link', title: 'Glued together', text: 'Two letters T, side by side. This happens in strong sun all the time.' }] },
      { title: 'Cells repair themselves', text: 'Luckily, small helpers patrol the DNA. They cut the bad piece out and put in a new one. But if there is too much damage, some faults stay. When the cell divides, they are copied, and that can lead to cancer.', hold: 13, memos: [{ at: 'fix', title: 'A repair team', text: 'Proteins that find the bulge in the DNA.' }] },
      { title: 'If the shield were thinner', text: 'Let us take away two thirds of the ozone. Now about twice as much ultraviolet B gets through, and pale skin burns in about four minutes instead of fourteen.', view: 'home', set: { ozone: 1 }, ease: 4, hold: 13, memos: [{ at: 'person', title: 'Even with a full shield', text: 'Some ultraviolet always gets through. Shade, a hat and sun cream do the rest.' }] },
    ],
    sources: [
      { title: 'Stratospheric ozone, UV radiation, and climate interactions', by: 'G. H. Bernhard et al.', year: 2023, url: 'https://doi.org/10.1007/s43630-023-00371-y' },
      { title: 'Molecular Regulation of UV-Induced DNA Repair', by: 'P. Shah, Y.-Y. He', year: 2015, url: 'https://doi.org/10.1111/php.12406' },
      { title: 'Ozone facts', by: 'NASA Ozone Watch', url: 'https://ozonewatch.gsfc.nasa.gov/facts/SH.html' },
      { title: 'Biology 2e, section 14.6: DNA Repair', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/14-6-dna-repair' },
    ],
  },
  {
    slug: 'how-did-we-save-the-ozone-layer',
    q: 'How did we nearly lose the ozone layer, and save it?',
    path: ['ozone', 'reaction-rates', 'evidence'],
    answer: 'Gases from fridges and spray cans, called CFCs, carried chlorine up to the ozone layer. There, each chlorine atom destroyed thousands of ozone molecules. In 1985 a hole was reported over Antarctica. In 1987 countries agreed to halve these gases, and in 1990 to give them up completely. Now the layer is slowly healing. The hole should be gone around 2066.',
    steps: [
      { title: 'A wonder gas', text: 'From the 1930s on, fridges were filled with new gases called CFCs, and later spray cans as well. They do not burn and are not poisonous. They hardly react with anything, so they last for decades.', view: 'gas', set: { mode: 'cycle' }, act: 'again', speed: 0.3, hold: 11, memos: [{ at: 'gas', title: 'An old fridge', text: 'When it was thrown away, the gas leaked into the air.' }] },
      { title: 'Sunlight cuts off chlorine', text: 'Over the years the gas drifts up, past most of the ozone. There, strong ultraviolet light hits it and cuts off a chlorine atom. In 1974 two chemists warned that this could harm the ozone layer.', view: 'hunt', act: 'again', hold: 9, speed: 0.65, memos: [{ at: 'cfc', title: 'A CFC molecule', text: 'Carbon in the middle, two chlorine atoms and two fluorine atoms.' }] },
      { title: 'One atom, thousands of victims', text: 'The chlorine atom pulls an oxygen atom out of an ozone molecule. It passes this on to a loose oxygen atom, and is free again. So one single atom can destroy thousands of ozone molecules.', hold: 15, memos: [{ at: 'chlorine', title: 'Never used up', text: 'Such a helper is called a catalyst. Here it helps in the wrong place.' }] },
      { title: 'A hole over Antarctica', text: 'In 1985 British researchers reported a shock from their Antarctic station. In spring, more than a third of the ozone was missing. Satellites saw it as well: a hole as large as the continent itself.', view: 'pole', set: { mode: 'hole', treaty: true, year: 1985 }, hold: 12, memos: [{ at: 'edge', title: 'Why here?', text: 'The winter is so cold that ice clouds form high up. On their grains the chlorine is set free.' }] },
      { title: 'The world agrees', text: 'Only two years later, countries signed a treaty in Montreal to make only half as much of these gases. In 1990 they agreed to give them up completely. Today every country has joined. Still, the hole kept growing for years, because the old gases stay in the air so long.', view: 'hole', set: { year: 2006 }, ease: 6, hold: 13, memos: [{ at: 'edge', title: 'The largest hole', text: 'In 2006 it covered 27 million square kilometres, more than North America.' }] },
      { title: 'The world we avoided', text: 'What if nobody had acted? Researchers have calculated it. By 2065, two thirds of all ozone would be gone, and by no means only near the poles.', set: { treaty: false, year: 2065 }, ease: 6, hold: 12, memos: [{ at: 'far', title: 'Even far from the poles', text: 'In northern summers, the light that burns skin would have more than doubled.' }] },
      { title: 'Slowly healing', text: 'This did not happen. The chlorine is getting less, and since about 2000 the layer has begun to recover. Around 2066 it should be back to the state of 1980, even over Antarctica.', set: { treaty: true, year: 2066 }, ease: 5, hold: 13, memos: [{ at: 'pole', title: 'Nearly whole again', text: 'It works because everybody keeps to the treaty, and because someone keeps measuring.' }] },
    ],
    sources: [
      { title: 'Twenty Questions and Answers About the Ozone Layer', by: 'NOAA, WMO, UNEP, NASA, European Commission', year: 2022, url: 'https://csl.noaa.gov/assessments/ozone/2022/twentyquestions/' },
      { title: 'What would have happened to the ozone layer if chlorofluorocarbons (CFCs) had not been regulated?', by: 'P. A. Newman et al.', year: 2009, url: 'https://doi.org/10.5194/acp-9-2113-2009' },
      { title: 'Large losses of total ozone in Antarctica reveal seasonal ClOx/NOx interaction', by: 'J. C. Farman, B. G. Gardiner, J. D. Shanklin', year: 1985, url: 'https://doi.org/10.1038/315207a0' },
      { title: 'Fingerprinting the recovery of Antarctic ozone', by: 'P. Wang et al.', year: 2025, url: 'https://doi.org/10.1038/s41586-025-08640-9' },
    ],
  },
];
