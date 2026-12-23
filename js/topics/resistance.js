export default {
  id: 'resistance',
  title: 'Current, voltage and resistance',
  field: 'physics',
  simple: [
    'Voltage is the push on electrons, and current is how many of them pass each second.',
    'Every wire holds the current back a little. Long, thin wires resist more than short, thick ones, and some metals resist far more than others.',
    'Where a current is held back, heat appears. That warms your toast, and it also wastes energy in cables.',
  ],
  sections: [
    {
      title: 'A push, a flow and something in the way',
      body: [
        '<p>Think of water in a hose. The tap decides how hard the water is pushed. The hose decides how much gets through. Electricity in a wire behaves much the same way.</p>',
        '<p>The push is called <span class="term" data-def="How hard electricity is pushed from one point to another, measured in volts.">voltage</span> and is measured in volts. The flow is called <span class="term" data-def="How much electric charge passes a point every second, measured in amperes.">current</span> and is measured in amperes. Whatever holds the flow back is called <span class="term" data-def="How strongly something holds back an electric current, measured in ohms.">resistance</span> and is measured in ohms.</p>',
        '<p>In a metal wire that stays at the same temperature, the rule is very plain. Twice the voltage gives twice the current. Twice the resistance gives half the current. This rule is known as Ohm’s law.</p>',
      ].join(''),
    },
    {
      title: 'What makes a wire resist',
      body: [
        '<p>A metal is a lattice of atoms with loose electrons wandering between them. A voltage makes the whole swarm of electrons drift one way. On their journey they are thrown off course again and again, and each time they lose some of the energy that the push has given them.</p>',
        '<p>A longer wire means more obstacles on the way, so it resists more. A thicker wire offers more room side by side, so it resists less. The third point is the metal itself. In pure copper the atoms stand in tidy rows and hardly disturb the electrons. In a mixture such as <span class="term" data-def="A mixture of nickel and chromium that resists strongly and does not burn away in air, used for heating wires.">nichrome</span>, the wrong neighbours sit everywhere, and it resists about 65 times more.</p>',
        '<p>The electrons themselves crawl. In a house wire they drift less than a millimetre per second. The lamp still lights at once, because the push spreads through the whole wire almost as fast as light.</p>',
      ].join(''),
    },
    {
      title: 'Lost energy turns into heat',
      body: [
        '<p>The energy that electrons lose goes into the trembling of the atoms. The wire gets warm. In a toaster this is the whole point: several metres of thin nichrome ribbon get so hot that they glow. The thick copper cable carries the same current, but it holds it back so little that it stays cool.</p>',
        '<p>Heating wires are therefore made to resist, and cables are made not to. A cable that is too thin for its job, or rolled up tightly on a reel, can get dangerously hot.</p>',
        '<p>Your body has a resistance too. Dry skin protects you well against a battery, but not against a wall socket. A current of a tenth of an ampere through the chest can stop the heart from beating properly.</p>',
      ].join(''),
    },
    {
      title: 'No resistance at all',
      body: [
        '<p>Cool a metal, and its atoms tremble less, so its resistance falls. In some materials something stranger happens. Below a certain temperature the resistance does not just get small. It vanishes.</p>',
        '<p>Such a material is called a <span class="term" data-def="A material that has no electrical resistance at all below a certain low temperature.">superconductor</span>. A current started in a ring of it goes round for years without any battery. Hospitals use this in MRI scanners, whose strong magnets are coils of superconducting wire bathed in liquid helium. A magnet can even float over a piece of superconductor, held up by currents that never tire.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Ohm’s law: <i>U</i> = <i>R</i> · <i>I</i>, with the voltage <i>U</i> in volts, the resistance <i>R</i> in ohms and the current <i>I</i> in amperes. Many books write <i>V</i> instead of <i>U</i>.</p>',
        '<p>The resistance of a wire: <i>R</i> = <i>ρ</i> · <i>L</i> / <i>A</i>. <i>L</i> is the length, <i>A</i> the area of its cut face, and <i>ρ</i> the resistivity of the metal. For copper it is 0.017 ohms for a wire one metre long and one square millimetre thick, for iron about 0.1, for nichrome about 1.1.</p>',
        '<p>Example: one metre of nichrome wire, 0.3 mm thick, has <i>A</i> = 0.071 mm². So <i>R</i> = 1.1 · 1 / 0.071 = 15.6 ohms. At 3 volts, 3 / 15.6 = 0.19 amperes flow.</p>',
        '<p>The heat: <i>P</i> = <i>U</i> · <i>I</i> = <i>I</i>² · <i>R</i>. In a toaster, 4² · 57 gives about 910 watts. In its cable, 4² · 0.07 gives about one watt.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Georg Simon Ohm, a school teacher in Cologne, measured currents through wires of different lengths and published his law in 1826 and 1827. At first few people took it seriously. Today the unit of resistance carries his name.</p>',
        '<p>In 1911 Heike Kamerlingh Onnes in Leiden cooled mercury with liquid helium and saw its resistance disappear at 4.2 kelvin. For 75 years, superconductors needed such extreme cold. In 1987 a ceramic of yttrium, barium, copper and oxygen turned out to work at 92 kelvin, which cheap liquid nitrogen can reach. How these ceramics manage it is still not fully understood.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The enlarged wires show a few dozen atoms and electrons in place of billions of billions. Real electrons dash about far faster than drawn, and they behave as waves, which is why tidy rows of atoms disturb them so little. The lab also keeps the resistance of a wire constant, although a glowing wire resists somewhat more than a cold one.</p>',
        '<p>The body is a rough average. Real values differ from person to person, with the place that is touched and with the kind of current. The limits on the scale are for alternating current, as in a wall socket. The steady current of a battery hardly ever locks the muscles. Never test it: no voltage from a socket is safe to touch. The floating magnet follows a simple model with mirror images of its field, and its trembling is shown about eight times slower than it is.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A hair dryer, a kettle and an electric oven are all heating wires with the right resistance.',
    'An extension cable on a reel should be unrolled before you plug in a heater, or it can melt.',
    'The volume knob on many devices is a resistor with a sliding contact.',
    'Trains in Japan float on superconducting magnets and have reached 603 kilometres per hour in tests.',
  ],
  misconception: {
    wrong: 'The current gets used up on its way, so less comes back than went out.',
    right: 'The same number of electrons leaves a lamp or a toaster as enters it. What they hand over on the way is energy, not themselves.',
  },
  relation: {
    formula: '<i>U</i> = <i>R</i> · <i>I</i> &nbsp; and &nbsp; <i>R</i> = <i>ρ</i> · <i>L</i> / <i>A</i>',
    meaning: 'Voltage U equals resistance R times current I. A wire resists more the longer it is (L), the thinner it is (small area A) and the higher the resistivity ρ of its metal.',
  },
  tryThis: [
    'Move “Voltage” from 1 to 2 to 4 volts. Each time the voltage doubles, the ammeter and the red point on the graph show twice the current.',
    'Set the “Voltage” to 6 volts and shorten the “Length of the wire” to 0.2 metres. The wire gets so hot that it glows.',
    'Choose copper as the “Metal”. The line in the graph gets very steep, and the supply soon stops at its limit of 5 amperes.',
    'Choose “Toaster” and press “Push the toaster lever”. Compare the watts of one metre of heating wire with those of one metre of cable.',
    'Choose “Superconductor”, cool the disc below 92 kelvin and switch off “Wooden block under the magnet”. The magnet stays in the air.',
  ],
  predict: {
    question: 'A wire is connected to 3 volts. You replace it with one that is twice as thick across, of the same metal and length. What happens to the current?',
    options: [
      'It stays the same, because the voltage is the same',
      'It doubles, because the wire is twice as thick',
      'It becomes four times as large',
    ],
    answer: 2,
    check: 'Choose nichrome at 3 volts. Read the current at a “Thickness” of 0.3 mm, then at 0.6 mm.',
    explain: 'Current passes through the whole cut face of the wire. Twice the width means four times the area, so the resistance drops to a quarter and the current rises from 0.19 to 0.77 amperes.',
  },
  quiz: [
    {
      q: 'You plug a powerful heater into a long, thin extension cable. Why does the cable get warm?',
      options: [
        'It holds back the large current, and that makes heat',
        'Heat flows from the heater back along the cable',
        'The voltage leaks out through the plastic cover',
      ],
      answer: 0,
      why: 'A long, thin wire has more resistance. A large current that is held back sets heat free all along the cable. Thicker copper would stay cooler.',
    },
    {
      q: 'An ammeter shows 2 amperes just before a lamp. What does a second one show just after the lamp?',
      options: [
        'A little less, because the lamp uses some current',
        'Nothing, because the lamp turns it all into light',
        'Exactly 2 amperes, the same as before the lamp',
      ],
      answer: 2,
      why: 'Electrons are not used up. As many leave the lamp as enter it. The lamp takes energy out of the flow, and the voltage across it shows how much.',
    },
    {
      q: 'Why can you touch both ends of a 1.5 volt battery without harm?',
      options: [
        'Batteries contain only a small amount of electricity',
        'Its push drives almost no current through your skin',
        'Direct current cannot pass through a human body',
      ],
      answer: 1,
      why: 'Dry skin resists strongly. With only 1.5 volts to push it, far less than a thousandth of an ampere flows, and you do not feel it.',
    },
  ],
  sources: [
    { title: 'College Physics 2e, section 20.2: Ohm’s Law: Resistance and Simple Circuits', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits' },
    { title: 'University Physics Volume 2, section 9.2: Model of Conduction in Metals', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/9-2-model-of-conduction-in-metals' },
    { title: 'University Physics Volume 2, section 9.6: Superconductors', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/9-6-superconductors' },
    { title: 'Conduction of electrical current to and through the human body: a review', by: 'R. M. Fish, L. A. Geddes', year: 2009, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2763825/' },
  ],
};
