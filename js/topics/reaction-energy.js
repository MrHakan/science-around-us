export default {
  id: 'reaction-energy',
  title: 'Fire and reaction energy',
  field: 'chemistry',
  simple: [
    'Every chemical reaction either releases heat into its surroundings or draws heat in from them.',
    'Breaking old chemical bonds always costs energy, while forming new bonds always gives energy back out.',
    'Fire needs fuel, oxygen and enough starting heat, and goes out as soon as you remove any one.',
  ],
  sections: [
    {
      title: 'Why some reactions warm your hands and others chill them',
      body: [
        '<p>Tear open a pocket hand warmer on a winter walk and it turns warm within minutes. Inside, iron powder reacts quickly with oxygen from the air and gives out heat. Burning wood and digesting food release heat the same way.</p>',
        '<p>A reaction that releases heat to its surroundings is called <span class="term" data-def="A chemical reaction that releases heat energy into its surroundings, warming them up.">exothermic</span>. Other reactions run the opposite way and pull heat in, leaving the surroundings cooler. Mixing baking soda with vinegar feels slightly chilly, and green plants soak up sunlight to build sugar. A heat-absorbing reaction is called <span class="term" data-def="A chemical reaction that takes in energy from its surroundings, often making them cooler.">endothermic</span>.</p>',
      ].join(''),
    },
    {
      title: 'Where the energy comes from',
      body: [
        '<p>Every chemical reaction has two steps: breaking old bonds between atoms, and forming new ones. Pulling atoms apart always costs energy, like snapping two strong magnets apart. Letting atoms snap into new bonds releases energy.</p>',
        '<p>Whether a reaction heats up or cools down comes down to the balance between those two steps. If the new bonds are stronger than the old ones, more energy comes out than went in, and the extra escapes as heat. If the old bonds were stronger, the reaction must pull heat in from its surroundings to happen.</p>',
      ].join(''),
    },
    {
      title: 'Why wood needs a match to start',
      body: [
        '<p>A dry log sits in open air for years without bursting into flame, even though burning wood releases lots of energy. The atoms in wood and oxygen need a hard push to break their first bonds.</p>',
        '<p>That starting barrier is called <span class="term" data-def="The minimum starting energy needed to get a chemical reaction going.">activation energy</span>. Striking a match supplies the first push to a small spot. Once that spot starts burning, the heat it gives out warms the neighbouring wood over the hump, so the flame keeps itself going across the fuel.</p>',
      ].join(''),
    },
    {
      title: 'The fire triangle and energy in fuel and food',
      body: [
        '<p>Fire needs three ingredients at the same time: fuel, oxygen and heat. Firefighters call this the <span class="term" data-def="The three things every fire needs to keep burning: fuel, oxygen and heat.">fire triangle</span>. Take away any one side and the fire dies.</p>',
        '<ul> <li><strong>Remove heat</strong> — water cools burning wood below its ignition point.</li> <li><strong>Remove oxygen</strong> — a fire blanket or carbon dioxide extinguisher smothers the flames.</li> <li><strong>Remove fuel</strong> — shutting a gas valve starves the flame.</li> </ul>',
        '<p>Never pour water onto burning cooking oil or live electrical equipment. Water flashes instantly to steam under hot oil and throws flaming droplets outward, and water conducts electricity.</p>',
        '<p>Different fuels pack different amounts of chemical energy. Burning natural gas releases about 55 megajoules per kilogram, petrol about 46 megajoules per kilogram, and dry wood about 15 to 18 megajoules per kilogram. Food follows the same chemistry inside your cells: carbohydrates and protein provide about 17 kilojoules (4 kilocalories) per gram, while fat provides about 37 kilojoules (9 kilocalories) per gram.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Chemists measured the heat of reactions by burning known amounts of fuel or food inside sealed metal vessels surrounded by water, called calorimeters. Measuring how many degrees the water warmed revealed the exact energy released per gram.</p>',
        '<p>Comparing those measurements across hundreds of compounds showed that each kind of chemical bond carries a reliable average bond energy. Adding up the energy needed to break the starting bonds and subtracting the energy released by the new bonds predicts whether a reaction warms up or cools down.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The wood fire is a simple heat balance: heat from the flames, minus heat lost to the air, minus heat taken by boiling water. The whole pile has one temperature, and flames go out below about 16 % oxygen. In a real fire each log differs, embers glow on without flames, and smoke and draughts matter.</p><p>In the pan, the water sinks slowly enough to watch; in a kitchen it all takes less than a second. The hand warmer runs a quarter of an hour in every second. Its rust is counted as dry iron oxide, while real rust also holds water. The energy hill shows the general shape of a reaction, not the path of one exact molecule.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Pocket hand warmers stay hot for hours because iron powder reacts exothermically with oxygen from the air.',
    'Blowing gently on glowing campfire embers feeds extra oxygen and brings the flame back to life.',
    'Damp logs hiss and smoke before catching because heat must first evaporate the water inside the wood.',
    'Nutrition labels estimate the energy your body can release from fats, proteins and carbohydrates, using average values for each gram.',
  ],
  misconception: {
    wrong: 'Breaking chemical bonds releases energy.',
    right: 'Breaking bonds always costs energy. Forming any new bond releases energy. A reaction gives out heat overall when its new bonds are stronger than the old ones.',
  },
  relation: {
    formula: 'Δ<i>H</i> ≈ (energy to break bonds) − (energy released forming bonds)',
    meaning: 'When ΔH is negative, stronger new bonds release net heat (exothermic). When ΔH is positive, the reaction absorbs net heat (endothermic).',
  },
  tryThis: [
    'Press “Pour water” on the wood fire. Watch the steam, then the temperature. Below about 300 °C the flames die, because the wood gives off no more gas.',
    'Drag “Oxygen in the air” down to 12 %. The flames shrink and go out, although there is plenty of wood left.',
    'Choose “Burning oil” and press “Pour water”. Then press “Put a lid on” and compare. Try this only here, never at home.',
    'Choose “Energy hill” and set “Starting push” to 60 %, then press “Push”. The atoms roll back. At 70 % they get over the top.',
  ],
  predict: {
    question: 'The wood fire is burning in normal air. You turn the oxygen down from 21 % to 12 %. What happens to the fire?',
    options: [
      'It keeps burning just as fast',
      'It burns more slowly until all the wood is gone',
      'It goes out while there is still wood left',
    ],
    answer: 2,
    check: 'Choose “Wood fire”, drag “Oxygen in the air” down to 12 % and watch the flames and the triangle.',
    explain: 'The flames die within seconds and the wood stays. A fire needs fuel, oxygen and heat at the same time. With too little oxygen the flames weaken, the wood cools, and then the heat is missing too.',
  },
  quiz: [
    {
      q: 'You mix baking soda with vinegar in a cup. It fizzes and the cup feels slightly cooler. What is going on?',
      options: [
        'The reaction takes heat in from its surroundings',
        'The reaction gives off cold into the cup',
        'The bubbles carry all of the heat away',
      ],
      answer: 0,
      why: 'This reaction is endothermic: it draws heat in from the cup and your hand, so they cool down. Cold is not a substance that comes out; the feeling is heat leaving your hand.',
    },
    {
      q: 'A gas cooker flame gives out a lot of heat. Which step of the burning reaction actually releases that energy?',
      options: [
        'Breaking the bonds in the gas',
        'Forming new bonds in the products',
        'The spark that lit the gas',
      ],
      answer: 1,
      why: 'Breaking bonds always costs energy. The heat comes out when atoms snap into new, stronger bonds, making carbon dioxide and water. The spark only gives the first push.',
    },
    {
      q: 'A dry log can lie in open air for years without catching fire. Why doesn’t it burn on its own?',
      options: [
        'The air holds too little oxygen to burn it',
        'Wood stores no energy until a match adds some',
        'It needs a push of heat to break its first bonds',
      ],
      answer: 2,
      why: 'Burning wood releases lots of energy, but the first bonds need a starting push called activation energy. A match supplies it; then the fire’s own heat pushes the neighbouring wood over the hump.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 5.1: Energy Basics', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/5-1-energy-basics' },
    { title: 'Chemistry 2e, section 5.2: Calorimetry', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/5-2-calorimetry' },
    { title: 'Chemistry 2e, section 5.3: Enthalpy', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/5-3-enthalpy' },
    { title: 'Chemistry 2e, section 7.5: Strengths of Ionic and Covalent Bonds', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/7-5-strengths-of-ionic-and-covalent-bonds' },
  ],
};
