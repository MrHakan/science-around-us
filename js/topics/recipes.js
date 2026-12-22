export default {
  id: 'recipes',
  title: 'Recipes for reactions',
  field: 'chemistry',
  simple: [
    'Atoms join in fixed numbers, so every chemical reaction has a recipe, like four wheels for each toy car.',
    'If one ingredient runs out, the reaction stops, and whatever is left of the others stays as it was.',
    'With the recipe and a scale you can work out in advance how much you will get, from a cake to an airbag.',
  ],
  sections: [
    {
      title: 'A recipe that never changes',
      body: [
        '<p>You want to build toy cars. Each one needs one body and four wheels. With three bodies and ten wheels you get two cars. One body and two wheels stay behind, and no trick will turn them into another car.</p>',
        '<p>Chemistry works the same way. One molecule of oxygen joins with exactly two molecules of hydrogen, and they become two molecules of water. This is because every atom can hold only a certain number of others. A chemist writes the recipe down as an <span class="term" data-def="A short way to write which molecules go into a reaction, which come out, and how many of each.">equation</span>. The number of atoms of each kind is the same before and after.</p>',
      ].join(''),
    },
    {
      title: 'The ingredient that runs out',
      body: [
        '<p>In most reactions the amounts do not match perfectly. One ingredient is used up first. It is called the <span class="term" data-def="The ingredient that is used up first. It decides how much product you can get.">limiting ingredient</span>, because it sets the limit for everything that is made.</p>',
        '<p>Take five bottles with the same amount of vinegar and tip in more and more baking soda. The first balloons get larger and larger. Then the growing stops: all the acid in the vinegar is used up. More soda does not give more gas. It only lies at the bottom as a white heap.</p>',
        '<p>This is also why a fire can be put out in two ways. Take away the fuel, or take away the oxygen. Either one can be the ingredient that runs short.</p>',
      ].join(''),
    },
    {
      title: 'Why a candle dies so early',
      body: [
        '<p>A candle under a glass has plenty of wax. What it lacks is oxygen. But it does not use the oxygen up. In fresh air, 21 of 100 parts are oxygen. The flame goes out when there are still about 16 or 17.</p>',
        '<p>A flame has to keep itself hot. The thinner the oxygen, the less heat it makes, and at some point it loses more heat than it gains. A real reaction can therefore stop before the recipe says so. It needs the right conditions as well as the right amounts.</p>',
      ].join(''),
    },
    {
      title: 'Counting by weighing',
      body: [
        '<p>Nobody can count molecules one by one. Chemists weigh them instead. They use a fixed number called the <span class="term" data-def="A counting unit like a dozen, only much larger: about 602 thousand million million million particles.">mole</span>. One mole of any gas fills about 24 litres at room temperature.</p>',
        '<p>An airbag shows how useful this is. The recipe says that two parts of the powder give three parts of nitrogen gas. Weigh out 130 grams, and you get about 73 litres of gas. That is enough to make a 60 litre bag firm. With half the powder, the bag would stay limp.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Around 1790 Jeremias Richter measured how much acid it takes to neutralise a certain amount of base, and found that the proportions are always the same. He invented the word for it: stoichiometry, from the Greek for “element” and “measure”. A few years later Joseph Proust showed that a compound always contains its elements in the same proportion by weight, wherever it comes from.</p>',
        '<p>John Dalton saw the reason in 1803: matter is made of atoms, and atoms join in whole numbers. In 1808 Joseph Louis Gay-Lussac found the same simple numbers in the volumes of gases, two litres of hydrogen for one litre of oxygen.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Five balloons” assumes vinegar with 5 percent acid at 20 °C and catches all the gas. In a real bottle a little carbon dioxide stays dissolved, so the balloons turn out slightly smaller.</p>',
        '<p>“Candle under a glass” divides the air into twelve layers. The flame draws air from its own height and sends it to the top. The steam it makes counts as water from the start. Real currents are wilder, and the exact moment when a flame goes out depends on the wick and on draughts. The limit of 16.5 percent oxygen is our choice: it depends on the candle, and in tests with bad mine air candles went out at about 17 percent.</p>',
        '<p>“Airbag” uses the classic powder, sodium azide, and gas at 25 °C. The real gas is hot at first. The inflator also holds other substances that turn the dangerous sodium metal into harmless glass. The dummy’s head moves by itself, and only the belt and the bag stop the body.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Two slices of bread and one slice of cheese: with nine slices of bread you make four sandwiches, however much cheese you have.',
    'A gas cooker mixes gas with the right share of air. With too little air the flame turns yellow and sooty.',
    'Baking powder already holds soda and a dry acid in matching amounts, so nothing is left over in the cake.',
    'Two-part glue only hardens fully if you mix both parts in the ratio on the packet.',
  ],
  misconception: {
    wrong: 'If you add more of one ingredient, you always get more of the product.',
    right: 'You get more only until another ingredient runs out. After that, everything you add is left over.',
  },
  relation: {
    formula: '<i>n</i> = <i>m</i> ⁄ <i>M</i>',
    meaning: 'The amount n in moles is the mass m divided by the mass of one mole, M. Divide each amount by its number in the equation: the smallest result belongs to the limiting ingredient.',
  },
  tryThis: [
    'Press “Put together”. Three bodies and ten wheels give two cars, and you can count what is left.',
    'Raise “Wheels (or H₂)” one by one and watch the dot below. The steps go up every four wheels and end when the bodies limit.',
    'Choose “Five balloons” and press “Tip the soda in”. The first two grow, the last three are equally large.',
    'Move “Vinegar in each bottle” to 140 mL and tip again. Now the balloons keep growing right up to the last one, because the acid lasts longer.',
    'In “Airbag”, set “Powder in the inflator” to 60 g and press “Crash”. Then try 130 g and compare the red curve.',
  ],
  predict: {
    question: 'Five bottles hold the same vinegar and get 2, 4, 6, 8 and 10 grams of soda. Which balloons will be the largest?',
    options: ['Only the last one', 'The last three, all equally large', 'All five, equally large'],
    answer: 1,
    check: 'Choose “Five balloons” and press “Tip the soda in”.',
    explain: 'The acid in 80 mL of vinegar is enough for 5.6 grams of soda. From there on the acid is the limiting ingredient, and extra soda stays on the bottom.',
  },
  quiz: [
    {
      q: 'You have 8 slices of bread and 3 slices of cheese. A sandwich takes 2 slices of bread and 1 of cheese. What limits you?',
      options: ['The bread', 'The cheese', 'Both run out together'],
      answer: 1,
      why: 'The bread is enough for four sandwiches, the cheese only for three. The ingredient that gives the smaller number of products is the limit.',
    },
    {
      q: 'A candle goes out under a glass. What is the air inside like now?',
      options: ['It still has most of its oxygen', 'It has no oxygen left at all', 'It has turned into carbon dioxide completely'],
      answer: 0,
      why: 'The flame dies when oxygen has fallen from 21 to about 16 or 17 parts in 100. What is left is too thin to keep the flame hot.',
    },
    {
      q: 'An engineer needs an airbag of 120 litres for the passenger side, twice as large as the driver’s. How much powder does it take?',
      options: ['The same amount, but fired faster', 'Four times as much', 'About twice as much'],
      answer: 2,
      why: 'Twice the volume of gas means twice as many molecules, and the recipe turns twice the powder into twice the gas.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 4.4: Reaction Yields', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields' },
    { title: 'Chemistry 2e, section 4.3: Reaction Stoichiometry', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry' },
    { title: 'A sensor-based study of the candle-under-glass experiment', by: 'P. Frallicciardi et al.', year: 2026, url: 'https://doi.org/10.1088/1361-6404/ae7519' },
    { title: 'Notes of an Enquiry into the Nature and Physiological Action of Black-Damp', by: 'J. S. Haldane', year: 1895, url: 'https://doi.org/10.1098/rspl.1894.0146' },
  ],
};
