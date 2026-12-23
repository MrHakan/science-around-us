export default [
  {
    slug: 'how-does-river-water-become-drinking-water',
    q: 'How does brown river water become clear tap water?',
    path: ['clean-water', 'mixtures', 'colloids'],
    answer: 'In steps. A sticky powder makes the fine mud clump together into flakes, and the flakes sink. Sand holds back the rest. At the end a little chlorine kills the germs that are left. Each step prepares the water for the next one.',
    steps: [
      { title: 'The mud will not sink', text: 'After rain a river carries clay. Its grains are so small that they need about three days to sink a single metre. They all have the same electric charge and push each other away. Without help, the water stays brown in every basin.', view: 'home', set: { mode: 'works', mud: 120, dose: 0, sand: true, chlorine: 0 }, memos: [{ at: 'riverAt', title: 'River water', text: 'Clay, bits of plants, and germs you cannot see.' }] },
      { title: 'Something sticky', text: 'Now a flocculant is added, a salt of aluminium or iron. In water it forms sticky white specks. They cling to the clay and tie the grains together. Slow paddles bring them close without tearing the flakes apart.', view: 'flakes', set: { dose: 33 }, ease: 2, memos: [{ at: 'clump', title: 'Flakes grow', text: 'Brown: clay. White: the flocculant.' }, { at: 'paddle', title: 'Gentle stirring', text: 'Only about one turn every ten seconds.' }] },
      { title: 'Now it sinks', text: 'A flake is more than a hundred times as wide as a grain of clay. Something that large sinks a metre in minutes. In this basin the water hardly moves, so the flakes reach the floor. A scraper pushes the mud into a pit.', view: 'settle', memos: [{ at: 'calm', title: 'Calm water', text: 'It takes a few hours to cross the basin.' }, { at: 'mudAt', title: 'The mud', text: 'Here it is about 95 percent of the dirt. In real works it depends on the water.' }] },
      { title: 'Through the sand', text: 'The water trickles down through a layer of coal and sand. The gaps between the grains are wider than most of the dirt. Even so, the flakes get stuck, because they cling to the grains as they brush past. Every day or two the filter is rinsed backwards.', view: 'sand', memos: [{ at: 'stuck', title: 'Not only a sieve', text: 'Flakes stick to the sand like dust to a brush.' }, { at: 'sandAt', title: 'Sand on gravel', text: 'The gravel keeps the sand out of the pipes.' }] },
      { title: 'Clear is not yet safe', text: 'The water looks perfect, but some germs are smaller than the gaps and stick badly. A trace of chlorine kills them within half an hour. Many cities use ultraviolet light or ozone as well. A little chlorine protects the water on its way through the pipes.', view: 'chlorine', set: { chlorine: 0.4 }, ease: 2, memos: [{ at: 'contact', title: 'Very little chlorine', text: 'Less than a pinch of salt in a bathtub.' }] },
      { title: 'Leave out one step', text: 'What if you save on the flocculant? Then nothing sinks, and the fine clay slips through the sand. The cloudy water uses up the chlorine and hides the germs from it. No single step cleans the water. They need each other.', view: 'home', set: { dose: 0 }, ease: 1.5, hold: 17, memos: [{ at: 'glassAt', title: 'Still brown', text: 'And a quarter of the germs are alive.' }] },
    ],
    sources: [
      { title: 'Review on Optimization of Drinking Water Treatment Process', by: 'M. Farhaoui, M. Derraz', year: 2016, url: 'https://doi.org/10.4236/jwarp.2016.88063' },
      { title: 'Turbidity', by: 'Australian Drinking Water Guidelines', url: 'https://guidelines.nhmrc.gov.au/australian-drinking-water-guidelines/part-5/physical-chemical-characteristics/turbidity' },
      { title: 'Turbidity reduction in drinking water by coagulation-flocculation with chitosan polymers', by: 'A. Soros et al.', year: 2019, url: 'https://doi.org/10.2166/wh.2019.114' },
    ],
  },
  {
    slug: 'what-happens-after-you-flush',
    q: 'What happens after you flush the toilet?',
    path: ['clean-water', 'microbes', 'nutrient-cycles'],
    answer: 'The water flows to a sewage plant. Bars catch the coarse things, and mud settles in a calm basin. Then bacteria eat what is dissolved in the water. They get a lot of air for this. When they have sunk to the bottom, clear water flows into a river.',
    steps: [
      { title: 'Down the pipe', text: 'You press the button, and six litres of water carry everything away. The pipe also collects water from the shower, the kitchen and the washing machine. For each person this makes about a bathtub full every day. Almost all of it is water. Only about one part in a thousand is dirt.', view: 'toilet', set: { mode: 'sewage', air: 80, back: true }, act: 'flush', memos: [{ at: 'bowl', title: 'The start', text: 'A few hours later this water reaches the sewage plant.' }] },
      { title: 'First the coarse things', text: 'Steel bars hold back what should never have been in a toilet, above all wet wipes. They do not fall apart as paper does, and they block pumps. In the next basin the water slows down, and about a third of the dirt sinks to the floor.', view: 'first', memos: [{ at: 'screenAt', title: 'Caught by the bars', text: 'Dried and burned later.' }, { at: 'primary', title: 'Sludge', text: 'A brown mud that is pumped away.' }] },
      { title: 'Then bacteria take over', text: 'What is left is dissolved or too fine to sink. For bacteria it is food. Billions of them live in brown flakes in this tank. They eat the dirt, take in oxygen and give off carbon dioxide, much as you do after lunch.', view: 'sludge', memos: [{ at: 'meal', title: 'A living flake', text: 'Brown food and red oxygen go in. Bacteria grow and divide.' }, { at: 'tankAt', title: 'Bubbles', text: 'Blowers press in air day and night.' }] },
      { title: 'Turn off the air', text: 'Without bubbles the oxygen is gone in minutes. The bacteria stop eating, and the dirty water flows straight on. In the river, other bacteria would start to eat it. They would use up the oxygen there, and the fish would suffocate.', view: 'sewage', set: { air: 0 }, ease: 1.5, memos: [{ at: 'outlet', title: 'No fish', text: 'They swim away if they can.' }] },
      { title: 'Clean, and ready for more', text: 'Air on again. In the last basin the flakes settle, and clear water runs over the edge. Most of the bacteria are pumped back to the start, because the next load is already coming. In a good plant fewer than one part in thirty of the dirt is left, in others one in ten or more.', view: 'clear', set: { air: 80 }, ease: 1.5, memos: [{ at: 'returnAt', title: 'Back to work', text: 'Without this pipe the bacteria would be washed out.' }, { at: 'outlet', title: 'Into the river', text: 'Clean enough for fish, but not for drinking.' }] },
      { title: 'Even the sludge is useful', text: 'The bacteria multiply, and what is too much goes into a warm, closed tank. Other bacteria live there without air and turn half of the sludge into gas. It burns in an engine that makes electricity, often enough for a large part of the plant.', view: 'gas', memos: [{ at: 'eggAt', title: 'Digester', text: 'The sludge stays here for about three weeks at 37 °C.' }, { at: 'flameAt', title: 'Methane', text: 'The same gas as in a kitchen stove.' }] },
    ],
    sources: [
      { title: 'Activated Sludge and Other Aerobic Suspended Culture Processes', by: 'C. J. Moretti et al.', year: 2011, url: 'https://doi.org/10.3390/w3030806' },
      { title: 'Primer for Municipal Wastewater Treatment Systems', by: 'US Environmental Protection Agency', year: 2004, url: 'https://19january2021snapshot.epa.gov/sites/static/files/2015-09/documents/primer.pdf' },
      { title: 'Treatment appraisal and fate of HMs in up-flow anaerobic sludge blanket and trickling filter-based sewage treatment process: The case of a kaliti Centralized Wastewater Treatment Plant, Addis Ababa, Ethiopia', by: 'A. H. Shuralla et al.', year: 2024, url: 'https://doi.org/10.1016/j.heliyon.2024.e34003' },
      { title: 'The Role of Anaerobic Digestion in Wastewater Management', by: 'V. Vutai et al.', year: 2016, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5884444/' },
    ],
  },
];
