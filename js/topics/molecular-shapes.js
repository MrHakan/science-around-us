export default {
  id: 'molecular-shapes',
  title: 'The shapes of molecules',
  field: 'chemistry',
  simple: [
    'The electrons around an atom sit in clouds that push each other away, so they spread out as evenly as they can.',
    'That gives every small molecule a fixed shape: a line, a triangle, a pyramid or a bent hook like water.',
    'The shape decides whether a molecule has charged ends, and so whether it sticks to others, dissolves, or slides off your pan.',
  ],
  sections: [
    {
      title: 'Clouds that keep their distance',
      body: [
        '<p>Tie four balloons together at their necks and let go. Nobody arranges them, yet they always settle in the same way. Each one points as far away from the others as it can.</p>',
        '<p>The electrons around an atom behave in a similar way. The outer ones gather in pairs, and each pair fills a small cloud. All electrons are negative, and equal charges repel. So the clouds push each other apart until every push is balanced.</p>',
        '<p>Two clouds end up on opposite sides. Three make a flat triangle. Four make a <span class="term" data-def="A pyramid with four equal triangular faces. Its four corners are as far apart from each other as four points on a ball can be.">tetrahedron</span>, a shape with four equal corners. The number of clouds is all you need to know to predict this.</p>',
      ].join(''),
    },
    {
      title: 'The pairs you cannot see',
      body: [
        '<p>A cloud that holds two atoms together is a <span class="term" data-def="A pair of electrons shared by two atoms, which holds them together.">bond</span>. But some clouds hold no second atom. Such a cloud is a <span class="term" data-def="A pair of electrons that belongs to one atom only and holds no other atom.">lone pair</span>.</p>',
        '<p>Lone pairs do not show up when you look at where the atoms are, but they take up room all the same. They even need a little more, because only one atom is pulling them in. Oxygen in water has two lone pairs and two bonds. The lone pairs press the two hydrogen atoms together, and so water is bent.</p>',
        '<p>Take the lone pairs away and you get a straight molecule. Carbon dioxide is an example: its carbon atom has two clouds and both of them hold an oxygen atom.</p>',
      ].join(''),
    },
    {
      title: 'Why the shape matters',
      body: [
        '<p>Some atoms pull harder on shared electrons than others. Oxygen is one of the strongest, so in water the electrons are shifted towards it. Because the molecule is bent, one side becomes slightly negative and the other slightly positive. Such a molecule is called <span class="term" data-def="Having one slightly positive end and one slightly negative end.">polar</span>.</p>',
        '<p>Polar molecules turn towards each other and hold on, plus to minus. That is why water is a liquid at room temperature. Carbon dioxide is heavier, but it is straight. Its two shifts of charge point in opposite directions and cancel, and so it is a gas.</p>',
        '<p>Shape matters in your body too. Smells, medicines and the tools inside your cells work because one molecule fits the shape of another, a bit like a hand in a glove.</p>',
      ].join(''),
    },
    {
      title: 'The slipperiest coat in the kitchen',
      body: [
        '<p>Teflon is a <span class="term" data-def="A very long molecule made of the same small unit repeated thousands of times.">polymer</span>: a long chain of carbon atoms, with two fluorine atoms on every carbon. The fluorines wrap the chain completely. Fluorine pulls on shared electrons harder than any other element and holds them tightly. The shifts of charge also cancel around the chain. So the surface pulls very weakly on whatever lands on it.</p>',
        '<p>Water on Teflon pulls itself into beads. On bare metal it spreads out. An egg is mostly water and protein, and it does the same: on Teflon it slides, on hot steel it grips and sets.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1874 Jacobus van ’t Hoff and Joseph Le Bel suggested that the four bonds of carbon point to the corners of a tetrahedron. Some chemists laughed at the idea of giving molecules a shape. It explained why certain substances come in two forms that are mirror images, and later X-ray pictures of crystals proved it.</p>',
        '<p>Nevil Sidgwick and Herbert Powell noticed in 1940 that the number of electron pairs predicts the shape. Ronald Gillespie and Ronald Nyholm turned this into a set of rules in 1957. Its long name is <em>valence shell electron pair repulsion</em>, VSEPR for short.</p>',
        '<p>Teflon was an accident. In 1938 Roy Plunkett opened a gas bottle that should have been full, and nothing came out. Inside he found a white, waxy powder: the gas had joined up into long chains.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Build a shape” each cloud is a single charge on a ball. The strength of the push between bonds is set to 1, and two more numbers (1.25 with one lone pair, 1.7 between two) were chosen so that ammonia and water come out nearly right. Real clouds follow quantum mechanics; the simple rule works well for small molecules and fails for many compounds of metals.</p>',
        '<p>In “Two frying pans” the slopes at which the eggs let go are examples. They depend on the pan, the fat and how long the egg was fried.</p>',
        '<p>In “Charged plates” the field is about a thousand times stronger than air can stand. Next to a charged atom dissolved in water, though, the field really is that strong.</p>',
        '<p>In “Drop, close up” each water molecule is a smooth ball, and the pull of the floor is one number, chosen to give the edge angles seen on Teflon (about 110 degrees) and on clean, oxidised metal (well below 90).</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Water climbs up a paper towel because its charged ends hold on to the paper and to each other.',
    'Oil and water stay apart: water molecules hold on to each other and leave the unpolar oil out.',
    'Rain beads up on a waxed car and spreads on an unwaxed one.',
    'Geckos walk on glass with the weak pull that all molecules have, but they slip on dry Teflon.',
  ],
  misconception: {
    wrong: 'The formula H₂O tells you that water is a straight row: hydrogen, oxygen, hydrogen.',
    right: 'A formula only counts atoms. The two lone pairs of oxygen, which it does not mention, bend the molecule to 104.5 degrees.',
  },
  relation: {
    formula: '<i>E</i> = Σ <i>w</i><sub><i>ij</i></sub> ⁄ <i>r</i><sub><i>ij</i></sub> → smallest',
    meaning: 'The clouds move on a ball until the sum of their pushes over all pairs is as small as it can be. r is the distance between two clouds; w is 1 for two bonds and larger when lone pairs are involved.',
  },
  tryThis: [
    'Press “Shake the clouds”. They start in a bunch and swing apart. However they start, they end in the same shape.',
    'Move “Electron clouds” from 2 up to 6 with no lone pairs. You see a line, a triangle, a tetrahedron, two pyramids and an octahedron.',
    'Choose “Methane”, then “Ammonia”, then “Water”. Each lone pair squeezes the angle between the bonds: 109.5, about 107, about 105 degrees.',
    'Mark the “Charged ends” of water and then of carbon dioxide. Water has an arrow, carbon dioxide has none.',
    'In “Two frying pans”, pull “Lift the handles” up slowly. The egg on the coat lets go at about 6 degrees.',
  ],
  predict: {
    question: 'Water has two bonds and two lone pairs. What would the molecule look like if you took both lone pairs away?',
    options: ['It would stay bent at the same angle', 'It would become a straight line', 'It would bend even more'],
    answer: 1,
    check: 'Set “Electron clouds” to 2 and the lone pairs to 0, and read the angle.',
    explain: 'With only two clouds left, the farthest they can get from each other is on opposite sides: 180 degrees. The bend of water is the work of the lone pairs.',
  },
  quiz: [
    {
      q: 'Methane has four hydrogen atoms around one carbon atom and no lone pairs. Why is it not flat like a plus sign?',
      options: ['Gravity pulls the lower atoms down', 'Four clouds get farther apart if they use all three dimensions', 'The hydrogen atoms attract each other'],
      answer: 1,
      why: 'In a flat plus sign neighbouring clouds are only 90 degrees apart. In a tetrahedron it is 109.5 degrees, so they push each other less.',
    },
    {
      q: 'Water is liquid at room temperature, but carbon dioxide, a heavier molecule, is a gas. What makes the difference?',
      options: ['Bent water has charged ends that hold on to each other', 'Oxygen weighs less when it is part of water', 'Water molecules are lighter, so they fall together faster'],
      answer: 0,
      why: 'In a bent molecule the shifted charges add up. Straight carbon dioxide has shifted charges as well, but they point in opposite directions and cancel.',
    },
    {
      q: 'A raindrop lands on a surface and pulls itself into a tight bead. What does that tell you?',
      options: ['The surface pushes the water away', 'The drop is colder than the surface', 'Water pulls on water more strongly than the surface does'],
      answer: 2,
      why: 'Every surface pulls on water at least a little. If that pull is much weaker than the pull between water molecules, the drop touches the surface as little as possible.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 7.6: Molecular Structure and Polarity', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity' },
    { title: 'Understanding valence-shell electron-pair repulsion (VSEPR) theory using origami molecular models', by: 'T. E. Saraswati et al.', year: 2017, url: 'https://doi.org/10.1088/1742-6596/795/1/012066' },
    { title: 'Roy J. Plunkett', by: 'Science History Institute', url: 'https://www.sciencehistory.org/education/scientific-biographies/roy-j-plunkett/' },
  ],
};
