export default {
  id: 'electric-charge',
  title: 'Charges and fields',
  field: 'physics',
  simple: [
    'Atoms contain tiny particles with electric charge: positive protons and negative electrons. Opposites pull together and matching charges push apart.',
    'Every charge fills the space around it with an invisible electric field that pushes or pulls on other charges.',
    'Electric forces hold matter together, help to keep you from falling through the floor, cause static shocks and push current through wires.',
  ],
  sections: [
    {
      title: 'The hidden glue of matter',
      body: [
        '<p>Stand up and feel the solid floor under your shoes. What keeps you from sinking straight through it is a push between electrons, not solid walls touching.</p>',
        '<p>Every atom is built from particles carrying <span class="term" data-def="A basic property of protons (positive) and electrons (negative) that makes them attract or repel each other.">electric charge</span>. Protons in the centre are positive, and electrons moving around them are negative. Opposite charges attract, while matching charges push apart.</p>',
        '<p>Between two protons, electric repulsion is roughly 10<sup>36</sup> times stronger than their gravitational pull. Ordinary objects feel neutral from afar because they hold almost equal numbers of protons and electrons, so the forces cancel out. Up close, electric forces hold every atom together and bind atoms into molecules.</p>',
        '<p>Where your shoe meets the floor, the electron clouds of both are pressed together, and they push back. Electrons repel each other. Above all, a rule of the quantum world forbids two electrons to be in the same state. Without this rule your shoe would sink into the floor.</p>',
      ].join(''),
    },
    {
      title: 'How charges push across space',
      body: [
        '<p>The push or pull between two small charges fades fast with distance. Double the gap between them and the force drops to a quarter. Triple the gap and it falls to a ninth.</p>',
        '<p>Instead of picturing charges reaching across empty space, physicists describe each charge as creating an <span class="term" data-def="The invisible region around a charge where another charge feels a push or pull.">electric field</span> around itself. The field at any spot tells you which way and how hard a tiny positive test charge would be pushed there.</p>',
        '<p>In the lab above, under “Two charges”, field lines point away from positive charges and toward negative ones. They crowd tightly where the field is strong and spread out where it is weak.</p>',
      ].join(''),
    },
    {
      title: 'From static shocks to flowing current',
      body: [
        '<p>Rub your socks across a dry carpet and you scrape extra electrons from one material onto the other. That charge stays in place — <span class="term" data-def="Extra electric charge sitting in place on a surface until it can jump away.">static electricity</span> — until you reach for a metal doorknob. Even a tiny charge can build up several thousand volts, enough to turn air in a narrow gap conductive and jump across as a brief spark.</p>',
        '<p>When charge flows steadily round a closed copper wire, it becomes an <span class="term" data-def="A flow of electric charge, such as electrons moving along a wire.">electric current</span>. Three linked ideas describe a simple circuit:</p>',
        '<ul> <li><strong>Current</strong> — how much charge passes a point each second, measured in amperes.</li> <li><strong>Voltage</strong> — how much energy the electric field gives each unit of charge, measured in volts.</li> <li><strong>Resistance</strong> — how strongly a material slows the flow as moving electrons bump into vibrating atoms, measured in ohms.</li> </ul>',
        '<p>In many materials, doubling the voltage doubles the current. That steady pushing of charge powers everything from a torch bulb to an electric train.</p>',
      ].join(''),
    },
    {
      title: 'Units and laws', deeper: true,
      body: [
        '<p>The inverse-square rule between two small charges is called <span class="term" data-def="The rule that electric force grows with the product of two charges and falls with the square of the distance between them.">Coulomb’s law</span>: multiply the two charges and divide by the square of their separation. The standard unit of charge is the coulomb (C), and a single proton or electron carries about 1.6 × 10<sup>−19</sup> C. Electric field strength is measured in newtons per coulomb, and a static shock often comes from only about one microcoulomb (a millionth of a coulomb).</p>',
        '<p>In circuits, 1 ampere (<em>I</em>) is 1 coulomb per second, voltage (<em>V</em>) is energy per coulomb in volts, and resistance (<em>R</em>) is measured in ohms (Ω). In many materials they follow <span class="term" data-def="The rule V = IR: in many materials, current rises in direct proportion to voltage.">Ohm’s law</span>, written <em>V</em> = <em>IR</em>.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Over two thousand years ago, people noticed that rubbing amber (<em>elektron</em> in Greek) made it attract bits of straw. In the 1740s and 1750s, Benjamin Franklin realised rubbing does not create charge from nothing — it transfers a fixed amount from one object to another — and labelled the two kinds positive and negative. Because electrons were not discovered until 1897, Franklin’s choice left them with a minus sign.</p>',
        '<p>In 1785, Charles-Augustin de Coulomb hung a charged sphere from a thin wire inside a glass case and measured how much the wire twisted as another charged sphere approached, proving the inverse-square law. Half a century later, Michael Faraday pictured electric and magnetic fields as physical lines of force filling space, an idea James Clerk Maxwell turned into the equations unifying electricity, magnetism and light.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Two charges” the red and blue charges are held in place, though real ones would push on each other and move. The test charge does not disturb the field, and it is slowed a little, as if it moved through syrup. Without that it would swing wildly around the charges. Very close to a charge the force is softened.</p>',
        '<p>“Hair and balloon” follows about 130 hairs instead of 100,000, and draws each of them as a small lock. The pushes between them are calculated from their charge, but the strength is adjusted so that it looks like a real balloon. “Where they touch” shows electrons only. How charge really changes sides is still being studied. Charged atoms and tiny crumbs of material can move too, and each surface ends up as a patchwork with both kinds of charge.</p>',
        '<p>The voltages in “Over the carpet” are typical ones. Shoes, floor and moisture change them a lot, and many people end up positive instead of negative. The distance that a spark can jump follows a measured rule for smooth metal balls in dry air. A fingertip gets a spark a little earlier.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A shock from a car door or doorknob in dry winter air is extra charge leaping a millimetre of air to rebalance.',
    'Your hair stands up after you pull off a wool jumper, because all hairs are left with the same charge and push each other away.',
    'You do not fall through a chair, because the electron clouds of your clothes and of the seat resist being pushed into each other.',
    'Flipping a light switch sends an electric field down the wire almost at the speed of light, nudging copper’s free electrons into motion at once.',
  ],
  misconception: {
    wrong: 'Static electricity and the electricity from a wall socket are two different things.',
    right: 'Both are the same electric charge. Static is charge that is trapped and cannot flow away. A current is charge that is kept moving in a closed loop.',
  },
  relation: {
    formula: '<i>F</i> = <i>k</i> <i>q</i><sub>1</sub><i>q</i><sub>2</sub> / <i>r</i><sup>2</sup>',
    meaning: 'The electric force F between two point charges q₁ and q₂ separated by distance r. Coulomb’s constant k is about 8.99 × 10⁹ N·m²/C²; positive F means repulsion, negative means attraction.',
  },
  tryThis: [
    'Press “Release the test charge”. The field line shows the push at every point. The charge has mass, so it swings out a little wider before it ends at the negative charge.',
    'Slide “Test charge” below zero. The field lines stay as they are, but the green arrow flips round.',
    'Choose “Both positive” and look at the calm spot midway between the charges, where the two pushes cancel.',
    'Choose “Hair and balloon” and move the balloon from 14 to 80 cm. The hair lets go of it, but the hairs still avoid each other.',
    'Choose “At the door handle” and find the distance at which 15 thousand volts jump. Then try 3 thousand volts.',
  ],
  predict: {
    question: 'The ringed test charge sits near a positive and a negative charge. You change it from positive to negative. What changes?',
    options: [
      'The field lines and the force arrow both flip',
      'Only the green force arrow flips round',
      'Nothing, because the red and blue charges stay put',
    ],
    answer: 1,
    check: 'Slide “Test charge” from 1 to −1 and compare the field lines and the green arrow.',
    explain: 'The field lines come from the red and blue charges, so they stay exactly the same. A negative test charge feels that same field as a push the opposite way, so only the green force arrow turns round.',
  },
  quiz: [
    {
      q: 'You sit on a wooden chair and do not sink into it. What mainly holds you up?',
      options: [
        'Atoms are hard little balls that cannot overlap',
        'Electrons in you and the chair push each other away',
        'A thin layer of air cushions you from the seat',
      ],
      answer: 1,
      why: 'The electron clouds of your clothes and of the chair push back when they are pressed together. Electrons repel each other, and above all, no two of them can be in the same state. No solid walls touch.',
    },
    {
      q: 'Two tiny charged beads sit 1 cm apart. You pull them to 2 cm apart. How does the push between them change?',
      options: [
        'It stays about the same',
        'It drops to about half',
        'It drops to about a quarter',
      ],
      answer: 2,
      why: 'The force between two small charges falls with the square of the distance. Twice the gap gives a quarter of the force, not half; three times the gap gives a ninth.',
    },
    {
      q: 'You get a small shock from a car door on a dry day. How does that charge compare with electricity from a wall socket?',
      options: [
        'It is the same electric charge, sitting still until it jumps',
        'It is a different kind of electricity made by rubbing',
        'It is not electricity, only a reaction of your nerves',
      ],
      answer: 0,
      why: 'Both are electric charge. Static is extra charge resting on a surface until it can jump as a spark. Socket electricity is charge kept moving to and fro in a closed loop of wire.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 5.3: Coulomb’s Law', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/5-3-coulombs-law' },
    { title: 'University Physics Volume 2, section 9.1: Electrical Current', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/9-1-electrical-current' },
    { title: 'University Physics Volume 3, section 9.1: Types of Molecular Bonds', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/9-1-types-of-molecular-bonds' },
    { title: 'Feynman Lectures on Physics, Vol. I, ch. 1 — Atoms in Motion', url: 'https://www.feynmanlectures.caltech.edu/I_01.html' },
  ],
};
