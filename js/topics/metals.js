export default {
  id: 'metals',
  title: 'From stone to metal',
  field: 'chemistry',
  simple: [
    'Most metals are locked up in rocks, bound to oxygen or sulphur. To get the metal, you have to take the oxygen away.',
    'For iron, hot carbon does the job in a blast furnace. For aluminium, only a strong electric current is enough.',
    'Mixing metals can make them harder, and melting old metal saves most of the energy that new metal costs.',
  ],
  sections: [
    {
      title: 'Metals hide in stones',
      body: [
        '<p>Gold can be found as shiny grains in a river. Iron cannot. In the ground, iron atoms are bound to oxygen, much like in rust. A rock with enough metal in it to be worth digging up is called an <span class="term" data-def="A rock that contains so much of a metal that it is worth mining.">ore</span>.</p>',
        '<p>To set the iron free, something has to pull the oxygen away. Carbon does that, if it is hot enough. Taking oxygen out of an ore is called <span class="term" data-def="Here: taking the oxygen away from a metal oxide, so that the metal remains.">reduction</span>. The tower where this happens for iron is the <span class="term" data-def="A tall furnace in which hot air, coke and iron ore make liquid iron, day and night.">blast furnace</span>.</p>',
        '<p>It is filled from the top with ore and coke, which is almost pure carbon. Hot air is blown in at the bottom. The coke burns and gives heat, and it also makes the gas that takes the oxygen. So the carbon has two jobs. Liquid iron collects at the bottom.</p>',
      ].join(''),
    },
    {
      title: 'Each metal holds on differently',
      body: [
        '<p>How hard it is to win a metal depends on how tightly it holds its oxygen. Copper lets go easily. A charcoal fire is enough, and so people had copper more than 6,000 years ago. Iron needs a hotter fire and came much later.</p>',
        '<p>Aluminium holds on so tightly that carbon has no chance. There is more of it in the ground than of iron, yet 200 years ago nobody had ever seen it. Today its oxide is dissolved in molten salt, and an electric current splits it. An aluminium plant uses as much electricity as a city.</p>',
      ].join(''),
    },
    {
      title: 'Better together: alloys',
      body: [
        '<p>Pure metals are often soft. Their atoms lie in neat layers, and the layers can slide over each other. If you mix in another kind of atom that is a little larger or smaller, the layers become bumpy and no longer slide so well. Such a mixture is called an <span class="term" data-def="A metal made by melting two or more elements together, such as bronze or steel.">alloy</span>.</p>',
        '<p>Bronze is copper with some tin. Steel is iron with a pinch of carbon, usually less than one part in a hundred. Stainless steel also holds chromium, which protects it from rust. Hardly any metal that you touch in daily life is pure.</p>',
      ].join(''),
    },
    {
      title: 'The second life of a can',
      body: [
        '<p>The energy for new metal goes mostly into breaking the bond with oxygen. An old can has that behind it. It only needs to be melted, and this takes about one twentieth of the energy.</p>',
        '<p>Metal does not get worse when it is melted again. About three quarters of all the aluminium ever made is said to be still in use. But many things are lost in the rubbish, and some mixtures are hard to take apart. A car body, for example, has copper wires in it, and copper spoils the steel.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The most common iron ore is haematite, Fe<sub>2</sub>O<sub>3</sub>. In the furnace it reacts like this: Fe<sub>2</sub>O<sub>3</sub> + 3 CO → 2 Fe + 3 CO<sub>2</sub>. An iron atom weighs 55.8 units and an oxygen atom 16.0. So 159.6 kilograms of haematite hold 111.6 kilograms of iron, which is 70 percent.</p>',
        '<p>Real ore also contains sand and other rock. About 1.6 tonnes of ore and 0.45 tonnes of coke go into one tonne of iron. Almost all the carbon in the coke ends up as carbon dioxide. Twelve grams of carbon make 44 grams of the gas, so 0.4 tonnes of carbon make about 1.5 tonnes.</p>',
        '<p>For aluminium, the lab counts 186 megajoules per kilogram for new metal and 8.3 for recycled metal. If a share <i>r</i> of the metal is recycled, a kilogram costs 186 × (1 − <i>r</i>) + 8.3 × <i>r</i> megajoules. If a share <i>s</i> of the cans comes back each time, <i>s</i><sup><i>n</i></sup> of them are left after <i>n</i> rounds.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Nobody knows who first made metal from stone. Potters may have noticed it, because their kilns were hot enough and some green stones they used for colour contain copper. Bronze followed in the fourth millennium BC. The first iron came from the sky, as meteorites. Smelting iron from ore became common after about 1200 BC.</p>',
        '<p>In China, furnaces were already hot enough to melt iron more than 2,000 years ago. Europe learned it in the Middle Ages, when water wheels drove the bellows. In 1709 Abraham Darby replaced charcoal with coke, which saved forests and made larger furnaces possible.</p>',
        '<p>Aluminium was once more precious than gold. In 1886 Charles Hall in the United States and Paul Héroult in France, both in their early twenties, found independently how to win it with electricity. Its price fell to a small fraction within a few years.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Blast furnace” draws the lumps far too large and lets them sink much too fast. A real pile holds millions of pieces and takes hours to come down. The temperatures follow typical measurements. The change of the ore is a simple rule fitted to them. The iron also takes up about 4 percent of carbon, which is not shown.</p>',
        '<p>“Bronze” uses measured strengths of soft, slowly cooled metal. Between strength and hardness the lab uses a simple rule of thumb. Only two dozen square millimetres of each block and a few dozen atoms are shown, and the atoms lie in one plane. In real metal, layers slide in three dimensions and also stop at the borders between crystals.</p>',
        '<p>“Drinks can” uses world averages. The energy for new aluminium depends on where the electricity comes from and how it is made. The lab pretends that nothing is lost in melting, but in reality a small part burns.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The red colour of many bricks, flower pots and deserts comes from the same iron oxide that goes into a blast furnace.',
    'Church bells, trumpets and the 10, 20 and 50 cent euro coins are all alloys of copper. The smaller cents are steel with a thin copper coat.',
    'Most gold rings are not pure gold. Some copper and silver keeps them from bending.',
    'Steel cans stick to a magnet and aluminium cans do not. Sorting plants use this to separate them.',
  ],
  misconception: {
    wrong: 'Iron is simply melted out of the rock, like butter from bread.',
    right: 'There is no iron metal in the ore to melt. Its atoms are bound to oxygen, and heat alone would only give you liquid rock. Something has to take the oxygen away.',
  },
  relation: {
    formula: 'Fe<sub>2</sub>O<sub>3</sub> + 3 CO → 2 Fe + 3 CO<sub>2</sub>',
    meaning: 'Three molecules of carbon monoxide take the oxygen from one unit of iron ore. Two iron atoms remain, and three molecules of carbon dioxide leave the furnace.',
  },
  tryThis: [
    'Follow one red-brown layer from the top to the bottom. It turns dark, then grey, starts to glow and melts away.',
    'Switch off “Coke in the mix”. Hot air alone does nothing: without carbon there is no heat and no gas to take the oxygen.',
    'Drag “Air blown in” down to 20. The iron is freed, but it no longer melts and ends up as a solid lump.',
    'Choose “Bronze” and set “Tin in the bronze” to 2, then to 5 and to 10. Most of the gain comes from the first five percent.',
    'Choose “Drinks can”, set “Times recycled” to 10 and move “Cans that come back”. Even at 90 percent, only 35 cans are left.',
  ],
  predict: {
    question: 'Tin is about nine times softer than copper. You melt a little tin into the copper. How big is the dent now, compared with pure copper?',
    options: ['Larger, because tin is so soft', 'Smaller, because the mixture is harder', 'The same, because there is so little tin'],
    answer: 1,
    check: 'Choose “Bronze”, set “Tin in the bronze” to 0 and then to 10, and compare the dents on the left and right.',
    explain: 'The mixture is not something in between. Large tin atoms among the copper atoms stop the layers from sliding, so bronze is about twice as hard as copper.',
  },
  quiz: [
    {
      q: 'What does the coke do in a blast furnace, besides giving heat?',
      options: ['It makes a gas that takes the oxygen from the ore', 'It cools the walls so that they do not melt', 'It turns into iron at the very high temperature'],
      answer: 0,
      why: 'Coke burns to carbon monoxide. This gas pulls oxygen out of the ore and becomes carbon dioxide. Carbon atoms cannot turn into iron atoms.',
    },
    {
      q: 'A jeweller makes a ring from gold with some copper instead of pure gold. Why does it scratch less easily?',
      options: ['Copper forms a hard skin on the outside', 'The copper glues the gold crystals together', 'Atoms of another size stop the layers from sliding'],
      answer: 2,
      why: 'Copper atoms are smaller than gold atoms. Mixed in, they make the layers bumpy, so it takes more force to shift them. The atoms are mixed all through the ring.',
    },
    {
      q: 'Why does recycling save much more energy for aluminium than for glass?',
      options: ['Aluminium is lighter than glass', 'New aluminium needs very much energy, new glass far less', 'Glass cannot be melted a second time'],
      answer: 1,
      why: 'The huge cost of new aluminium is pulling the oxygen away. Glass has no such step. Old glass melts a little more easily than fresh sand, so recycling saves only a part.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 19.1: Occurrence, Preparation, and Properties of Transition Metals and Their Compounds', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/19-1-occurrence-preparation-and-properties-of-transition-metals-and-their-compounds' },
    { title: 'Chemistry 2e, section 18.2: Occurrence and Preparation of the Representative Metals', by: 'OpenStax', year: 2019, url: 'https://openstax.org/books/chemistry-2e/pages/18-2-occurrence-and-preparation-of-the-representative-metals' },
    { title: 'Raw materials', by: 'World Steel Association', url: 'https://worldsteel.org/about-steel/raw-materials/' },
    { title: '75% of all aluminium ever produced is still in use today', by: 'International Aluminium Institute', url: 'https://international-aluminium.org/landing/75-of-all-aluminium-ever-produced-is-still-in-use-today/' },
    { title: 'Aluminium recycling saves 95% of the energy needed for primary aluminium production', by: 'International Aluminium Institute', url: 'https://international-aluminium.org/landing/aluminium-recycling-saves-95-of-the-energy-needed-for-primary-aluminium-production/' },
    { title: 'Properties of copper and copper alloys at cryogenic temperatures', by: 'N. J. Simon et al.', year: 1992, url: 'https://doi.org/10.6028/NIST.MONO.177' },
  ],
};
