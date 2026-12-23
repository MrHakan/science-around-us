export default {
  id: 'induction',
  title: 'Moving magnets make electricity',
  field: 'physics',
  simple: [
    'Moving a magnet near a coil of wire pushes electric charge along the wire and creates a voltage.',
    'A magnet makes electricity only while something changes. Held still, it does nothing, while faster motion or more loops of wire make a bigger voltage.',
    'Spinning magnets and coils generate about nine tenths of the world’s electricity. The same effect, driven by changing currents instead of spinning parts, also runs wireless chargers and induction hobs.',
  ],
  sections: [
    {
      title: 'Change is what makes electricity',
      body: [
        '<p>Place a fridge magnet next to a piece of wire and nothing happens. Even the strongest magnet held completely still inside a coil produces zero voltage.</p>',
        '<p>Electricity and magnetism link up as soon as something moves. Electric current flowing through a wire makes a magnetic field around it, strong enough to swing a nearby compass needle. The reverse works too, but only when the magnetic field changes.</p>',
        '<p>Move the magnet, spin the coil or change the magnet’s strength, and electrons in the wire start moving. That process is called <span class="term" data-def="Creating a voltage and electric current in a wire by changing the magnetic field passing through it.">electromagnetic induction</span>.</p>',
      ].join(''),
    },
    {
      title: 'Faster motion, more loops, and pushback',
      body: [
        '<p>How much voltage appears in a coil depends on two things: how many wire loops the coil has, and how fast the <span class="term" data-def="The amount of magnetic field passing through the open face of a loop or coil of wire.">magnetic flux</span> through those loops changes.</p>',
        '<p>Push a bar magnet into a coil slowly and you get a small voltage. Plunge it in twice as fast, or double the number of wire turns, and the voltage doubles. Pull the magnet back out and the voltage reverses, pushing current the opposite way.</p>',
        '<p>When the wire forms a closed loop, that induced current makes its own magnetic field that pushes back against the change. Pushing the magnet in feels slightly harder because the coil resists you. That pushback is conservation of energy in disguise: the work your hand does turns into electrical energy in the wire.</p>',
      ].join(''),
    },
    {
      title: 'Power stations, transformers and motors',
      body: [
        '<p>About nine tenths of the world’s electricity comes from spinning generators. Almost all the rest comes from solar cells, which need no magnet. Whether a power station burns fuel, splits uranium, drops water or catches the wind, the turbine’s job is the same: keep magnets and coils spinning past each other.</p>',
        '<p>As the magnet spins, the magnetic field through the coils swings smoothly back and forth every turn. Generators therefore make <span class="term" data-def="Electric current that smoothly reverses direction back and forth many times each second.">alternating current</span> (AC), running through 50 or 60 full cycles a second and reversing direction 100 or 120 times.</p>',
        '<p>Alternating current makes the <span class="term" data-def="Two coils wound on the same iron core that step alternating voltage up or down without wires joining them.">transformer</span> possible. Two coils share an iron core with no wire connecting them; the changing magnetic field from the first coil induces a voltage in the second, scaled by their ratio of turns. Power grids step voltage up to hundreds of thousands of volts for low-loss cross-country lines, then step it safely down near your home.</p>',
        '<p>Run a generator in reverse — send current into a coil sitting inside a magnetic field — and magnetic force makes it spin. That is how nearly every electric motor works.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1820, Danish physicist Hans Christian Ørsted showed that an electric current in a wire makes a nearby compass needle swing. For more than a decade afterward, scientists placed strong magnets beside coils of wire and saw nothing because nothing was changing.</p>',
        '<p>In August 1831, Michael Faraday wound two insulated coils around opposite sides of an iron ring in London. Whenever he connected or disconnected a battery to the first coil, a galvanometer needle on the second coil kicked briefly, then fell back to zero. Two months later he pushed a bar magnet into a hollow copper coil and saw the same kick — and the opposite kick when pulling it out. American physicist Joseph Henry independently found the same effect around the same time, and in 1834 Heinrich Lenz stated the direction rule (<span class="term" data-def="The rule that an induced current always creates a magnetic field opposing the change that caused it.">Lenz’s law</span>). The induced voltage is also called <span class="term" data-def="The voltage created by a battery or a changing magnetic field that pushes charge around a circuit.">electromotive force</span> (EMF).</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Magnet and coil” runs four times slower than real life. It shows the voltage as if almost no current were flowing, so you do not see how the coil brakes the magnet. Each ring stands for 25 turns of wire.</p>',
        '<p>The power station is made very small and very slow. Its magnet turns about 70 times slower than in reality. In a large generator the magnet is an electromagnet inside an iron ring, with three sets of coils that take turns. Wheels driven by water or wind turn much more slowly. They use many magnets, a gearbox or electronics to get the right rhythm.</p>',
        '<p>For the wireless charger, the share of energy that arrives is estimated from the shape of the two coils and typical losses. Real pads differ, and phones also talk to the pad and lower the power when they get warm. A real phone also has a thin magnetic shield behind its coil, which keeps the field away from the battery. Here the field lines run on as if it were not there. Push the phone very far aside, and a little energy arrives again, because there the field comes back down through its coil. It is too weak to charge.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Power-station turbines, wind turbines and bicycle dynamos all turn motion into electricity by spinning magnets and coils past each other.',
    'An induction hob creates a rapidly oscillating magnetic field under the glass, inducing currents straight inside a steel pan so the pan heats while the glass stays cooler.',
    'Wireless phone chargers are split transformers: a coil in the pad makes a changing magnetic field that induces a charging current in the phone.',
    'Electric cars recover energy during braking by switching their motor into a generator, turning motion back into battery charge.',
  ],
  misconception: {
    wrong: 'A strong magnet sitting motionless inside a coil of wire makes a steady electric current.',
    right: 'A still magnet produces zero voltage. Current flows only while the magnetic field passing through the coil is changing.',
  },
  relation: {
    formula: '<i>ℰ</i> = −<i>N</i> (Δ<i>Φ</i><sub>B</sub> / Δ<i>t</i>)',
    meaning: 'The induced voltage ℰ equals the number of turns N multiplied by how fast the magnetic flux ΦB through each turn is changing. The minus sign expresses Lenz’s law: the induced current opposes the change.',
  },
  tryThis: [
    'Press “Stop it inside the coil”. The field through the coil stays high, yet the voltage drops to zero.',
    'Press “Push it in and out” and raise “Speed of the magnet”. Twice the speed gives twice the voltage.',
    'Press “Flip the magnet” and watch the needle: it now swings the other way first.',
    'Choose “Power station” and change “Turns per minute”. The voltage wave gets taller and quicker at the same time.',
    'Choose “Wireless charger” and find out how far off centre the phone can lie before it stops charging.',
  ],
  predict: {
    question: 'The magnet sits still, right in the middle of the coil, where the magnetic flux is highest. What does the voltmeter show?',
    options: [
      'A steady, high voltage',
      'A small voltage that slowly fades',
      'Zero voltage',
    ],
    answer: 2,
    check: 'Press “Stop it inside the coil”, then watch the needle of the voltmeter and read the voltage.',
    explain: 'The flux stays high, but it is not changing, so the voltage is zero. Voltage appears only while the magnet moves, and faster motion makes a taller spike.',
  },
  quiz: [
    {
      q: 'You wind a coil with twice as many loops and push the same magnet through it at the same speed. What happens to the voltage?',
      options: [
        'It stays the same, as the magnet has not changed',
        'It doubles, because each loop adds its own push',
        'It halves, because the longer wire resists more',
      ],
      answer: 1,
      why: 'Every loop of wire feels the same changing magnetic flux, and their voltages add up. Double the turns and the voltage doubles. Moving the magnet twice as fast doubles it too.',
    },
    {
      q: 'Pushing a magnet into a coil feels slightly harder when the coil’s ends are joined into a loop. Why?',
      options: [
        'The induced current makes a field that pushes back',
        'Copper wire is magnetic and grips the magnet',
        'Friction from the wire rubs against the magnet',
      ],
      answer: 0,
      why: 'The current in the closed loop makes its own magnetic field, which opposes the change. Your hand does extra work, and that work becomes electrical energy in the wire.',
    },
    {
      q: 'Power lines carry electricity at hundreds of thousands of volts, but your wall socket gives far less. What lowers the voltage?',
      options: [
        'Long cables use up most of the voltage on the way',
        'A battery bank near your home stores the extra',
        'Transformers, which work only with changing current',
      ],
      answer: 2,
      why: 'In a transformer, the changing field from one coil induces a voltage in a second coil, scaled by their ratio of turns. It needs a changing current, which is one reason grids use alternating current.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 13.1: Faraday’s Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/13-1-faradays-law' },
    { title: 'University Physics Volume 2, section 13.6: Electric Generators and Back Emf', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/13-6-electric-generators-and-back-emf' },
    { title: 'World (Ember electricity data)', by: 'Ember', year: 2026, url: 'https://ember-energy.org/countries-and-regions/world/' },
  ],
};
