export default {
  id: 'capacitors',
  title: 'Capacitors: storing charge',
  field: 'physics',
  simple: [
    'A capacitor is two pieces of metal close together with a gap that does not conduct. Charge can wait on them, but not cross.',
    'It fills and empties far faster than a battery, so it can give a short, very strong burst.',
    'You use capacitors all day: under the glass of your phone, in its circuits, and in camera flashes.',
  ],
  sections: [
    {
      title: 'Two plates and a gap',
      body: [
        '<p>Connect a battery to two metal plates that face each other without touching. For a brief moment a current flows. Electrons leave one plate and crowd onto the other. Then the flow stops, because the electrons cannot cross the gap.</p>',
        '<p>One plate is now positive, the other negative. The two charges attract each other across the gap and hold each other in place. Take the battery away, and the charge stays. A device that does this is called a <span class="term" data-def="Two conductors separated by a gap that does not conduct, able to hold separated electric charge.">capacitor</span>.</p>',
        '<p>The space between the plates is changed too. Any charge you put there would be pushed towards one plate. We say there is an <span class="term" data-def="The state of the space around charges, in which other charges feel a push or a pull.">electric field</span> in the gap. That is where the energy sits.</p>',
      ].join(''),
    },
    {
      title: 'How much fits on',
      body: [
        '<p>How much charge a capacitor takes for each volt is called its <span class="term" data-def="How much charge a capacitor holds for each volt, measured in farads.">capacitance</span>. Bigger plates have more room. A narrower gap helps as well, because the two charges then hold on to each other more strongly.</p>',
        '<p>Fill the gap with glass or plastic, and even more fits on. The molecules of the filling cannot travel, but their charges shift a little towards the plates. That weakens the field, so the battery can push more electrons on. With glass, about six times more fits on than with air.</p>',
        '<p>Real capacitors use every trick at once. Long strips of metal foil, with a separator thinner than a hair, are rolled up into a small can. A device the size of a fingertip can hide a strip as long as your arm.</p>',
      ].join(''),
    },
    {
      title: 'Fast in, fast out',
      body: [
        '<p>An empty capacitor fills quickly at first. The more charge is on it, the more it pushes back, and the slower it goes. The last bit takes longest. Emptying follows the same curve the other way round.</p>',
        '<p>A battery makes its electricity by a chemical reaction, and that takes time. A capacitor only has to let its electrons go. It stores much less energy than a battery of the same size, but it can hand it over in a thousandth of a second.</p>',
        '<p>Camera flashes use this. So does the <span class="term" data-def="A device that sends a short, strong current through the chest to stop disordered activity of the heart.">defibrillator</span>, which gathers energy for a few seconds and then sends it through the chest all at once. And because a capacitor stays charged after the plug is pulled, the inside of an old television can be dangerous hours later.</p>',
      ].join(''),
    },
    {
      title: 'Feeling without touching',
      body: [
        '<p>Anything that conducts changes a capacitor when it comes near. Phone screens use this. A grid of see-through strips under the glass forms hundreds of tiny capacitors, and a finger draws away part of their field. A chip measures each crossing many times a second and works out where you point.</p>',
        '<p>Computer memory uses the same idea in an even smaller size. Every bit in the working memory of a computer is one microscopic capacitor, full or empty.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Charge: <i>Q</i> = <i>C</i> · <i>U</i>, with the capacitance <i>C</i> in farads and the voltage <i>U</i> in volts. Two flat plates: <i>C</i> = <i>ε</i><sub>0</sub> · <i>ε</i><sub>r</sub> · <i>A</i> / <i>d</i>, where <i>A</i> is the area of a plate, <i>d</i> the gap and <i>ε</i><sub>0</sub> = 8.85 · 10<sup>−12</sup> farads per metre. <i>ε</i><sub>r</sub> is 1 for air, about 2.3 for plastic and about 6 for glass.</p>',
        '<p>Example: plates 20 cm wide have an area of 0.0314 m². With 2 mm of air between them, <i>C</i> = 8.85 · 10<sup>−12</sup> · 0.0314 / 0.002 = 139 picofarads. At 100 volts they hold 13.9 nanocoulombs, about 87 billion electrons.</p>',
        '<p>Energy: <i>E</i> = ½ · <i>C</i> · <i>U</i>². A defibrillator with 100 microfarads at 1,730 volts stores 150 joules. Through a resistor <i>R</i>, the voltage falls as <i>U</i> = <i>U</i><sub>0</sub> · e<sup>−<i>t</i>/<i>RC</i></sup>. After the time <i>R</i> · <i>C</i>, 37 % is left.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1745 and 1746 Ewald von Kleist in Pomerania and Pieter van Musschenbroek in Leiden each found that a jar of water with a wire in it could store the charge of a friction machine. Musschenbroek touched it and wrote that he would not do it again for the whole kingdom of France. The water in the jar and the hand around it were the two plates, and the glass was the gap.</p>',
        '<p>In 1947 the surgeon Claude Beck in Cleveland restored a fibrillating human heart with electric shocks for the first time. The early devices used current from the mains. Capacitors came in the 1950s and 1960s and made them safer and small enough to carry.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The gap between the two plates is drawn about thirty times too wide, or you would not see into it. One dot stands for about three billion missing or extra electrons, and at most 170 dots are drawn on a plate. Near the rim of real plates the field bulges outwards.</p>',
        '<p>The layers of the touchscreen are pulled far apart. In a phone the see-through strips are far thinner than a sheet of paper, and the cover glass is only a little over half a millimetre thick. The finger model uses a smooth curve that imitates measured signals. The heart is a simple model: a closed sheet of cells that can be active, tired or ready. A real heart has thick walls, fibres and an electrical wiring of its own, and modern devices send a pulse that changes its direction halfway.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The flash of a camera whines softly while its capacitor charges.',
    'Many trams and buses store the energy of braking in large capacitors and use it to start again.',
    'A phone screen takes no notice of a fingernail, because a nail does not conduct.',
    'Your nerve cells have walls that act as capacitors: they hold a voltage of about 0.07 volts.',
  ],
  misconception: {
    wrong: 'A touchscreen feels how hard you press.',
    right: 'It feels how much of its electric field you draw away. A light touch works as well as a strong one, and a wooden stick does nothing.',
  },
  relation: {
    formula: '<i>Q</i> = <i>C</i> · <i>U</i> &nbsp; and &nbsp; <i>E</i> = ½ · <i>C</i> · <i>U</i><sup>2</sup>',
    meaning: 'The stored charge Q is the capacitance C times the voltage U. The stored energy E grows with the square of the voltage: twice the volts, four times the energy.',
  },
  tryThis: [
    'Slide the “Distance between the plates” from 5 down to 1 millimetre. More and more charges gather on the plates.',
    'Go back to 2 millimetres and choose glass under “Between the plates”. The charge jumps to six times the value for air, although the voltage stays the same.',
    'Switch off “Supply connected” and pull the plates apart. The number of charges stays, but the voltmeter climbs.',
    'Choose “Charge and empty”, press “Charge”, wait, then press “Empty it through the lamp”. Follow the curve and try another “Resistor”.',
    'Choose “Touchscreen” and lift the “Finger above the glass” by a few millimetres. The bright patch on the board fades quickly.',
  ],
  predict: {
    question: 'The plates are charged and the supply is cut off. Now you pull the plates further apart. What does the voltmeter show?',
    options: [
      'The voltage rises, although no charge is added',
      'The voltage stays the same',
      'The voltage drops, because the plates are further apart',
    ],
    answer: 0,
    check: 'Switch off “Supply connected”, then move the “Distance between the plates” from 2 to 4 millimetres.',
    explain: 'The charge cannot leave, but the capacitance halves. The same charge therefore needs twice the voltage. The extra energy comes from your hand, which pulls two attracting plates apart.',
  },
  quiz: [
    {
      q: 'You press an icon with a plastic pen, and nothing happens. Why?',
      options: [
        'The pen does not press hard enough on the glass',
        'The pen is too cold for the screen to notice',
        'The pen does not conduct, so the field stays as it was',
      ],
      answer: 2,
      why: 'The screen looks for places where its electric field has been drawn away. Only something that conducts, such as a finger or a special pen, can do that.',
    },
    {
      q: 'Why does a camera flash use a capacitor instead of taking its power straight from the battery?',
      options: [
        'A capacitor stores more energy than a battery',
        'A capacitor can release its energy far more quickly',
        'Light can only be made from stored charge',
      ],
      answer: 1,
      why: 'A battery holds more energy, but its chemistry is slow. The capacitor is filled over some seconds and emptied in about a thousandth of a second.',
    },
    {
      q: 'Someone collapses, and a public defibrillator is brought. What does its shock do to the heart?',
      options: [
        'It stops the muddle, so that the pacemaker can take over',
        'It fills the empty heart with new electricity',
        'It squeezes the heart like a hand and pushes the blood out',
      ],
      answer: 0,
      why: 'In fibrillation, waves chase each other through the muscle. The shock makes nearly all cells react at once, and the next regular wave finds a clear path.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 8.1: Capacitors and Capacitance', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/8-1-capacitors-and-capacitance' },
    { title: 'University Physics Volume 2, section 8.4: Capacitor with a Dielectric', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/8-4-capacitor-with-a-dielectric' },
    { title: 'University Physics Volume 2, section 10.5: RC Circuits', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits' },
    { title: 'Mechanisms of Defibrillation', by: 'D. J. Dosdall et al.', year: 2010, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3984906/' },
  ],
};
