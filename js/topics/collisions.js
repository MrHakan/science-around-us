export default {
  id: 'collisions',
  title: 'Collisions and momentum',
  field: 'physics',
  simple: [
    'Everything that moves carries momentum: its mass times its speed, in the direction it is going.',
    'When things collide, they pass momentum from one to the other. None of it is ever lost.',
    'The longer a stop takes, the gentler it is. That is why cars crumple, airbags give way and helmets are soft inside.',
  ],
  sections: [
    {
      title: 'Hard to stop',
      body: [
        '<p>A tennis ball that rolls towards you is easy to stop with your foot. A shopping trolley at the same speed is harder, and a car at the same speed will not even notice you. How hard something is to stop depends on its mass and on its speed.</p>',
        '<p>Multiply the two and you get its <span class="term" data-def="Mass times speed, together with the direction of motion.">momentum</span>. A slow, heavy truck and a fast, light car can have the same momentum. It would take the same push, for the same time, to bring either of them to rest.</p>',
        '<p>Direction counts too. Two equal carts that roll towards each other have opposite momentum. Added together, their momentum is zero, even though both are moving.</p>',
      ].join(''),
    },
    {
      title: 'Passed on, never lost',
      body: [
        '<p>In a collision, two things push on each other. The push on one is always as strong as the push on the other, and in the opposite direction. So whatever momentum one of them loses, the other one gains.</p>',
        '<p>The total stays the same. This is called the <span class="term" data-def="The rule that the total momentum of a group of things does not change as long as nothing outside pushes on them.">conservation of momentum</span>. It holds for billiard balls, for skaters who push each other away, and for two galaxies that crash into each other.</p>',
        '<p>What if a car hits a wall and stops? Then its momentum goes into the wall, and through the wall into the whole Earth. The Earth is so heavy that nobody can notice the change.</p>',
      ].join(''),
    },
    {
      title: 'Bouncing or sticking',
      body: [
        '<p>Momentum is always kept, but the energy of motion is not. When two steel balls hit each other, they spring apart and nearly all their energy of motion comes back. Such a hit is called <span class="term" data-def="A collision in which no energy of motion is lost. The things spring apart again.">elastic</span>.</p>',
        '<p>When two lumps of clay meet, they stick. Part of their energy of motion goes into bending and warming the clay. It has not vanished, but it no longer moves anything.</p>',
        '<p>Newton’s cradle shows both rules at once. The balls that fly out must carry the same momentum and the same energy as the balls that came in. One ball in, one ball out. Two in, two out.</p>',
      ].join(''),
    },
    {
      title: 'A longer stop is a softer stop',
      body: [
        '<p>To stop you, something has to take away all your momentum. It can do this with a strong force for a short time, or with a weak force for a long time. The result is the same speed, zero, but it feels very different.</p>',
        '<p>Jump from a wall onto concrete and you bend your knees without thinking. That makes the landing last longer. A car does the same with its <span class="term" data-def="The front or rear part of a car that is built to fold up in a crash, so that the car stops more slowly.">crumple zone</span>. The front folds up, the cabin stops more gently, and the seat belt lets you share that gentle stop.</p>',
        '<p>Climbing ropes stretch, boxing gloves are padded and eggs travel in soft cardboard. They all buy time.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1600s people argued about what is kept in a collision. René Descartes thought it was size times speed, without direction, and got most of his collision rules wrong. In 1668 the Royal Society in London asked for a solution. John Wallis, Christopher Wren and Christiaan Huygens all answered within months. They agreed that momentum has a direction, and Huygens showed that hard, springy bodies also keep the sum of mass times speed squared.</p>',
        '<p>Edme Mariotte showed the effect with hanging balls a few years later. Newton described such experiments in his <em>Principia</em> of 1687, and the toy with five balls now carries his name.</p>',
        '<p>In cars, the crumple zone goes back to the engineer Béla Barényi. Mercedes-Benz patented his idea of a stiff cabin between two softer ends in the early 1950s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Two carts” run without any friction, and “Bounce” is one fixed number for each hit. Real materials bounce less well when they hit harder.</p>',
        '<p>In “Car crash” the car slows down evenly over the length you set. A real front gives way in jerks, and the force on it changes from moment to moment. The belt is assumed to stretch by 25 centimetres and the dashboard to give way by 8. Airbags are missing. The dummy counts as one lump of 75 kilograms, although a real head and chest are stopped at different moments. So the forces show the right size and the right trend, not the exact value.</p>',
        '<p>In “Newton’s cradle” the balls push each other like real spheres, but softer, so that the computer can follow. In fact, momentum and energy alone would allow other outcomes for five balls. Which one happens is decided by the short push that runs through the row. Look closely and you will see that the other balls do move a little after each hit, as they do in a real cradle.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'You bend your knees when you land from a jump, so the stop takes longer and hurts less.',
    'A garden hose or a fire hose pushes back at you, because the water carries momentum away.',
    'In curling and billiards one stone or ball stops and the next one takes over its motion.',
    'A bike helmet has thick foam that crushes once. It must be replaced after a crash.',
  ],
  misconception: {
    wrong: 'A strong, stiff car that shows no dents after a crash has protected you best.',
    right: 'If the car does not give way, you stop more suddenly and the force on you is larger. The dents are what protects you.',
  },
  relation: {
    formula: '<i>F</i> · Δ<i>t</i> = <i>m</i> · Δ<i>v</i>',
    meaning: 'Force times the time it acts equals mass times the change in speed. For the same change in speed, twice the time means half the force.',
  },
  tryThis: [
    'Choose “Two carts” and press “Push the blue cart”. It stops, and the red cart goes on with the same speed.',
    'Give the red cart 6 kg and the blue one 1 kg. The blue cart bounces back, yet the black mark for the total momentum stays where it is.',
    'Set “Bounce” to 0 and “Speed of the red cart” to −2 m/s. Equal carts stop dead, and all their motion becomes heat.',
    'Choose “Car crash” and compare a crumple zone of 10 cm with one of 60 cm. The grey dashed line in the chart shows the crash before.',
    'Choose “Newton’s cradle” and let two balls go. Then switch on “Impossible: only one ball flies out” and look at the energy column.',
  ],
  predict: {
    question: 'A car hits a wall at 50 km/h. You make its crumple zone longer, from 10 to 60 cm. What happens to the force on the dummy with a seat belt?',
    options: [
      'It gets larger, because the car is weaker',
      'It stays the same, because the speed is the same',
      'It gets less than half as large',
    ],
    answer: 2,
    check: 'Choose “Car crash”, press “Crash the car” with a “Crumple zone” of 10 cm, then with 60 cm, and compare the force.',
    explain: 'The force falls from 28 to 12 times the dummy’s weight. The dummy loses the same momentum, but over a longer distance and a longer time, so a smaller force is enough.',
  },
  quiz: [
    {
      q: 'Two skaters stand still on the ice, face to face. They push each other away. What is their total momentum now?',
      options: [
        'Zero, because their momenta point in opposite directions',
        'Larger than before, because both of them are moving',
        'It depends on which of them pushed harder',
      ],
      answer: 0,
      why: 'Each push is matched by an equal push the other way. One skater gains as much momentum to the left as the other gains to the right. Together that still makes zero.',
    },
    {
      q: 'Why does a boxer wear padded gloves rather than thin ones?',
      options: [
        'Padding makes the fist lighter and slower',
        'Padding makes each hit last longer and so weaker',
        'Padding keeps the momentum inside the glove',
      ],
      answer: 1,
      why: 'The fist still has to lose its momentum. In a soft glove this takes longer, so the force at any moment is smaller. The same idea works in crumple zones and airbags.',
    },
    {
      q: 'Two equal lumps of clay fly at each other with the same speed, stick together and stop. Where did their energy of motion go?',
      options: [
        'It was destroyed when they hit',
        'It is stored as momentum in the clay',
        'It bent the clay and made it warmer',
      ],
      answer: 2,
      why: 'The total momentum was zero before the hit and is zero after it. The energy of motion was not zero: it went into squashing the clay and ended up as heat.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 9.3: Conservation of Linear Momentum', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/9-3-conservation-of-linear-momentum' },
    { title: 'University Physics Volume 1, section 9.2: Impulse and Collisions', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/9-2-impulse-and-collisions' },
    { title: 'Rocking Newton’s cradle', by: 'S. Hutzler et al.', year: 2004, url: 'https://doi.org/10.1119/1.1783898' },
    { title: 'Béla Barényi', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/B%C3%A9la_Bar%C3%A9nyi' },
  ],
};
