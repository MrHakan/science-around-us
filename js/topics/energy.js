export default {
  id: 'energy',
  title: 'Energy is conserved',
  field: 'physics',
  simple: [
    'Energy is a single number that tracks every kind of change, from lifting a bag to boiling water.',
    'Energy is never created or destroyed. It only moves from one store to another, such as from height into speed or warmth.',
    'You see this when a swing slows down, bicycle brakes get hot, or food fuels your muscles.',
  ],
  sections: [
    {
      title: 'One account for every change',
      body: [
        '<p>Lift a suitcase onto a shelf, boil a kettle, pedal a bicycle uphill, or light a match. Each event looks completely different. Yet physics tracks all of them with one number called <span class="term" data-def="A number that tracks how much change a system can cause, measured in joules.">energy</span>, measured in joules.</p>',
        '<p>Energy is not a stuff you can hold in a jar. It is an accounting number that nature keeps strictly balanced through every change.</p>',
        '<p>That rule is called <span class="term" data-def="The rule that total energy in an isolated system never grows or shrinks; it only changes form.">conservation of energy</span>. In an isolated system, the total amount never increases and never shrinks. It only shifts from one store to another — from height into speed, from food into muscle movement, or from motion into warmth.</p>',
      ].join(''),
    },
    {
      title: 'Height, speed, and moving energy',
      body: [
        '<p>Two stores are easy to see on the roller coaster in the lab. Lift an object against gravity and you store <span class="term" data-def="Stored energy an object has because of its position, such as its height above the ground. Higher or heavier objects store more.">potential energy</span> in its height. Let it go and gravity does <span class="term" data-def="Energy transferred by a force pushing or pulling an object across a distance.">work</span>, turning that stored height into motion.</p>',
        '<p>The energy of motion is called <span class="term" data-def="Energy an object has because it is moving. Faster or heavier objects have more.">kinetic energy</span>. Speed matters enormously here. Doubling a car’s speed makes its kinetic energy four times larger — and roughly quadruples its braking distance.</p>',
      ].join(''),
    },
    {
      title: 'Where “lost” energy goes',
      body: [
        '<p>Without friction, a roller coaster train rolls down its first hill, turns every joule of that height into motion at the bottom, and climbs back to exactly the same height on the next hill.</p>',
        '<p>With friction, each climb ends a little lower. A train that cannot get over the second hill rolls back and forth until it rests in the valley. Yet no energy has vanished.</p>',
        '<p>As the wheels rub on the rails and in their bearings, the smooth motion of the train breaks up into random jiggling of atoms in wheels and rails — <span class="term" data-def="Energy stored in the random jiggling of atoms, which we feel as warmth or heat.">thermal energy</span>. The glass column in the lab always stays equally full. The energy has spread into warmth that is much harder to turn back into useful motion.</p>',
      ].join(''),
    },
    {
      title: 'Power and food energy',
      body: [
        '<p>How fast energy moves from one store to another is called <span class="term" data-def="How fast energy is transferred, measured in watts (one joule per second).">power</span>, measured in watts. One watt means one joule every second. A 2000-watt kettle transfers 2000 joules into the water every second.</p>',
        '<p>Food labels use kilocalories, often written “Calories” with a capital C. One kilocalorie equals about 4184 joules. A modest 500-kilocalorie meal holds about 2.1 million joules — enough mechanical energy to lift a 70-kilogram person roughly 3 kilometres straight up if muscles were perfectly efficient.</p>',
      ].join(''),
    },
    {
      title: 'The formulas', deeper: true,
      body: [
        '<p>Lifting a mass <i>m</i> to a height <i>h</i> stores gravitational potential energy equal to <i>mgh</i>, where <i>g</i> is gravity (about 9.8 m/s²). Gravity does work equal to force multiplied by distance as the object falls, turning that height into kinetic energy equal to ½<i>mv</i>².</p>',
        '<p>Because speed is squared in ½<i>mv</i>², kinetic energy grows four times larger when speed doubles. The lab tracks these numbers along with the heat from friction, and their sum stays constant.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1840s, the English brewer and physicist James Prescott Joule rigged falling lead weights to spin a brass paddle wheel submerged in an insulated tub of water. By measuring the tiny temperature rise of the water with a sensitive thermometer, Joule showed that a fixed amount of mechanical work always produced the same amount of heat — today’s value is about 4.18 joules per calorie.</p>',
        '<p>In 1847 Hermann von Helmholtz unified Joule’s results with mechanics, chemistry and electricity into a single conservation law. Every experiment since — from steam engines to particle colliders — has confirmed it: whenever energy seemed to go missing, physicists eventually found an unseen form carrying it away, including the neutrino particle first proposed in 1930 to balance nuclear decay.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The train moves like one point on the rails. Friction is a single number times the weight. Air resistance, which matters a lot on a real coaster, is folded into it, and the energy in the spinning wheels is ignored. That is why a heavier train runs in exactly the same way here.</p>',
        '<p>Each ball keeps a fixed share of its speed at every bounce, and air drag is left out. Real balls lose a little more at higher speed. All the lost energy is counted as heat in the ball, although some of it warms the floor and a tiny part becomes sound. “Inside the ball” is a sketch: a real rubber ball holds countless long, tangled molecules, and its inner jiggling never stops, not even before the drop.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Braking a bicycle turns the rider’s kinetic energy into heat in the brake pads and wheel rims.',
    'A playground swing climbs nearly as high on the far side as where you let go, losing a little height each arc to air drag and chain friction.',
    'A hydroelectric dam turns stored potential energy of high reservoir water into spinning turbines and then into electricity.',
    'A 500-kilocalorie lunch stores about 2.1 million joules of chemical energy that your body turns into movement and body warmth.',
  ],
  misconception: {
    wrong: 'Cars, appliances and living things use up energy until it is gone.',
    right: 'Energy is never destroyed. It changes from concentrated, useful forms (like fuel or height) into spread-out thermal energy that warms the surroundings.',
  },
  relation: {
    formula: '<i>E</i> = ½<i>mv</i><sup>2</sup> + <i>mgh</i> + <i>E</i><sub>thermal</sub>',
    meaning: 'Total energy E equals kinetic energy (½mv²) plus gravitational potential energy (mgh) plus thermal energy from friction. Here m is mass, v is speed, g is about 9.8 m/s² and h is height.',
  },
  tryThis: [
    'Set “Friction” to 0 and press “Start the train”. Height and motion trade places in the glass column, and no heat appears.',
    'Raise “Friction” to 0.10. The red heat grows and the blue line sinks, but the column stays equally full.',
    'Set “Second hill” 3 m higher than “Start height”. The train always rolls back, whatever its mass.',
    'Double “Mass of the train”. All energies double, yet the train moves in exactly the same way.',
    'Set “Show” to “Bouncing ball” and compare the three balls. The better one bounces, the more slowly the red part grows.',
  ],
  predict: {
    question: 'The train rolls with friction until it comes to rest. What happens to the total energy in the glass column?',
    options: [
      'It shrinks as the train slows down',
      'It stays the same, but turns into heat',
      'It grows, because rubbing adds energy',
    ],
    answer: 1,
    check: 'Set “Second hill” to 38 m and “Friction” to 0.10, and watch the column until the train is trapped.',
    explain: 'The column stays equally full. As the climbs get lower, height and motion turn into heat in wheels, rails and air. The energy has spread out as warmth, not disappeared.',
  },
  quiz: [
    {
      q: 'You coast down a hill on a bike and squeeze the brakes to stop. What happened to your energy of motion?',
      options: [
        'It was used up and no longer exists',
        'It turned into warmth in the brakes and rims',
        'It mostly became the squeal of the brakes',
      ],
      answer: 1,
      why: 'Energy is never destroyed. Friction in the brakes turns your kinetic energy into thermal energy, which is why brake pads and rims get hot. Only a tiny part becomes sound.',
    },
    {
      q: 'A driver doubles her speed from 30 to 60 km/h. Roughly how does her braking distance change?',
      options: [
        'It stays about the same',
        'It becomes about twice as long',
        'It becomes about four times as long',
      ],
      answer: 2,
      why: 'Kinetic energy grows with the square of speed, so twice the speed means four times the energy. The brakes must turn all of it into heat, so the braking distance roughly quadruples.',
    },
    {
      q: 'A 2000-watt kettle and a 1000-watt kettle each boil the same amount of water. What does the 2000-watt kettle do differently?',
      options: [
        'It delivers about the same energy twice as fast',
        'It puts much more energy into the water',
        'It heats the water to a higher temperature',
      ],
      answer: 0,
      why: 'Power is how fast energy moves: 2000 watts means 2000 joules every second. Boiling the same water needs about the same energy either way, so the stronger kettle finishes in about half the time.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 8.3: Conservation of Energy', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/8-3-conservation-of-energy' },
    { title: 'University Physics Volume 1, section 7.3: Work-Energy Theorem', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/7-3-work-energy-theorem' },
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 4 — Conservation of Energy', url: 'https://www.feynmanlectures.caltech.edu/I_04.html' },
  ],
};
