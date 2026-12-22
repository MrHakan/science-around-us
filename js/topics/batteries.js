export default {
  id: 'batteries',
  title: 'Batteries: storing electricity in chemicals',
  field: 'chemistry',
  simple: [
    'A battery holds two materials that would like to react with each other, and it keeps them apart.',
    'When you close the switch, the electrons can only get across through the wire, and on the way they light your lamp or run your phone.',
    'In a rechargeable battery, a charger pushes everything back again. This works many hundreds of times, but each time a little is lost.',
  ],
  sections: [
    {
      title: 'Not a tank of electricity',
      body: [
        '<p>We say that a battery is “full” or “empty”, as if it were a bottle. But a full battery holds just as many electrons as an empty one. What it stores is energy, in the form of chemicals that have not reacted yet.</p>',
        '<p>Every battery has two sides, called <span class="term" data-def="One of the two ends of a battery, where electrons leave or enter the chemicals.">electrodes</span>. One side is made of a material that gives electrons away easily. The other side is made of one that holds them tightly. If the two could touch, electrons would jump across at once, and all the energy would turn into heat.</p>',
        '<p>So the battery puts something between them: the <span class="term" data-def="A liquid or paste between the two sides of a battery. Ions can move through it, but electrons cannot.">electrolyte</span>. Charged atoms, called <span class="term" data-def="An atom or molecule with an electric charge because it has lost or gained electrons.">ions</span>, can move through it. Electrons cannot. They have to go through the wire outside. This detour is the electric current that does something useful for us.</p>',
      ].join(''),
    },
    {
      title: 'Back and forth: the lithium battery',
      body: [
        '<p>Phones, laptops and electric cars run on <span class="term" data-def="A rechargeable battery in which lithium ions move back and forth between two layered materials.">lithium-ion batteries</span>. Lithium is the lightest of all metals, and it gives up its electron very easily.</p>',
        '<p>In a full battery, the lithium sits between sheets of graphite, the same carbon as in a pencil. In an empty one, it sits between layers of metal and oxygen on the other side. While you use the phone, the lithium moves across inside the battery, and one electron per lithium goes through the phone.</p>',
        '<p>Charging runs the film backwards. The charger pushes electrons back into the graphite, and the lithium follows. Nothing is burned and no gas comes out. That is why such a battery can be used again and again.</p>',
        '<p>Batteries that cannot be recharged work with the same trick. In an ordinary alkaline battery, zinc gives the electrons and manganese dioxide takes them. But the zinc turns into another material that does not go back properly.</p>',
      ].join(''),
    },
    {
      title: 'Why batteries grow old',
      body: [
        '<p>Charging is never quite perfect. Where the liquid touches the charged graphite, the two react and form a thin crust. The crust is useful, because it stops the liquid from eating away more graphite. But it grows a little with every charge, and it traps lithium.</p>',
        '<p>On the other side, the grains of metal oxide swell and shrink each time lithium goes in and out. After hundreds of rounds they crack, and some pieces lose contact.</p>',
        '<p>Heat makes these unwanted reactions faster. A battery that is kept full also ages faster. So a phone lasts longest when it stays cool and is not at 100 percent all the time. Emptying it completely before charging does not help. That advice comes from an older kind of battery.</p>',
      ].join(''),
    },
    {
      title: 'Small, light and sometimes dangerous',
      body: [
        '<p>A phone battery holds about 15 watt-hours. That is enough to run the phone for a day, but it would run a kettle for only half a minute. One kilogram of petrol holds roughly fifty times as much energy as one kilogram of battery. This is why it is so hard to build electric aeroplanes for long flights.</p>',
        '<p>Cars manage better, because an electric motor turns nearly all the energy into motion, while a petrol engine loses most of it as heat.</p>',
        '<p>The two sides of a lithium battery are kept apart by a film thinner than a hair. If the film is pierced or melts, the sides touch. This is a <span class="term" data-def="A direct connection between the two sides of a battery. A very large current flows, and it gets hot.">short circuit</span>: the battery heats up, and its liquid can catch fire. Never use a battery that is bent or swollen.</p>',
      ].join(''),
    },
    {
      title: 'Volts, amps and hours', deeper: true,
      body: [
        '<p>The voltage of a battery depends on its two materials, not on its size. Zinc and manganese dioxide give 1.5 volts, whether in a small or a large battery. Graphite and cobalt oxide give about 3.7 volts on average. A car battery of lead has six cells of 2 volts in a row, which makes 12.</p>',
        '<p>Size decides how much charge can flow. The number printed on a phone battery, for example 4,000 mAh, means that it can give 4,000 milliamps for one hour. Multiply this by the voltage and you get the energy: 4 Ah × 3.8 V ≈ 15 Wh, or 55 kilojoules.</p>',
        '<p>During use, these two things happen at once: LiC<sub>6</sub> → 6 C + Li<sup>+</sup> + e<sup>−</sup> at the graphite, and CoO<sub>2</sub> + Li<sup>+</sup> + e<sup>−</sup> → LiCoO<sub>2</sub> at the oxide. In real cells only part of the lithium leaves the oxide, because its layers would become unstable without any.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Alessandro Volta built the first battery in 1800 from discs of zinc and copper with salty cardboard between them. In 1859 Gaston Planté made the first one that could be recharged, from lead and acid. Its descendants still start most cars.</p>',
        '<p>In the 1970s Stanley Whittingham found that lithium can slip in and out between the layers of a solid without destroying it. In 1980 John Goodenough’s group found the cobalt oxide that gives nearly 4 volts. In 1985 Akira Yoshino replaced the dangerous lithium metal on the other side with carbon. The first lithium-ion batteries were sold in 1991. The three shared the Nobel Prize in Chemistry in 2019.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Inside” shows thirty lithium ions. A phone battery holds about 10<sup>23</sup>. The real sides are made of countless small grains. Each side is about as thin as a hair, and the whole stack is rolled up or folded many times. The liquid is only hinted at.</p>',
        '<p>“Growing old” mixes different scales. Next to sheets of single atoms, the real crust would be about a hundred sheets thick, and the grain of metal oxide more than ten thousand. The curve is a typical one. Real batteries differ a lot, and near the end of their life some fail quite suddenly. “Often hot and full” stands for many kinds of bad treatment, and here it doubles the losses.</p>',
        '<p>“In the cold” uses one rule for how the resistance of a small phone battery rises when it cools, and the phone has to film a video. Many phones hold out to lower temperatures. Real phones also warm themselves, slow down to save power, and work out the charge partly from the voltage. In the cold they are often wrong.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A torch that has gone dim shines brighter after a rest: the ions inside have had time to spread out again.',
    'Old phones that switch off at 20 percent often need nothing but a new battery.',
    'An electric car goes less far in winter. Its battery gives less, and the heating takes its share.',
    'Two metals and something sour are enough for a tiny battery: a zinc nail and a copper coin in a lemon.',
  ],
  misconception: {
    wrong: 'A battery is full of electricity, and when it is empty, the electrons have been used up.',
    right: 'The number of electrons in a battery never changes. Those that leave on one side come back on the other. What runs out is the material that still wants to react.',
  },
  relation: {
    formula: '<i>E</i> = <i>U</i> × <i>Q</i>',
    meaning: 'The energy E in a battery is its voltage U times the charge Q it can deliver. 3.8 volts times 4 amp-hours gives about 15 watt-hours.',
  },
  tryThis: [
    'Wait and watch the lamp. For each yellow electron in the wire, one violet lithium ion crosses the film inside.',
    'Set “The battery is” to Charging. Both streams turn round, and the voltage climbs to 4.20 volts.',
    'Choose “Growing old” and drag “Full charges so far” to 800. The phone still fills up, but only to 79 percent of its first charge.',
    'Now switch on “Often hot and full”. The crust gets thicker, and only 59 percent is left.',
    'Choose “In the cold” and drag “Temperature” down. The phone goes dark below 8 °C, with 40 percent still inside.',
  ],
  predict: {
    question: 'A phone in the snow has switched itself off with 40 percent charge left. What happens when you warm it up again?',
    options: [
      'It stays off, because the cold has emptied it',
      'It runs again with about 40 percent left',
      'It runs again, but only with a few percent',
    ],
    answer: 1,
    check: 'Choose “In the cold”, drag “Temperature” to −10 °C and then back to 20 °C.',
    explain: 'The cold does not take the charge away. It only slows down the ions, so the voltage sinks too low. In the warm they move freely again, and the 40 percent can be used.',
  },
  quiz: [
    {
      q: 'What is different in a battery when it is empty?',
      options: [
        'It holds fewer electrons than before',
        'Its liquid has dried up',
        'Its lithium has moved to the other side',
      ],
      answer: 2,
      why: 'Electrons that leave at one end return at the other, so their number stays the same. The lithium has moved to where it is held more tightly, and there is no push left.',
    },
    {
      q: 'Why must the electrons go through the wire and not straight through the battery?',
      options: [
        'The liquid lets ions pass, but not electrons',
        'The wire is the shorter way',
        'Electrons are too large for the holes in the film',
      ],
      answer: 0,
      why: 'Electrons cannot travel freely in the liquid between the two sides. Only ions can. If the two sides touched, electrons would take the short way, and the battery would get dangerously hot.',
    },
    {
      q: 'You want your phone battery to last for years. What helps most?',
      options: [
        'Emptying it completely every time',
        'Keeping it cool and not always full',
        'Leaving it on the charger in the sun',
      ],
      answer: 1,
      why: 'Heat and a constantly full battery speed up the unwanted reactions that trap lithium. Emptying it completely does not help a lithium battery.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, section 17.5 — Batteries and Fuel Cells', url: 'https://openstax.org/books/chemistry-2e/pages/17-5-batteries-and-fuel-cells' },
    { title: 'Nobel Prize in Chemistry 2019', url: 'https://www.nobelprize.org/prizes/chemistry/2019/summary/' },
    { title: 'Lithium ion battery degradation: what you need to know (Edge et al., 2021)', url: 'https://doi.org/10.1039/d1cp00359c' },
    { title: 'Materials for lithium-ion battery safety (Liu et al., 2018)', url: 'https://doi.org/10.1126/sciadv.aas9820' },
  ],
};
