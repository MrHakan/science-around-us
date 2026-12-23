export default {
  id: 'heat',
  title: 'How heat moves',
  field: 'physics',
  simple: [
    'Heat is energy flowing from a warmer object to a cooler one until both reach the same temperature.',
    'It travels in three ways: by direct touch, by moving air or water, and as invisible light.',
    'Metals pull heat out of your skin fast, which is why a metal spoon feels colder than a wooden one.',
  ],
  sections: [
    {
      title: 'Heat always flows from warm to cool',
      body: [
        '<p>Leave a mug of hot tea on the table and it cools down. Leave a cold drink beside it and it warms up. Both end up at room temperature.</p>',
        '<p><span class="term" data-def="A measure of how fast, on average, the particles in something are moving.">Temperature</span> measures how fast the particles inside something are jiggling. <span class="term" data-def="Thermal energy flowing from a warmer place to a cooler one because of a temperature difference.">Heat</span> is energy on the move because one place is warmer than another. Left alone, heat always flows from hot to cold, never the other way round.</p>',
        '<p>Different materials also take different amounts of energy to warm up. Water has a very high <span class="term" data-def="The energy needed to raise the temperature of one kilogram of a substance by one degree Celsius.">specific heat</span>, about 4 184 joules per kilogram per degree. Because the sea warms and cools slowly, coastal towns have milder summers and winters than places far inland.</p>',
      ].join(''),
    },
    {
      title: 'Three ways heat travels',
      body: [
        '<p>Put a metal spoon in hot soup and the handle soon warms up. Fast particles at the hot end bump into their neighbours, passing energy down the spoon. This is <span class="term" data-def="Heat moving through a material by direct contact as particles knock into their neighbours.">conduction</span>. Metals conduct well: copper conducts thousands of times better than wood, and over ten thousand times better than still air.</p>',
        '<p>Hold your hand above a warm radiator and you feel rising warm air. When air or water warms, it expands, becomes less dense and rises while cooler fluid sinks to replace it. This circulating flow is <span class="term" data-def="Heat carried along by a moving liquid or gas as warmer fluid rises and cooler fluid sinks.">convection</span>. It drives boiling pots, home radiators and cool sea breezes.</p>',
        '<p>Now step into winter sunlight. Space between the Sun and Earth is empty, so conduction and convection cannot cross it. Instead, energy arrives as <span class="term" data-def="Energy carried by light, often invisible infrared, that needs no air or material to cross.">radiation</span> — visible light plus invisible infrared light. Every warm object gives off infrared, and hotter objects radiate much more.</p>',
      ].join(''),
    },
    {
      title: 'Why metal feels colder than wood',
      body: [
        '<p>Touch a metal spoon and a wooden spoon sitting in the same room. Both are at the exact same room temperature, around 20 °C. Yet the metal feels much colder.</p>',
        '<p>Your skin sits near 33 °C, so heat leaves your fingers whenever you touch either spoon. Wood conducts heat poorly, so the thin surface layer of wood warms up quickly to near 30 °C. Heat flow slows to a trickle and the wood feels mild.</p>',
        '<p>Copper or steel pulls heat away from the surface faster than your skin can supply it. Your skin surface drops straight toward 20 °C, and your nerves read that rapid heat loss as cold. At 60 °C the same rule flips: metal pours heat into your skin fast and burns, while wood feels far gentler.</p>',
        '<p>Good insulators work by trapping pockets of still air, which conducts very poorly. Wool jumpers, down jackets, polystyrene foam and double-glazed windows all rely on trapped air. A vacuum flask goes further: empty space between its glass walls stops conduction and convection, while silvered surfaces reflect radiation back.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Until the mid-1800s, many scientists imagined heat as an invisible weightless fluid called caloric that flowed into warm objects. In 1798, Benjamin Thompson noticed that boring out brass cannon barrels produced endless heat as long as horses kept turning the drill, showing that motion itself could generate heat.</p>',
        '<p>In the 1840s, James Prescott Joule measured the exact link between mechanical work and temperature rise by churning water with falling weights. Soon after, physicists showed that heat is the random motion of particles, and Josef Stefan and Ludwig Boltzmann found that radiated power rises as the fourth power of absolute temperature.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Touch test.</strong> The lab computes real heat flow in a flat cut through a fingertip and a block, in real time. Real fingers have blood flowing right under the skin and trap a little air and moisture at the contact, which softens the difference between materials.</p>',
        '<p><strong>Thermos.</strong> The tea has one single temperature, and the losses come from standard formulas for a half-litre flask. The gap and the molecules in it are drawn much larger than they are.</p>',
        '<p><strong>Wind.</strong> The air flows around the body like an ideal fluid with a few eddies behind it, in slow motion. The warm layer is really only millimetres thick. “Feels like” uses the official wind-chill formula, which is meant for temperatures up to 10 °C and winds above about 5 km/h.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A tile bathroom floor feels chilly under bare feet while a cotton bathmat beside it feels warm, even at the same room temperature.',
    'A down jacket keeps you warm not by making heat, but by trapping still air that slows conduction and convection.',
    'A wooden bench in a hot sauna feels comfortable to sit on, while a metal nail in the same bench would burn.',
    'You feel warmth on your face from a campfire across a yard even when the air around you is chilly — that is infrared radiation.',
  ],
  misconception: {
    wrong: 'Metal objects in a room are colder than wooden ones, or cold flows out of them into your hand.',
    right: 'Both are at the same room temperature. Heat always flows from warmer to cooler; metal pulls heat out of your skin much faster than wood does.',
  },
  relation: {
    formula: '<i>Q</i> = <i>m</i><i>c</i>Δ<i>T</i>',
    meaning: 'The heat energy Q needed to warm a mass m by a temperature change ΔT depends on its specific heat c. At a touch boundary, contact temperature is set by each side’s thermal effusivity e = √(kρc).',
  },
  tryThis: [
    'In “Touch test”, press “Touch both”. The skin on wood stays near 30 °C, while the skin on steel drops to about 21 °C.',
    'Slide “Temperature of both blocks” up to 60 °C and touch again. Now steel burns at about 57 °C, while the skin on wood only reaches about 40 °C.',
    'Set the temperature to 33 °C, the same as your skin. No heat flows, and wood and steel feel alike.',
    'Switch “Show” to “Thermos” and turn off “Vacuum between the walls”. The flask then cools to about 50 °C in three hours, instead of 83 °C.',
    'Switch to “Wind” and raise “Wind” to 30 km/h. The warm layer is swept away and the bare cheek cools by about ten degrees, but the thermometer does not move.',
  ],
  predict: {
    question: 'A wooden block and a steel block are both at 20 °C. You touch each one. What will the lab show at your skin?',
    options: [
      'Cold flows out of the steel into your skin',
      'Heat leaves your skin much faster into the steel',
      'Both pull heat from your skin at the same rate',
    ],
    answer: 1,
    check: 'Press “Touch both” in “Touch test”. Watch the red dots and compare the two numbers next to “Heat flow”.',
    explain: 'The red dots always leave your finger: heat flows from warm to cool, and no “cold” flows in. Steel takes heat nearly four times as fast, so your skin there drops to about 21 °C. On wood it stays near 30 °C.',
  },
  quiz: [
    {
      q: 'You stand near a campfire on a cold night. Your face feels hot, though the air around you is chilly. How does the heat reach you?',
      options: [
        'By convection, carried by warm air',
        'By radiation, as invisible infrared light',
        'By conduction, through the ground',
      ],
      answer: 1,
      why: 'Hot air from a fire mostly rises upward rather than drifting toward you. The warmth on your face arrives as infrared radiation, which needs no air to carry it, like sunlight crossing empty space.',
    },
    {
      q: 'A down jacket keeps you warm on a winter walk. How does it do that?',
      options: [
        'Its feathers give off a little heat of their own',
        'It stops the cold from getting into your body',
        'It traps still air that slows heat leaving your body',
      ],
      answer: 2,
      why: 'A jacket makes no heat. Still air trapped between the feathers conducts heat very poorly, so your body’s own heat leaves much more slowly. There is no “cold” to keep out, only heat to keep in.',
    },
    {
      q: 'Coastal towns often have milder summers and winters than towns far inland. Why?',
      options: [
        'The sea warms and cools slowly, evening out the temperature',
        'Towns by the sea get less sunshine because of clouds',
        'Salty sea air holds heat better than dry inland air',
      ],
      answer: 0,
      why: 'Water has a very high specific heat: it takes a lot of energy to warm up or cool down. So the sea stays fairly cool in summer and mild in winter, and so does the air near the coast.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 1.6: Mechanisms of Heat Transfer', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer' },
    { title: 'University Physics Volume 2, section 1.4: Heat Transfer, Specific Heat, and Calorimetry', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry' },
    { title: 'Understanding Wind Chill', by: 'US National Weather Service', url: 'https://www.weather.gov/safety/cold-wind-chill-chart' },
    { title: 'NASA Earth Observatory — Climate and Earth’s Energy Budget', url: 'https://earthobservatory.nasa.gov/features/EnergyBalance' },
  ],
};
