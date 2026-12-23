export default {
  id: 'nutrition',
  title: 'Food, energy and a balanced diet',
  field: 'biology',
  simple: [
    'Food is fuel that keeps your body running, and building material that lets it grow and repair itself.',
    'Fat holds about twice as much energy per gram as starch, sugar or protein. Even at rest, your body uses energy all day.',
    'Food labels show the energy in each portion, so you can compare a slice of bread with a bar of chocolate.',
  ],
  sections: [
    {
      title: 'Food is fuel and building material',
      body: [
        '<p>Food does two jobs. It is fuel that keeps every cell in your body running. It is also building material for growing and for repairing the body. The useful substances in food are called <span class="term" data-def="The substances in food that the body uses for energy, growth and repair, such as protein, fat and vitamins.">nutrients</span>.</p>',
        '<p>Three nutrients carry most of the energy. <span class="term" data-def="Starch and sugars, found in bread, rice, potatoes and fruit. The body’s main fuel.">Carbohydrates</span> are the body’s main fuel. <span class="term" data-def="A nutrient made of long chains. The body takes it apart and rebuilds it into muscle, skin and many other parts.">Protein</span>, in eggs, beans, fish and milk, builds and repairs muscle and other parts. Fat is fuel too, and it also forms part of the thin skin around every cell.</p>',
        '<p>Other nutrients are needed in small amounts. Vitamins and minerals each do many small jobs, from building bones to carrying oxygen in the blood. <span class="term" data-def="The parts of plant foods that the body cannot fully digest. It keeps the gut working well.">Fibre</span> keeps the gut working well. You also need water every day.</p>',
      ].join(''),
    },
    {
      title: 'Measuring the energy in food',
      body: [
        '<p>Food labels give energy in <span class="term" data-def="The unit of food energy on labels, often written kcal. When people say calories about food, they mean kilocalories.">kilocalories</span>, and often in kilojoules as well. One kilocalorie is a little over four kilojoules. When people talk about the “calories” in food, they mean kilocalories.</p>',
        '<p>Each nutrient packs a different amount of energy. A gram of carbohydrates or protein gives about 4 kilocalories. A gram of fat gives about 9, more than twice as much. Fibre gives only about 2, because the body cannot fully digest it.</p>',
        '<p>That is why a spoonful of oil holds more energy than a whole apple. Oil is almost pure fat. An apple is mostly water, and water gives no energy at all.</p>',
      ].join(''),
    },
    {
      title: 'Where the energy goes',
      body: [
        '<p>Your body uses energy even while you sleep. Your heart beats, your lungs breathe, your brain works and your body stays warm. This energy for staying alive is called <span class="term" data-def="The energy the body uses at complete rest, to keep the heart, lungs, brain and other organs working and the body warm.">basal metabolism</span>.</p>',
        '<p>For most people, basal metabolism uses about half to two thirds of the day’s energy. The rest goes on moving around and on digesting food. So even a quiet day at a desk uses a lot of energy.</p>',
        '<p>How much energy you need depends on your size, age and how active you are. As a rough guide, an average woman needs about 2000 kilocalories a day and an average man about 2500. A day of 2000 kilocalories holds about as much energy as 21 slices of white bread.</p>',
      ].join(''),
    },
    {
      title: 'Energy in, energy out',
      body: [
        '<p>If you take in more energy than you use, week after week, your body stores the extra, mostly as fat. If you take in less, it draws on those stores. It makes little difference whether the extra came from fat, sugar or protein.</p>',
        '<p>The body also adapts. When you eat less, it starts to use a little less. So body weight changes more slowly than simple sums suggest.</p>',
        '<p>Energy is only part of the story. Two meals with the same energy can be very different. One may keep you full for longer, or bring more protein, vitamins or fibre. That is why health experts suggest eating many kinds of food. For anyone over ten, that includes at least 400 grams of fruit and vegetables a day, about five portions.</p>',
      ].join(''),
    },
    {
      title: 'Kilocalories, kilojoules and food labels', deeper: true,
      body: [
        '<p>One kilocalorie is 4.184 kilojoules. It is the heat needed to warm one litre of water by one degree Celsius. Some labels write it as “Calorie” with a capital C. Scientists prefer the kilojoule, so many labels give both.</p>',
        '<p>Per gram, the standard factors are: carbohydrate 17 kJ (4 kcal), protein 17 kJ (4 kcal), fat 37 kJ (9 kcal), alcohol 29 kJ (7 kcal) and fibre 8 kJ (2 kcal). Most labels work out energy by multiplying the grams of each nutrient by these factors. So the label value is a calculated estimate, not a measurement of the food itself.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The 4–9–4 factors come from W. O. Atwater and his colleagues at the US Department of Agriculture’s experiment station in Storrs, Connecticut, at the end of the nineteenth century. They burned foods to measure the heat they release. Then they subtracted the energy people lose because digestion is never complete, and the energy that leaves the body in urine.</p>',
        '<p>In Atwater’s original system, fibre was counted with the carbohydrate. Later systems split them, because fibre gives much less energy.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>Each food is one typical portion, using average values from the US food composition tables. Real brands, recipes and portion sizes differ. The walking time is a rough guide for an adult of about 70 kg who uses about 5 kcal a minute.</p>',
        '<p>“Burn fat” shows only the beginning and the end. In your cells the job takes dozens of small steps, each run by an enzyme, and the atoms never fly about freely. The oxygen that you breathe in ends up in water, and most of the oxygen in the carbon dioxide comes from water. We swap them to keep the picture simple; the totals are the same. Real body fat is a mixture of many similar molecules.</p>',
        '<p>“Vitamin C” assumes a store of 1.5 g that shrinks by about 3 % a day. People differ, so signs of scurvy appear after one to three months. In Lind’s real trial we know the result only from his own short report on twelve men.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Food labels list energy per 100 g and per portion, in kilojoules (kJ) and kilocalories (kcal).',
    'Nuts, oils and cheese pack a lot of energy into a small bite, because they are rich in fat.',
    'A big bowl of salad or fruit holds less energy than its size suggests: it is mostly water.',
    'After a long walk or a swim you feel hungry: your body has used energy and asks for more.',
    'Growing teenagers and athletes need more energy each day than people who sit for most of it.',
  ],
  misconception: {
    wrong: 'Fat in food makes you fat, but energy from sugar or bread does not count.',
    right: 'Energy is energy. Extra energy from any nutrient is stored, mostly as body fat. Fat packs more energy per gram, but what matters is the total over weeks — and foods also differ in how full they keep you and what else they bring.',
  },
  relation: {
    formula: 'energy (kcal) ≈ 4 × carbohydrate + 4 × protein + 9 × fat + 2 × fibre',
    meaning: 'Each nutrient is in grams. Multiply the kilocalories by 4.184 to get kilojoules (kJ).',
  },
  tryThis: [
    'Look at the slice of bread. The left column shows what it weighs, the right one where its energy comes from. Fat’s share grows a lot from left to right.',
    'Choose “Apple”. Most of its weight is water, which gives no energy at all.',
    'Choose “Olive oil”, then “Cola”, and compare the cubes. One cube is 25 kcal.',
    'Switch to “Burn fat” and press “Burn it all”. Follow the black carbon atoms out through the mouth.',
    'Switch to “Vitamin C” and slide “Weeks without fresh food” up to 12. The rope comes apart and the vessel leaks.',
  ],
  predict: {
    question: 'One medium apple (about 180 g) or one tablespoon of olive oil (about 14 g): which gives your body more energy?',
    options: [
      'The apple, because it is much bigger',
      'The olive oil',
      'About the same',
    ],
    answer: 1,
    check: 'Choose “Apple” and read the amount. Then choose “Olive oil” and compare.',
    explain: 'The tablespoon of oil gives about 125 kcal, the apple about 95. Oil is almost pure fat, about 9 kcal per gram; the apple is mostly water, which gives no energy.',
  },
  quiz: [
    {
      q: 'A bag of nuts and a bag of grapes weigh the same. Which one most likely holds more energy?',
      options: [
        'The nuts, because they are rich in fat',
        'The grapes, because they are full of sugar',
        'Neither, since equal weights hold equal energy',
      ],
      answer: 0,
      why: 'Fat gives about 9 kcal per gram; sugar gives about 4. Grapes are also mostly water, which gives no energy, so weight for weight the nuts hold far more.',
    },
    {
      q: 'You spend a whole day resting in bed. Roughly how much of your usual day’s energy does your body still use?',
      options: [
        'Almost none, since you hardly move',
        'About a tenth, for breathing',
        'About half to two thirds of it',
      ],
      answer: 2,
      why: 'Basal metabolism — keeping your heart, lungs and brain working and your body warm — uses about half to two thirds of a typical day’s energy, even at rest.',
    },
    {
      q: 'For months, someone eats a little more bread each day than their body uses. What happens to the extra energy?',
      options: [
        'Nothing, because bread has very little fat',
        'Most of it is stored as body fat',
        'It is all lost as heat at night',
      ],
      answer: 1,
      why: 'Extra energy from any nutrient is stored, mostly as fat, whether it came from fat, sugar or starch. The body adapts a little, so the change is smaller than simple sums suggest.',
    },
  ],
  sources: [
    { title: 'NHS — Understanding calories', url: 'https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/understanding-calories/' },
    { title: 'FAO (2003) — Food energy: methods of analysis and conversion factors, ch. 3', url: 'https://www.fao.org/4/y5022e/y5022e04.htm' },
    { title: 'FAO/WHO/UNU (2004) — Human energy requirements, energy expenditure', url: 'https://www.fao.org/4/y5686e/y5686e04.htm' },
    { title: 'WHO — Healthy diet fact sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' },
    { title: 'USDA FoodData Central (SR Legacy food composition data)', url: 'https://fdc.nal.usda.gov/' },
  ],
};
