export default {
  id: 'reaction-rates',
  title: 'Reaction rates and catalysts',
  field: 'chemistry',
  simple: [
    'Molecules react only when they collide hard enough and at the right angle to break old bonds.',
    'Warming a mixture, packing more molecules in or grinding a solid into powder makes successful collisions happen more often.',
    'A catalyst speeds up a reaction by lowering the energy needed to react, without being used up itself.',
  ],
  sections: [
    {
      title: 'Fast sparks and slow changes',
      body: [
        '<p>Paper and oxygen sit side by side in a room for years without catching fire. Add one spark, and they turn into ash and smoke in seconds.</p>',
        '<p>Even diamond is slightly less stable than pencil graphite at room pressure. Yet diamond rearranges so slowly that no diamond turns to dust in a human lifetime.</p>',
        '<p>What decides whether a reaction takes seconds or centuries? The answer lies in what happens when single molecules crash into one another.</p>',
      ].join(''),
    },
    {
      title: 'Collisions and the energy hill',
      body: [
        '<p>According to <span class="term" data-def="The idea that molecules react only when they bump into each other with enough energy and at the right angle.">collision theory</span>, molecules can react only when they collide. Most collisions are too gentle, so the molecules bounce off unchanged.</p>',
        '<p>For a collision to rearrange atoms, the molecules must hit at the right angle and with at least a minimum energy. That minimum is the <span class="term" data-def="The minimum collision energy needed to stretch and break old bonds so a reaction can start.">activation energy</span>.</p>',
        '<p>Picture activation energy as a hill between reactants and products. Even if the product valley sits much lower, molecules still need enough energy to climb the ridge first. Only the fastest, hardest collisions clear the hill.</p>',
      ].join(''),
    },
    {
      title: 'Three ways to speed a reaction up',
      body: [
        '<p>Three everyday levers change how often collisions clear the hill:</p>',
        '<ul> <li><strong>Temperature</strong> — Molecules in any gas or liquid move at a spread of speeds. Warming a mixture pushes far more molecules above the activation energy. A 10 °C rise roughly doubles the rate of many room-temperature reactions, which is why a fridge slows food spoilage while a hot oven cooks food in minutes.</li> <li><strong>Concentration</strong> — Packing more reactant molecules into the same space increases how often they bump into one another. Raising the <span class="term" data-def="How many molecules of a substance are packed into a given volume.">concentration</span> raises the reaction rate in step.</li> <li><strong>Surface area</strong> — A solid can react only where its outside meets a liquid or gas. Crushing a lump into fine powder exposes far more atoms at once: a wood log smoulders slowly, whereas fine sawdust suspended in air can ignite all at once.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Catalysts: a lower path through the hill',
      body: [
        '<p>Heating a mixture is not always safe or practical. Living cells would cook long before their chemistry ran fast enough on its own.</p>',
        '<p>Instead, both industry and living things rely on a <span class="term" data-def="A substance that speeds up a reaction by offering a route with a lower activation energy, without being used up.">catalyst</span>. A catalyst provides an alternative sequence of steps with a lower activation energy, so a much larger share of ordinary collisions succeed at the same temperature.</p>',
        '<p>Crucially, a catalyst is not used up. It helps reactants become products and comes out ready for the next pair.</p>',
        '<p>Platinum, palladium and rhodium coatings inside a car’s catalytic converter turn toxic exhaust gases into nitrogen, water and carbon dioxide. Iron catalyses ammonia production in fertiliser plants. Inside every cell, protein <span class="term" data-def="A protein catalyst that speeds up a specific chemical reaction inside a living cell.">enzymes</span> run thousands of reactions at body temperature.</p>',
      ].join(''),
    },
    {
      title: 'The speed curve and how we found out', deeper: true,
      body: [
        '<p>The study of reaction speed is called <span class="term" data-def="The branch of chemistry that studies how fast reactions run and what controls their speed.">chemical kinetics</span>. In the 1860s and 1870s, James Clerk Maxwell and Ludwig Boltzmann calculated the exact spread of molecular speeds in a gas from mechanics and probability — the <span class="term" data-def="The curve showing how molecular speeds are spread out at a given temperature, with a high-speed tail above the activation energy.">Maxwell–Boltzmann distribution</span>. Warming shifts and flattens that curve, expanding the high-speed tail above <em>E</em><sub>a</sub>.</p>',
        '<p>In 1889, Svante Arrhenius compared measurements of how fast cane sugar breaks down at different temperatures and showed that the rate constant follows an exponential law, <em>k</em> = <em>A</em><em>e</em><sup>−<em>E</em><sub>a</sub>/<em>RT</em></sup>. Today, ultrafast laser spectroscopy watches individual bonds stretch and snap over femtoseconds (10<sup>−15</sup> s), directly observing the brief transition state at the top of the energy hill.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The molecules in the box are plain balls, so only the force of a hit counts. Real molecules must also meet the right way round. The energy hill is scaled down to 11 kilojoules per mole, compared with about 50 to 100 for many reactions at room temperature. That way a small box reacts in seconds instead of hours.</p><p>The germs follow one rule for growth against temperature, measured on real bacteria, with one typical germ. Real milk holds many kinds, and crowded germs stop growing. The converter shows only carbon monoxide and nitrogen monoxide. Real exhaust also carries unburnt petrol, oxygen, water and a lot of nitrogen, and the change does not happen in such neat groups of four.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Food lasts days longer in a 4 °C fridge than on a 22 °C kitchen counter because far fewer collisions clear the spoilage barrier.',
    'Kindling catches fire faster than a thick log of the same wood because far more of its surface touches oxygen.',
    'A car’s catalytic converter uses a thin layer of precious metals to clear exhaust pollutants without being used up.',
    'Glow sticks shine brighter — and run out faster — when warmed in a mug of hot water.',
  ],
  misconception: {
    wrong: 'Warming a reaction speeds it up mainly because molecules collide much more often.',
    right: 'Collisions happen only a little more often when warmed. The huge boost happens because a much larger share of those collisions now clears the activation energy.',
  },
  relation: {
    formula: '<i>k</i> = <i>A</i> <i>e</i><sup>−<i>E</i><sub>a</sub> / <i>RT</i></sup>',
    meaning: 'The rate constant k grows exponentially as temperature T rises or activation energy E<sub>a</sub> drops. R is the gas constant (8.314 J/(mol·K)) and A captures collision frequency and orientation.',
  },
  tryThis: [
    'Switch on “Add a catalyst”. Pairs now form on the metal plate at the bottom much faster, although the temperature is the same.',
    'Let the curve run, then press “Fresh molecules” after changing one thing. The dashed line shows your last run.',
    'Drag “Temperature” down to −73 °C. The molecules still hit each other all the time, but hardly any of them join.',
    'Choose “Fridge or table” and move “Fridge temperature” from 4 to 8 °C. Read how many days the milk keeps.',
    'Choose “Catalytic converter” and drag “Converter temperature” down to 100 °C. The gases leave as they came.',
  ],
  predict: {
    question: 'You heat the box from 27 °C to 327 °C. That is twice as hot, counted from absolute zero. What happens to the share of hits hard enough to react?',
    options: [
      'It barely changes; the molecules only meet more often',
      'It roughly doubles, like the temperature',
      'It grows about nine times',
    ],
    answer: 2,
    check: 'Choose “Collisions”, drag “Temperature” from 27 °C up to 327 °C and read the share of hard hits.',
    explain: 'The share jumps from about 1.2 % to 11 %, nine times more. The molecules move only 1.4 times as fast, so they also meet only 1.4 times as often. But far more of their hits are now hard enough.',
  },
  quiz: [
    {
      q: 'Milk goes sour within a day on a warm kitchen counter but lasts many days in the fridge. Why?',
      options: [
        'The cold kills the germs that sour milk',
        'Fewer collisions clear the energy hill when cold',
        'The fridge keeps air away from the milk',
      ],
      answer: 1,
      why: 'Cold slows the spoilage reactions. Molecules move more slowly, so a much smaller share of collisions has enough energy to clear the activation energy. Most germs are slowed by the cold, not killed.',
    },
    {
      q: 'A car’s catalytic converter cleans exhaust gases for years. What happens to the precious metals inside?',
      options: [
        'They are not used up and keep helping',
        'They slowly burn away with the fuel',
        'They soak up the toxic gases and fill up',
      ],
      answer: 0,
      why: 'A catalyst offers an easier route with a lower activation energy, then comes out unchanged, ready for the next pair of molecules. It is not a filter that fills up or a fuel that burns away.',
    },
    {
      q: 'A fizzy antacid tablet fizzes away much faster in water if you crush it first. Why?',
      options: [
        'Crushing breaks its bonds and gives it a head start',
        'Crushing lets out gas trapped inside the tablet',
        'Much more of the tablet touches the water at once',
      ],
      answer: 2,
      why: 'A solid reacts only where its surface meets the liquid. Crushing it into powder exposes far more of it at once, so many more collisions happen every second.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 12.5: Collision Theory', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory' },
    { title: 'Chemistry 2e, section 12.7: Catalysis', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/12-7-catalysis' },
    { title: 'Structured Perovskite-Based Catalysts and Their Application as Three-Way Catalytic Converters—A Review', by: 'S. Keav et al.', year: 2014, url: 'https://doi.org/10.3390/catal4030226' },
    { title: 'University Physics Volume 2, section 2.4: Distribution of Molecular Speeds', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/2-4-distribution-of-molecular-speeds' },
    { title: 'Biology 2e, section 6.5: Enzymes', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/6-5-enzymes' },
  ],
};
