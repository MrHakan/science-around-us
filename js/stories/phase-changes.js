export default [
  {
    slug: 'why-does-sweat-cool-you',
    q: 'Why does sweat cool you down?',
    path: ['phase-changes', 'homeostasis', 'heat'],
    answer: 'Water needs a lot of energy to turn into vapour, and sweat takes that energy from your skin. The fastest molecules fly off, the slower and cooler ones stay behind. Sweat cools only when it dries. If it drips off, as in very damp air, it does almost nothing.',
    steps: [
      { title: 'A drop of sweat on your skin', text: 'This is a tiny piece of skin, cut open and hugely enlarged. A gland has pumped a drop of salty water to the surface. The little balls are water molecules. Red ones move fast, blue ones slowly.', view: 'sweat', set: { mode: 'sweat', humid: 30 }, act: 'again', memos: [{ at: 'gland', title: 'Sweat gland', text: 'You have between two and four million of them.' }] },
      { title: 'Only the fastest escape', text: 'Water molecules cling to each other. To break free, a molecule at the surface must be very fast. So the drop keeps losing its red ones, and the average of the rest gets lower. Lower average speed means cooler.', view: 'film', hold: 13, memos: [{ at: 'escape', title: 'Gone with the energy', text: 'It takes far more than its fair share along.' }] },
      { title: 'The skin pays the bill', text: 'The cooled drop now takes up heat from the skin and from the blood below. One litre of sweat that dries carries away enough heat to cool a grown-up’s whole body by about ten degrees.', view: 'sweat', hold: 12, memos: [{ at: 'heatUp', title: 'Heat flows up', text: 'From the warm blood through the skin into the drop.' }] },
      { title: 'Now make the air damp', text: 'Damp air is already full of water molecules. Many fly back into the drop and bring their energy with them. At 100 % humidity as many return as leave, and the cooling stops.', set: { humid: 100 }, ease: 3, hold: 14, memos: [{ at: 'vapour', title: 'Coming back', text: 'That is why a hot, damp day feels so much worse than a dry one.' }] },
      { title: 'Dry air, or a breeze', text: 'In dry air the way out is free again. A fan or some wind helps too, because it blows the damp air away from your skin. This also explains the shiver when you step out of a pool.', set: { humid: 15 }, ease: 3, hold: 12, memos: [{ at: 'escape', text: 'The faster sweat dries, the more it cools.' }] },
    ],
    sources: [
      { title: 'Sweat evaporation in humans: A molecular and thermodynamic perspective', by: 'E. T. Ashworth', year: 2025, url: 'https://doi.org/10.1113/EP093011' },
      { title: 'Physiology of sweat gland function: The roles of sweating and sweat composition in human health', by: 'L. B. Baker', year: 2019, url: 'https://doi.org/10.1080/23328940.2019.1632145' },
      { title: 'Chemistry 2e, section 10.3: Phase Transitions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions' },
    ],
  },
  {
    slug: 'why-does-a-pressure-cooker-cook-faster',
    q: 'Why does a pressure cooker cook faster?',
    path: ['phase-changes', 'reaction-rates', 'atoms'],
    answer: 'In an open pot water never gets hotter than about 100 °C, because it boils away. A pressure cooker traps the steam. The higher pressure stops the water from boiling until about 120 °C, and at that temperature food softens several times as fast.',
    steps: [
      { title: 'Two pots of potatoes', text: 'Both pots stand on the same strong flame. The left one is open, the right one has a tight lid with a weight on its valve. One second here is about one minute in the kitchen.', view: 'cooker', set: { mode: 'cooker', extra: 100, height: 0 }, act: 'again', memos: [{ at: 'pot', title: 'Stuck at 100 °C', text: 'A stronger flame only makes more steam, not hotter water.' }] },
      { title: 'A bubble has to push', text: 'Boiling means that steam bubbles form inside the water. A bubble can only grow if its steam pushes as hard as the water and the gas above press on it. Otherwise it is crushed.', view: 'bubble', hold: 13, memos: [{ at: 'bubble', title: 'A tug of war', text: 'Red: push of the steam. Blue: push from outside.' }] },
      { title: 'More pressure, hotter water', text: 'In the closed cooker the pressure climbs to about twice the normal value. Steam at 100 °C is too weak to push against that. Only at about 120 °C does the water boil.', view: 'cooker', act: 'again', hold: 11, memos: [{ at: 'valve', title: 'The valve', text: 'It lets out steam when the pressure reaches the limit, so the cooker stays safe.' }] },
      { title: 'Twenty degrees make the difference', text: 'Cooking is a set of slow chemical changes, and they speed up strongly with heat. At 120 °C potatoes soften about four times as fast as at 100 °C.', speed: 0.5, hold: 11, memos: [{ at: 'potato', title: 'Already soft', text: 'Done after about five minutes instead of twenty.' }] },
      { title: 'On top of Mount Everest', text: 'High up the air is thin and presses less. Water in the open pot now boils at about 70 °C, and the potatoes are still hard after half an hour. High in the mountains people are glad to have a pressure cooker.', set: { height: 8800 }, act: 'again', ease: 0, speed: 2.4, hold: 14, memos: [{ at: 'rawPotato', title: 'Boiling, but still raw', text: 'Boiling water is not always hot water.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 10.3: Phase Transitions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions' },
      { title: 'Kinetics of Cooking Presoaked and Unsoaked Dry Legumes: Analysis of Softening Rate of Soybeans and Red Kidney Beans', by: 'T. Koriyama et al.', year: 2018, url: 'https://doi.org/10.3136/fstr.24.767' },
      { title: 'Thermal treatment of common beans (Phaseolus vulgaris L.): Factors determining cooking time', by: 'I. N. Wainaina et al.', year: 2021, url: 'https://doi.org/10.1111/1541-4337.12770' },
    ],
  },
  {
    slug: 'why-do-water-drops-dance-on-a-hot-pan',
    q: 'Why do water drops dance on a very hot pan?',
    path: ['phase-changes', 'heat', 'surface-tension'],
    answer: 'On a very hot pan the bottom of a drop turns to steam before it can touch the metal. The drop then floats on its own cushion of steam, without friction, and glides about. Steam conducts heat badly, so the drop lasts longer than on a cooler pan.',
    steps: [
      { title: 'A warm pan', text: 'The pan is at 120 °C, a little hotter than boiling water. The drops touch the metal, stick to it, hiss and are gone within a few seconds.', view: 'pan', set: { mode: 'pan', pan: 120 }, act: 'drip', memos: [{ at: 'drop', title: 'Held by a wire', text: 'This drop gets fresh water through the wire, so that we can watch it.' }] },
      { title: 'A much hotter pan', text: 'Now it has 250 °C. You would expect the drops to vanish even faster. Instead they pull themselves together into beads, race across the pan and last for more than a minute.', set: { pan: 250 }, act: 'drip', ease: 2, hold: 13, memos: [{ at: 'skater', title: 'Hardly any friction', text: 'The smallest slope or push sends it gliding.' }] },
      { title: 'Look under the drop', text: 'The drop does not touch the pan. Its underside boils so quickly that the steam lifts it. The gap is about a tenth of a millimetre, as thick as a sheet of paper. It is drawn thicker here.', view: 'cushion', hold: 13, memos: [{ at: 'gap', title: 'A cushion of steam', text: 'Steam streams out at the sides, and new steam forms all the time.' }] },
      { title: 'Steam is a poor conductor', text: 'Water that touches metal takes up heat very fast. Through the layer of steam the heat trickles much more slowly. So the drop is protected by its own steam, like tea in a thermos.', memos: [{ at: 'drop', title: 'Just below 100 °C', text: 'The drop itself never gets hotter than boiling water.' }] },
      { title: 'Turn the heat down', text: 'As the pan cools below about 180 °C, too little steam forms. The cushion collapses, the drops touch the metal and boil away in a burst. Cooks use this as a test for a hot pan. The effect is named after the doctor Johann Leidenfrost, who described it in 1756.', view: 'pan', set: { pan: 150 }, act: 'drip', ease: 5, hold: 14, memos: [{ at: 'drop', title: 'Contact', text: 'The exact temperature depends on the pan and how smooth it is.' }] },
    ],
    sources: [
      { title: 'Leidenfrost droplet trampolining', by: 'G. Graeber et al.', year: 2021, url: 'https://doi.org/10.1038/s41467-021-21981-z' },
      { title: 'Peculiarities in Leidenfrost water droplet evaporation', by: 'T. Orzechowski', year: 2020, url: 'https://doi.org/10.1007/s00231-020-02967-x' },
      { title: 'The Leidenfrost effect: From quasi-spherical droplets to puddles', by: 'Y. Pomeau et al.', year: 2012, url: 'https://doi.org/10.1016/j.crme.2012.10.034' },
    ],
  },
  {
    slug: 'why-does-popcorn-pop',
    q: 'Why does popcorn pop?',
    path: ['phase-changes', 'atoms', 'cooking'],
    answer: 'A popcorn kernel holds a little water inside a hard, tight hull. When it is heated, the water cannot get out as steam, and the pressure climbs to about ten times normal. At about 180 °C the hull bursts, and the soft starch swells into white foam.',
    steps: [
      { title: 'Inside a kernel', text: 'Here is a kernel of popcorn with a slice cut out. Inside the hard hull there is starch, the plant’s food store. Between the grains of starch sits a little water, about one seventh of the weight.', view: 'corn', set: { mode: 'corn', temp: 20, crack: false }, act: 'again', memos: [{ at: 'water', title: 'Trapped water', text: 'Without this water nothing would pop.' }, { at: 'hull', title: 'A tight hull', text: 'Harder and tighter than in other kinds of maize.' }] },
      { title: 'Past 100 °C, and no steam', text: 'In an open pot the water would now boil away. Here it is locked in, so the pressure rises instead. Meanwhile the hot, moist starch turns soft like jelly.', view: 'kernel', set: { temp: 170 }, ease: 7, hold: 13, memos: [{ at: 'starch', title: 'Pushing from inside', text: 'At 170 °C the push is almost eight times that of the air around it.' }] },
      { title: 'Pop!', text: 'At about 180 °C the hull gives way. The pressure drops at once, all the water flashes into steam, and the steam blows up the soft starch like countless tiny balloons.', view: 'corn', set: { temp: 185 }, speed: 0.4, ease: 0.5, hold: 9, memos: [{ at: 'flake', title: 'Up to forty times the volume', text: 'The foam cools in the air and sets hard within a moment.' }] },
      { title: 'Where the sound comes from', text: 'High-speed films show that the pop is not the hull cracking. It comes from steam bursting out of the opened kernel. The swelling starch pushes off the pan like a leg, and the flake jumps and turns a somersault.', hold: 10, memos: [{ at: 'flake', title: 'White foam', text: 'The hull ends up as the bits that stick between your teeth.' }] },
      { title: 'Why some never pop', text: 'This kernel has a crack. The steam leaks out as fast as it forms, so the pressure stays low. The kernel only dries out and burns. Kernels that are too dry stay hard for the same reason: no steam, no pop.', set: { crack: true, temp: 200 }, act: 'again', ease: 8, hold: 14, memos: [{ at: 'crack', title: 'A small leak', text: 'Store popcorn in a closed jar, so that it keeps its water.' }] },
    ],
    sources: [
      { title: 'Popcorn: critical temperature, jump and sound', by: 'E. Virot, A. Ponomarenko', year: 2015, url: 'https://doi.org/10.1098/rsif.2014.1247' },
      { title: 'Biochemical composition of the pericarp cell wall of popcorn inbred lines with different popping expansion', by: 'C. V. Damasceno et al.', year: 2021, url: 'https://doi.org/10.1016/j.crfs.2021.12.011' },
    ],
  },
];
