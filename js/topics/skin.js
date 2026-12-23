export default {
  id: 'skin',
  title: 'Skin and touch',
  field: 'biology',
  simple: [
    'Skin is your largest organ. It keeps water in and germs out, and it renews itself about once a month.',
    'Different sensors in it report touch, pressure, trembling, warmth, cold and pain, each along its own nerve.',
    'Its colour comes from melanin, brown grains that shield the living cells from ultraviolet light.',
  ],
  sections: [
    {
      title: 'Three layers, one coat',
      body: [
        '<p>Spread out, the skin of an adult would cover about two square metres, the size of a door. It weighs three to four kilograms without its fat.</p>',
        '<p>The outer layer, the <span class="term" data-def="The thin outer layer of the skin, made of cells that move up, die and flake off.">epidermis</span>, is mostly thinner than a sheet of card. Cells divide at its bottom, move upwards, fill with a tough protein and die. The surface you wash is a wall of dead, flat cells held together by fat. It keeps your water in. You shed it bit by bit, and part of the dust at home is you.</p>',
        '<p>Below lies the <span class="term" data-def="The thick, tough inner layer of the skin with blood vessels, nerves, glands and hair roots.">dermis</span>. It is full of tough fibres and holds the blood vessels, the nerves, the sweat glands and the roots of the hairs. Leather is animal dermis. Under it a layer of fat softens knocks and keeps you warm.</p>',
      ].join(''),
    },
    {
      title: 'Many senses in one',
      body: [
        '<p>Touch is not a single sense. Small discs under the outer skin keep firing while something presses. Others answer only when the skin moves. A sensor wrapped like an onion feels trembling, even through the handle of a tool. Nerve endings around the hair roots notice a breeze. Bare endings report heat, cold and pain.</p>',
        '<p>How finely you can feel depends on the place. On a fingertip you can tell two points apart that are two or three millimetres from each other. On your back they have to be four centimetres apart. There, each nerve watches a much larger patch of skin.</p>',
      ].join(''),
    },
    {
      title: 'Colour and sunlight',
      body: [
        '<p>Sunlight contains <span class="term" data-def="Light with more energy than violet light; invisible to us, it can damage living cells.">ultraviolet light</span>. It carries enough energy to damage the DNA in a cell. Your skin uses a little of it to make vitamin D, but more does harm.</p>',
        '<p>Pigment cells make <span class="term" data-def="The brown or reddish pigment that colours skin, hair and eyes.">melanin</span> and hand it to their neighbours, where it settles above the nucleus. All people have about the same number of pigment cells. The difference between light and dark skin is how much melanin they make and in what grains. People whose ancestors lived under strong sun usually have more.</p>',
        '<p>A tan is an answer to damage. It appears days after the harm is done and protects about as well as a very weak sun cream.</p>',
      ].join(''),
    },
    {
      title: 'Keeping warm, keeping cool',
      body: [
        '<p>When you are hot, the vessels in the skin widen and sweat takes heat away as it dries. When you are cold, the vessels narrow and tiny muscles pull the hairs upright. In a furry animal this traps a thick layer of warm air. In us it leaves goosebumps.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The UV index says how strongly the sun can redden skin. One step is 0.025 watts per square metre, weighted for that effect. Very light skin reddens after about 200 joules per square metre. At index 7 this takes 200 / (7 × 0.025) ≈ 1,150 seconds, about 20 minutes. In the lab the lower cells of dark skin get a little less than a third of the light that reaches those of very light skin.</p>',
        '<p>Heat loss through fur: watts per square metre = difference in temperature / (thickness of the layer / 0.042 + 0.11). The 0.042 is for hair with air trapped in it, much like wool; still air alone has about 0.025. Twenty millimetres of fur let through about 60 watts per square metre at a difference of 35 degrees; bare skin loses about 300.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1834 Ernst Heinrich Weber moved the points of a pair of compasses over people’s skin and wrote down when they felt one point and when two. His test is still used. In the nineteenth century Filippo Pacini, Georg Meissner and Friedrich Merkel found the sensors that carry their names under the microscope.</p>',
        '<p>In 2010 a team led by Ardem Patapoutian poked cells with a tiny glass rod and switched off one gene after another, until the cells no longer reacted. That led them to the channel that opens when a cell is stretched. The work won a share of the Nobel Prize in 2021.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The block is drawn as if all sensors were in one small place. In fact hairy skin has few of the tap sensors, which are common in the fingertips. The outer layer is drawn about three times too thick, or it would hardly be seen. Sensors for stretch, itch and warmth are left out or only hinted at.</p>',
        '<p>Tanning and burning follow simple curves fitted to typical values. The patches of the touch nerves and the depth of the cat’s fur are chosen. Real skin differs from person to person, and the times are not a promise. A sunburn can come sooner. The model does not show skin ageing or skin cancer, the two long-term harms of too much sun.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'You stop feeling your watch after a while, because most touch nerves answer only to change.',
    'A paper cut hurts so much because fingertips are packed with nerve endings.',
    'People who often walk barefoot have thicker and harder skin on their soles.',
    'Fingerprints form before birth, and a small cut does not change them.',
  ],
  misconception: {
    wrong: 'A tan is healthy and protects you from the sun.',
    right: 'A tan is the skin’s answer to damage that has already happened. It shields about as much as a sun cream with factor two to four.',
  },
  relation: {
    formula: 'dose = 0.025 W/m² × UV index × time',
    meaning: 'The sunburn dose on your skin grows with the UV index and with the time you stay. Light skin reddens at about 200 joules per square metre.',
  },
  tryThis: [
    'In “Touch”, watch the first line of the chart. The hair nerve fires while the hair moves and is silent while it stays bent.',
    'Choose “A steady press” and then “A buzzing phone”. A different sensor lights up each time.',
    'Choose “Two points” and “Forearm”. Widen “Distance of the points” until one point turns into two.',
    'Choose “In the sun” and set “UV index” to 11. Then switch on “Sun cream” and compare the minutes until sunburn.',
    'Choose “Goosebumps” and lower “Air temperature” below 15 °C. The hair muscles thicken and the hairs stand up.',
    'Change “Whose skin” to “A cat’s back” and compare how much heat the raised hairs save.',
  ],
  predict: {
    question: 'Two points touch your forearm two centimetres apart. What do you feel?',
    options: ['One point', 'Two points', 'Nothing at all'],
    answer: 0,
    check: 'Choose “Two points”, then “Forearm”, and set “Distance of the points” to 20 mm.',
    explain: 'In the lab each nerve of the forearm watches a patch almost two centimetres wide. Only when a silent patch lies between the points does the brain notice two. That takes about 35 millimetres.',
  },
  quiz: [
    {
      q: 'You put on a hat and feel it at once. After ten minutes you have forgotten it. Why?',
      options: ['The skin under the hat has gone numb from the pressure', 'Most touch nerves fire only when something changes', 'The brain switches the sense of touch off when you relax'],
      answer: 1,
      why: 'Many sensors answer to movement and fall silent when nothing changes. Shift the hat a little and you feel it again.',
    },
    {
      q: 'What is a suntan?',
      options: ['A layer of skin that the sun has slightly baked', 'A store of sunlight that keeps the skin warm', 'Extra pigment made after ultraviolet light has damaged cells'],
      answer: 2,
      why: 'Damaged cells signal to pigment cells, and these make more melanin over the next days. The colour is a repair measure, not a sign of health.',
    },
    {
      q: 'Raised hairs keep a cat warm but not you. What makes the difference?',
      options: ['Dense fur holds a layer of still air, single hairs do not', 'Cat hairs are warm because they are alive', 'Human hairs cannot stand up at all'],
      answer: 0,
      why: 'The still air is what keeps the heat in. On your arm the hairs are so far apart that the air flows freely between them.',
    },
  ],
  sources: [
    { title: 'Anatomy and Physiology 2e, ch. 5: Introduction (the integumentary system)', by: 'OpenStax', year: 2022, url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/5-introduction' },
    { title: 'The Sensory Neurons of Touch', by: 'V. E. Abraira, D. D. Ginty', year: 2013, url: 'https://doi.org/10.1016/j.neuron.2013.07.051' },
    { title: 'UV Radiation and the Skin', by: 'J. D’Orazio et al.', year: 2013, url: 'https://doi.org/10.3390/ijms140612222' },
    { title: 'Piezo1 and Piezo2 Are Essential Components of Distinct Mechanically Activated Cation Channels', by: 'B. Coste et al.', year: 2010, url: 'https://doi.org/10.1126/science.1193270' },
    { title: 'The Risks of Tanning', by: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/radiation-emitting-products/tanning/risks-tanning' },
  ],
};
