export default [
  {
    slug: 'how-does-a-hand-warmer-get-hot',
    q: 'How does a hand warmer get hot?',
    path: ['reaction-energy', 'redox', 'crystals'],
    answer: 'The packet is full of iron powder. When you open the wrapper, oxygen from the air gets in and the iron rusts. Rusting gives out heat, and powder rusts fast enough for you to feel it. The bendy kind you click works differently: a liquid turns into crystals and gives off heat as it does.',
    steps: [
      { title: 'Sealed and cold', text: 'We have cut a hand warmer open to look inside. It holds iron powder, a little salt and water, and charcoal. The wrapper around it keeps the air out, so nothing happens.', view: 'packet', set: { mode: 'warmer', kind: 'iron', air: false }, memos: [{ at: 'packet', title: 'Mostly iron', text: 'The grey grains are iron, the black ones charcoal, the small white ones salt.' }] },
      { title: 'Tear the wrapper off', text: 'Now air gets in through the tiny holes. Oxygen molecules reach the iron grains, and the thermometer starts to climb.', set: { air: true }, hold: 11, memos: [{ at: 'air', title: 'Oxygen', text: 'About one fifth of ordinary air is oxygen.' }, { at: 'thermo', title: 'Getting warmer', text: 'From room temperature to about 50 °C.' }] },
      { title: 'It is rusting', text: 'Each time oxygen joins the iron, new bonds form and heat is set free. This is the same rusting that eats a garden gate. The gate warms up too, but so slowly that nobody notices.', view: 'grains', hold: 12, memos: [{ at: 'grain', title: 'Turning to rust', text: 'Every grain is tiny, so oxygen can reach almost all of the iron.' }] },
      { title: 'Hours of gentle heat', text: 'The holes let only a little oxygen in at a time. That stretches the heat over about ten hours. When the iron is all rust, the packet goes cold for good.', view: 'packet', hold: 11, memos: [{ at: 'packet', title: 'The brake', text: 'Fewer holes would mean less heat, for longer.' }] },
      { title: 'The kind you click', text: 'This one holds a salty liquid that should have become solid long ago. Bending the little metal disc starts one crystal. The crystal spreads, and forming it gives out heat.', set: { kind: 'gel' }, act: 'click', hold: 13, memos: [{ at: 'crystals', title: 'Crystals spreading', text: 'Boil the pack in water and it turns liquid again, ready for next time.' }, { at: 'thermo', title: 'About 54 °C', text: 'It gets this warm within seconds, but cools within the hour.' }] },
    ],
    sources: [
      { title: 'Hand warmer types, silica and zeolite 4A as potential hand warmers', by: 'F. B. Alp', year: 2024, url: 'https://doi.org/10.14744/sigma.2024.00035' },
      { title: 'Supercooled sodium acetate aqueous solution for long-term heat storage to support heating decarbonisation', by: 'J. Lizana et al.', year: 2022, url: 'https://doi.org/10.1016/j.est.2022.105584' },
      { title: 'Chemistry 2e, section 5.2: Calorimetry', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/5-2-calorimetry' },
    ],
  },
  {
    slug: 'why-does-water-put-out-a-fire',
    q: 'Why does water put out a fire?',
    path: ['reaction-energy', 'phase-changes', 'heat'],
    answer: 'Mostly because it cools the wood. Water soaks up a huge amount of heat when it warms and boils away. Below about 300 °C wood no longer gives off the gas that feeds the flames. The steam also pushes some of the air aside.',
    steps: [
      { title: 'Three things keep it alive', text: 'A fire needs fuel, oxygen and heat, all at once. Think of them as three bars that hold each other up.', view: 'home', set: { mode: 'fire', oxygen: 21, flow: false }, memos: [{ at: 'triangle', title: 'The fire triangle', text: 'Take one bar away and the other two are not enough.' }] },
      { title: 'It feeds itself', text: 'Wood itself does not flare up. Hot wood gives off gases, and those gases burn. Their flames keep the wood hot, so more gas comes out.', view: 'wood', set: { flow: true }, hold: 11, memos: [{ at: 'loopUp', title: 'Gas goes up', text: 'It starts to pour out at about 300 °C.' }, { at: 'loopDown', title: 'Heat comes back', text: 'This is the link that water breaks.' }] },
      { title: 'Pour on the water', text: 'The water hits hot wood and boils. Every litre becomes about 1,700 litres of steam, and the heat for that comes out of the wood.', view: 'home', set: { flow: false }, act: 'water', speed: 0.5, hold: 6, memos: [{ at: 'steam', title: 'Steam', text: 'Boiling one litre away takes as much heat as warming about 30 litres for a bath.' }] },
      { title: 'Too cool to burn', text: 'The wood has dropped below 300 °C. No more gas comes out, so there is nothing for the flames to burn. The heat bar has fallen and the fire is out.', hold: 11, memos: [{ at: 'triangle', title: 'Heat is gone', text: 'Fuel and oxygen are still there. They cannot start again on their own.' }] },
      { title: 'Taking the air away', text: 'A fire dies without oxygen too. Here the air holds only 12 % of it instead of 21 %, and the flames shrink away. That is how a blanket or a carbon dioxide extinguisher works.', act: 'light', set: { oxygen: 12 }, ease: 4, hold: 14, memos: [{ at: 'flame', title: 'Starved of oxygen', text: 'Once the flames are gone, nothing heats the wood any more.' }] },
    ],
    sources: [
      { title: 'A Review of Water Mist Fire Suppression Systems – Fundamental Studies', by: 'Z. Liu, A. K. Kim', year: 1999, url: 'https://doi.org/10.1177/104239159901000303' },
      { title: 'A Review of Factors Affecting the Burning Behaviour of Wood for Application to Tall Timber Construction', by: 'A. I. Bartlett et al.', year: 2018, url: 'https://doi.org/10.1007/s10694-018-0787-y' },
      { title: 'Chemistry 2e, section 10.3: Phase Transitions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions' },
    ],
  },
  {
    slug: 'why-never-put-water-on-burning-oil',
    q: 'Why must you never put water on burning oil?',
    path: ['reaction-energy', 'phase-changes', 'mixtures'],
    answer: 'Water is heavier than oil, so it sinks through it. At the bottom of the pan it is far hotter than water can stand, and it flashes into steam. The steam throws burning oil into the air as a fireball. Put a lid on and turn off the heat instead.',
    steps: [
      { title: 'A pan that got too hot', text: 'Someone forgot this pan of oil on the hob. At about 390 °C corn oil catches fire by itself, without a spark. We cut the pan open to see inside.', view: 'pan', set: { mode: 'oil', pan: 410 }, memos: [{ at: 'oil', title: 'About 400 °C', text: 'Water boils at 100 °C. This oil is some 300 degrees hotter.' }] },
      { title: 'Water sinks', text: 'A cup of water falls in. Oil and water do not mix, and water is heavier. So it drops straight through the oil towards the hot metal.', view: 'oil', act: 'water', speed: 0.36, hold: 6, memos: [{ at: 'drop', title: 'On its way down', text: 'In a log fire, water stays on top. Here it ends up underneath.' }] },
      { title: 'It flashes into steam', text: 'In a blink the water boils. Steam takes up about 1,700 times as much room as the water did. There is a layer of burning oil on top of it, and it has to go somewhere.', view: 'pan', act: 'water', speed: 0.55, hold: 6, memos: [{ at: 'burst', title: 'Oil thrown up', text: 'Fine drops of oil meet plenty of air, and all burn at once.' }] },
      { title: 'Put a lid on it', text: 'Without water it goes calmly. Slide a lid over the pan and turn the heat off. The flames use up the oxygen under the lid and go out.', act: 'lid', speed: 1, hold: 13, memos: [{ at: 'pan', title: 'No fresh air', text: 'No lid at hand? A flat baking sheet does the same job.' }] },
      { title: 'Leave it covered', text: 'The oil is still hotter than its ignition point. Lift the lid now and air rushes in, and the fire can start again. Wait until the pan is cold.', hold: 9, memos: [{ at: 'oil', title: 'Still too hot', text: 'If the fire is bigger than the pan, get out, shut the door and call the fire service.' }] },
    ],
    sources: [
      { title: 'The Character of Residential Cooktop Fires', by: 'Y. Hu et al. (NIST)', year: 2021, url: 'https://doi.org/10.6028/nist.tn.2133' },
      { title: 'On the Fire Intensification of Pool Fire with Water Mist', by: 'T. Liang et al.', year: 2013, url: 'https://doi.org/10.1016/j.proeng.2013.08.153' },
      { title: 'Cooking Fire Safety', by: 'U.S. Fire Administration', url: 'https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/cooking/' },
    ],
  },
];
