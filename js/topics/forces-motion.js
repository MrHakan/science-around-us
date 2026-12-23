export default {
  id: 'forces-motion',
  title: 'Forces change motion',
  field: 'physics',
  simple: [
    'A force is a push or a pull. Without an unbalanced force, a still object stays still and a moving object keeps moving.',
    'A bigger unbalanced force changes speed faster. Heavier objects need a bigger push to change speed at the same rate.',
    'You feel forces every time a bus brakes, a heavy sofa resists your push, or a rolling ball slows down.',
  ],
  sections: [
    {
      title: 'Why things stop',
      body: [
        '<p>Slide a book across a table and it glides a short way, then stops. Roll a marble across a carpet and it stops even sooner. Everyday life makes it look as if motion runs out on its own.</p>',
        '<p>What actually stops the book is a hidden backward push called <span class="term" data-def="A force that resists two surfaces sliding past each other.">friction</span>, along with a little air drag. Take friction away, as on smooth ice or in empty space, and a moving object keeps gliding at the same speed in a straight line forever.</p>',
        '<p>Objects naturally keep doing whatever they are already doing. Still things stay still, and moving things keep moving steadily. This tendency is called <span class="term" data-def="The tendency of an object to stay still or keep moving steadily unless an unbalanced force acts on it.">inertia</span>.</p>',
      ].join(''),
    },
    {
      title: 'How pushes change motion',
      body: [
        '<p>Often several forces act on an object at once. What matters is the <span class="term" data-def="The overall force left after all pushes and pulls on an object are added together.">net force</span> — the overall push left after opposing forces cancel out.</p>',
        '<p>When the net force is zero, motion does not change. When the net force is not zero, the object speeds up, slows down, or turns. Any change in speed or direction is called <span class="term" data-def="The rate at which an object speeds up, slows down, or changes direction.">acceleration</span>.</p>',
        '<p>Two things set how fast an object accelerates: the net force and its mass. Double the net force and you double the acceleration. Double the mass and you cut the acceleration in half.</p>',
      ].join(''),
    },
    {
      title: 'Pushes always come in pairs',
      body: [
        '<p>Forces never act alone. They always come in equal and opposite pairs between two objects. When you push a wall forward, the wall pushes you backward with the exact same strength.</p>',
        '<p>That explains how a rocket speeds up in empty space. It does not need air to push against. Its engine throws hot exhaust gas backward at high speed, and the gas pushes the rocket forward just as hard.</p>',
      ].join(''),
    },
    {
      title: 'Grip, sliding, and hard-to-stop motion',
      body: [
        '<p>Try pushing a heavy sofa across a wooden floor. At first it refuses to budge. <span class="term" data-def="The friction holding two surfaces still against a push, growing to match the push up to a limit.">Static friction</span> grows to match your push, keeping the net force at zero.</p>',
        '<p>Push hard enough to break that grip and the sofa starts sliding. Once moving, <span class="term" data-def="The friction acting between two surfaces that are already sliding past each other.">kinetic friction</span> is slightly weaker than the maximum static grip. That is why a heavy crate often lurches forward the moment it gives way.</p>',
        '<p>Moving objects also carry <span class="term" data-def="How hard a moving object is to stop, equal to its mass multiplied by its velocity.">momentum</span>, which depends on both mass and velocity. A fully loaded cargo ship moving slowly carries enormous momentum. Even after its engines shut off, it can glide for kilometres while water drag slowly bleeds that momentum away.</p>',
        '<p>Changing momentum quickly takes a large force. That is why seatbelts and airbags stretch a stop over a longer fraction of a second.</p>',
      ].join(''),
    },
    {
      title: 'Newton’s three laws and the maths', deeper: true,
      body: [
        '<p>In 1687 Isaac Newton summarised how forces govern motion in three compact rules:</p>',
        '<ul> <li><strong>First law (inertia)</strong> — an object at rest stays at rest, and a moving object keeps moving at constant velocity, unless an unbalanced net force acts on it.</li> <li><strong>Second law (<i>F</i> = <i>ma</i>)</strong> — when a net force acts, the object accelerates in the direction of that force, with acceleration equal to net force divided by mass.</li> <li><strong>Third law (action and reaction)</strong> — forces always come in equal and opposite pairs between two objects.</li> </ul>',
        '<p>Momentum is written <i>p</i> = <i>mv</i>, mass multiplied by velocity. A force equals the rate at which momentum changes, so doubling the stopping time halves the force needed.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Everyday friction misled thinkers for almost two thousand years into believing motion needed a constant push. In the early 1600s Galileo Galilei rolled bronze balls down smooth wooden ramps and timed them. He also saw that a pendulum swings back up to nearly its old height, even when a nail catches its string on the way. So a ball that rolls down one ramp, he argued, would climb a second one to the same height, however gentle the slope, if nothing slowed it. Make the second slope completely flat, and without friction the ball would roll on without end.</p>',
        '<p>Newton built on Galileo’s insight in his 1687 <em>Principia</em>, uniting motion on Earth with the orbits of the planets. Today, every spacecraft coasting across the Solar System confirms the first law directly: once its engines cut out, a probe such as Voyager 1 cruises on for decades. Only tiny puffs of gas now and then keep its antenna turned towards Earth.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The crate moves along one straight line, and friction follows a simple rule: it is proportional to the weight. Air drag and the heating of the floor are ignored. The runner lets go of the extra push at 6 metres per second, because no person can push hard while sprinting.</p>',
        '<p>In the bus, people are treated as stiff sticks balanced on their feet, with a rough rule for taking a step. Real people bend, react late and grab whatever is near. The gas in the rocket is drawn as a few hundred balls that never hit each other. A real chamber holds far more particles than anyone could draw, and its nozzle also gains some push from the gas on its slanted walls. The rocket scene runs ten times faster than real time.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'When a bus brakes suddenly, your body keeps moving forward — that is inertia, and why seatbelts lock.',
    'A cargo ship keeps gliding for kilometres after its engines stop because water drag is small compared with its momentum.',
    'A rocket speeds up in empty space by throwing exhaust gas backward and feeling the equal forward push.',
    'Starting a heavy wardrobe sliding takes a harder shove than keeping it moving, because static friction is stronger than kinetic friction.',
  ],
  misconception: {
    wrong: 'A moving object needs a steady push to keep moving.',
    right: 'Steady motion needs zero net force. You only keep pushing a trolley or pedalling a bike to cancel out friction and air drag.',
  },
  relation: {
    formula: '<i>F</i><sub>net</sub> = <i>m</i><i>a</i>',
    meaning: 'The net (unbalanced) force F<sub>net</sub> in newtons equals mass m in kilograms times acceleration a in metres per second squared. One newton accelerates 1 kg by 1 m/s².',
  },
  tryThis: [
    'Drag “Push” down to 0 and slowly up again. The crate stays stuck until your push beats the grip, at about 125 newtons.',
    'Press “Stop pushing” while the crate is moving. Friction takes away its speed, and the line on the chart falls to zero.',
    'Switch on “Air cushion (no friction)”, let the crate get going, then press “Stop pushing”. The line on the chart stays flat.',
    'Set “Show” to “Bus” and press “Brake the bus”. Watch the suitcase line on the chart: it hardly drops until the suitcase hits the front.',
    'Set “Show” to “Astronaut” and press “Throw a ball” three times. Every ball adds a bit more speed.',
  ],
  predict: {
    question: 'The crate glides on an air cushion, with no friction at all. You stop pushing. What happens to the crate?',
    options: [
      'It slows down and soon stops',
      'It keeps gliding at the same speed',
      'It speeds up a little more',
    ],
    answer: 1,
    check: 'Switch on “Air cushion (no friction)”, let the crate get moving, then press “Stop pushing” and watch the chart.',
    explain: 'With no push and no friction, the net force is zero, so nothing changes the motion. The line on the chart stays flat: the crate keeps gliding at the same speed.',
  },
  quiz: [
    {
      q: 'A bus brakes hard and your body lurches forward. What makes you lurch?',
      options: [
        'A forward push from the brakes',
        'Your body keeps moving as the bus slows',
        'Air in the bus rushes forward',
      ],
      answer: 1,
      why: 'No forward force acts on you. Your body simply keeps moving at the old speed (inertia) while the bus slows beneath you, until a seatbelt or seat stops you.',
    },
    {
      q: 'You give an empty shopping trolley and a full one the same push. Which one speeds up faster?',
      options: [
        'The empty trolley',
        'The full trolley',
        'Both speed up equally',
      ],
      answer: 0,
      why: 'The same net force gives a smaller mass a bigger acceleration. Double the mass and the same push gives only half the speed-up.',
    },
    {
      q: 'In empty space there is no air to push against. How does a rocket speed up there?',
      options: [
        'It pushes against empty space',
        'The Sun’s gravity pulls it along',
        'Its exhaust gas pushes it forward',
      ],
      answer: 2,
      why: 'Forces come in pairs. The engine throws hot gas backward, and the gas pushes the rocket forward just as hard. No air is needed.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 1, section 5.2: Newton’s First Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/5-2-newtons-first-law' },
    { title: 'University Physics Volume 1, section 6.2: Friction', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-1/pages/6-2-friction' },
    { title: 'Two New Sciences, pp. 160–243 (balls on ramps, the pendulum and the nail)', by: 'Galileo Galilei', year: 1638, url: 'https://galileoandeinstein.phys.virginia.edu/tns_draft/tns_160to243.html' },
    { title: 'Voyager 1 Fires Up Thrusters After 37 Years', by: 'NASA', year: 2017, url: 'https://science.nasa.gov/missions/voyager-program/voyager-1-fires-up-thrusters-after-37-years' },
  ],
};
