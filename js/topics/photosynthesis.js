const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'photosynthesis',
  title: 'Photosynthesis, step by step',
  field: 'biology',
  simple: [
    'Leaves take in carbon dioxide through tiny pores and turn it into sugar, using light and water.',
    'Light does the first part: it splits water, charges small carriers and leaves oxygen over.',
    'An enzyme does the second part: it catches carbon dioxide, and the charged carriers pay for making sugar.',
  ],
  sections: [
    {
      title: 'A tree is made of air',
      body: [
        '<p>Plant a willow twig in a pot and wait five years. The tree gains tens of kilograms, but the soil loses only about 60 grams. Where does the wood come from? Most of it comes from the air.</p>',
        '<p>Air contains a little carbon dioxide, about 4 molecules in 10,000. A leaf takes it in through pores on its underside. Inside, the air can wander between loose cells right up to the green ones.</p>',
        `<p>There is a price. While the pores are open, water escapes. For every molecule of carbon dioxide caught, a typical leaf loses about 400 molecules of water. The green work itself happens in ${term('chloroplasts', 'Small green grains inside plant cells in which light is used to make sugar.')}, dozens of them in each cell.</p>`,
      ].join(''),
    },
    {
      title: 'Part one: light charges the batteries',
      body: [
        '<p>Inside a chloroplast lie flat green sacks. In their skin sit machines that catch light. When light hits the first one, it throws out an electron, a tiny charged particle. The machine replaces it by tearing one out of water.</p>',
        '<p>Two water molecules give four electrons and one molecule of oxygen. The oxygen is waste for the plant. For us it is what we breathe.</p>',
        `<p>The electron is handed on from machine to machine and gets a second push from light. On its way it helps to charge two kinds of carriers. One is ${term('ATP', 'A small molecule that carries energy inside every living cell, like a rechargeable battery.')}, the other is called ${term('NADPH', 'A carrier molecule that brings electrons and hydrogen to the place where sugar is built.')}. Both work like small batteries. They bring energy to the place where sugar is built.</p>`,
      ].join(''),
    },
    {
      title: 'Part two: a wheel that builds sugar',
      body: [
        `<p>Around the sacks, the enzyme ${term('Rubisco', 'The enzyme in leaves that attaches carbon dioxide from the air to a sugar.')} waits for carbon dioxide. It sticks the molecule onto a sugar with five carbon atoms. The result breaks into two halves with three carbon atoms each. The charged carriers turn these into small pieces of sugar.</p>`,
        '<p>Most pieces are needed to rebuild the five-carbon sugar, so that the wheel can go on. Only one in six is profit. From two of them the plant can make one glucose, and from glucose starch, wood and everything else.</p>',
        '<p>Rubisco is slow. It manages only about three molecules per second, and it sometimes grabs oxygen by mistake. Plants make up for this with sheer numbers. It is one of the most common proteins on Earth.</p>',
      ].join(''),
    },
    {
      title: 'What holds a plant back',
      body: [
        '<p>Light, carbon dioxide and warmth all matter, but at any moment one of them is the scarcest. That one sets the speed. More of the others then helps very little.</p>',
        '<p>On a window sill it is light. On a bright summer day it is carbon dioxide, which is why growers add some to the air in greenhouses. On a frosty morning the enzymes are too slow. And above about 35 °C they begin to fail.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Jan Baptist van Helmont weighed a willow and its soil in the 1600s and concluded, half rightly, that the tree was made of water. In 1779 Jan Ingenhousz showed that plants give off oxygen only in light, and only from their green parts.</p>',
        '<p>In 1905 Frederick Blackman found that in dim light warmth makes no difference, while in bright light it does. So there had to be two parts: one driven by light, one by enzymes. In 1941 oxygen atoms with a marked weight proved that the oxygen comes from water, not from carbon dioxide.</p>',
        '<p>After 1945 Melvin Calvin, Andrew Benson and James Bassham fed algae with radioactive carbon and stopped them after a few seconds. The first thing that glowed was an acid with three carbon atoms. Step by step they worked out the whole wheel.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>One turn of the wheel with three carbon dioxide molecules costs 9 ATP and 6 NADPH and leaves one sugar piece. One glucose therefore costs 18 ATP and 12 NADPH. For each oxygen molecule light has to deliver at least 8 photons.</p>',
        '<p>The barrel uses the standard model of leaf photosynthesis by Farquhar, von Caemmerer and Berry. It works out two speeds: how fast Rubisco can catch carbon dioxide, and how fast light can recharge the carriers. The leaf works at the lower of the two.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Light at work” the machines are bigger and slower than in life, and side paths are missing. “Building sugar” follows every carbon atom by the true rules, but shows three batches instead of millions. It ends at glucose, while a leaf mostly makes starch and cane sugar.</p>',
        '<p>In “What holds it back” all numbers are for one well-watered leaf with typical values. It does not close its pores in heat. The coloured boards show each factor with the other two at their best. For warmth the worse of two cases counts, in normal and in enriched air. The water stands a little below the lowest board, because light and carbon dioxide also act on each other. Maize and sugar cane use an extra step and behave differently.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Bread, cotton, paper and wood are all made of carbon that was once gas in the air.',
    'House plants fade far from the window: what looks bright to you is a few per cent of daylight.',
    'Growers in greenhouses let in extra carbon dioxide, often from the exhaust of the heating.',
    'Weeds yellow and die after some weedkillers, because these block the path of the electrons.',
  ],
  misconception: {
    wrong: 'Plants get their food from the soil through their roots.',
    right: 'Roots bring water and minerals. The food itself, sugar, is made in the leaves out of air, water and light.',
  },
  relation: {
    formula: '6 CO<sub>2</sub> + 6 H<sub>2</sub>O + light → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 O<sub>2</sub>',
    meaning: 'Six carbon dioxide and six water molecules become one glucose and six oxygen. At least 48 photons of light are needed for it.',
  },
  tryThis: [
    'Switch off “Pores open” and watch the gas dots pile up at the lower skin. The leaf now saves water, but it starves.',
    'Choose “Light at work” and switch on “Weedkiller in the leaf”. No water is split any more, no oxygen forms, and the motor slows down.',
    'Choose “Building sugar” and switch off “Light is on”. All batches stop at the same place, and the red curve climbs: nothing charges the acid.',
    'Choose “What holds it back” and press “Window sill”. Then raise “Carbon dioxide” as far as it goes. The water in the barrel hardly rises.',
    'Now press “Summer noon” and raise “Carbon dioxide” again. This time it helps a lot.',
  ],
  predict: {
    question: 'A plant stands on a dim window sill. You give it three times as much carbon dioxide. What happens to its sugar-making?',
    options: ['It hardly changes', 'It triples as well', 'It drops, because the air gets worse'],
    answer: 0,
    check: 'Choose “What holds it back”, press “Window sill”, then drag “Carbon dioxide” to 1,260 ppm.',
    explain: 'Light is the scarcest thing here, so it sets the speed. Extra carbon dioxide only helps when there is enough light to use it.',
  },
  quiz: [
    {
      q: 'Where does the oxygen that a plant gives off come from?',
      options: ['From the carbon dioxide it takes in', 'From the water it splits', 'From air bubbles in the leaf'],
      answer: 1,
      why: 'Light takes electrons out of water, and oxygen is what remains. The oxygen atoms of carbon dioxide end up in sugar and in new water.',
    },
    {
      q: 'A sunny winter morning, 3 °C, plenty of light. Why does the grass hardly grow?',
      options: ['Cold air holds no carbon dioxide', 'Light is weaker when it is cold', 'Its enzymes work too slowly'],
      answer: 2,
      why: 'Catching light works almost as well in the cold. But building sugar and new leaves is done by enzymes, and they slow down strongly.',
    },
    {
      q: 'A log weighs 20 kilograms. What is most of its dry mass made from?',
      options: ['Minerals from the soil', 'Carbon dioxide from the air', 'Sunlight turned into matter'],
      answer: 1,
      why: 'Wood is mostly carbon and oxygen, and both came in as carbon dioxide. Light gives the energy, not the matter. Minerals are the bit of ash that remains.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 8.1: Overview of Photosynthesis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis' },
    { title: 'Photosynthesis', by: 'M. P. Johnson', year: 2016, url: 'https://doi.org/10.1042/EBC20160016' },
    { title: 'A biochemical model of photosynthetic CO2 assimilation in leaves of C3 species', by: 'G. D. Farquhar et al.', year: 1980, url: 'https://doi.org/10.1007/BF00386231' },
    { title: 'Optimization of ATP Synthase c–Rings for Oxygenic Photosynthesis', by: 'G. A. Davis, D. M. Kramer', year: 2019, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7003800/' },
  ],
};
