export default [
  {
    slug: 'how-do-insects-walk-on-water',
    q: 'How do insects walk on water?',
    path: ['surface-tension', 'water', 'forces-motion'],
    answer: 'Water molecules hold on to each other, so the surface of water behaves like a thin, stretched skin. A water strider is so light that its feet only press dents into this skin. The bent surface pushes back and carries it. Its feet are waxy and hairy, so they stay dry.',
    steps: [
      { title: 'Standing, not floating', text: 'A water strider does not swim, and hardly any of it is under water. It stands on the surface like you on a floor. The white dots only mark the surface, so that you can see its shape.', view: 'strider', set: { mode: 'strider', size: 1, soap: false }, act: 'again', memos: [{ at: 'body', title: 'Ten milligrams', text: 'It weighs less than a grain of rice.' }] },
      { title: 'Dents in the skin', text: 'Each foot presses a dent into the water, but it does not break through. The molecules at the surface pull on each other in all directions. A bent surface wants to become flat again, and so it pushes the foot up.', view: 'foot', hold: 13, memos: [{ at: 'foot', title: 'Like a trampoline', text: 'The dent is drawn much deeper than it is. Really it is thinner than a sheet of paper.' }] },
      { title: 'Plenty to spare', text: 'The skin can pull harder the longer the foot that lies on it. That is why the strider has such long legs. The surface could carry more than forty of these insects on the same feet.', view: 'strider', hold: 12, memos: [{ at: 'leg', title: 'Dry feet', text: 'Thousands of tiny waxy hairs keep the water off.' }] },
      { title: 'Now add soap', text: 'Soap pushes in between the water molecules at the surface and makes the skin much weaker. Worse still, it lets water creep over the waxy hairs. Wet feet are not held up any more, and the insect sinks.', set: { soap: true }, act: 'again', hold: 13, memos: [{ at: 'body', title: 'Through the surface', text: 'A little washing-up liquid in a pond can be deadly.' }] },
      { title: 'Why you cannot do it', text: 'Let us make the insect bigger. Twice as long means feet twice as long, but eight times the weight. At about seven centimetres the weight wins and it breaks through. You would need feet several kilometres long.', set: { soap: false, size: 8 }, act: 'again', ease: 5, hold: 15, memos: [{ at: 'body', title: 'Too heavy', text: 'Being small is the whole secret.' }] },
    ],
    sources: [
      { title: 'Interfacial phenomena of water striders on water surfaces: a review from biology to biomechanics', by: 'J.-Z. Ma et al.', year: 2020, url: 'https://doi.org/10.24272/j.issn.2095-8137.2020.029' },
      { title: 'Locomotory Behavior of Water Striders with Amputated Legs', by: 'J. Meshkani et al.', year: 2023, url: 'https://doi.org/10.3390/biomimetics8070524' },
      { title: 'College Physics 2e, section 11.8: Cohesion and Adhesion in Liquids: Surface Tension and Capillary Action', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/11-8-cohesion-and-adhesion-in-liquids-surface-tension-and-capillary-action' },
    ],
  },
  {
    slug: 'why-are-bubbles-round',
    q: 'Why are drops and bubbles round?',
    path: ['surface-tension', 'energy', 'thin-films'],
    answer: 'Molecules in water attract each other. Those at the surface have neighbours on one side only and are pulled inwards. So the surface shrinks as far as it can. For a given amount of water or air, the shape with the smallest surface is a ball.',
    steps: [
      { title: 'A drop shaped like a cube', text: 'Imagine water molecules stacked up as a neat cube, far from any gravity. We hold them in place for the moment. Every molecule attracts those next to it.', view: 'drop', set: { mode: 'drop', hold: true, cut: false }, act: 'again', memos: [{ at: 'corner', title: 'A corner', text: 'Out here a molecule has hardly any neighbours.' }] },
      { title: 'Pulled from one side only', text: 'Now the cube is cut open. A molecule deep inside is pulled equally from all sides, so it feels nothing. One at the surface has no neighbours outside. All its neighbours pull it inwards.', set: { cut: true }, hold: 13, memos: [{ at: 'inside', title: 'Inside', text: 'All pulls cancel.' }, { at: 'skin', title: 'At the surface', text: 'The pull points into the drop.' }] },
      { title: 'Let go', text: 'As soon as we let go, the corners are pulled in. Molecules from the surface slip inside wherever they find room. In the chart you can see how the number of molecules at the surface falls.', set: { hold: false, cut: false }, act: 'again', hold: 16, memos: [{ at: 'skin', title: 'Round, and always moving', text: 'With so few molecules the drop stays a little bumpy.' }] },
      { title: 'A soap bubble does the same', text: 'A bubble is a thin film of soapy water with air inside. The film pulls together on all sides, and the trapped air pushes back. The bubble wobbles like jelly for a while and then settles as a ball.', view: 'bubble', set: { mode: 'bubble' }, act: 'again', hold: 14, memos: [{ at: 'wand', title: 'From a square frame', text: 'The bubble is round all the same.' }] },
      { title: 'The smallest skin of all', text: 'Why a ball and not an egg? Take one cubic centimetre of air. As a cube it needs 6 square centimetres of film, as a ball only 4.8. No other shape needs less. Every stretch costs energy, so the ball wins.', hold: 13, memos: [{ at: 'film', title: 'Nothing left to save', text: 'Giant bubbles sag a little under their own weight.' }] },
    ],
    sources: [
      { title: 'On the shape of giant soap bubbles', by: 'C. Cohen et al.', year: 2017, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5347548/' },
      { title: 'Chemistry 2e, section 10.2: Properties of Liquids', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-2-properties-of-liquids' },
      { title: 'College Physics 2e, section 11.8: Cohesion and Adhesion in Liquids: Surface Tension and Capillary Action', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/11-8-cohesion-and-adhesion-in-liquids-surface-tension-and-capillary-action' },
    ],
  },
  {
    slug: 'why-does-cereal-clump-together',
    q: 'Why does breakfast cereal clump together in milk?',
    path: ['surface-tension', 'pressure-buoyancy'],
    answer: 'Each floating ring bends the milk around it into a tiny slope. Floating things always move upwards if they can, like bubbles. So a ring climbs the slope of its neighbour, and both slide together. The milk also curves up at the edge of the bowl, and rings gather there too.',
    steps: [
      { title: 'Breakfast in fast motion', text: 'Fifteen rings of cereal float in a bowl of milk. At first they are spread out and drift with the last currents from pouring. Within moments pairs form, then groups. Watch the chart: the number of separate groups drops.', view: 'cereal', set: { mode: 'cereal', pin: false, flat: false }, act: 'again', hold: 13, memos: [{ at: 'ring', title: 'Never alone for long', text: 'Rings that come close snap together.' }] },
      { title: 'The milk is not flat', text: 'Look closer. Milk clings to a ring and climbs up a little at its edge, by one or two millimetres. The pink tint marks raised milk. Between two rings the two slopes meet and lift it even higher.', view: 'slope', act: 'again', speed: 0.3, hold: 13, memos: [{ at: 'hill', title: 'A small hill of milk', text: 'It reaches only a few millimetres.' }] },
      { title: 'Floating uphill', text: 'A ring floats because milk pushes it up. On a slope it moves to the highest place it can reach, just as an air bubble does under a sloping lid. The highest place is right next to another ring, or at the wall of the bowl.', view: 'cereal', hold: 13, memos: [{ at: 'wall', title: 'The wall pulls too', text: 'Here the milk climbs up the bowl.' }] },
      { title: 'With perfectly flat milk', text: 'On the screen we can forbid the milk to bend. Now nothing draws the rings together. They bump into each other by chance and drift apart again.', set: { flat: true }, act: 'again', hold: 13, memos: [{ at: 'ring', title: 'No slope, no pull', text: 'So it is not the cereal that sticks. It is the surface.' }] },
      { title: 'Metal pins do the opposite', text: 'Two drawing pins are heavier than milk. Only the skin of the milk carries them, and they press dents into it. Pins slide into each other’s dents. But rings run away from a dent, because for them it goes downhill.', set: { flat: false, pin: true }, act: 'again', hold: 16, memos: [{ at: 'pin', title: 'Held by the surface', text: 'Try it with a paper clip on a glass of water.' }] },
    ],
    sources: [
      { title: 'The ‘Cheerios effect’', by: 'D. Vella, L. Mahadevan', year: 2005, url: 'https://arxiv.org/abs/cond-mat/0411688' },
      { title: 'Capillary orbits', by: 'A. Gauthier et al.', year: 2019, url: 'https://doi.org/10.1038/s41467-019-11850-1' },
    ],
  },
  {
    slug: 'why-does-tea-dribble-down-the-spout',
    q: 'Why does tea dribble down the spout?',
    path: ['surface-tension', 'flight'],
    answer: 'Tea wets the spout and clings to it. If it flows slowly, this grip is strong enough to pull the stream round the edge, and it runs back along the underside. Pour faster and the tea shoots past the edge. A sharp or water-repellent edge also helps it to let go.',
    steps: [
      { title: 'A careful, slow pour', text: 'You pour slowly so as not to spill anything, and that is the mistake. The tea does not fall from the edge. It turns round it, runs back under the spout and drips onto the table.', view: 'tea', set: { mode: 'tea', pour: 17, sharp: false, coat: false }, act: 'again', hold: 13, memos: [{ at: 'dribble', title: 'Upside down', text: 'The tea hangs from the underside of the spout.' }, { at: 'cup', title: 'Still empty', text: 'Nothing arrives here.' }] },
      { title: 'A grip at the edge', text: 'Water molecules stick to the clay of the pot as well as to each other. So the stream follows the rounded edge. In the bend the pressure in the tea is lower than in the air outside, and the air presses the stream against the pot.', view: 'lip', hold: 13, memos: [{ at: 'edge', title: 'Pressed on and held on', text: 'The slower the tea, the easier it is to turn.' }] },
      { title: 'Pour with courage', text: 'Now the tea is three times as fast. Fast water is hard to turn, like a fast car in a bend. The grip is too weak, the stream lets go and lands in the cup.', view: 'tea', set: { pour: 50 }, hold: 12, memos: [{ at: 'stream', title: 'A clean arc', text: 'With this spout it needs about 25 centimetres a second.' }] },
      { title: 'A sharp edge', text: 'Back to the slow pour, but with a thin, sharp edge. To get round it the tea would have to turn in an extremely tight bend. It cannot, and it falls. This is why many metal pots and lab beakers pour so well.', view: 'lip', set: { pour: 17, sharp: true }, act: 'again', hold: 13, memos: [{ at: 'edge', title: 'Too tight a turn', text: 'A chipped or thick, rounded edge is the worst.' }] },
      { title: 'Or a drop of butter', text: 'The rounded edge is back, now with a layer that repels water. The tea finds nothing to cling to. In 2010 physicists showed that a very water-repellent edge stops the dribbling altogether. An old kitchen trick is a dab of butter under the spout.', set: { sharp: false, coat: true }, act: 'again', hold: 14, memos: [{ at: 'edge', title: 'Nothing to hold on to', text: 'Water rolls off here as it does from a waxed car.' }] },
    ],
    sources: [
      { title: 'Beating the teapot effect', by: 'C. Duez et al.', year: 2009, url: 'https://arxiv.org/abs/0910.3306' },
      { title: 'Developed liquid film passing a smoothed and wedge-shaped trailing edge: small-scale analysis and the ‘teapot effect’ at large Reynolds numbers', by: 'B. Scheichl et al.', year: 2021, url: 'https://doi.org/10.1017/jfm.2021.612' },
    ],
  },
];
