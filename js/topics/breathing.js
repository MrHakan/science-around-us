export default {
  id: 'breathing',
  title: 'Breathing',
  field: 'biology',
  simple: [
    'Your body needs oxygen all the time and has to get rid of carbon dioxide. Breathing swaps the two between air and blood.',
    'A dome of muscle under the lungs pulls flat, the chest grows, and outside air flows in by itself.',
    'What drives you to breathe is mostly carbon dioxide piling up in your blood, not oxygen running out.',
  ],
  sections: [
    {
      title: 'A muscle pulls and air follows',
      body: [
        '<p>Put a hand on your belly and breathe in slowly. It moves out. Under your lungs a dome of muscle, the <span class="term" data-def="The dome-shaped muscle that separates the chest from the belly and does most of the work of breathing in.">diaphragm</span>, has pulled flat and pushed the belly aside. Muscles between the ribs lift the ribs at the same time.</p>',
        '<p>Your chest is now roomier, and the lungs are stretched with it. The air inside spreads out into the new room, so it presses less on the walls. The air outside presses a little harder, and it flows in until both sides are equal again.</p>',
        '<p>The difference is tiny: about a thousandth of the normal air pressure. To breathe out quietly you do nothing at all. The muscles let go and the stretched lungs spring back.</p>',
      ].join(''),
    },
    {
      title: 'Hundreds of millions of tiny bags',
      body: [
        '<p>The windpipe splits into two branches, and the branches split again about twenty times. At the ends sit the <span class="term" data-def="Tiny air-filled bags at the ends of the airways, where oxygen passes into the blood.">air sacs</span>. An adult has several hundred million of them, each about a fifth of a millimetre wide. Spread out flat, their walls would cover about half a tennis court.</p>',
        '<p>The wall between air and blood is hundreds of times thinner than a sheet of paper. Nothing pumps the gases through it. Oxygen is crowded in the air sac and scarce in the arriving blood, so more of it wanders in than out. Carbon dioxide goes the other way for the same reason. This is <span class="term" data-def="The spreading of particles from where there are many to where there are few, caused by their own random motion.">diffusion</span>.</p>',
        '<p>Red blood cells carry the oxygen away. Think of seats on a bus: leaving a healthy lung, about 97 of every 100 seats are taken.</p>',
      ].join(''),
    },
    {
      title: 'What tells you to breathe',
      body: [
        '<p>Cells in the <span class="term" data-def="The lowest part of the brain, just above the neck, which controls breathing and heartbeat.">brain stem</span> set the pace. They respond to acid. Carbon dioxide turns into a weak acid in water, so the more of it there is in your blood, the louder the order to breathe.</p>',
        '<p>This works well on land and has one trap. If you breathe hard and fast before a dive, you blow off carbon dioxide but store almost no extra oxygen. The urge to breathe then comes too late, and swimmers have fainted under water without any warning.</p>',
      ].join(''),
    },
    {
      title: 'Thin air',
      body: [
        '<p>Air is a fifth oxygen everywhere, on a beach and on Mount Everest. But high up the air is thinner. At the summit each breath holds only a third as much oxygen. The oxygen is also pushed into the blood less strongly, so many seats stay empty.</p>',
        '<p>After days and weeks the body adapts. You breathe faster, even at rest, and the blood gets more red cells. That is why climbers go up slowly.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Boyle’s law says that for a fixed amount of gas at a fixed temperature, pressure times volume stays the same. If lungs holding 2.4 litres grow by one hundredth, the pressure in them drops by one hundredth, which is 1,000 pascals. With the airway open, air flows in long before that, and the drop stays near 100 pascals.</p>',
        '<p>What counts for oxygen is its share of the pressure, the partial pressure. In moist air at the sea it is 0.21 × (1013 − 63) ≈ 199 hectopascals in the windpipe and about 133 in the air sacs, because carbon dioxide takes up room there. On the summit of Everest (337 hectopascals) only about 45 are left.</p>',
        '<p>Fresh air per minute = (air per breath − 0.15 litres) × breaths per minute. The 0.15 litres only fill the pipes. Ten deep breaths bring far more fresh air than thirty shallow ones.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1660 Robert Boyle put animals and candles under a glass bell, pumped the air out and saw both go out. A few years later John Mayow described breathing as a bellows with a bladder inside, much like the bottle model in the lab. In the 1770s Joseph Priestley, Carl Scheele and Antoine Lavoisier worked out what oxygen is and that an animal uses it as a flame does.</p>',
        '<p>In 1905 John Scott Haldane and John Priestley showed that people breathe so as to keep the carbon dioxide in their air sacs almost constant. In 2007 a group of doctors took blood from their own arteries at 8,400 metres on Everest. Some of the values were lower than any seen before in people who were awake and walking.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lungs and bones are real scans of one body, but the movements are drawn about one and a half times larger than life. The springiness of the chest is one fixed number, while a real chest gets stiffer when it is very full. One blue dot stands for 28 millilitres of air, which is about 700 billion billion molecules.</p>',
        '<p>The values for height and for holding the breath are averages of healthy adults. People differ a lot. The model of the blood ignores that its oxygen curve shifts with acid and temperature, and it does not show the extra red cells that grow at height. “Extra oxygen from a bottle” adds one fixed amount, worth about 2,400 metres on the summit. In life it depends on the flow and on how hard the climber breathes. The body also has sensors for oxygen in the neck arteries; the lab counts them only roughly.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A hiccup is the diaphragm jerking by itself; the sound is the voice box snapping shut.',
    'A pressure cabin in an aeroplane holds air like that at about 2,000 metres, because outside you would faint within a minute.',
    'A singer trains the diaphragm to let air out slowly and evenly.',
    'On a cold day you see your breath because you give off about a glass of water a day as vapour.',
  ],
  misconception: {
    wrong: 'The lungs suck the air in.',
    right: 'Lungs have no muscle to do that. The diaphragm and the rib muscles make the chest bigger, and the air of the room pushes its way in.',
  },
  relation: {
    formula: '<i>p</i><sub>1</sub> <i>V</i><sub>1</sub> = <i>p</i><sub>2</sub> <i>V</i><sub>2</sub>',
    meaning: 'Boyle’s law: if the same air gets more room V, its pressure p falls in the same proportion. That small fall lets the next breath in.',
  },
  tryThis: [
    'Watch one breath in “Chest”. The dome sinks, the red pressure line dips, and the blue line of air in the lungs climbs.',
    'Set “Air per breath” to 0.3 and “Breaths per minute” to 40. A lot of air moves, but only half of it reaches the air sacs.',
    'Press “Reset”, then switch off “Airway open”. The muscles still pull, the pressure drops about seven times as far as before, and no air comes.',
    'Choose “Up a mountain” and raise “Height above the sea” slowly. The blood stays well filled at first, then the point slides down the steep part of the curve.',
    'Choose “Hold your breath” and press the button. Then switch on “Pant for a minute first” and compare which line reaches its limit first.',
  ],
  predict: {
    question: 'You hold your breath for as long as you can. What finally forces you to breathe?',
    options: ['The oxygen in your blood has run out', 'Too much carbon dioxide has gathered in your blood', 'Your lungs have become too tired to stay full'],
    answer: 1,
    check: 'Choose “Hold your breath”, press the button and watch which line meets its dashed limit.',
    explain: 'The carbon dioxide line reaches its limit after about a minute. At that moment there is still plenty of oxygen, far above the level at which you would faint.',
  },
  quiz: [
    {
      q: 'You pull the plunger of an empty syringe while a finger closes the tip. It is hard and springs back. Which part of breathing is like this?',
      options: ['Breathing in with nose and mouth closed', 'Breathing out through a wide open mouth', 'Oxygen passing from the air into the blood'],
      answer: 0,
      why: 'More room for the same air means lower pressure, and the outside air pushes back. Open the tip, or your mouth, and air flows in instead.',
    },
    {
      q: 'A friend says there is almost no oxygen in the air on Mount Everest. What is right?',
      options: ['It is true, oxygen is heavy and stays low down', 'It is true, plants are missing up there', 'The share is the same, but all the air is thinner'],
      answer: 2,
      why: 'Winds mix the air, so a fifth of it is oxygen at every height where people climb. The air pressure is only a third, so each breath holds a third of the oxygen.',
    },
    {
      q: 'Why should a swimmer never pant hard before a long dive?',
      options: ['The lungs then hold too much water vapour', 'The urge to breathe comes too late to warn of fainting', 'The extra oxygen makes the swimmer float up'],
      answer: 1,
      why: 'Panting blows off carbon dioxide, and that gas sounds the alarm. Oxygen can then run out before the swimmer feels any need for air.',
    },
  ],
  sources: [
    { title: 'Anatomy and Physiology 2e, ch. 22: Introduction (the respiratory system)', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/22-introduction' },
    { title: 'The Number of Alveoli in the Human Lung', by: 'M. Ochs et al.', year: 2004, url: 'https://doi.org/10.1164/rccm.200308-1107OC' },
    { title: 'Neural Control of Breathing and CO2 Homeostasis', by: 'P. G. Guyenet, D. A. Bayliss', year: 2015, url: 'https://doi.org/10.1016/j.neuron.2015.08.001' },
    { title: 'Arterial Blood Gases and Oxygen Content in Climbers on Mount Everest', by: 'M. P. W. Grocott et al.', year: 2009, url: 'https://doi.org/10.1056/NEJMoa0801581' },
    { title: 'What makes a good lung?', by: 'E. R. Weibel', year: 2009, url: 'https://doi.org/10.4414/smw.2009.12270' },
  ],
};
