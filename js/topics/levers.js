export default {
  id: 'levers',
  title: 'Levers and turning forces',
  field: 'physics',
  simple: [
    'A lever is a stiff bar that turns around a fixed point called a pivot. A seesaw, a spanner and a door are all levers.',
    'What turns a lever is the push times its distance from the pivot. So a small push far out can beat a big push close in.',
    'Levers trade force for distance: the end you push moves further than the load. Scissors, wheelbarrows and your own arm work this way.',
  ],
  sections: [
    {
      title: 'Why a long handle helps',
      body: [
        '<p>Try opening a door by pushing right next to the hinges. It is surprisingly hard. Push the same door near the handle and it swings open easily.</p>',
        '<p>A door is a <span class="term" data-def="A stiff bar or object that turns around a fixed point.">lever</span>. It turns around a fixed line, the hinges, which is its <span class="term" data-def="The fixed point a lever turns around. It is also called the fulcrum.">pivot</span>. What turns it is not your push alone. It is your push multiplied by how far from the pivot you push. This is the push’s <span class="term" data-def="Force times its distance from the pivot, measured in newton-metres. Scientists call it the moment or torque.">turning effect</span>.</p>',
        '<p>So the same push gives twice the turning effect when it is twice as far out. That is why door handles sit far from the hinges. It is also why a long spanner undoes a nut that a short one cannot move.</p>',
      ].join(''),
    },
    {
      title: 'Balancing a seesaw',
      body: [
        '<p>On a seesaw, each person’s weight pulls their side down. Each side’s turning effect is that weight times the distance from the pivot. The side with the bigger turning effect goes down.</p>',
        '<p>So a light child can beat a heavy adult. A 30 kg child sitting 2 m from the pivot balances a 60 kg adult sitting 1 m away on the other side. Half the weight at twice the distance gives the same turning effect.</p>',
        '<p>A seesaw balances when the turning effects on its two sides are equal. If several people sit on one side, add up their turning effects. The same rule works for any lever, from a crane to a pair of kitchen scales.</p>',
      ].join(''),
    },
    {
      title: 'Trading force for distance',
      body: [
        '<p>A crowbar lets you lift a stone far too heavy to lift by hand. You put the pivot close to the stone and push down on the far end. Your small push, far out, makes a big turning effect.</p>',
        '<p>There is a catch. When the bar turns, your end moves much further than the stone’s end. If your hand is five times further from the pivot, it moves five times as far. You never get <span class="term" data-def="What it takes to make something move or change. For a lever, the push times the distance it moves.">energy</span> for free. A lever lets you push more gently, but for longer.</p>',
        '<p>Your forearm works the other way round. Its muscle pulls close to the elbow, so it must pull much harder than the weight in your hand. In return, a short pull of the muscle swings your hand a long way, fast.</p>',
      ].join(''),
    },
    {
      title: 'Levers in disguise',
      body: [
        '<p>Many tools are levers in disguise. A steering wheel or a screwdriver handle is a lever that keeps on turning. Gears pass a turning effect from one wheel to the next. Pulleys trade force for distance in the same way.</p>',
        '<p>Ships use the same idea. A ship’s weight pulls down through one point, and the water pushes up through another. When the ship leans, those two forces make a turning effect that brings it back upright. The page on ship stability shows how.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The moment of a force about a pivot is <i>M</i> = <i>F</i> × <i>d</i>, where <i>d</i> is the perpendicular distance from the pivot to the line of the force. It is measured in newton-metres (N·m). A mass <i>m</i> pulls down with <i>F</i> = <i>mg</i>, with <i>g</i> ≈ 9.8 m/s². In the seesaw example, 30 kg × 9.8 m/s² × 2 m = 588 N·m, and 60 kg × 9.8 m/s² × 1 m = 588 N·m.</p>',
        '<p>A lever at rest obeys two rules. The forces add up to zero, so the pivot pushes up with the total weight. And the clockwise moments add up to the anticlockwise ones. The mechanical advantage is the load force divided by the effort force; for a lever it equals the effort’s distance from the pivot divided by the load’s.</p>',
        '<p>OpenStax works out a wheelbarrow: a 45.0 kg load 7.50 cm from the axle and hands 1.02 m away need an upward lift of only 32.4 N, a mechanical advantage of 13.6. Without friction, the work in equals the work out: effort × distance moved = load × distance moved.</p>',
      ].join(''),
    },
    {
      title: 'Three kinds of lever', deeper: true,
      body: [
        '<p>Levers are sorted by what sits in the middle. In a first-class lever the pivot is in the middle: a seesaw, a crowbar, scissors, pliers. In a second-class lever the load is in the middle, as in a wheelbarrow, whose pivot is the wheel’s axle. These always need less force than the load.</p>',
        '<p>In a third-class lever the effort is in the middle: your forearm, tweezers, a shovel held at the end of its handle. These need more force than the load, but move it further and faster.</p>',
        '<p>In an OpenStax example, the biceps pulls 4.00 cm from the elbow while the hand holds a book 38.0 cm away. To hold the book and the forearm, together 63.7 N, the muscle must pull about 470 N, more than seven times as much.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The plank and the bar are perfectly stiff, and their own weight is ignored. A real 3-metre steel bar would help you a little with its weight, and it would bend. Turning effects are quoted for the level plank: when it tilts, both sides shrink by the same factor, so the result does not change. Within 2 % the two sides count as balanced and the plank settles level.</p>',
        '<p>The door closer pushes back with a steady 18 N·m. Real ones push harder near the closed position and have valves that slow the door. The car weighs 900 kg, and its springs are left out. The jack has a thread of 4 mm per turn; with ordinary rubbing in the thread, about a third of your work reaches the car.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Door handles sit on the side far from the hinges, so a gentle push opens the door.',
    'A long wheel brace frees a stuck wheel nut that a short spanner cannot move.',
    'Scissors cut thick card best close to the pivot, where the blades squeeze hardest.',
    'A wheelbarrow lets you lift a load many times heavier than you could carry in your arms.',
    'Oars, bottle openers and nail clippers are all levers.',
  ],
  misconception: {
    wrong: 'On a seesaw, the heavier side always goes down.',
    right: 'What counts is weight times distance from the pivot. A light child sitting far out can lift a heavy adult sitting close in.',
  },
  relation: {
    formula: '<i>M</i> = <i>F</i> × <i>d</i> &nbsp;·&nbsp; balance: Σ<i>M</i><sub>clockwise</sub> = Σ<i>M</i><sub>anticlockwise</sub>',
    meaning: 'The moment (turning effect) M, in newton-metres, is the force F times its perpendicular distance d from the pivot. A lever balances when the clockwise moments add up to the anticlockwise moments.',
  },
  tryThis: [
    'Drag the left person on the seesaw towards the middle. At 2 m the result says “Balanced”: 30 kg at 2 m matches 60 kg at 1 m.',
    'Set “Right person” to 120 kg at 1 m. Now move the left person out to 3.6 m. It is not enough: 30 kg would need 4 m.',
    'Set “Show” to “Door”. With “Push” at 30 N, bring “Distance from the hinge” down in steps. Below 60 cm the door stays shut.',
    'Set “Show” to “Car” and shorten “Your end of the bar”. Below about 1.1 m even your whole weight no longer lifts the car.',
    'Press “Turn the jack” and compare the two distances: many metres for the hand, a few centimetres for the car.',
  ],
  predict: {
    question: 'A 30 kg child sits 3 m left of the pivot, a 60 kg adult 1 m to the right. Where must the child sit to balance the adult?',
    options: [
      '1 m from the pivot, like the adult',
      '2 m from the pivot',
      'Nowhere: the adult is heavier',
    ],
    answer: 1,
    check: 'Set “Show” to “Seesaw” and lower “Left distance” until the result says “Balanced”.',
    explain: 'Balance means equal turning effects. The adult gives 60 kg times 1 m. The child matches that at 2 m, because 30 kg times 2 m is the same. Half the weight needs twice the distance.',
  },
  quiz: [
    {
      q: 'A wheel nut is stuck tight. Which change helps you most to undo it?',
      options: [
        'Use a spanner with a longer handle',
        'Grip the spanner closer to the nut',
        'Turn the spanner faster and harder',
      ],
      answer: 0,
      why: 'The turning effect is your push times its distance from the nut. A longer handle lets the same push turn harder. Gripping closer to the nut makes it weaker.',
    },
    {
      q: 'A 60 kg parent sits 1 m from a seesaw’s pivot. Where must their 20 kg child sit to balance them?',
      options: [
        '1 m from the pivot',
        '2 m from the pivot',
        '3 m from the pivot',
        'Nowhere: the parent is heavier',
      ],
      answer: 2,
      why: 'The parent’s side has 60 kg times 1 m. The child has a third of the weight, so needs three times the distance: 20 kg times 3 m matches it.',
    },
    {
      q: 'A crowbar lets you raise a heavy stone with a small push. What is the price you pay?',
      options: [
        'Nothing: the bar adds energy of its own',
        'Your hand moves much further than the stone rises',
        'The stone rises faster than your hand moves',
      ],
      answer: 1,
      why: 'A lever never creates energy. Your small push acts over a long distance, while the big force on the stone acts over a short one.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, 12.1 — Conditions for Static Equilibrium', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium' },
    { title: 'OpenStax College Physics 2e, 9.5 — Simple Machines', url: 'https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines' },
    { title: 'OpenStax College Physics 2e, 9.6 — Forces and Torques in Muscles and Joints', url: 'https://openstax.org/books/college-physics-2e/pages/9-6-forces-and-torques-in-muscles-and-joints' },
  ],
};
