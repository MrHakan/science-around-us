export default {
  id: 'phase-changes',
  title: 'Melting, boiling and evaporating',
  field: 'physics',
  simple: [
    'To melt ice or boil water you must pay with extra energy, although the temperature does not rise at all while it happens.',
    'That energy pulls the molecules apart. When steam turns back into water, every bit of it comes out again.',
    'Water can also turn into vapour without boiling. The fastest molecules leave first, and what stays behind gets cooler.',
  ],
  sections: [
    {
      title: 'Energy that does not show on the thermometer',
      body: [
        '<p>Put a pan of ice on the stove and watch a thermometer. The ice warms up to 0 °C. Then something odd happens. The flame keeps burning, but the temperature stands still until the last piece of ice has melted.</p>',
        '<p>Where does the energy go? In ice, every water molecule is held in place by its neighbours. Melting means breaking those rows apart. The energy does that job, so nothing is left over to make the molecules faster. And faster molecules are what a thermometer shows.</p>',
        '<p>This hidden dose is called <span class="term" data-def="The energy a substance takes in or gives out while it changes state, without any change of temperature.">latent heat</span>. “Latent” is an old word for hidden. Melting ice takes about as much energy as heating the same water from 0 °C to 80 °C afterwards. That is why ice cubes keep a drink cold for so long.</p>',
      ].join(''),
    },
    {
      title: 'Boiling is a tug of war with the air',
      body: [
        '<p>A liquid boils when bubbles of its own vapour can grow inside it. The air above the pot presses on the water and tries to squash every bubble. The vapour inside pushes back. The hotter the water, the harder it pushes.</p>',
        '<p>At 100 °C the vapour pushes just as hard as the air at sea level. Now bubbles can grow, and the water boils. So 100 °C is not a magic number of water alone. It depends on the <span class="term" data-def="How hard a gas or liquid pushes on each patch of a surface. The air at sea level pushes with about 100 kilopascals.">pressure</span> above it. On a high mountain, water boils at 70 or 80 °C. In a pressure cooker it boils at about 120 °C.</p>',
        '<p>Boiling water away takes a huge amount of energy, about five times as much as heating it from ice-cold to 100 °C. This is also why steam burns are so bad. When steam touches your skin it turns back into water, and it hands over all of that energy at once.</p>',
      ].join(''),
    },
    {
      title: 'Drying without boiling',
      body: [
        '<p>Wet hair dries at room temperature, and so does a puddle. Water does not need to boil to turn into vapour. In any drop some molecules are slow and some are fast. Now and then a very fast one at the surface breaks free. This is <span class="term" data-def="Turning from liquid into vapour at the surface, at any temperature, without boiling.">evaporation</span>.</p>',
        '<p>Because the fastest ones leave, the average of the rest goes down. The drop gets cooler and takes heat from whatever it touches. Your body uses this trick when you sweat. Dogs use it when they pant, and a clay water jar uses it to keep its water cool.</p>',
        '<p>It also works backwards. Molecules from damp air land on a cold window or a cold bottle and stay there as drops. This is <span class="term" data-def="Turning from vapour back into liquid. It gives out the same energy that evaporation took in.">condensation</span>, and it warms the surface a little.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 1760 the Scottish doctor and chemist Joseph Black noticed how slowly snow melts in spring. If melting needed only a tiny push of heat, he argued, all the snow would turn to water at once on the first mild day, and terrible floods would follow every winter.</p>',
        '<p>So he measured. He hung up a flask of ice and a flask of ice-cold water in the same warm room and compared how long each took to warm up. The ice needed many times longer. The missing heat had gone into melting. Black taught this to his students in Glasgow. His friend James Watt, who repaired instruments there, met the same puzzle in steam, and it helped him to build a better steam engine.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The burner in “Ice to steam” passes all its energy to the water. On a real gas flame more than half is lost to the kitchen. The energies themselves are the measured values for 200 grams of water.</p>',
        '<p>The magnifier is flat and shows only 85 molecules. The sweat drop has 190 of them, while a real drop has far more than a billion billion. The figure for cooling by sweat holds for skin and air that are both at 35 °C, with the air drifting past at about 0.3 metres a second. In still air it is about a third lower.</p>',
        '<p>The cooking times follow a common rule for how chemical changes speed up with heat, set so that potatoes need twenty minutes at 100 °C. The time a drop lasts on the hot pan is a smooth curve drawn through typical measurements. The switch from hissing to floating can lie anywhere between about 150 and 300 °C, depending on the metal, its roughness and how the drop lands.</p>',
        '<p>The steam cushion and the popcorn’s water are drawn much bigger than they are. The bursting pressure of the hull differs from kernel to kernel. The lab uses one typical value.</p>',
      ].join(''),
    },
    {
      title: 'The numbers behind it', deeper: true,
      body: [
        '<p>For one kilogram of water: warming ice by one degree takes 2.1 kJ, melting takes 334 kJ, warming water by one degree takes 4.18 kJ, and boiling it away takes 2257 kJ. At skin temperature evaporation costs a little more, about 2430 kJ. A person who sweats one litre in an hour, all of which dries, therefore loses heat at a rate of 2 430 000 J ÷ 3600 s ≈ 675 W. That is as much as a small electric heater gives out.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'You shiver when you step out of the shower, because the water on your skin evaporates.',
    'A cold bottle gets wet on the outside: vapour from the air condenses on it.',
    'Blowing on hot soup drives the vapour away, so more of it can evaporate and cool the soup.',
    'Orchard farmers spray blossoms with water on frosty nights. As the water freezes it gives out heat and protects the buds.',
  ],
  misconception: {
    wrong: 'If you turn up the stove, boiling water gets hotter and the food is done sooner.',
    right: 'Boiling water in an open pot stays at about 100 °C. A bigger flame only turns it into steam faster. A lid and a small flame do the same job.',
  },
  relation: {
    formula: '<i>Q</i> = <i>m</i> <i>L</i>',
    meaning: 'The energy Q needed to change the state of a mass m is the mass times its latent heat L. For melting ice L is 334 kJ per kg, for boiling water 2257 kJ per kg.',
  },
  tryThis: [
    'Choose “Ice to steam” and press “Start again”. Watch the two flat parts of the curve, where the temperature stands still while energy pours in.',
    'Choose “Sweat” and move “Humidity of the air” from 0 to 100 %. The cooling drops from 464 W for each square metre to nothing.',
    'In “Pressure cooker”, set “Extra pressure in the cooker” to 0. Both pots now boil at 100 °C, and the potatoes are done at the same time.',
    'In “Hot pan”, press “Drip fresh drops” at 150 °C and again at 250 °C. The hotter pan keeps its drops far longer.',
    'In “Popcorn”, switch on “Crack in the hull” and raise the temperature to 200 °C. The steam leaks out and nothing pops.',
  ],
  predict: {
    question: 'A pan is at 150 °C, and water drops on it vanish in about a second. You heat it to 250 °C and drip again. What happens?',
    options: [
      'They vanish even faster',
      'They last much longer',
      'They last about as long as before',
    ],
    answer: 1,
    check: 'Choose “Hot pan”, set “Pan temperature” to 150 °C, then to 250 °C, and press “Drip fresh drops” each time.',
    explain: 'On the very hot pan each drop floats on a thin layer of its own steam. Steam passes heat on badly, so the drop survives for about a minute instead of a second.',
  },
  quiz: [
    {
      q: 'A glass holds water with ice cubes in it. You put it in the sun. What happens to the temperature while the ice melts?',
      options: [
        'It climbs steadily to the temperature of the air',
        'It drops below 0 °C because the ice gives off cold',
        'It stays close to 0 °C until the ice has gone',
      ],
      answer: 2,
      why: 'The energy from the sun goes into breaking up the ice. Only when the ice has gone can it make the water warmer.',
    },
    {
      q: 'Why does a burn from steam at 100 °C hurt more than one from water at 100 °C?',
      options: [
        'Steam gives out extra energy when it turns to water on the skin',
        'Steam is always much hotter than the water it came from',
        'Steam pushes its way deep into the skin like a needle',
      ],
      answer: 0,
      why: 'Each gram of steam hands over about 2257 joules as it condenses. That is more than five times what a gram of water gives when it cools from 100 °C to 0 °C.',
    },
    {
      q: 'Why does sweat cool you so badly on a hot, damp day?',
      options: [
        'Damp air makes your body produce less sweat',
        'Almost as many water molecules return to the skin as leave it',
        'The sweat freezes less easily in damp air',
      ],
      answer: 1,
      why: 'Only sweat that evaporates takes heat away. In damp air molecules come back nearly as fast as they leave, so the sweat stays on you or drips off.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 10.3 — Phase Transitions', url: 'https://openstax.org/books/chemistry-2e/pages/10-3-phase-transitions' },
    { title: 'University Physics Vol. 2, section 1.5 — Phase Changes', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-5-phase-changes' },
    { title: 'Leidenfrost droplet trampolining (Nature Communications, 2021)', url: 'https://doi.org/10.1038/s41467-021-21981-z' },
    { title: 'Popcorn: critical temperature, jump and sound (Journal of the Royal Society Interface, 2015)', url: 'https://doi.org/10.1098/rsif.2014.1247' },
    { title: 'Induction Cooking Technology Design and Assessment (ACEEE Summer Study, 2014)', url: 'https://www.aceee.org/files/proceedings/2014/data/papers/9-702.pdf' },
  ],
};
