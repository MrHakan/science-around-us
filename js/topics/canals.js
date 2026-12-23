export default {
  id: 'canals',
  title: 'Locks and narrow waters',
  field: 'physics',
  simple: [
    'A lock is a chamber with gates at both ends. Let water in from above, and the ship inside goes up. Let it out below, and the ship goes down.',
    'No pump is needed. Water runs downhill through a valve until both sides are level. But each lift uses up water from the top.',
    'In a narrow canal the water has little room to get past a ship. It runs faster, its pressure drops, and the ship is pulled down and towards the bank.',
  ],
  sections: [
    {
      title: 'Stairs made of water',
      body: [
        '<p>Ships cannot sail uphill, but they can float up. A <span class="term" data-def="A chamber with watertight gates at both ends, in which a ship is lifted or lowered by letting water in or out.">lock</span> is a long chamber between low and high water. The ship floats in, and the gate shuts behind her. A valve opens, and water from the higher side runs in. When it stands as high as on the far side, the front gate opens and the ship sails on.</p>',
        '<p>The big gates are never forced open. As long as the water is higher on one side, its pressure holds them shut with several thousand tonnes. Only when both sides are level do they swing freely.</p>',
        '<p>The Panama Canal has three such steps at each end. Together they lift ships 26 metres, up to a lake among the hills. The first ships went through in 1914, and the old locks still work in the same way.</p>',
      ].join(''),
    },
    {
      title: 'What a lift costs',
      body: [
        '<p>The water does the lifting, and it is not pumped back. For each ship, one chamber full of lake water runs down the steps and ends in the sea. It makes no difference whether the ship is loaded or empty. She has already pushed aside as much water as she weighs, so the level in the chamber rises just the same.</p>',
        '<p>One trip through the old Panama locks uses about 200 million litres of fresh water. In dry years the lake sinks, and fewer ships can pass. The new locks of 2016 therefore have <span class="term" data-def="Shallow pools beside a lock that take in part of its water when it is emptied and give it back when it is filled again.">water-saving basins</span> beside each chamber. With three basins, three fifths of the water can be used again.</p>',
      ].join(''),
    },
    {
      title: 'When water has no room',
      body: [
        '<p>A moving ship pushes water out of the way, and that water has to run back past the hull. On the open sea there is room enough. In a canal it has to squeeze through between hull, bottom and banks, so it runs faster. Fast water has less pressure than slow water. You can see it: the water level beside the ship sinks.</p>',
        '<p>The ship sinks with it. Seafarers call this <span class="term" data-def="The way a moving ship sits deeper in shallow or narrow water, because the water beside and under her runs faster.">squat</span>. A big ship can sit a metre or more deeper than at rest. Squat grows with the square of the speed: at half the speed, only a quarter is left. That is why ships go slowly in shallow water.</p>',
      ].join(''),
    },
    {
      title: 'The pull of the bank',
      body: [
        '<p>If the ship comes close to one bank, the water on that side has the least room. It runs fastest there, and the ship is pulled over. This pull, <span class="term" data-def="The pull towards the nearer bank that a ship feels when she passes it closely, because the water runs faster there.">bank suction</span>, acts mostly at the stern. At the bow, water piles up and pushes it off. So the ship turns her nose away from the bank, and may shoot across to the other side.</p>',
        '<p>In March 2021 the Ever Given ran aground in the Suez Canal, 400 metres of ship in a canal 313 metres wide. Strong wind, high speed and the pull of the bank all played a part. The canal was blocked for six days.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Water runs through an open valve at about √(2<i>gh</i>), where <i>h</i> is the difference in level. In the lab, two old Panama chambers (33.5 m by 305 m) even out in about 8 minutes. One step of 8.7 m takes 89,000 m³.</p>',
        '<p>With <i>n</i> basins as large as the chamber, the share of water that can be used again is <i>n</i>/(<i>n</i> + 2): one third with one basin, a half with two, 60 percent with three.</p>',
        '<p>For the flow past a ship, the lab uses two old laws. The same water must pass every cross-section (continuity), and where it speeds up, its level drops by (<i>u</i>² − <i>v</i>²)/2<i>g</i> (Bernoulli). For squat it uses a formula by C. B. Barrass, found from more than 600 measurements: <i>K</i> · <i>C</i><sub>b</sub> · <i>V</i>²/100, in metres, with the speed <i>V</i> in knots. <i>K</i> is 1 in open shallow water and up to 2 in a tight canal. <i>C</i><sub>b</sub> says how box-shaped the hull is; we take 0.7. For the Ever Given at 8.6 knots this gives 0.8 m, and at 12 knots 1.6 m.</p>',
      ].join(''),
    },
    {
      title: 'What the investigation found', deeper: true,
      body: [
        '<p>Panama, whose flag the ship flew, published its report in 2023. It calls the direct cause a loss of control over the ship. As factors it lists the strength and the changes of the wind, squat, bank suction and the push at the bow, and hard rudder orders instead of a course to steer. The ship went faster than the 8.64 knots allowed. Two tugs should have gone with her, but none did. The two pilots spoke Arabic with each other, which the crew did not understand. Ship and engine were in order.</p>',
        '<p>Some things stay open. The report does not say how much of the turn came from the wind and how much from the bank. It says that others also went faster than allowed. And it was written for safety, not to say who has to pay.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Stairs of water” the steps are drawn about seven times too high, or you would hardly see them. Time runs sixty times faster while a chamber fills. In “Saving water” the basins are drawn narrower than they are, and the lock has the size of the new Panama locks.</p>',
        '<p>In the canal, each side has to let through its own share of the water. Real water also slips under the keel to the other side, so the true difference between the two sides is smaller. For the pull we therefore use a curve fitted to published runs on a ship simulator, enlarged for this ship. The distance at which it acts from the middle is our choice.</p>',
        '<p>The button “23 March 2021” follows the headings from the ship’s recorder. What lies between them, and the position from side to side, is drawn by us. The lab does not work out how the wind turned the ship.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Small canal locks for houseboats work in the same way. You turn the valves by hand.',
    'Two lorries that pass each other closely on a motorway are pulled together, because the air rushes through the gap.',
    'Blow between two hanging sheets of paper. They do not fly apart: they move together.',
    'Water in a hose held up at both ends stands equally high on both sides, like in two chambers with an open valve.',
  ],
  misconception: {
    wrong: 'Strong pumps press the water into a lock, and a heavy ship needs more of it.',
    right: 'Water only runs downhill through a valve. A floating ship has already pushed aside her own weight in water, so each step takes the same amount for a full ship and an empty one.',
  },
  relation: {
    formula: '<i>A</i><sub>1</sub><i>v</i><sub>1</sub> = <i>A</i><sub>2</sub><i>v</i><sub>2</sub> &nbsp;·&nbsp; <i>p</i> + ½<i>ρv</i>² + <i>ρgh</i> = constant',
    meaning: 'Where the way for the water gets narrower (A), its speed v goes up. Where the speed goes up, pressure p or level h must go down. ρ is the density of water, g the pull of gravity.',
  },
  tryThis: [
    'Press “Lift the ship”. Watch the bubbles in the pipe under the floor and the blue line below: the ship climbs in three steps.',
    'Set Valves open to 30 % and lift the ship again. She reaches the same height, but each step takes more than three times as long.',
    'Choose “Saving water” and press “Empty and fill the lock”. Then set Basins beside the lock to 0 and compare the bars below.',
    'Choose “Suez cut across” and move Speed through the water from 6 to 12 knots. Her squat, how much deeper she sits, grows to four times as much.',
    'Choose “Suez from above”, set Distance from the middle to 50 m and the speed to 12 knots, and press “Let go of the wheel”. The bow turns away from the near bank.',
  ],
  predict: {
    question: 'The ship sails too close to the bank on her right, and nobody holds the wheel. Which way will her bow turn?',
    options: [
      'To the right, into the near bank',
      'To the left, away from the near bank',
      'It keeps straight on',
    ],
    answer: 1,
    check: 'Choose “Suez from above”, set Distance from the middle to 50 m and Speed to 12 knots. Press “Let go of the wheel”.',
    explain: 'Fast water beside the hull pulls the ship towards the near bank, but mostly at the stern. At the bow, water piles up and pushes it off. So she turns away and runs across to the far bank.',
  },
  quiz: [
    {
      q: 'An empty ship and a fully loaded one of the same size go up through a lock. Which one needs more water for the step?',
      options: [
        'The loaded one, because it is heavier',
        'The empty one, because it floats higher',
        'Both need the same',
      ],
      answer: 2,
      why: 'What counts is the size of the chamber and the height of the step. The ship floats and rises with the level, whatever she weighs.',
    },
    {
      q: 'A captain halves the speed in a shallow canal. The ship had sunk by one metre. By how much does she sink now?',
      options: [
        'About a quarter of a metre',
        'About half a metre',
        'Still one metre',
      ],
      answer: 0,
      why: 'Squat grows with the square of the speed. Half the speed gives half of a half: a quarter. Slowing down is the best cure.',
    },
    {
      q: 'Why can a lock gate not be opened while the water is higher on one side?',
      options: [
        'The motor would get wet',
        'The higher water presses the gate shut',
        'The ship would tip over',
      ],
      answer: 1,
      why: 'Water pressure grows with depth. The higher side pushes harder, all over the gate. When both sides are level, the pushes cancel out and it moves easily.',
    },
  ],
  sources: [
    { title: 'Design of the filling and emptying system of the new Panama Canal locks', by: 'L. E. Calvo Gobbetti', year: 2013, url: 'https://doi.org/10.1080/23249676.2013.827899' },
    { title: 'Panama Canal Expands to Meet Demand', by: 'ASME', url: 'https://asme.org/topics-resources/content/panama-canal-expands-to-meet-demand' },
    { title: 'Marine Safety Investigation Report R-026-2021: M/V Ever Given', by: 'Panama Maritime Authority', year: 2023, url: 'https://gcaptain.com/wp-content/uploads/2023/07/Final-Investigation-Report-Ever-Given-23-March-2021.pdf' },
    { title: 'Ankudinov Ship Squat Predictions, Part II: Laboratory and Field Comparisons and Validations', by: 'M. J. Briggs', year: 2009, url: 'https://archive.org/details/DTIC_ADA508447' },
    { title: 'The Simulation of Sloped Bank Effect Influence on Container Ship Trajectory', by: 'M. Barić et al.', year: 2021, url: 'https://doi.org/10.3390/jmse9111283' },
  ],
};
