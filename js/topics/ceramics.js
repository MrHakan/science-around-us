export default {
  id: 'ceramics',
  title: 'Pottery, glass and concrete',
  field: 'chemistry',
  simple: [
    'Pottery, glass and concrete are stones made by people. All three begin with earth: clay, sand or limestone.',
    'In the fire clay plates weld together. Sand melts and cools too fast to find its order again: that is glass.',
    'Concrete does not dry. Its cement joins with water and grows new crystals, even under water.',
  ],
  sections: [
    {
      title: 'Clay: from mud to stone',
      body: [
        '<p>Clay is one of the finest things in the soil. Its <span class="term" data-def="Flat, very small crystals of aluminium, silicon, oxygen and built-in water that make up clay.">clay minerals</span> are little plates, far too small to see. With water between them they slide. When they dry, they stick together a little, but water pulls them apart again.</p>',
        '<p>Heat changes that for good. At about 450 to 600 degrees the crystals lose water that belonged to their structure. Above that the plates grow together where they touch. This is called <span class="term" data-def="Growing together of grains in great heat, without everything melting.">sintering</span>. Still hotter, some of the clay melts and fills the pores.</p>',
        '<p>People have used this for a very long time. The oldest pots known come from a cave in China and are about 20,000 years old.</p>',
      ].join(''),
    },
    {
      title: 'Glass: a stiff disorder',
      body: [
        '<p>In a crystal the atoms stand in a pattern that repeats. In <span class="term" data-def="A solid whose building blocks have no repeating order, as in a liquid.">glass</span> they do not. It is as solid as a stone and as disordered as a liquid. That happens because the melt gets thicker and thicker as it cools. In the end nothing moves any more.</p>',
        '<p>Window glass is about 73 percent sand. Soda makes it melt sooner, lime makes it last. Glass has no exact melting point. It softens little by little, and that is why it can be blown, pressed and drawn.</p>',
      ].join(''),
    },
    {
      title: 'Concrete: water that turns to stone',
      body: [
        '<p><span class="term" data-def="A grey powder of burnt and ground limestone and clay that hardens with water.">Cement</span> is burnt in a kiln at about 1,450 degrees. The fire drives water and carbon dioxide out of limestone and clay. When water comes back, new crystals form. They contain calcium, silicon and water. This is called <span class="term" data-def="A reaction in which a substance takes up water and builds it into its structure.">hydration</span>.</p>',
        '<p>Concrete is the most used building material on Earth. Making cement sets free a great deal of carbon dioxide, partly from the fuel and partly from the limestone itself. So researchers look for mixtures that need less of it.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p><strong>Shrinking.</strong> If a bowl shrinks by 12 percent in length, its volume shrinks to 0.88³ = 0.68. A third is gone. Potters therefore make everything larger than it is meant to be.</p>',
        '<p><strong>How much water?</strong> To react completely, 1 kilogram of cement binds roughly a quarter of a kilogram of water. More is added so that the concrete can be poured. The extra water leaves pores behind. In the lab, 0.35 kilograms of water give a block five times as strong as 0.8.</p>',
        '<p><strong>Strength</strong> in the lab is <i>f</i> = 110 · <i>x</i>³ newtons for a square millimetre. Here <i>x</i> says how densely the new crystals fill the space. At <i>x</i> = 0.7 that makes 38 newtons, or about 390 kilograms on a square centimetre.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Clay.</strong> Every clay behaves a little differently. The temperatures, shrinkage and pores here are those of an invented average clay. The heating time counts too, not only the peak. Quartz grains expand suddenly at 573 degrees, and pots can crack then. Glazes are missing.</p>',
        '<p><strong>Glass.</strong> The net is drawn flat, in reality it is a network in space. The line for the furnace temperature is much simplified. Lime and magnesium are not drawn.</p>',
        '<p><strong>Concrete.</strong> Temperature, kind of cement and additives are left out. The hairs are drawn far too large and too few. The numbers for strength come from a simple formula with chosen factors. They must not be used for building.</p>',
      ].join(''),
    },
    {
      title: 'Old masters', deeper: true,
      body: [
        '<p>Roman builders mixed burnt lime with volcanic ash. That gave a mortar which hardened in wet places too. A study of 2026 looked at concrete from Hadrian’s villa near Rome. Over the centuries carbon dioxide had turned lime into calcite, and this had filled pores and small cracks.</p>',
        '<p>Window panes were for a long time cut from blown bubbles or cylinders of glass. They were wavy. Large flat panes had to be ground and polished on both sides, until floating on tin made that needless.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'An unglazed flowerpot turns dark when you water it. It soaks up water through its pores.',
    'Clay dug from a garden can be dried and moistened again as often as you like. A broken brick stays a brick.',
    'Glass jars can be melted again and again without losing quality. Do not mix in drinking glasses or cups.',
    'Fresh concrete and wet cement are strongly alkaline and hurt skin and eyes. Leave them alone or wear gloves.',
  ],
  misconception: {
    wrong: 'Concrete gets hard because it dries.',
    right: 'It hardens because cement and water form new crystals. If it dries too early, it stays weak. Bridge piers harden standing in water.',
  },
  relation: {
    formula: 'cement + water → new crystals + heat',
    meaning: 'The water is not lost, it is built into the stone. As a rule about a quarter of a kilogram of water goes into the crystals of one kilogram of cement.',
  },
  tryThis: [
    'Press “Heat the kiln” and watch the two kinds of water leave, first the large drops, then the small ones.',
    'Set “Fired up to” to 500 and then to 600. What would happen to the bowl in water?',
    'Choose “Sand becomes glass”, set “Soda in the sand” to 0 and find the furnace temperature that melts it.',
    'Choose “Concrete” and press “Let time pass”, once with “Under water” and once with “In dry, hot air”.',
    'Set “Water for 1 kg of cement” to 0.35 and to 0.8 and compare the strength after a year.',
  ],
  predict: {
    question: 'Two fresh blocks of concrete. One is put under water, the other into dry, hot air. Which is stronger after a month?',
    options: ['The one in dry air', 'The one under water', 'Both are equally strong'],
    answer: 1,
    check: 'Choose “Concrete”, set “Time gone by” to 72 and switch between “Under water” and “In dry, hot air”.',
    explain: 'Cement needs water to grow its crystals. In dry air the water is gone after a day or two, and the growing stops.',
  },
  quiz: [
    {
      q: 'Why can a fired cup not become clay again?',
      options: ['Heat has changed its crystals', 'It is glued with a resin', 'It has become too dry'],
      answer: 0,
      why: 'Above about 450 degrees the plates lose water from their own structure and later grow together. Merely dried clay, on the other hand, softens again.',
    },
    {
      q: 'What is special about glass compared with a crystal?',
      options: ['It contains no atoms of silicon', 'It is always liquid at room temperature', 'Its building blocks stand in no repeating order'],
      answer: 2,
      why: 'Quartz and window glass contain the same main elements. In quartz they form a pattern. In glass they stopped in disorder, but they are firmly fixed.',
    },
    {
      q: 'What is the bath of liquid tin for?',
      options: ['It colours the glass', 'It gives the glass a perfectly flat bed', 'It makes the glass unbreakable'],
      answer: 1,
      why: 'Glass floats on tin and spreads out. The surface of a liquid is flat, so both sides of the pane become smooth without grinding.',
    },
  ],
  sources: [
    { title: 'Firing Clay: The Lowdown on the Ceramic Firing Process', by: 'L. Bloomfield, Ceramic Arts Network', url: 'https://ceramicartsnetwork.org/daily/article/Firing-Clay-The-Lowdown-on-the-Ceramic-Firing-Process' },
    { title: 'Chemistry of glass', by: 'Pilkington', url: 'https://www.pilkington.com/en-us/united-states-and-canada/knowledge-hub-selection/architectural-and-technical-glass-knowledge-hub/learn-about-glass-technology/chemistry-of-glass' },
    { title: 'Concrete: Scientific Principles', by: 'University of Illinois, Materials Science and Technology Teacher’s Workshop', url: 'https://matse1.matse.illinois.edu/concrete/prin.html' },
    { title: 'Mineralized carbonates contribute to the millennial durability of Roman concrete', by: 'X. Zhu et al.', year: 2026, url: 'https://doi.org/10.1126/sciadv.aeb0754' },
    { title: 'Early pottery at 20,000 years ago in Xianrendong Cave, China', by: 'X. Wu et al.', year: 2012, url: 'https://doi.org/10.1126/science.1218643' },
  ],
};
