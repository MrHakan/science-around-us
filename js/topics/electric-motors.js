export default {
  id: 'electric-motors',
  title: 'Motors, loudspeakers and transformers',
  field: 'physics',
  simple: [
    'A wire with a current in it is pushed sideways when it lies in a magnetic field.',
    'Bend the wire into a coil on an axle and you get a motor. Fix the coil to a paper cone and you get a loudspeaker.',
    'Two coils on one piece of iron can trade voltage for current. This is how electricity travels far without great losses.',
  ],
  sections: [
    {
      title: 'A push at right angles',
      body: [
        '<p>Hold a copper wire between the poles of a strong magnet. Nothing happens, for copper is not magnetic. Now send a current through it. The wire jumps to the side.</p>',
        '<p>The push does not point towards either pole. It stands at right angles to the wire and to the <span class="term" data-def="The state of the space around a magnet or a current, in which other magnets and currents feel a push.">magnetic field</span>. Turn the current round, and the push turns round as well. A stronger magnet, a stronger current or a longer wire gives a stronger push.</p>',
        '<p>The reason lies in the electrons. A charge that moves through a magnetic field is pushed off its path. In a wire, billions of billions of them are pushed the same way, and they take the wire with them.</p>',
      ].join(''),
    },
    {
      title: 'From a push to a turn',
      body: [
        '<p>In a coil, the current runs up one side and down the other. So one side is pushed one way and the opposite side the other way. If the coil sits on an axle, it turns.</p>',
        '<p>But after a quarter turn the pushes only try to stretch the coil. After that they would turn it back. The <span class="term" data-def="A split metal ring on the axle of a motor that reverses the current in the coil every half turn.">commutator</span> solves this. It is a copper ring with gaps, and it swaps the ends of the coil at the right moment. Many modern motors have none. In a washing machine or an electric car, a chip does the swapping.</p>',
        '<p>The same push moves a loudspeaker. There the coil cannot turn. It slides in and out of a ring magnet, in step with a current that carries the music, and shakes a paper cone. The cone shakes the air.</p>',
      ].join(''),
    },
    {
      title: 'Two coils that trade',
      body: [
        '<p>A current makes a magnetic field, and a changing field makes a voltage in any coil nearby. Put two coils on a common ring of iron, feed one with a current that keeps changing direction, and a voltage appears in the other. This is a <span class="term" data-def="Two coils on a shared iron core that change a voltage up or down with the help of alternating current.">transformer</span>.</p>',
        '<p>Each turn of wire gets the same share of voltage. If the second coil has ten times as many turns, it delivers ten times the voltage. Nothing comes for free, though: the current then is ten times smaller. The power, voltage times current, stays almost the same.</p>',
      ].join(''),
    },
    {
      title: 'Why the masts are so tall',
      body: [
        '<p>Every line has some resistance, and the current in it makes heat. Double the current, and the loss is four times as large. So the grid sends its power with as little current as it can, and that means with a very high voltage.</p>',
        '<p>Near the power station a transformer raises the voltage to several hundred thousand volts. Near the town others bring it down in steps. The wires must hang high and far apart, because such a voltage can jump through metres of air. On the whole way from the power station to the socket, about 7 percent is lost worldwide. In some countries it is under 5 percent, in others more than 15.</p>',
        '<p>Transformers need <span class="term" data-def="Electric current that changes its direction many times every second.">alternating current</span>. That is one reason why the current in your socket runs to and fro 50 or 60 times a second.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Force on a wire across a field: <i>F</i> = <i>N</i> · <i>B</i> · <i>I</i> · <i>L</i>. In the model motor, <i>N</i> = 40 turns, <i>B</i> = 0.3 teslas and each side is <i>L</i> = 0.04 metres long. At 1 ampere the push is 0.48 newtons on each side, the weight of about 50 grams.</p>',
        '<p>Transformer: <i>U</i><sub>2</sub> / <i>U</i><sub>1</sub> = <i>N</i><sub>2</sub> / <i>N</i><sub>1</sub>. From 20 to 40 turns, 12 volts become 24.</p>',
        '<p>Loss in a line: the current is <i>I</i> = <i>P</i> / <i>U</i>, the heat <i>I</i>² · <i>R</i>, and so the lost share is <i>P</i> · <i>R</i> / <i>U</i>². For 10 megawatts over 50 kilometres (5 ohms) at 10 kilovolts, that is 10<sup>7</sup> · 5 / 10<sup>8</sup> = 0.5, one half. At 110 kilovolts it is only 0.4 percent.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1820 Hans Christian Ørsted in Copenhagen saw a compass needle move beside a wire with a current. A year later Michael Faraday in London made a wire circle around a magnet, the first electric motor. In 1831 he wound two coils on an iron ring and found that a changing current in one makes a current in the other. That ring was the first transformer.</p>',
        '<p>In the 1880s two systems competed in the United States. Thomas Edison’s company supplied direct current at low voltage and needed a power station in almost every neighbourhood. George Westinghouse used alternating current with transformers, and motors after ideas of Nikola Tesla. Alternating current won. Today electronics can also raise direct current, and some of the longest lines use it.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The motor turns about 35 times slower than a real one of that size, and its coil has no iron inside. The field is drawn as even; in truth it bends near the poles. The loudspeaker is a weight on a spring: a real cone also bends at high notes. The swinging and the waves in the air are slowed down very much, and the cone’s movement is drawn larger than it is.</p>',
        '<p>The transformer has no losses here. Real ones hum and get warm, but large ones pass on more than 99 percent. The line has one kind of wire with 0.1 ohms per kilometre. Real lines for very high voltages use thicker bundles and lose even less.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A phone buzzes because a tiny motor swings a small weight to and fro.',
    'The plug of a charger holds a small transformer that turns the voltage of the socket into about 5 volts or a little more.',
    'An electric car brakes by using its motor as a generator, which charges the battery.',
    'Earphones are loudspeakers with a coil thinner than a pencil.',
  ],
  misconception: {
    wrong: 'The higher the voltage of a power line, the larger the current in it.',
    right: 'For the same power it is the other way round: forty times the voltage needs only a fortieth of the current. The largest lines still carry more than a thousand amperes, because they feed whole cities.',
  },
  relation: {
    formula: '<i>F</i> = <i>B</i> · <i>I</i> · <i>L</i> &nbsp; and &nbsp; <i>U</i><sub>2</sub> / <i>U</i><sub>1</sub> = <i>N</i><sub>2</sub> / <i>N</i><sub>1</sub>',
    meaning: 'The push F on a wire is the field B times the current I times the length L of the wire in the field. In a transformer, the voltages U are in the same ratio as the numbers of turns N.',
  },
  tryThis: [
    'Slide the “Battery voltage” from 4 volts to 0 and on to −4. The motor slows down, stops and turns the other way.',
    'Switch off “Commutator (split ring)”. The coil swings to and fro and stops upright.',
    'Choose “Loudspeaker” and raise the “Pitch”. The current stays the same, but the cone moves less and less.',
    'Choose “Transformer” and set “Turns on the right” to 40. The bulb shines brighter. Then choose “Direct”, and it goes dark.',
    'Choose “Power line” and switch the “Voltage of the line” from 10 kV to 110 kV. Watch the red dots and the lights in the town.',
  ],
  predict: {
    question: 'A line loses half of its power at 10,000 volts. You triple the voltage and send the same power. How large is the loss now?',
    options: [
      'Larger, because the voltage is higher',
      'About a third of what it was',
      'About a ninth of what it was',
    ],
    answer: 2,
    check: 'Choose “Power line”, 50 kilometres. Compare the loss at 10 kV with the loss at 30 kV.',
    explain: 'Three times the voltage needs only a third of the current. The heat grows with the square of the current, so it falls to a ninth: from 50 to about 6 percent.',
  },
  quiz: [
    {
      q: 'A toy car drives backwards after you put the battery in the other way round. Why?',
      options: [
        'The current is reversed, so the pushes on the coil are too',
        'The battery now pulls electricity out of the motor',
        'The magnets in the motor swap their poles',
      ],
      answer: 0,
      why: 'The direction of the push depends on the direction of the current. The magnets stay the same, but every push now points the other way, and the axle turns backwards.',
    },
    {
      q: 'Why does a transformer not work with a battery?',
      options: [
        'A battery is too weak to magnetise the iron',
        'A battery gives a steady current, so the field does not change',
        'The two coils do not touch each other',
      ],
      answer: 1,
      why: 'Only a changing magnetic field makes a voltage in the second coil. Coils never need to touch: with alternating current, the field alone carries the energy across.',
    },
    {
      q: 'What makes the cone of a loudspeaker move?',
      options: [
        'Air that is pumped through the box',
        'Heat from the current, which bends the paper',
        'A coil that is pushed by a magnet',
      ],
      answer: 2,
      why: 'The coil is glued to the cone and hangs in the gap of a magnet. The changing current makes the push change its direction, and the cone follows.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 22.8: Torque on a Current Loop: Motors and Meters', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/22-8-torque-on-a-current-loop-motors-and-meters' },
    { title: 'University Physics Volume 2, section 11.4: Magnetic Force on a Current-Carrying Conductor', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/11-4-magnetic-force-on-a-current-carrying-conductor' },
    { title: 'College Physics 2e, section 23.7: Transformers', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/23-7-transformers' },
    { title: 'Electric power transmission and distribution losses (% of output)', by: 'World Bank', url: 'https://data.worldbank.org/indicator/EG.ELC.LOSS.ZS' },
    { title: 'Electric generators and motors: An overview', by: 'I. G. Boldea', year: 2017, url: 'https://doi.org/10.23919/tems.2017.7911104' },
  ],
};
