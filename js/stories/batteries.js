export default [
  {
    slug: 'how-does-a-battery-store-electricity',
    q: 'How does a battery store electricity?',
    path: ['batteries', 'redox', 'circuits'],
    answer: 'It does not store electricity itself. It stores two materials that would like to react with each other, and keeps them apart. When you close the switch, lithium moves across inside, and electrons have to take the long way round, through your lamp or phone. Charging pushes everything back to where it started.',
    steps: [
      { title: 'Not a tank of electricity', text: 'This is a tiny part of a phone battery, hugely enlarged. A full battery holds just as many electrons as an empty one. What makes it full is where the lithium is: here, all of it sits on the left.', view: 'home', set: { mode: 'cell', use: 'off' }, act: 'full', memos: [{ at: 'carbon', title: 'Lithium in carbon', text: 'The violet balls rest between sheets of graphite, the stuff of pencils.' }, { at: 'oxide', title: 'An empty seat', text: 'Lithium would be better held here, between layers of metal and oxygen.' }] },
      { title: 'So near and yet kept apart', text: 'The lithium is drawn to the other side. It could swim there through the liquid, but only if it leaves an electron behind. The electron cannot cross the liquid. So nothing moves.', view: 'middle', hold: 11, memos: [{ at: 'film', title: 'The film', text: 'Full of tiny holes. It stops the two sides from touching, which could start a fire.' }] },
      { title: 'Close the switch', text: 'Now there is a way round. Electrons run through the wire and make the lamp glow. For each electron that goes outside, one lithium ion crosses inside.', view: 'home', set: { use: 'on' }, speed: 0.75, hold: 12, memos: [{ at: 'electron', title: 'The long way round', text: 'This detour is the electric current we use.' }, { at: 'lamp', title: 'The work gets done here', text: 'Lamp, phone or motor: all of them sit on the detour.' }] },
      { title: 'Traffic inside', text: 'Lithium that has given up an electron is called an ion. It slips out of the graphite, swims through the holes in the film and finds a place in the metal oxide. There an electron is waiting for it.', view: 'middle', speed: 0.7, hold: 12, memos: [{ at: 'ion', title: 'A lithium ion', text: 'Small and light. That is why lithium batteries weigh so little.' }] },
      { title: 'Running empty', text: 'When most of the lithium has moved over, the push gets weaker. The voltage falls and the lamp gets dimmer. At last nothing more moves. The battery is empty, but nothing has been used up.', view: 'home', hold: 13, memos: [{ at: 'oxide', title: 'All moved over', text: 'Every lithium is still in the battery, only on the other side.' }] },
      { title: 'Charging pushes it back', text: 'A charger pushes harder than the battery and in the opposite direction. Electrons and lithium return to the graphite. Like water pumped up a hill, they can run down again later.', set: { use: 'charge' }, speed: 1.5, hold: 13, memos: [{ at: 'ion', title: 'Back again', text: 'This can be repeated many hundreds of times.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 17.5: Batteries and Fuel Cells', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-5-batteries-and-fuel-cells' },
      { title: '30 Years of Lithium-Ion Batteries', by: 'M. Li et al.', year: 2018, url: 'https://doi.org/10.1002/adma.201800561' },
      { title: 'Materials for lithium-ion battery safety', by: 'K. Liu et al.', year: 2018, url: 'https://doi.org/10.1126/sciadv.aas9820' },
    ],
  },
  {
    slug: 'why-do-phone-batteries-wear-out',
    q: 'Why do phone batteries wear out?',
    path: ['batteries', 'redox', 'materials'],
    answer: 'Because a little lithium gets stuck with every charge. Lithium has to travel back and forth in the battery. A thin crust grows on one side and traps some of it for good, and on the other side grains crack. After several hundred full charges, about a fifth of the lithium no longer takes part.',
    steps: [
      { title: 'A new battery', text: 'With every charge, lithium travels from the metal oxide on the right to the graphite on the left. When you use the phone, it travels back. The more lithium takes part, the longer your phone runs.', view: 'wear', set: { mode: 'wear', cycles: 0, hard: false }, memos: [{ at: 'free', title: 'Lithium', text: 'We show many charges as one steady stream back and forth.' }, { at: 'gauge', title: 'Full means full', text: 'A new battery holds all it was built for.' }] },
      { title: 'A crust grows', text: 'The liquid does not get on well with charged graphite. Where they touch, they react and form a crust. It protects the graphite, but it is partly made of lithium, and that lithium is lost.', view: 'crust', set: { cycles: 400 }, ease: 6, hold: 13, memos: [{ at: 'crust', title: 'The crust', text: 'In reality it is far thinner than a hair, less than a thousandth of it.' }, { at: 'trapped', title: 'Trapped', text: 'This lithium will never travel again.' }] },
      { title: 'Grains crack', text: 'The other side suffers too. Its grains swell and shrink a little each time lithium goes in or out. Bend a wire often enough and it breaks. Here, the grains get cracks.', view: 'crack', set: { cycles: 800 }, ease: 5, hold: 12, memos: [{ at: 'grain', title: 'A cracked grain', text: 'Pieces lose contact, and the lithium inside them is lost as well.' }] },
      { title: 'Full is less than it was', text: 'After about 800 full charges this battery holds four fifths of what it held when new. The phone still shows 100 percent, but that is 100 percent of a smaller battery.', view: 'wear', hold: 12, memos: [{ at: 'gauge', title: 'The grey part', text: 'This space can no longer be filled.' }] },
      { title: 'Heat and a full battery make it worse', text: 'The same number of charges can do much more harm. Heat speeds up the unwanted reactions, and so does a battery that is always full. A cool phone, charged to about 80 percent, ages more slowly.', set: { hard: true }, ease: 3, hold: 14, memos: [{ at: 'crust', title: 'A thicker crust', text: 'In a hot car it grows much faster.' }] },
    ],
    sources: [
      { title: 'Lithium ion battery degradation: what you need to know', by: 'J. S. Edge et al.', year: 2021, url: 'https://doi.org/10.1039/d1cp00359c' },
      { title: 'Lithium-ion battery degradation: how to model it', by: 'S. E. J. O’Kane et al.', year: 2022, url: 'https://doi.org/10.1039/d2cp00417h' },
      { title: 'Chemistry 2e, section 17.5: Batteries and Fuel Cells', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-5-batteries-and-fuel-cells' },
    ],
  },
  {
    slug: 'why-do-batteries-die-in-the-cold',
    q: 'Why does your phone die in the cold?',
    path: ['batteries', 'reaction-rates'],
    answer: 'The charge is still there, but it cannot come out fast enough. In the cold, the lithium ions in the battery crawl. When the phone suddenly needs a lot of current, the voltage sinks too low, and the phone switches itself off. Warm it up and the rest of the charge is back.',
    steps: [
      { title: 'Forty percent left', text: 'You are filming indoors. The battery is at 40 percent, enough for another hour or two. Its voltage sinks a little because filming needs a lot of current, but not enough to matter.', view: 'cold', set: { mode: 'cold', temp: 20, left: 40, video: true }, memos: [{ at: 'phone', title: 'All is well', text: 'The phone gets about 3.5 volts. It needs at least 3.3.' }] },
      { title: 'Out into the snow', text: 'You step outside. It is ten degrees below zero. When the battery has cooled down, the phone suddenly goes black, although it said 40 percent a moment ago.', set: { temp: -10 }, ease: 6, hold: 12, memos: [{ at: 'gauge2', title: 'Still inside', text: 'The charge has not leaked away. It cannot get out.' }] },
      { title: 'Ions wear a coat', text: 'Look inside, first in the warm. Lithium ions swim through the liquid, and each one drags a coat of liquid molecules along. At the door it must take off the coat. Only then can it slip in.', view: 'door', set: { temp: 20 }, ease: 1, hold: 13, memos: [{ at: 'queue', title: 'Coat off, please', text: 'Violet is lithium, green are molecules of the liquid.' }] },
      { title: 'Everything crawls', text: 'Now in the cold. The liquid gets thick, and shaking off the coat takes much longer, because the molecules jostle less. At minus ten degrees, the ions find it about five times harder.', set: { temp: -10 }, ease: 2, hold: 14, memos: [{ at: 'queue', title: 'Stuck at the door', text: 'Fewer ions per second also means fewer electrons per second.' }] },
      { title: 'It depends on what you ask', text: 'Stop filming, and the phone runs again even in the cold. With little current the slow ions can keep up. That is why a phone often dies just when you want to take a picture.', view: 'cold', set: { video: false }, ease: 2, hold: 12, memos: [{ at: 'phone', title: 'Awake again', text: 'Now the voltage hardly sinks.' }] },
      { title: 'Warm it up, and it is back', text: 'In your inner pocket the battery warms up, and nothing is lost. But do not charge it while it is freezing. Then the lithium cannot get into the graphite and settles on it as metal, which does lasting harm.', set: { temp: 20, video: true }, ease: 5, hold: 13, memos: [{ at: 'gauge2', title: 'Forty percent again', text: 'The same charge as before the walk.' }] },
    ],
    sources: [
      { title: 'Review of Low-Temperature Performance, Modeling and Heating for Lithium-Ion Batteries', by: 'B. Sun et al.', year: 2023, url: 'https://doi.org/10.3390/en16207142' },
      { title: 'Li+-Desolvation Dictating Lithium-Ion Battery’s Low-Temperature Performances', by: 'Q. Li et al.', year: 2017, url: 'https://doi.org/10.1021/acsami.7b13887' },
      { title: 'Electrolytes for High-Safety Lithium-Ion Batteries at Low Temperature: A Review', by: 'S. Yun et al.', year: 2024, url: 'https://doi.org/10.3390/polym16182661' },
    ],
  },
];
