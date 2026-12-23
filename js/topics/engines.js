export default {
  id: 'engines',
  title: 'Engines, fridges and heat pumps',
  field: 'physics',
  simple: [
    'Heat flows from hot to cold by itself. An engine sits in the middle of this flow and turns a part of it into motion.',
    'A fridge does the opposite: it uses motion to push heat from a cold place to a warm one.',
    'A heat pump is a fridge that works for the warm side. It moves more heat into a house than the electricity it needs.',
  ],
  sections: [
    {
      title: 'Turning heat into motion',
      body: [
        '<p>Heat something, and it wants to spread out. Hot gas takes up more room than cold gas, or pushes harder if you give it no room. Every heat engine uses this push. In a car the gas pushes a <span class="term" data-def="A metal plug that slides up and down inside a tube, the cylinder, and seals it tightly.">piston</span>. In a power station steam pushes the blades of a big wheel, a turbine.</p>',
        '<p>A petrol engine goes through four steps, again and again. It sucks in air and fuel, squeezes them, burns them, and blows out the used gas. Only the burning gives a push. At motorway speed each cylinder does this about twenty-five times a second.</p>',
        '<p>What turns fuel into heat is a chemical reaction. Petrol and oxygen join up, and the energy set free makes the gas hotter than 2000 °C.</p>',
      ].join(''),
    },
    {
      title: 'Why some heat is always wasted',
      body: [
        '<p>You might think that a perfect engine would turn all its heat into motion. It cannot. After the push the gas is still hot, and it has to go before the next round can start. The engine must always hand on some heat to a colder place.</p>',
        '<p>How much it can keep depends on the temperatures. The hotter the hot side and the colder the cold side, the better. A petrol engine at its best turns a third of the fuel’s energy into motion, or a little more. In everyday driving only about a fifth moves the car. The best power stations reach about 60 %. The rest warms the air or a river.</p>',
        '<p>This is a law of nature, not bad workmanship. It is one form of the <span class="term" data-def="Heat never flows by itself from a colder thing to a warmer one, so no engine can turn all its heat into motion.">second law of thermodynamics</span>.</p>',
      ].join(''),
    },
    {
      title: 'Pushing heat uphill',
      body: [
        '<p>Heat never flows from cold to hot by itself, just as water never flows uphill. But a pump can lift water, and a machine can lift heat. It needs a liquid that boils in the cold and turns back into a liquid in the warm. This liquid is called a <span class="term" data-def="The liquid in a fridge or heat pump. It boils at a very low temperature and carries heat round the loop.">refrigerant</span>.</p>',
        '<p>The trick is pressure. At low pressure the refrigerant boils at about −20 °C, so even a cold fridge is warm enough to boil it. Boiling soaks up heat. Then a <span class="term" data-def="A pump that squeezes gas into a smaller space. This raises its pressure and its temperature.">compressor</span> squeezes the gas. Now it is hot and under high pressure, and it gives off its heat in the kitchen while it turns back into a liquid.</p>',
        '<p>An air conditioner is the same machine with the grid outside the window. A heat pump is the same machine too, but it cools the garden and warms the house.</p>',
      ].join(''),
    },
    {
      title: 'More than one for one',
      body: [
        '<p>An electric heater gives one unit of heat for each unit of electricity. A heat pump gives two to five. This sounds like cheating, but no energy appears from nowhere. The extra heat was already there, in the air outside. The electricity only pays for the lifting.</p>',
        '<p>The smaller the step, the less work it takes. A heat pump therefore works best in mild weather and with large radiators or floor heating, where lukewarm water is enough. On a very cold day it still works, but it brings in less heat for the same electricity.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Steam engines were pumping water out of mines long before anyone understood them. In 1824 the young French engineer Sadi Carnot asked how good an engine could ever become. He found that the limit does not depend on steam, air or clever design. It depends only on the two temperatures between which the engine works.</p>',
        '<p>Few people noticed his small book at first. Carnot died of cholera in 1832, only 36 years old. Some years later Rudolf Clausius and William Thomson, later Lord Kelvin, built the science of heat on his idea. In 1852 Thomson also described how a machine running backwards could warm a house with less fuel than burning it directly. That is the heat pump.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The engine calculates the pressure in the cylinder over the whole cycle, with a flame that needs a little time and some heat lost to the wall. It leaves out friction and the energy needed to drive the pumps and valves. Its share of about 40 % is therefore higher than what reaches the wheels of a real car. The gas is shown as 84 balls, and the engine turns far more slowly than a real one.</p>',
        '<p>In the fridge, only the inside and the kitchen have a temperature of their own. The food is assumed to be as cold as the air around it. The compressor uses 80 watts and carries 1.6 times as much heat out of the cabinet, a rounded value for a household fridge. One second in the lab is five minutes.</p>',
        '<p>The heat pump is assumed to reach 42 % of the best value that nature allows. Real machines differ, and in damp, frosty weather they also need energy to melt the ice on the outdoor unit.</p>',
      ].join(''),
    },
    {
      title: 'The limit in numbers', deeper: true,
      body: [
        '<p>Carnot’s limit uses temperatures counted from absolute zero, in kelvin (add 273 to degrees Celsius). An engine between 600 °C (873 K) and 20 °C (293 K) can turn at most 1 − 293/873 = 66 % of its heat into work. A heat pump between 5 °C (278 K) and 45 °C (318 K) can deliver at most 318/(318 − 278) = 8 units of heat for each unit of electricity. The lab’s heat pump reaches 3.3.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A bicycle pump gets warm at the end because you squeeze air in it, just as a compressor does.',
    'The back or the sides of a fridge feel warm. That is the heat from your food.',
    'Water drips from an air conditioner because damp air meets its cold pipe.',
    'A car heater is free in winter: it uses heat from the engine that would be wasted anyway.',
  ],
  misconception: {
    wrong: 'If you leave the fridge open, it cools the kitchen like an air conditioner.',
    right: 'It warms the kitchen. A fridge gives off all the heat it takes in, plus the heat from its own electricity. An air conditioner has its warm side outside the house.',
  },
  relation: {
    formula: '<i>η</i><sub>max</sub> = 1 − <i>T</i><sub>cold</sub> / <i>T</i><sub>hot</sub>',
    meaning: 'The largest share of heat that any engine can turn into work. T is the temperature in kelvin, counted from absolute zero.',
  },
  tryThis: [
    'In “Engine”, move “Squeeze (compression ratio)” from 4 to 14 and read “Energy out”. The share that pushes the piston climbs from 28 to 45 %.',
    'Switch off “Spark plug”. The gas is squeezed and lets go again like a spring, and there is no push left over.',
    'In “Fridge”, press “Put warm food in the fridge” and wait. At about 4 °C the compressor stops by itself for a while.',
    'Now switch on “Door open”. The compressor runs without a break, and the kitchen gets warmer and warmer.',
    'In “Heat pump”, find the weakest case: “Outdoor temperature” −20 °C and “Water in the radiators” 65 °C.',
  ],
  predict: {
    question: 'A fridge stands in a closed kitchen with its door wide open and runs all day. What happens to the temperature of the kitchen?',
    options: [
      'It falls, because cold air streams out',
      'It stays the same, because heat goes in a circle',
      'It rises, because the fridge gives off more heat than it takes in',
    ],
    answer: 2,
    check: 'Choose “Fridge”, switch on “Door open” and watch the curve for the kitchen.',
    explain: 'The fridge takes 128 watts out of the air in front and gives back 208 watts at the back. The difference is the electricity for the compressor. In the end it all becomes heat.',
  },
  quiz: [
    {
      q: 'Which part of a petrol engine’s cycle gives the push that moves the car?',
      options: [
        'Sucking in air and fuel',
        'Burning the squeezed mixture',
        'Blowing out the exhaust gas',
      ],
      answer: 1,
      why: 'Burning makes the gas so hot that its pressure rises to about fifty times that of the air. That drives the piston down. The other three strokes only prepare for it.',
    },
    {
      q: 'Why does the liquid in a fridge boil at −20 °C?',
      options: [
        'The pressure in the cold pipe is low, and the liquid boils easily',
        'A small heater in the pipe warms it to its boiling point',
        'The food gives off a gas that mixes with it',
      ],
      answer: 0,
      why: 'Every liquid boils at a lower temperature when the pressure is lower. The fridge uses a liquid that boils far below zero, so the food can boil it.',
    },
    {
      q: 'A heat pump uses 1 kWh of electricity and gives 3 kWh of heat. Where do the other 2 kWh come from?',
      options: [
        'The pump creates them out of its own motion',
        'They come from fuel that is burned at the power station',
        'They are taken from the air or ground outside',
      ],
      answer: 2,
      why: 'Energy is never made from nothing. The pump collects heat outdoors, which leaves the outdoor air a little colder, and lifts it to the temperature of the house.',
    },
  ],
  sources: [
    { title: 'University Physics Vol. 2, section 4.2 — Heat Engines', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-2-heat-engines' },
    { title: 'University Physics Vol. 2, section 4.3 — Refrigerators and Heat Pumps', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-3-refrigerators-and-heat-pumps' },
    { title: 'University Physics Vol. 2, section 4.5 — The Carnot Cycle', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-5-the-carnot-cycle' },
    { title: 'Coming in from the cold: Heat pump efficiency at low temperatures (Joule, 2023)', url: 'https://doi.org/10.1016/j.joule.2023.08.005' },
    { title: 'FOTW #1044: 12-30% of Energy Put into a Conventional Car is Used to Move the Car Down the Road (US Department of Energy, 2018)', url: 'https://www.energy.gov/cmei/vehicles/articles/fotw-1044-august-27-2018-12-30-energy-put-conventional-car-used-move-car' },
  ],
};
