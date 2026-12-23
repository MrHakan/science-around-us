const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'nutrient-cycles',
  title: 'Carbon and nitrogen cycles',
  field: 'biology',
  simple: [
    'Living things are built from atoms that are used again and again. None are made new, and none are lost.',
    'Carbon travels between air, plants, soil and sea. Most of it lies in the deep sea at any moment.',
    'Nitrogen is all around us in the air, but only certain bacteria can turn it into food for plants.',
  ],
  sections: [
    {
      title: 'You are second-hand',
      body: [
        '<p>The atoms in your body are billions of years old. They were in other people, in grass, in dinosaurs, in rock. You borrow them for a while. Most of the carbon in you is replaced within months or a few years.</p>',
        '<p>It came in with your food. All food goes back to plants, and plants take their carbon from the air. When you breathe out, some of it returns there. So does the carbon of a rotting leaf, a burning log and a cow’s breath.</p>',
        `<p>The way of an atom through air, living things, soil and sea is called a ${term('cycle', 'A path that leads through several places and back to the start, so that the same atoms are used again.')}. It has no beginning and no end.</p>`,
      ].join(''),
    },
    {
      title: 'Where the carbon is',
      body: [
        `<p>Scientists speak of ${term('reservoirs', 'Places where a substance is stored for some time, such as the air, the soil or the deep sea.')}. The air holds about 900 billion tonnes of carbon, all plants together about 450. Soil holds about twice as much as the air. The deep sea holds some 37,000 billion tonnes, more than everything else in this traffic together.</p>`,
        '<p>How long does an atom stay? In the air four or five years. In a leaf a few months, in a tree trunk decades. In soil, on average, some thirty years. In the deep sea many hundreds of years, because cold water rises only slowly.</p>',
        '<p>Before the age of coal, about as much went into the air as came out. Now we dig up carbon that had been buried for hundreds of millions of years. That adds about ten billion tonnes every year. Sea and forests take up about half. The rest stays in the air and warms the Earth.</p>',
      ].join(''),
    },
    {
      title: 'Nitrogen: plenty of it, but locked',
      body: [
        '<p>Every protein in your body needs nitrogen. Four fifths of the air is nitrogen, but its atoms hold on to each other in pairs. The bond is one of the strongest there are, and neither plants nor animals can break it.</p>',
        `<p>Some bacteria can. They turn nitrogen gas into ammonia, which plants can use. This is called ${term('nitrogen fixation', 'Turning nitrogen gas from the air into ammonia or other forms that plants can take up.')}. Beans, peas, clover and lentils let such bacteria live in small knots on their roots. They give them sugar, and get ammonia for it.</p>`,
        '<p>When a bean plant rots, its nitrogen stays in the soil. That is why farmers have grown beans before wheat since ancient times. Other bacteria close the circle. They turn nitrogen in the soil back into gas.</p>',
      ].join(''),
    },
    {
      title: 'Too much of a good thing',
      body: [
        '<p>About a hundred years ago people learned to make ammonia in factories. The fertiliser feeds nearly half of the world. But plants take up only about half of it. The rest runs into rivers and lakes, where algae grow and use up the oxygen when they rot. Some of it becomes laughing gas, which warms the Earth as well.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>How long an atom stays on average is what is there, divided by what leaves every year. The air holds about 870 billion tonnes, and today about 220 leave it per year: 870 / 220 is about 4 years. The lab uses the smaller flows from before 1750, about 170, and so an atom stays about 5 years there. The deep sea holds 37,000 and loses about 40 in this model: roughly 900 years.</p>',
        '<p>After a long time, an atom is found in each place as often as that place is large. The deep sea has 90 per cent of the carbon that takes part. So it also had 90 per cent of your atoms, a thousand years ago. It does not matter much how fast exactly the traffic is.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Jean-Baptiste Boussingault weighed crops, soil and manure on his farm in the 1830s. He found that clover and peas brought more nitrogen to the field than they had been given. In 1888 Hermann Hellriegel and Hermann Wilfarth showed that this happens only when the roots carry nodules with bacteria. In the same year Martinus Beijerinck grew these bacteria in a dish.</p>',
        '<p>The carbon cycle was measured with an accident of history. Tests of nuclear bombs doubled the amount of radioactive carbon in the air until 1963. Since then one can follow how it moves into trees, soil, sea and people.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Follow one atom” uses rounded amounts from the climate report of 2021 and flows that balance, as they did before 1750. How much sinks into the deep sea is chosen, so that carbon stays down there for some nine hundred years. Real plants, soils and seas are made of many parts, some fast, some slow. Rock is missing: it holds by far the most carbon, but trades only a tiny bit per year.</p>',
        '<p>“Your atoms, back in time” runs the same chances backwards for 300 dots. Nobody can trace a single real atom. The carbon that now comes from coal and oil is not included, though a little of it is in you.</p>',
        '<p>“Beans and bacteria” and “Two fields” use typical numbers for poor soil and a mild climate. Weather, weeds, pests and phosphorus are left out. How much nitrogen beans leave behind varies a lot: if the whole plant is taken away, almost nothing stays.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Clover in a lawn keeps the grass around it green without any fertiliser.',
    'A compost heap gives the atoms of peelings back to the garden within a year.',
    'Pull up a bean or clover plant and wash its roots: the little pink knots are easy to see.',
    'Lakes that turn green in summer have often received too much fertiliser from the fields.',
  ],
  misconception: {
    wrong: 'The atoms in my body are mine and stay with me for life.',
    right: 'Most of them are swapped for others within months or a few years. The pattern stays, the atoms pass through.',
  },
  relation: {
    formula: 'time in a place = amount there ⁄ amount that leaves per year',
    meaning: 'Carbon in the air: about 870 billion tonnes, of which about 220 leave per year. So an atom stays about four years on average.',
  },
  tryThis: [
    'Press “Follow another atom” a few times. Some race between air and leaves, others vanish into the deep sea for centuries.',
    'Switch on “Burn coal, oil and gas” and read the number for the air. It now climbs year after year.',
    'Choose “Your atoms, back in time” and drag “Years ago” slowly from 0 to 1,000. Watch the dots move from place to place.',
    'Choose “Beans and bacteria” and switch off “Bacteria in the soil”. Now both plants turn yellow.',
    'Choose “Two fields” and press “Play”. Then set “Fertiliser for the maize” to 150 and compare again.',
  ],
  predict: {
    question: 'You give the soil plenty of nitrogen before you sow the beans. What do the nodules on their roots do?',
    options: ['They hardly form', 'They grow larger than usual', 'They stay the same'],
    answer: 0,
    check: 'Choose “Beans and bacteria” and raise “Nitrogen already in the soil” to 100 per cent.',
    explain: 'The guests cost sugar. If nitrogen is free in the soil, the plant saves the wages and builds hardly any nodules.',
  },
  quiz: [
    {
      q: 'You eat a slice of bread. Where was its carbon a year or two ago?',
      options: ['In the soil of the field', 'In the water from the river', 'In the air as a gas'],
      answer: 2,
      why: 'Wheat builds itself from carbon dioxide. Its roots bring water and minerals, but the carbon comes in through the leaves.',
    },
    {
      q: 'Air is mostly nitrogen. Why do farmers pay for nitrogen fertiliser?',
      options: ['Rain washes it out of the air', 'Plants cannot use nitrogen gas', 'It is a different element'],
      answer: 1,
      why: 'In the air the atoms are locked together in pairs. Only some bacteria, lightning and factories can break them apart.',
    },
    {
      q: 'Trees are planted to take carbon out of the air. What happens when the wood is burned later?',
      options: ['The carbon goes back into the air', 'The carbon turns to ash and stays', 'The carbon is destroyed by the fire'],
      answer: 0,
      why: 'Fire joins carbon with oxygen, and carbon dioxide flies off. Atoms do not vanish. The ash is only the minerals.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 46.3: Biogeochemical Cycles', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles' },
    { title: 'Global Carbon Budget 2024', by: 'P. Friedlingstein et al.', year: 2025, url: 'https://doi.org/10.5194/essd-17-965-2025' },
    { title: 'Global Carbon and Other Biogeochemical Cycles and Feedbacks', by: 'J. G. Canadell et al., IPCC', year: 2021, url: 'https://doi.org/10.1017/9781009157896.007' },
    { title: 'How many people does synthetic fertilizer feed?', by: 'H. Ritchie, Our World in Data', year: 2017, url: 'https://ourworldindata.org/how-many-people-does-synthetic-fertilizer-feed' },
    { title: '50 year trends in nitrogen use efficiency of world cropping systems: the relationship between yield and nitrogen input to cropland', by: 'L. Lassaletta et al.', year: 2014, url: 'https://doi.org/10.1088/1748-9326/9/10/105011' },
  ],
};
