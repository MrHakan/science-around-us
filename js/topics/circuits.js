export default {
  id: 'circuits',
  title: 'Electric circuits',
  field: 'physics',
  simple: [
    'An electric circuit is a closed loop of wire that lets electric charge flow around from a power source and back.',
    'Voltage is the electrical push, current is the rate of flow, and resistance holds the flow back.',
    'Homes wire lamps and sockets in parallel so each one gets full voltage and works on its own.',
  ],
  sections: [
    {
      title: 'A closed loop of moving charge',
      body: [
        '<p>Flip a wall switch and a lamp lights up at once. Break the wire anywhere along the path, and the lamp goes dark. Electricity needs a complete, unbroken loop called a <span class="term" data-def="A complete, closed loop of conducting material that allows electric charge to flow continuously.">circuit</span>.</p>',
        '<p>Metal wires are already packed with mobile electrons. When you connect a battery, it pushes those electrons all round the loop at once, like water filling a closed ring of pipe. Individual electrons actually drift slowly, well under a millimetre per second in an ordinary wire, yet the electrical push travels through the whole loop almost instantly.</p>',
      ].join(''),
    },
    {
      title: 'Voltage, current and resistance',
      body: [
        '<p>Three numbers describe what happens in any circuit. <span class="term" data-def="The electrical push from a battery or supply, measured in volts — the energy given to each unit of charge.">Voltage</span>, measured in volts, is the push from the battery or wall supply. An AA battery supplies 1.5 volts, a USB phone charger gives 5 volts, and wall sockets deliver 230 volts in Europe and Türkiye or 120 volts in North America.</p>',
        '<p><span class="term" data-def="The rate at which electric charge flows past a point in a wire, measured in amperes (amps).">Current</span>, measured in amperes, counts how much charge flows past a point every second. <span class="term" data-def="How strongly a wire or device opposes the flow of electric current, measured in ohms.">Resistance</span>, measured in ohms, is how hard a bulb or wire pushes back against that flow. Double the voltage and the current doubles. Double the resistance and the current drops in half.</p>',
        '<p>Together, voltage and current set the <span class="term" data-def="The rate at which electrical energy turns into light, heat or motion, measured in watts.">power</span> delivered to a device, measured in watts. An LED bulb uses about 5 to 10 watts, while an electric kettle draws about 2 000 to 3 000 watts to boil water fast.</p>',
      ].join(''),
    },
    {
      title: 'Series and parallel wiring',
      body: [
        '<p>Two bulbs can share a battery in two main ways. In a <span class="term" data-def="A circuit with a single path, so the same current passes through every part one after another.">series</span> circuit, the bulbs sit in one single loop. The exact same current flows through both bulbs, and they split the battery’s voltage between them. If either bulb breaks or the switch opens, the whole loop stops.</p>',
        '<p>In a <span class="term" data-def="A circuit split into separate branches, so every branch gets the full voltage of the power source.">parallel</span> circuit, each bulb sits on its own branch across the battery. Every branch gets the full battery voltage, so both bulbs shine brightly and each branch draws its own current. Houses use parallel wiring so turning off one bedroom lamp leaves the kitchen light and fridge running.</p>',
        '<p>Wiring safely also requires protection against a <span class="term" data-def="An accidental path with almost no resistance, causing a dangerously large surge of current.">short circuit</span>, where a wire bypasses the load with almost no resistance. Because resistance is tiny, current surges and heats the wires. Fuses and circuit breakers detect that overload and break the loop before a fire can start.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1800, Alessandro Volta stacked discs of zinc, copper and brine-soaked cloth to build the first battery, giving scientists a steady electric current for the first time. In 1825 and 1826, Georg Simon Ohm published careful measurements of wires of different lengths and metals. They led him to the simple rule linking voltage, current and resistance, which he explained in full in a book of 1827.</p>',
        '<p>Two decades later, Gustav Kirchhoff stated the two conservation rules behind every circuit diagram: total current entering any junction equals the current leaving it, and voltage gains equal voltage drops around every closed loop. Those rules reflect conservation of electric charge and conservation of energy.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab treats each bulb as a fixed resistance and gives the battery and the connecting wires none. The wire in a real old-style bulb resists much more when it is hot, and a battery sags a little when much current flows. The electrons in the lab run visibly fast. Real ones drift less than a millimetre per second.</p>',
        '<p>In “A house” only four lamps are shown. A real house joins several lamps and sockets to each fuse, but still side by side. Its current goes back and forth 50 or 60 times a second, which the lab slows down.</p>',
        '<p>In “Bird on a power line” the voltages are those of a common local line, and the resistance of the bird is a rough value. On very high lines the alternating field makes a tiny current flow in the bird even without a second contact. Birds seem to feel it, and they rarely sit there.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'House lights are wired in parallel so switching off one lamp does not cut power to the rest of the room.',
    'A fuse melts or a breaker trips when too many high-power appliances draw more current than the wall wire can safely carry.',
    'An electric kettle uses about 2 000 to 3 000 watts, roughly three hundred times the power of a single LED bulb.',
    'A phone charger converts high-voltage wall power down to a steady 5 volts for safe charging.',
  ],
  misconception: {
    wrong: 'A light bulb uses up electric current, so less current leaves the bulb than enters it.',
    right: 'The exact same current flows into a bulb and back out of it. What gets used up is electrical energy, which turns into light and heat.',
  },
  relation: {
    formula: '<i>V</i> = <i>I</i><i>R</i>, &nbsp; <i>P</i> = <i>V</i><i>I</i>',
    meaning: 'Voltage V (volts) equals current I (amperes) times resistance R (ohms). Electrical power P (watts) equals voltage times current.',
  },
  tryThis: [
    'Compare the current before and after bulb B. The numbers are exactly the same.',
    'Switch “Wiring” to “Parallel: two branches”. Both bulbs get much brighter, because each now has the full battery voltage.',
    'In parallel, raise “Resistance of bulb B” to 20 Ω. B gets dimmer, while A does not change.',
    'Press “Open or close the switch”. The electrons stop everywhere at once.',
    'Choose “Bird on a power line” and raise “Current in the wire” to 400 amperes. The feet still differ by only a few thousandths of a volt.',
  ],
  predict: {
    question: 'Two bulbs share one series loop with a battery. Compared with the current flowing into Bulb B, how much current flows out of it?',
    options: [
      'Less, because the bulb uses some of it up',
      'Exactly the same amount',
      'More, because the battery pulls it back harder',
    ],
    answer: 1,
    check: 'Keep “Wiring” on “Series: one loop”. Compare the number on the wire before bulb B with the number just after it.',
    explain: 'Both numbers show the same current, and the dots move at the same speed all round the loop. A bulb uses up energy, which becomes light and heat, but never current.',
  },
  quiz: [
    {
      q: 'You flip a switch and the ceiling lamp lights at once, although electrons drift slowly through the wire. How?',
      options: [
        'Electrons race through the wire at nearly light speed',
        'The wire is already full of electrons, all pushed at once',
        'The switch stores charge and fires it to the lamp',
      ],
      answer: 1,
      why: 'Metal wires are packed with mobile electrons. Closing the switch pushes all of them round the loop at once, like water in a full ring of pipe. Each electron drifts slowly, but the push travels almost instantly.',
    },
    {
      q: 'A bedroom lamp burns out, yet the kitchen light and the fridge keep working. Why?',
      options: [
        'Each one sits on its own parallel branch',
        'They are in series, so current skips the dead lamp',
        'The dead lamp passes its spare current to the others',
      ],
      answer: 0,
      why: 'Homes are wired in parallel. Each lamp or appliance sits on its own branch across the full supply voltage, so a break in one branch leaves the other branches complete and working.',
    },
    {
      q: 'A damaged cable lets two wires touch, so current bypasses the lamp. Why can this start a fire?',
      options: [
        'It raises the supply voltage far above normal',
        'It makes the wires’ resistance very high',
        'Almost no resistance lets a huge current heat the wires',
      ],
      answer: 2,
      why: 'A short circuit gives the current a path with almost no resistance, so the current surges and heats the wires. Fuses and circuit breakers detect the overload and break the loop before a fire starts.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 9.4: Ohm’s Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law' },
    { title: 'University Physics Volume 2, section 10.2: Resistors in Series and Parallel', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel' },
  ],
};
