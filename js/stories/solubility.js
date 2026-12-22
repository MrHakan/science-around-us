export default [
  {
    slug: 'how-does-a-cold-pack-get-cold',
    q: 'How does an instant cold pack get cold?',
    path: ['solubility', 'reaction-energy', 'entropy'],
    answer: 'Inside are a salt and a small bag of water. When you squeeze, the bag breaks and the salt dissolves. Taking this salt’s crystals apart costs more energy than the water gives back. The missing energy comes from the heat of the water itself, so the pack gets cold.',
    steps: [
      { title: 'Two bags in one', text: 'The pack is at room temperature and can lie in a drawer for years. White salt pellets fill the outer bag. The water sits in a thin bag of its own.', view: 'pouch', set: { mode: 'pack', fill: 'an', dose: 50 }, act: 'again', memos: [{ at: 'pouchNote', title: 'Kept apart', text: 'As long as salt and water do not meet, nothing happens.' }] },
      { title: 'Squeeze, and it breaks', text: 'The inner bag bursts, water reaches the salt, and the pellets shrink. Within half a minute the temperature drops from 22 degrees to about 1 degree. No fridge, no battery.', act: 'squeeze', hold: 11, memos: [{ at: 'pouchNote', title: 'Half a minute', text: 'Kneading helps the water reach every pellet.' }] },
      { title: 'Water takes the crystal apart', text: 'In a crystal, charged particles hold on to each other. Pulling them apart costs energy. Water molecules then crowd around each loose particle, and that gives energy back.', view: 'pack', act: 'squeeze', speed: 0.7, hold: 13, memos: [{ at: 'lattice', title: 'The crystal shrinks', text: 'Particles leave from the edges, one after another.' }, { at: 'freeIon', text: 'A coat of water around each loose particle.' }] },
      { title: 'The bill does not add up', text: 'For this salt, water gives back only 96 of every 100 parts of energy. The rest is taken from the only store at hand, the jiggling of the molecules. Slower molecules mean colder water.', view: 'bill', memos: [{ at: 'cost', title: 'Costs 100', text: 'To take the crystal apart.' }, { at: 'gain', title: 'Gives back 96', text: 'When water crowds around the pieces.' }] },
      { title: 'Heat flows in from your ankle', text: 'Now the pack is colder than everything around it, so heat flows in from outside. On a sprained ankle it comes out of the skin. After half an hour the pack is only cool.', view: 'pouch', hold: 13, memos: [{ at: 'inflow', title: 'Heat goes in', text: 'Cold does not flow out. Follow the curve climbing back.' }] },
      { title: 'Another salt, a hot pack', text: 'With calcium chloride the water gives back more than the crystal costs: 104 for every 100. Now energy is left over, and the same bag gets hot. Which way it goes depends on the salt.', view: 'pack', set: { fill: 'cacl' }, act: 'squeeze', hold: 14, memos: [{ at: 'gain', title: 'More than 100', text: 'The surplus shakes the molecules: heat.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 11.1: The Dissolution Process', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-1-the-dissolution-process' },
      { title: 'Experimental Work on Salt-Based Cooling Systems', by: 'D. Park et al.', year: 2023, url: 'https://doi.org/10.3390/thermo3010012' },
    ],
  },
  {
    slug: 'why-does-honey-turn-solid',
    q: 'Why does honey turn solid in the jar?',
    path: ['solubility', 'crystals', 'mixtures'],
    answer: 'Honey holds more sugar than its little water can keep dissolved for ever. One of its sugars, glucose, slowly falls out as crystals. The honey is still good. Warm the jar gently and the crystals dissolve again.',
    steps: [
      { title: 'Fresh from the bees', text: 'New honey is clear and golden. It is about four fifths sugar and less than one fifth water, all dissolved. Bees fan the nectar with their wings until most of the water is gone.', view: 'honey', set: { mode: 'honey', kind: 'rape', store: 14 }, act: 'again', speed: 0.35, memos: [{ at: 'syrup', title: 'Overfull', text: 'More than twice the glucose that this water can keep.' }] },
      { title: 'Crystals begin at the bottom', text: 'Days pass. A few glucose molecules meet, stay together, and others join them. Grains of pollen and tiny scratches in the glass help the first ones to start.', view: 'jar', speed: 0.8, hold: 11, memos: [{ at: 'grain', title: 'Glucose crystals', text: 'They sink a little and grow towards each other.' }] },
      { title: 'Only one of the sugars', text: 'Honey has two main sugars. Glucose dissolves poorly and settles in rows. Fructose dissolves much better and stays liquid between the crystals. That is why set honey is soft enough to spread.', view: 'honey', speed: 0.8, memos: [{ at: 'lattice', title: 'Glucose in rows', text: 'Each new molecule makes the next one’s place more certain.' }] },
      { title: 'Warm it and it clears', text: 'Put the jar into a warm water bath of 50 degrees. Water that warm can hold all the glucose. The pale grains shrink from their edges, and the gold comes through again. Do not boil it: much heat spoils the taste.', view: 'jar', set: { store: 50 }, speed: 1.6, hold: 12, memos: [{ at: 'syrup', title: 'Room for all the sugar', text: 'Hot water holds about three times as much glucose as cold.' }] },
      { title: 'Acacia honey stays runny', text: 'Honey from acacia flowers has less glucose for the same water. Its curve is the flat one. After the same weeks it is still clear, while honey from rapeseed has set.', view: 'honey', set: { kind: 'acacia', store: 14 }, act: 'again', hold: 13, memos: [{ at: 'syrup', title: 'Same time, still clear', text: 'The flowers decide how much glucose the honey gets.' }] },
      { title: 'The freezer is a safe place', text: 'Honey sets fastest at about 14 degrees. In the freezer it is even more overfull, but so stiff that the molecules can hardly move. Look at the curve below: close to zero at both ends.', set: { kind: 'rape', store: -18 }, act: 'again', hold: 12, memos: [{ at: 'freeIon', title: 'Nearly stuck', text: 'It wants to join a crystal, but cannot get there.' }] },
    ],
    sources: [
      { title: 'Honey crystallization: Mechanism, evaluation and application', by: 'R. Krishnan et al.', year: 2021, url: 'https://doi.org/10.22271/tpi.2021.v10.i5sd.6213' },
      { title: 'The Use of Ultrasound for Preventing Honey Crystallization', by: 'L. A. Scripcă, S. Amariei', year: 2021, url: 'https://doi.org/10.3390/foods10040773' },
    ],
  },
  {
    slug: 'where-does-limescale-come-from',
    q: 'Where does the white crust in the kettle come from?',
    path: ['solubility', 'rocks', 'equilibrium'],
    answer: 'Rain dissolves a little limestone on its way through the ground, with the help of carbon dioxide. In the kettle, heat drives the carbon dioxide out. Without it the water cannot keep the limestone dissolved, and it settles on the hot plate as a white crust.',
    steps: [
      { title: 'Clear water, hidden stone', text: 'This tap water looks pure, but each litre carries 300 milligrams of dissolved limestone, about a pinch. Rain picked it up on its way through rock and soil.', view: 'kettle', set: { mode: 'kettle', hard: 300, hot: 15, boils: 0 }, act: 'again', memos: [{ at: 'freeIon', title: 'Dissolved limestone', text: 'Calcium, green, and carbonate, grey, float about separately.' }] },
      { title: 'Heat drives a gas out', text: 'Switch it on. Long before the water boils, small bubbles rise. Among them is carbon dioxide, the gas that helped the water to hold the stone.', set: { hot: 75 }, ease: 5, hold: 11, memos: [{ at: 'fizz', title: 'Gas leaves', text: 'Warm water holds less gas than cold water.' }] },
      { title: 'Now the stone falls out', text: 'Most things dissolve better in hot water. Limestone does the opposite. Without its carbon dioxide the hot water can keep only about 20 milligrams. The rest joins up into crystals.', set: { hot: 98 }, hold: 12, memos: [{ at: 'lattice', title: 'Crystals of limestone', text: 'They stick best to the hottest spot, the plate.' }] },
      { title: 'After hundreds of boils', text: 'Each litre leaves only about a tenth of a gram on the plate. Boil the kettle several times a day for some months, and a rough white crust has grown.', view: 'crust', act: 'boil', hold: 12, memos: [{ at: 'scale', title: 'Limescale', text: 'It keeps heat in, so the kettle needs longer.' }] },
      { title: 'Vinegar takes it away', text: 'Acid breaks the crust up into dissolved calcium, water and carbon dioxide. That is why it fizzes. Ten minutes later the plate is clean, without any scrubbing.', act: 'vinegar', hold: 11, memos: [{ at: 'fizz', title: 'The gas comes back', text: 'The same carbon dioxide story, run backwards.' }] },
      { title: 'The same in caves', text: 'In a limestone cave water drips from the roof and loses its carbon dioxide to the air. It leaves a trace of stone behind each time. At about a tenth of a millimetre a year, a dripstone as tall as a house takes a hundred thousand years.', view: 'kettle', set: { hot: 98, boils: 200 }, memos: [{ at: 'plate', text: 'Your kettle grows in months what a cave grows in ten years.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 15.1: Precipitation and Dissolution', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/15-1-precipitation-and-dissolution' },
      { title: 'Analysis of Calcium Carbonate Scales in Water Distribution Systems and Influence of the Electromagnetic Treatment', by: 'N. Boluda-Botella et al.', year: 2024, url: 'https://doi.org/10.3390/w16111554' },
    ],
  },
];
