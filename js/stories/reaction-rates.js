export default [
  {
    slug: 'why-does-food-last-longer-in-the-fridge',
    q: 'Why does food last longer in the fridge?',
    path: ['reaction-rates', 'microbes', 'enzymes'],
    answer: 'Because cold slows chemistry down. Food goes off mostly because bacteria grow in it, and growing is chemistry. In a fridge at 4 °C one germ needs about eight hours to become two. On a warm table it takes less than two. The germs are not killed, they are only slowed.',
    steps: [
      { title: 'Two bottles of milk', text: 'One bottle goes into the fridge, the other stays on the kitchen table. In each we follow a single bacterium. The round windows show it hugely enlarged.', view: 'fridge', set: { mode: 'fridge', cold: 4, warm: 20, hours: 0 }, memos: [{ at: 'milkCold', title: '4 °C', text: 'A normal fridge.' }, { at: 'milkWarm', title: '20 °C', text: 'A normal kitchen.' }] },
      { title: 'One day later', text: 'Bacteria grow by splitting in two, again and again. After a day the cold germ has a family of eight. The warm one has almost 18,000 descendants.', view: 'lenses', set: { hours: 24 }, ease: 8, hold: 13, memos: [{ at: 'cold', title: 'Eight', text: 'Three times split, once every eight hours.' }, { at: 'warm', title: 'About 18,000', text: 'Fourteen times split. Too many to draw them all.' }] },
      { title: 'Why the cold slows them', text: 'To grow, a germ must rebuild its food into more of itself. That takes thousands of reactions. In each one, molecules have to hit each other hard. Here is a warm box, where many hits are hard enough.', view: 'home', set: { mode: 'box', temp: 327, crowd: 60, metal: false }, act: 'again', hold: 12, memos: [{ at: 'pair', title: 'A hard hit', text: 'These two joined. This box is far hotter than a kitchen, so that you can see it quickly.' }] },
      { title: 'The same box, cold', text: 'Now we cool it down. The molecules are slower and meet a little more than half as often. Above all, they hit less hard, and almost every time they just bounce apart.', set: { temp: -73 }, act: 'again', hold: 13, memos: [{ at: 'blue', title: 'Slower now', text: 'Only about one hit in 750 is still hard enough.' }] },
      { title: 'Slower, not stopped', text: 'The fridge does not kill germs. After three days even the cold bottle holds hundreds of descendants, and in the end it turns sour too. Cold buys time: here five days instead of one.', view: 'lenses', set: { mode: 'fridge', hours: 72 }, ease: 4, hold: 13, memos: [{ at: 'cold', title: 'Still growing', text: 'Set the fridge to 8 °C and the milk keeps only about three days.' }] },
    ],
    sources: [
      { title: 'Relationship between temperature and growth rate of bacterial cultures', by: 'D. A. Ratkowsky et al.', year: 1982, url: 'https://doi.org/10.1128/jb.149.1.1-5.1982' },
      { title: 'Prediction of growth of Pseudomonas fluorescens in milk during storage under fluctuating temperature', by: 'H. Lin et al.', year: 2015, url: 'https://doi.org/10.3168/jds.2015-10179' },
      { title: 'Microbiology, section 9.4: Temperature and Microbial Growth', by: 'OpenStax', url: 'https://openstax.org/books/microbiology/pages/9-4-temperature-and-microbial-growth' },
      { title: 'Chemistry 2e, section 12.5: Collision Theory', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory' },
    ],
  },
  {
    slug: 'what-does-a-catalytic-converter-do',
    q: 'What does the catalytic converter in a car do?',
    path: ['reaction-rates', 'reactions', 'ozone'],
    answer: 'It turns the most poisonous exhaust gases into harmless or much less harmful ones. The gases stick to specks of platinum, palladium and rhodium, fall apart there and join up anew as nitrogen, carbon dioxide and water. The metals only help. They are not used up.',
    steps: [
      { title: 'A can under the car', text: 'All the exhaust of a petrol car flows through this steel can. We have cut it open. Inside is a ceramic honeycomb with thousands of thin channels.', view: 'pipe', set: { mode: 'car', heat: 400, coat: true }, memos: [{ at: 'comb', title: 'Thin walls', text: 'They are coated with a few grams of precious metal.' }] },
      { title: 'What comes from the engine', text: 'The exhaust brings two nasty gases. Carbon monoxide stops your blood from carrying oxygen. Nitrogen monoxide helps to make smog. Unburnt petrol comes along too, which we leave out here.', hold: 12, memos: [{ at: 'dirty', title: 'Straight from the engine', text: 'Black with red is carbon monoxide. Blue with red is nitrogen monoxide.' }] },
      { title: 'They land on the metal', text: 'Here is a tiny patch of the wall, enlarged millions of times. The molecules stick to the metal atoms. The nitrogen monoxide falls apart there.', view: 'metal', act: 'visit', speed: 0.5, hold: 10, memos: [{ at: 'co', title: 'Stuck to the metal', text: 'It holds the molecule just firmly enough.' }, { at: 'split', title: 'Split off', text: 'This oxygen atom is now free to join someone else.' }] },
      { title: 'New partners', text: 'The loose oxygen joins the carbon monoxide and makes carbon dioxide. The two nitrogen atoms pair up. Off they fly, and the metal is ready for the next ones.', act: 'visit', speed: 0.8, hold: 9.5, memos: [{ at: 'leave', title: 'Carbon dioxide', text: 'Not poisonous like carbon monoxide, but it does warm the climate.' }] },
      { title: 'Cold, it does nothing', text: 'Just after the start the can is still cold. The molecules land and leave again unchanged. Only above roughly 250 °C does the metal get going. So a car pollutes most in its first minute or two.', view: 'pipe', set: { heat: 60 }, hold: 15, memos: [{ at: 'clean', title: 'Still dirty', text: 'The same gases come out that went in.' }] },
    ],
    sources: [
      { title: 'Structured Perovskite-Based Catalysts and Their Application as Three-Way Catalytic Converters—A Review', by: 'S. Keav et al.', year: 2014, url: 'https://doi.org/10.3390/catal4030226' },
      { title: 'Influence of Three-Way Catalyst on Gaseous and Particulate Matter Emissions During Gasoline Direct Injection Engine Cold-start', by: 'M. Bogarra et al.', year: 2017, url: 'https://doi.org/10.1595/205651317x696315' },
      { title: 'Chemistry 2e, section 12.7: Catalysis', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/12-7-catalysis' },
    ],
  },
];
