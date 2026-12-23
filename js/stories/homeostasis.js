export default [
  {
    slug: 'why-do-you-shiver',
    q: 'Why do you shiver when you are cold?',
    path: ['homeostasis', 'muscles', 'heat'],
    answer: 'To make heat. When your skin cools, a thermostat in your brain first closes the small vessels under the skin so less heat escapes. If that is not enough, it orders your muscles to twitch. Working muscles give off heat, and hard shivering can make about five times as much as rest.',
    steps: [
      { title: 'In balance', text: 'Even at rest your body makes about 100 watts of heat, as much as an old light bulb. In a comfortable room exactly that much leaves through your skin, so your core stays close to 37 degrees.', view: 'home', set: { mode: 'warm', air: 22, vessels: true, shiver: true, coat: false }, hold: 11, memos: [{ at: 'heat', title: 'Heat going out', text: 'The longer the arrow, the more heat your skin loses.' }, { at: 'core', title: 'The core', text: 'Heart, liver and brain work best near 37 °C.' }] },
      { title: 'Step into the cold', text: 'Now the air is at ten degrees and you wear indoor clothes. Heat leaves almost twice as fast. Your skin feels it within seconds and sends word to the brain, long before your core cools at all.', view: 'home', set: { air: 10, shiver: false }, hold: 11, memos: [{ at: 'thermostat', title: 'The thermostat', text: 'Nerves from the skin report here: it is getting cold.' }] },
      { title: 'First answer: keep the heat in', text: 'The brain narrows the small vessels under your skin. Less warm blood reaches the surface, so the skin cools and gives away less. That is why your hands turn pale and cold first. For now we hold the muscles still.', view: 'skin', hold: 12, memos: [{ at: 'hand', title: 'Pale and cold', text: 'The red vessels under the skin have become thin.' }] },
      { title: 'Second answer: make more heat', text: 'Now it is freezing, and closed vessels are not enough. So the brain makes muscles pull in quick, tiny bursts, up to ten a second, working against each other. Nothing moves far, and nearly all the energy ends up as heat. That is shivering.', view: 'skin', set: { air: -5, shiver: true }, hold: 13, memos: [{ at: 'limb', title: 'Work without movement', text: 'Hard shivering makes about five times the heat of rest.' }] },
      { title: 'What if you could not shiver?', text: 'Here the muscles stay quiet. The core cools a little every few minutes. Below 35 degrees people become clumsy and confused, and it is an emergency. In real life shivering also fades when the body gets very cold or runs out of fuel.', view: 'home', set: { air: 0, shiver: false }, hold: 20, memos: [{ at: 'core', title: 'Losing heat', text: 'Too much heat goes out and too little is made.' }] },
      { title: 'A coat does the same job', text: 'A coat traps still air, so much less heat escapes. The skin slowly warms up and the shivering dies down. Shivering is the body’s way of buying time until you find one.', view: 'home', set: { shiver: true, coat: true }, hold: 14, memos: [{ at: 'heat', title: 'Less heat lost', text: 'Your own hundred watts are nearly enough again.' }] },
    ],
    sources: [
      { title: 'Shivering thermogenesis in humans: Origin, contribution and metabolic requirement', by: 'F. Haman, D. P. Blondin', year: 2017, url: 'https://doi.org/10.1080/23328940.2017.1328999' },
      { title: 'Skin temperature: its role in thermoregulation', by: 'A. A. Romanovsky', year: 2014, url: 'https://doi.org/10.1111/apha.12231' },
      { title: 'Measurement and prediction of peak shivering intensity in humans', by: 'D. A. Eyolfson et al.', year: 2001, url: 'https://doi.org/10.1007/s004210000329' },
      { title: 'Anatomy and Physiology 2e, section 24.6: Energy and Heat Balance', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/24-6-energy-and-heat-balance' },
    ],
  },
  {
    slug: 'what-goes-wrong-in-diabetes',
    q: 'What goes wrong in diabetes?',
    path: ['homeostasis', 'digestion', 'cells'],
    answer: 'Sugar stays in the blood instead of going into the cells. Insulin is the signal that lets muscle and fat cells take sugar in. In type 1 diabetes the body no longer makes it. In type 2 the cells respond weakly to it, and in time the pancreas cannot keep up.',
    steps: [
      { title: 'Sugar on the road', text: 'White balls are sugar, carried by the blood to every cell. In a healthy body the level stays between about four and seven millimoles per litre. That is only about a teaspoon of sugar in all your blood.', view: 'sugar', set: { mode: 'sugar', body: 'healthy' }, hold: 10, memos: [{ at: 'blood', title: 'Sugar in the blood', text: 'Fuel for brain and muscles, topped up by the liver.' }] },
      { title: 'After a meal', text: 'Sugar pours in from the gut. The pancreas measures the rise and releases insulin, the violet capsules. Within an hour or two the level is back to normal.', view: 'pancreas', act: 'meal', hold: 14, memos: [{ at: 'pancreas', title: 'The sensor', text: 'Beta cells release insulin when sugar rises.' }, { at: 'gut', text: 'Bread, fruit and rice all arrive as sugar.' }] },
      { title: 'Insulin opens doors', text: 'Sugar cannot slip through a cell’s skin. It needs doors. When insulin docks on a muscle or fat cell, the cell moves many more doors to its surface and the sugar flows in.', view: 'doors', act: 'meal', hold: 14, memos: [{ at: 'key', title: 'Insulin docked', text: 'It does not go in. It gives a signal at the lock.' }] },
      { title: 'Type 1: no insulin', text: 'In type 1 diabetes the immune system has destroyed the beta cells. The doors stay almost shut, so sugar piles up in the blood while the cells go hungry. Nobody caused this by eating sweets.', view: 'sugar', set: { body: 'type1' }, act: 'meal', hold: 15, memos: [{ at: 'pancreas', title: 'Silent', text: 'The grey spots no longer make insulin.' }, { at: 'blood', title: 'Crowded', text: 'Four times as much sugar as normal.' }] },
      { title: 'Insulin from outside', text: 'People with type 1 replace the missing insulin with a pen or a pump, every day for life. It works: the doors open and the level falls. The hard part is matching the dose to food and movement.', view: 'doors', act: 'dose', hold: 16, memos: [{ at: 'key', title: 'Injected insulin', text: 'It does the same job as the body’s own.' }] },
      { title: 'Type 2: a weak answer', text: 'In type 2 there is insulin, but the cells respond weakly to it. The level climbs higher and falls slowly. Over years, high sugar harms blood vessels, eyes, kidneys and nerves. Treatment helps a great deal, and so does movement.', view: 'sugar', set: { body: 'type2' }, act: 'meal', hold: 17, memos: [{ at: 'cell', title: 'Working muscle helps', text: 'When it moves, a muscle opens doors even without insulin.' }] },
    ],
    sources: [
      { title: 'Pathophysiology of diabetes: An overview', by: 'M. Z. Banday, A. S. Sameer, S. Nissar', year: 2020, url: 'https://doi.org/10.4103/ajm.ajm_53_20' },
      { title: 'Insulin signalling and GLUT4 trafficking in insulin resistance', by: 'J. van Gerwen, A. S. Shun-Shion, D. J. Fazakerley', year: 2023, url: 'https://doi.org/10.1042/BST20221066' },
      { title: 'Exercise, GLUT4, and Skeletal Muscle Glucose Uptake', by: 'E. A. Richter, M. Hargreaves', year: 2013, url: 'https://doi.org/10.1152/physrev.00038.2012' },
      { title: 'Anatomy and Physiology 2e, section 17.9: The Endocrine Pancreas', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/17-9-the-endocrine-pancreas' },
    ],
  },
];
