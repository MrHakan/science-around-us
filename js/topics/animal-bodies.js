const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'animal-bodies',
  title: 'Bodies built for a way of life',
  field: 'biology',
  simple: [
    'All animals have the same problems: to get oxygen and food, to move, to grow up. They solve them in different ways.',
    'A fish takes oxygen out of water, a bird takes it out of thin air. Both keep fresh oxygen meeting hungry blood.',
    'Some animals change their whole body as they grow up, because children and parents live differently.',
  ],
  sections: [
    {
      title: 'Breathing under water',
      body: [
        '<p>Water contains oxygen, but little of it. A litre of water holds about thirty times less than a litre of air. And water is heavy. So a fish cannot afford to waste any.</p>',
        `<p>Its ${term('gills', 'Organs with very thin plates full of blood, through which water animals take up oxygen.')} are combs with thousands of thin plates. Water flows between them, and blood flows inside. The skin in between is so thin that oxygen drifts through by itself, from where there is more to where there is less.</p>`,
        `<p>The trick is the direction. Blood flows against the water. So blood that is already well filled meets the freshest water, and there is always a little more to gain. This is called ${term('counter-current exchange', 'Two streams that flow in opposite directions past each other and exchange something, such as oxygen or heat.')}. A fish can catch up to about four fifths of the oxygen in this way. With both streams in the same direction it would be half at most.</p>`,
      ].join(''),
    },
    {
      title: 'Two lives in one',
      body: [
        '<p>A caterpillar is built for eating. A butterfly is built for flying and finding a partner. The two hardly compete for food, and that may be the reason why most kinds of insects grow up in this way.</p>',
        `<p>In the ${term('chrysalis', 'The resting stage of a butterfly in a firm shell, in which the caterpillar’s body is rebuilt.')}, many parts of the caterpillar are taken apart. Small groups of cells that have slept inside it since the egg now wake up. They use the material to build wings, long legs and large eyes. Nerves, heart and air tubes are kept and rebuilt.</p>`,
        '<p>Hormones give the signals. One starts every moult. A second one, the youth hormone, decides what comes next: as long as it is there, another caterpillar skin. When it is gone, the chrysalis.</p>',
      ].join(''),
    },
    {
      title: 'Over the mountains',
      body: [
        '<p>Our lungs are bags. We breathe in and out through the same opening, and old air always stays behind. A bird has air bags in front of and behind its lung. They push the air through fine tubes, always in the same direction. So fresh air reaches the blood while it breathes in and also while it breathes out.</p>',
        `<p>Bar-headed geese need this. Twice a year they cross the Himalaya, where the air holds only about half the oxygen. Their blood also helps. Its ${term('haemoglobin', 'The red protein in blood that picks up oxygen in the lungs or gills and carries it through the body.')} grips oxygen more tightly than that of other geese. And they fly as low as the ground allows.</p>`,
      ].join(''),
    },
    {
      title: 'The same answer, found twice',
      body: [
        '<p>Good solutions turn up again and again. Sharks, tuna and dolphins have nearly the same shape, though dolphins come from land animals. Birds, bats and insects each invented wings of their own. Opposite streams do not only serve gills. They also keep heat in the legs of ducks and water in your kidneys.</p>',
        '<p>That does not mean that everything is perfect. Evolution can only rebuild what is there. Dolphins still have to come up for air.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>Oxygen crosses the skin faster the larger the surface is, the thinner the skin and the larger the difference on both sides. This is Fick’s law. In the lab it is worked out for sixty small steps along the plate.</p>',
        '<p>If both streams can carry the same amount of oxygen, theory gives a simple result. Let <i>n</i> say how well the gill exchanges. Against each other, the share caught is <i>n</i>/(1 + <i>n</i>), which comes closer and closer to 1. In the same direction it is (1 − e<sup>−2<i>n</i></sup>)/2 and never more than one half.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In the 1660s Jan Swammerdam opened a caterpillar in front of guests and showed them the folded wings inside. Until then many had believed that one animal dies and a new one arises. Around 1935 Vincent Wigglesworth joined the bodies of young and old bugs, so that they shared their blood. That is how he discovered the youth hormone.</p>',
        '<p>The Dutch zoologist Van Dam measured in 1938 how much oxygen fish take from the water. He saw that this was only possible if blood and water flow against each other. In 2009 and the years after, geese carried small transmitters over the Himalaya. The highest point recorded was 7,290 metres.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Fish gill” shows one smooth plate. In a real gill thousands of them sit in rows, part of the water slips past without touching any, and the blood carries far more oxygen inside its red cells than dissolved. The result, up to 80 per cent, is about what resting fish achieve.</p>',
        '<p>“Caterpillar to butterfly” follows a monarch in warm weather. The egg is drawn too large. The curves of the two hormones show the order of the signals, not measured amounts, and the sleeping groups of cells are shown as twelve simple patches.</p>',
        '<p>“Goose over the Himalaya” shows the mountains at their true height but squeezed together. The numbers for blood come from laboratory measurements at rest. How the blood warms and cools in flight, which helps the geese further, is left out.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A goldfish gasping at the surface is short of oxygen: warm water holds less of it.',
    'Ducks stand on ice without losing much heat, thanks to opposite streams of blood in their legs.',
    'Mealworms, maggots and grubs are young beetles and flies before their great change.',
    'Modern ventilation systems warm fresh air with used air in the same way as a gill works.',
  ],
  misconception: {
    wrong: 'Fish breathe the oxygen that is part of the water molecule, H<sub>2</sub>O.',
    right: 'They use oxygen gas that is dissolved in the water. Boiled and cooled water has lost it, and a fish would suffocate.',
  },
  relation: {
    formula: 'flow of oxygen ∝ area × difference ⁄ thickness',
    meaning: 'Fick’s law: a large and thin surface with a large difference in oxygen on both sides lets the most through. Gills and lungs are built for all three.',
  },
  tryThis: [
    'Switch “Blood flows” to “With the water” and compare the two curves. They meet in the middle, and nothing more is gained.',
    'Go back to “Against the water” and make the “Size of the gill” small. The catch drops to about a half.',
    'Choose “Caterpillar to butterfly” and press “Play”. Watch the green curve: when it falls, everything changes.',
    'Switch on “Keep the youth hormone high” and set the day to 25. No chrysalis, only a very large caterpillar.',
    'Choose “Goose over the Himalaya” and raise the “Flying height”. Count how the box of air empties, and compare the two geese.',
  ],
  predict: {
    question: 'In a gill, blood and water flow in opposite directions. What happens to the oxygen caught if both flow the same way?',
    options: ['It rises a little', 'It stays the same', 'It drops a lot'],
    answer: 2,
    check: 'Change “Blood flows” to “With the water” and read the percentage.',
    explain: 'Side by side, blood and water soon hold equally much, and the exchange stops at about half. Against each other there is a difference all along the way.',
  },
  quiz: [
    {
      q: 'Why does a fish suffocate on land, where there is much more oxygen?',
      options: ['Its thin gill plates stick together', 'Air is poisonous for fish', 'Its blood cannot carry gas from air'],
      answer: 0,
      why: 'Without water to hold them apart, the plates collapse like wet hair. Then only a small surface is left for the oxygen.',
    },
    {
      q: 'What happens to a caterpillar inside the chrysalis?',
      options: ['It grows wings and stays otherwise the same', 'It is largely rebuilt from small groups of cells', 'It dies, and the butterfly hatches from an egg'],
      answer: 1,
      why: 'Many old parts are broken down. Groups of cells that were there from the start build the new ones. It is the same animal all along.',
    },
    {
      q: 'What can a bird’s lung do that ours cannot?',
      options: ['Make oxygen from other gases', 'Hold more air than the body is large', 'Take up fresh oxygen while breathing out'],
      answer: 2,
      why: 'Air bags at the back store fresh air and push it through the lung during the outward breath. In our lungs fresh and used air mix.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 39.1: Systems of Gas Exchange', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/39-1-systems-of-gas-exchange' },
    { title: 'The Multifunctional Fish Gill: Dominant Site of Gas Exchange, Osmoregulation, Acid-Base Regulation, and Excretion of Nitrogenous Waste', by: 'D. H. Evans et al.', year: 2005, url: 'https://doi.org/10.1152/physrev.00050.2003' },
    { title: 'Gill function in an early arthropod and the widespread adoption of the countercurrent exchange mechanism', by: 'J. Hou et al.', year: 2023, url: 'https://doi.org/10.1098/rsos.230341' },
    { title: 'Metamorphosis revealed: time-lapse three-dimensional imaging inside a living chrysalis', by: 'T. Lowe et al.', year: 2013, url: 'https://doi.org/10.1098/rsif.2013.0304' },
    { title: 'The paradox of extreme high-altitude migration in bar-headed geese Anser indicus', by: 'L. A. Hawkes et al.', year: 2013, url: 'https://doi.org/10.1098/rspb.2012.2114' },
  ],
};
