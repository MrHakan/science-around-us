export default [
  {
    slug: 'why-dont-birds-on-a-wire-get-shocked',
    q: 'Why don’t birds on a power line get a shock?',
    path: ['circuits', 'electric-charge'],
    answer: 'Current flows through a body only if two parts of it touch different voltages. Both feet of the bird are on the same wire, at almost exactly the same voltage. So nothing pushes a current through the bird. It would be deadly if the bird touched a second wire or the metal pole at the same time.',
    steps: [
      { title: 'On a line of ten thousand volts', text: 'A bird sits on a bare power line. There is no plastic around the wire, and 10,000 volts between it and the next one. The bird cleans its feathers as if nothing were there.', view: 'bird', set: { mode: 'bird', touch: 'one', load: 100 }, memos: [{ at: 'perch', title: 'Bare metal', text: 'Its feet really touch the live wire.' }] },
      { title: 'A push needs two ends', text: 'Look at a simple circuit. The battery pushes electrons out at one end and takes them in at the other. They flow because its two ends are at different voltages, and because the loop is closed. Voltage always means: between two places.', view: 'home', set: { mode: 'loop', wiring: 'series', volts: 9, rb: 10, cut: 'none' }, ease: 0, hold: 13, memos: [{ at: 'cell', title: 'Two ends', text: 'Nine volts lie between this one and the other.' }] },
      { title: 'Compare the two feet', text: 'So which two places does the bird touch? Left foot and right foot, five centimetres apart on the same thick wire. Between them there is a difference of about one or two thousandths of a volt. That is a thousand times less than a small battery.', view: 'feet', set: { mode: 'bird' }, ease: 0, hold: 14, memos: [{ at: 'left', title: 'Left foot', text: '5,800 volts against the ground.' }, { at: 'right', title: 'Right foot', text: 'The same, but for a thousandth of a volt.' }] },
      { title: 'The easy way is the wire', text: 'The electrons have a choice: a few centimetres of metal, or a detour through bird legs. The metal lets them pass several hundred million times more easily. So they stay in the wire.', hold: 12, memos: [{ at: 'wirebit', title: 'The short way', text: 'Practically all the current goes here.' }] },
      { title: 'One wing makes the difference', text: 'Large birds are in real danger. If a wing touches the metal pole, the bird joins 5,800 volts to the ground. Now there is a strong push, and current runs through its body. This kills it at once.', view: 'bird', set: { touch: 'pole' }, hold: 13, memos: [{ at: 'wing', title: 'The second contact', text: 'From here the way leads to the ground.' }] },
      { title: 'How to protect them', text: 'In the United States alone, power lines are thought to kill between 1 and 12 million birds a year by electric shock. Longer insulators, covers on the wires and more space between the parts help. For people the rule is: never go near a line, and never fly a kite there.', set: { touch: 'one' }, hold: 14, memos: [{ at: 'insulator', title: 'Insulator', text: 'The longer it is, the harder it is to touch both sides.' }] },
    ],
    sources: [
      { title: 'Refining Estimates of Bird Collision and Electrocution Mortality at Power Lines in the United States', by: 'S. R. Loss, T. Will, P. P. Marra', year: 2014, url: 'https://doi.org/10.1371/journal.pone.0101565' },
      { title: 'Electrocution of Raptors on Power Lines: A Review of Necropsy Methods and Findings', by: 'R. A. Kagan', year: 2016, url: 'https://doi.org/10.1177/0300985816646431' },
      { title: 'University Physics Volume 2, section 10.6: Household Wiring and Electrical Safety', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-6-household-wiring-and-electrical-safety' },
    ],
  },
  {
    slug: 'why-does-one-dead-bulb-not-darken-the-house',
    q: 'Why does one dead bulb not switch off the whole house?',
    path: ['circuits', 'home-electricity'],
    answer: 'A dead bulb is a gap that current cannot cross. In a single loop, one gap stops everything. That is why houses are wired in branches: each lamp has its own way from the fuse box and back. If one branch is cut, the current in the others flows on, and each lamp still gets the full voltage.',
    steps: [
      { title: 'One lamp is dead', text: 'The bulb in the bedroom has burnt out. The bathroom, the living room and the kitchen are still bright. That is not by chance. Somebody planned the wires so.', view: 'house', set: { mode: 'house', chain: 'real', out: '0' }, memos: [{ at: 'deadlamp', title: 'Burnt out', text: 'The thin wire inside has snapped.' }, { at: 'otherlamp', title: 'Still on', text: 'As if nothing had happened.' }] },
      { title: 'The simplest circuit: one loop', text: 'Join a battery and two bulbs in a single loop. The electrons go through bulb A, then through bulb B, then back. The current is the same everywhere, before and after each bulb. A bulb takes energy from the electrons, but it keeps none of them.', view: 'home', set: { mode: 'loop', wiring: 'series', cut: 'none', volts: 9, rb: 10 }, ease: 0, hold: 14, memos: [{ at: 'after', title: 'After bulb B', text: '0.45 amperes, the same.' }, { at: 'before', title: 'Before bulb B', text: '0.45 amperes' }] },
      { title: 'One gap stops it all', text: 'Now bulb B burns out. The loop is broken in one place, and the electrons stop everywhere at once, like cars on a ring road with one closed bridge. Bulb A is fine, but it goes dark as well.', set: { cut: 'bulb' }, hold: 12, memos: [{ at: 'gap', title: 'The gap', text: 'Current cannot jump across it.' }, { at: 'bulbA', title: 'Healthy, but dark', text: 'No current reaches it.' }] },
      { title: 'Two roads instead of one', text: 'Give each bulb its own branch. The current splits, runs through A or through B, and joins again. B is still dead, but the road through A is complete. A shines, and brighter than before, because it gets the full 9 volts.', set: { wiring: 'parallel' }, hold: 13, memos: [{ at: 'branch', title: 'Fork', text: 'Here the current can choose.' }, { at: 'bulbA', title: 'Not disturbed', text: 'It does not notice that B is dead.' }] },
      { title: 'What if a house were one loop?', text: 'Four lamps in a row would share the 230 volts, so each would get only a quarter. They would glow faintly. And if one died, you would have to test them all to find it, in the dark. Old strings of fairy lights had this problem.', view: 'house', set: { mode: 'house', chain: 'row', out: 'none' }, ease: 0, hold: 14, memos: [{ at: 'otherlamp', title: 'Dim', text: '57 volts instead of 230.' }] },
      { title: 'Branches from the fuse box', text: 'In a real house every lamp and every socket sits on its own branch, with the full voltage. The branches start at the fuse box. There is a price: the currents of all branches add up in the thick wire there. If it gets too much, a fuse steps in.', set: { chain: 'real' }, hold: 13, memos: [{ at: 'fusebox', title: 'Fuse box', text: 'All branches begin and end here.' }] },
    ],
    sources: [
      { title: 'College Physics 2e, section 21.1: Resistors in Series and Parallel', by: 'OpenStax', url: 'https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel' },
      { title: 'University Physics Volume 2, section 10.6: Household Wiring and Electrical Safety', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/10-6-household-wiring-and-electrical-safety' },
      { title: 'Students’ understanding of direct current resistive electrical circuits', by: 'P. V. Engelhardt, R. J. Beichner', year: 2003, url: 'https://doi.org/10.1119/1.1614813' },
    ],
  },
];
