export default [
  {
    slug: 'how-can-mirror-image-molecules-smell-different',
    q: 'How can mirror-image molecules smell different?',
    path: ['carbon', 'vision', 'dna-protein'],
    answer: 'Some molecules come as left and right, like your hands. The smell receptors in your nose are built in one version only, like a left glove. One twin slips in, the other fits badly and triggers other receptors instead. So your brain gets two different messages: spearmint and caraway.',
    steps: [
      { title: 'Hold up your hands', text: 'Your hands have the same parts in the same order, yet they are not alike. Each is the mirror image of the other. No matter how you turn it, a left hand never becomes a right one. Try a left glove on your right hand.', view: 'hands', set: { mode: 'mirror', kind: 'carvone', twin: 'left', turn: 0, overlay: false }, memos: [{ at: 'lefthand', title: 'Left', text: 'Palm towards you, thumb on the outside.' }, { at: 'righthand', title: 'Right', text: 'The same hand, seen in the mirror.' }] },
      { title: 'Molecules can have twins too', text: 'This is carvone. It occurs in spearmint leaves and in caraway seeds, but as mirror twins. A carbon atom can carry four different groups, and there are two ways to arrange them. Every atom and every bond is the same.', view: 'pair', memos: [{ at: 'centre', title: 'The key atom', text: 'Four different neighbours hang on it.' }, { at: 'rightmol', title: 'Oxygen', text: 'Points left in one twin, right in the other.' }] },
      { title: 'They never line up', text: 'Lay one twin over the other as well as you can. The ring matches quite well, but other parts stick out on the wrong side. With flat paper shapes you could flip one over. A solid shape cannot be flipped that way.', view: 'pair', set: { overlay: true }, hold: 11, memos: [{ at: 'misfit', title: 'Out of line', text: 'Gold belongs to one twin, blue to the other.' }] },
      { title: 'The nose is full of gloves', text: 'High up in your nose sit some 400 kinds of receptors. Each has a pocket that takes up certain molecules. If one fits, the receptor sends a signal. One of them, called OR1A1, answers strongly to the spearmint twin.', view: 'pocket', set: { overlay: false, twin: 'left', turn: 0 }, ease: 0, act: 'go', hold: 11, memos: [{ at: 'inside', title: 'Spearmint twin', text: 'It fills the pocket without a bump.' }] },
      { title: 'The wrong hand for this glove', text: 'Now the caraway twin. In the same place it hits the wall, however you turn it. Such a receptor answers weakly, while others take over. Your brain compares the signals of many receptors and reports: rye bread, not chewing gum.', view: 'pocket', set: { twin: 'right' }, ease: 0, act: 'go', hold: 12, memos: [{ at: 'clash', title: 'It bumps', text: 'Red marks where atoms press into the wall.' }] },
      { title: 'And oranges and lemons?', text: 'Many books say that one twin of limonene smells of oranges and the other of lemons. That is a mistake. Both peels contain mostly the same twin. Lemons get their smell from other substances, above all citral. And some twins smell alike.', view: 'pair', set: { kind: 'limonene', twin: 'right' }, ease: 0, memos: [{ at: 'rightmol', title: 'Limonene', text: 'Almost carvone, but with hydrogen here instead of oxygen.' }] },
    ],
    sources: [
      { title: 'Structural determinants of a conserved enantiomer-selective carvone binding pocket in the human odorant receptor OR1A1', by: 'C. Geithe et al.', year: 2017, url: 'https://doi.org/10.1007/s00018-017-2576-z' },
      { title: 'Limonene in Citrus: A String of Unchecked Literature Citings?', by: 'L. Kvittingen et al.', year: 2021, url: 'https://doi.org/10.1021/acs.jchemed.1c00363' },
      { title: 'Perceptual Correlates of Neural Representations Evoked by Odorant Enantiomers', by: 'C. Linster et al.', year: 2001, url: 'https://doi.org/10.1523/jneurosci.21-24-09837.2001' },
      { title: 'Sniffing Out Chirality: Your Nose as a “Sides” Recognizer', by: 'S. Rossi, M. Civera', year: 2026, url: 'https://doi.org/10.1021/acs.jchemed.5c01032' },
    ],
  },
  {
    slug: 'what-is-petrol-made-of',
    q: 'What is petrol made of, and where did it come from?',
    path: ['carbon', 'reaction-energy', 'rocks'],
    answer: 'Petrol is a mixture of hundreds of small molecules made of carbon and hydrogen. It comes from crude oil, and that comes from tiny sea creatures. They sank into mud, most of them more than 90 million years ago, were buried deep and slowly cooked by the heat of the Earth.',
    steps: [
      { title: 'A look into a drop', text: 'Petrol is not one substance. It is a mixture of hundreds of kinds of molecules, nearly all built from carbon and hydrogen only. Some are straight chains, some have branches, some are rings. Most have between 5 and 12 carbon atoms.', view: 'drop', set: { mode: 'tower', cut: 'petrol', burn: false }, memos: [{ at: 'branched', title: 'A branched chain', text: 'The octane number on the pump compares petrol with this one.' }, { at: 'ring', title: 'A ring', text: 'Toluene, also used in paint thinner.' }] },
      { title: 'It began with plankton', text: 'Think of a warm sea in the age of the dinosaurs. Tiny algae catch sunlight and are eaten by tiny animals. When they die, they sink. Where the deep water has no oxygen, they do not rot completely. They become part of a dark mud.', view: 'field', set: { mode: 'oil', age: 4 }, ease: 0, memos: [{ at: 'plankton', title: 'Plankton', text: 'Most oil comes from this, not from dinosaurs.' }, { at: 'seabed', title: 'Dark mud', text: 'Full of energy that once was sunlight.' }] },
      { title: 'Buried and cooked', text: 'Sand and clay pile up on top, layer after layer, for millions of years. The mud sinks deeper, and down there it is warm. Between about 60 and 150 °C its large molecules slowly break into smaller ones. That is oil.', view: 'field', set: { age: 98 }, ease: 7, hold: 13, memos: [{ at: 'layer', title: 'The kitchen', text: 'More than two kilometres down, about 80 °C.' }] },
      { title: 'Caught under a lid', text: 'Oil is lighter than water, so it creeps upwards through the pores of the sandstone. Most of it reaches the surface and is lost. Some gets stuck under dense rock. It is no underground lake: it fills the pores, like water in a sponge.', view: 'trap', set: { age: 150 }, ease: 6, hold: 13, memos: [{ at: 'cap', title: 'Dense rock', text: 'Nothing gets through.' }, { at: 'trapped', title: 'Oil in the pores', text: 'A well has to hit this spot.' }] },
      { title: 'Sorted by boiling', text: 'Crude oil contains chains of all lengths. A refinery heats it and leads the vapour into a tall column. Short chains boil easily and rise far; long ones turn liquid lower down. Petrol is drawn off near the top. Some long chains are later cut into petrol size.', view: 'refinery', set: { mode: 'tower', cut: 'petrol', burn: false }, ease: 0, hold: 12, memos: [{ at: 'tap', title: 'The petrol tap', text: 'Here it is cool enough for 5 to 12 carbons to turn liquid.' }] },
      { title: 'Gone in an instant', text: 'In the engine each molecule meets oxygen and burns to water and carbon dioxide. One litre makes 2.3 kilograms of that gas, more than the petrol weighed, because oxygen from the air joins in. The carbon had been out of the air for ages. Now it is back, and warms the climate.', view: 'drop', set: { burn: true }, hold: 12, memos: [{ at: 'smoke', title: 'Carbon dioxide', text: 'Carbon from the petrol, oxygen from the air.' }] },
    ],
    sources: [
      { title: 'Kerogen: from Types to Models of Chemical Structure', by: 'M. Vandenbroucke', year: 2003, url: 'https://doi.org/10.2516/ogst:2003016' },
      { title: 'Depositional controls, distribution, and effectiveness of world’s petroleum source rocks', by: 'G. F. Ulmishek, H. D. Klemme', year: 1990, url: 'https://doi.org/10.3133/b1931' },
      { title: 'Average Carbon Number Analysis and Relationship with Octane Number and PIONA Analysis of Premium and Regular Gasoline Expended in Ecuador', by: 'K. Pazmiño-Viteri et al.', year: 2024, url: 'https://doi.org/10.3390/pr12081706' },
      { title: 'Greenhouse Gas Emissions from a Typical Passenger Vehicle', by: 'US Environmental Protection Agency', url: 'https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle' },
    ],
  },
];
