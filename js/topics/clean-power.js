export default {
  id: 'clean-power',
  title: 'Power from wind, water and Sun',
  field: 'earth',
  simple: [
    'Wind, falling water and sunlight carry energy past us all the time. Power stations can catch part of it.',
    'Wind and water turn a wheel, and the wheel turns a generator. Solar panels make electricity directly from light.',
    'Sun and wind do not come when we call them, so the energy has to be stored or moved to where it is needed.',
  ],
  sections: [
    {
      title: 'Catching the wind',
      body: [
        '<p>Moving air is heavier than it seems. Through the circle of a large wind turbine pass about 150 tonnes of air every second. The blades take some of its energy and the air leaves more slowly. A <span class="term" data-def="A machine that turns movement into electricity, with magnets and coils of wire.">generator</span> in the head of the tower turns the movement into electricity.</p>',
        '<p>No turbine can take all the energy. Air that has given everything would stand still and block the way for the air behind it. The best possible share is 59 percent. This is called <span class="term" data-def="The largest share of the energy of the wind that any rotor can catch: 59 percent.">Betz’s limit</span>, and good machines reach 45 to 50 percent.</p>',
        '<p>Two things matter more than anything else: the width of the rotor and the speed of the wind. Double the width, and you catch four times as much. Double the wind, and you get eight times as much.</p>',
      ].join(''),
    },
    {
      title: 'Falling water',
      body: [
        '<p>The Sun lifts water from the sea, and rain drops it on the mountains. On its way back a river can do work. A dam holds the water back, so that it stands high. Then it falls through a pipe and spins a <span class="term" data-def="A wheel with blades that is turned by moving water, steam or air.">turbine</span>.</p>',
        '<p>The power depends on how much water falls and how far. A dam can wait: the gates stay shut until electricity is needed. But a lake behind a dam also covers valleys, and it stops fish and sand on their way down the river.</p>',
      ].join(''),
    },
    {
      title: 'Sunshine at noon, lamps at night',
      body: [
        '<p>Solar panels give most at noon. People use most electricity in the evening. So a town that lives on sunshine has too much power in the middle of the day and too little after sunset.</p>',
        '<p>One answer is a battery. Another is a pair of lakes, one high and one low. Spare electricity pumps water up. When the lamps go on, the water runs down again through the same machine. This is called <span class="term" data-def="Storing electricity by pumping water up to a high lake and letting it run down through a turbine later.">pumped storage</span>. About one fifth is lost on the way there and back.</p>',
        '<p>Wind and Sun also help each other, because windy hours are often cloudy or dark ones. Long power lines help too: somewhere the wind is blowing.</p>',
      ].join(''),
    },
    {
      title: 'What is clean about it?',
      body: [
        '<p>None of these machines burns anything while it runs, so no carbon dioxide goes into the air. Making them does take steel, concrete, copper and energy. A wind turbine gives back the energy used to build it within about a year and then runs for twenty or more. Power from coal causes many times as much carbon dioxide for each lamp-hour.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People have used wind and water for more than a thousand years to grind grain. In 1888 Charles Brush built a windmill in Ohio that charged the batteries of his house. In the 1890s Poul la Cour in Denmark tested blades in a wind tunnel and found that a few fast ones beat many slow ones.</p>',
        '<p>Three people worked out the limit for wind turbines at almost the same time: Frederick Lanchester in England, Nikolai Joukowsky in Russia and Albert Betz in Germany. Betz published it in 1920, and the name stuck.</p>',
        '<p>The first pumped lakes were built in the Alps around 1900. Such lakes still hold far more energy than all the large batteries of the world together. In power, however, the batteries overtook them in 2025.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Wind turbine” treats the rotor as a flat disc in a perfectly even wind. The air behind a real rotor also spins and is full of whirls, and turbines in a wind farm stand in each other’s slow air. The electric part takes 80 percent of what theory allows; real machines come close to this only in middling winds.</p>',
        '<p>“Dam” and “Mountain lake” use fixed losses. In reality these change with the flow. In “A town for a day” demand, sunshine and wind are the same every day, and the store may charge and empty as fast as it likes. A real town is joined to a grid that covers a whole country, and nobody would cut off house after house. Winter, clouds and calm weeks are missing, and these are the hardest part.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Hold your flat hand out of a car window and tilt it: the lift you feel is what turns a wind turbine.',
    'Washing machines with a timer can run at noon, when solar power is plentiful.',
    'The dynamo on a bicycle is a small power station that runs on breakfast.',
    'A solar calculator needs so little power that a lamp is enough.',
  ],
  misconception: {
    wrong: 'With better engineering, a turbine could catch all the energy of the wind.',
    right: 'Air that has lost all its energy would stand still and block the rotor. Even a perfect turbine can take only 59 percent.',
  },
  relation: {
    formula: '<i>P</i> = ½ <i>ρ A v</i><sup>3</sup> <i>C</i> and <i>P</i> = <i>ρ g Q h η</i>',
    meaning: 'Wind: density of the air ρ, area of the circle A, wind speed v, and the share C that is caught (at most 0.59). Water: density ρ, gravity g, flow Q in cubic metres per second, height h and efficiency η.',
  },
  tryThis: [
    'In “Wind turbine”, drag “Wind” from 5 to 10 and watch the electric power grow about eight times.',
    'Drag “The blades slow the wind by” from 0 to 45. The red curve has its top at 33 percent. “Best braking” brings you back.',
    'Choose “Dam” and lower “Water in the lake”. The same flow now gives less power.',
    'Choose “Mountain lake” and press “Pump the lake full”, then “Let the water down”. Watch the yellow dots on the line.',
    'Choose “A town for a day”, set “Battery store” to 0 and press “Let a day pass”. Then find a mixture that keeps the lights on all night.',
  ],
  predict: {
    question: 'The wind grows from 5 to 10 metres per second. How much more electricity does the turbine make?',
    options: ['Twice as much', 'Four times as much', 'Eight times as much'],
    answer: 2,
    check: 'In “Wind turbine”, set “Wind” to 5 and then to 10, and read the electricity.',
    explain: 'Twice as much air arrives each second, and every kilogram of it carries four times the energy. Two times four makes eight.',
  },
  quiz: [
    {
      q: 'Why are new wind turbines so much larger than old ones?',
      options: ['Large rotors turn faster', 'A wider circle catches far more wind', 'Tall towers cast less shadow'],
      answer: 1,
      why: 'Twice the width gives four times the area. The higher tower also reaches stronger wind. Large rotors in fact turn more slowly.',
    },
    {
      q: 'A mountain lake is pumped full at noon. Where is the energy in the evening?',
      options: ['In the height of the water', 'In the warmth of the water', 'In the wires of the power line'],
      answer: 0,
      why: 'Lifting water takes energy, and the water gives it back when it falls. Wires cannot store electricity.',
    },
    {
      q: 'A village has solar panels but no store and no power line. What happens on a clear day?',
      options: ['There is just enough power all day', 'There is power all evening, but none at noon', 'There is too much at noon and none at night'],
      answer: 2,
      why: 'Panels work only while light falls on them. Without a store the extra power at noon is wasted and the night stays dark.',
    },
  ],
  sources: [
    { title: 'Wind Turbine Power: The Betz Limit and Beyond', by: 'M. Huleihil, G. Mazor', year: 2012, url: 'https://doi.org/10.5772/52580' },
    { title: 'How Do Wind Turbines Work?', by: 'US Department of Energy', url: 'https://www.energy.gov/eere/wind/how-do-wind-turbines-work' },
    { title: 'A Review of Pumped Hydro Storage Systems', by: 'N. C. Papadakis et al.', year: 2023, url: 'https://doi.org/10.3390/en16114516' },
    { title: 'Global BESS capacity tops 250 GW, overtaking pumped hydro for first time', by: 'M. Maisch, pv magazine', year: 2026, url: 'https://www.pv-magazine.com/2026/02/05/global-bess-capacity-tops-250-gw-overtaking-pumped-hydro-for-first-time/' },
    { title: 'Life cycle assessment of onshore and offshore wind energy-from theory to application', by: 'A. Bonou et al.', year: 2016, url: 'https://doi.org/10.1016/j.apenergy.2016.07.058' },
  ],
};
