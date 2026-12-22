export default {
  id: 'smell-taste',
  title: 'Smell and taste',
  field: 'biology',
  simple: [
    'The tongue tells five things apart: sweet, sour, salty, bitter and umami, the taste of broth.',
    'The nose has about 400 kinds of sensors. Scent from food reaches them from behind, through the throat.',
    'Hot chilli and cool mint are neither taste nor smell. They fool the nerves that report heat and cold.',
  ],
  sections: [
    {
      title: 'The tongue asks simple questions',
      body: [
        '<p>Run your tongue over your lips after eating crisps. You taste salt. The small bumps on the tongue carry thousands of <span class="term" data-def="A tiny cluster of sensor cells, mostly on the tongue, that reports sweet, sour, salty, bitter and umami.">taste buds</span>. Each of them answers a few simple questions about what is in your mouth.</p>',
        '<p>Sweet means sugar, so energy. Umami means protein. Salty means minerals that the body needs. Sour can mean unripe or spoiled. Bitter warns of poison, because many poisonous plants taste bitter. Small children dislike bitter food for this reason, and most people get used to some of it later.</p>',
        '<p>Many schoolbooks once showed a map of the tongue, with sweet at the tip and bitter at the back. The map is wrong. Every region that has taste buds reports all five tastes, and the differences are small.</p>',
      ].join(''),
    },
    {
      title: 'The nose tells the story',
      body: [
        '<p>A smell is made of molecules that fly off a thing and drift into your nose. At the very top of the nose they meet a patch of nerve cells as small as a stamp. Each cell carries one kind of <span class="term" data-def="A protein on a cell that reacts when a fitting molecule docks on it.">receptor</span>, a protein with a pocket. A molecule that fits into the pocket sets off a signal.</p>',
        '<p>One scent fits several receptors, and each receptor accepts several scents. So a scent is a pattern, like a chord on a piano. With about 400 keys there is room for a huge number of chords.</p>',
        '<p>While you eat, scent travels from the mouth to the nose round the back of the palate. The brain mixes it with the answers of the tongue and calls the result taste. That is why food seems flat when your nose is blocked.</p>',
      ].join(''),
    },
    {
      title: 'A burning mouth without a fire',
      body: [
        '<p>Nerve endings in the skin and mouth also feel temperature. They carry small gates made of protein, called <span class="term" data-def="A protein in the skin of a cell that can open and let charged particles through.">channels</span>, that open at a certain warmth or cold. Capsaicin, the hot substance in chillies, props the heat gate open. Menthol from mint does the same with the cold gate. The nerve sends its usual message, and the brain believes it.</p>',
        '<p>Birds have a slightly different heat gate that capsaicin does not fit. They eat chillies without pain and carry the seeds away, which suits the plant well.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>How often a gate is open follows from the energy it costs to open it: <i>P</i> = 1 / (1 + e<sup><i>G</i>/<i>RT</i></sup>) with <i>G</i> = <i>H</i> − <i>TS</i> − <i>zFV</i>. For the heat gate <i>H</i> is about 150 kilojoules per mole and <i>S</i> about 470 joules per mole and kelvin. Both are huge for a protein. That is why a few degrees make such a difference.</p>',
        '<p>In the lab the heat gate is open 2 percent of the time at 33 °C, 11 percent at 43 °C and 30 percent at 50 °C. A strong dose of capsaicin makes opening cheaper by 11 kilojoules per mole, and the gate is open about two thirds of the time at 35 °C, the temperature of the mouth.</p>',
        '<p>If each of 400 receptor types could only be on or off, there would be 2<sup>400</sup> patterns, a number with 121 digits. Nobody knows how many smells people can really tell apart.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>The wrong tongue map goes back to a paper by David Hänig from 1901. He had found small differences in sensitivity. In 1942 a textbook drew them so that weak looked like nothing. In 1908 the chemist Kikunae Ikeda tasted something in his wife’s seaweed broth that was none of the four known tastes. He isolated it and called it umami.</p>',
        '<p>In 1991 Linda Buck and Richard Axel discovered the large family of genes for smell receptors and received the Nobel Prize in 2004. In 1997 David Julius used capsaicin to find the heat gate, and that brought him a share of the Nobel Prize in 2021.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The skull, the brain and the mouth are real scans, while the nose and the throat were modelled by hand. The sensor patterns of the foods and of the four scents are invented to show the principle. For most scents nobody has measured them all. The molecules are the real shapes.</p>',
        '<p>The two gates follow measured energies, but the cold gate has been shifted by a small fixed amount so that it opens at temperatures that feel cold. There are more kinds of heat and cold sensors than these two. Texture, sound and sight also change how food seems to taste.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Food on an aeroplane seems bland, because dry air and low pressure weaken smell and taste.',
    'Dogs have about 800 kinds of smell receptors and a far larger patch than we have.',
    'Toothpaste makes orange juice taste bitter, because it changes the sweet and bitter sensors for a while.',
    'People often notice a loss of smell first as a loss of taste.',
  ],
  misconception: {
    wrong: 'The tip of the tongue tastes sweet things and the back tastes bitter ones.',
    right: 'All regions with taste buds report all five tastes. The famous map grew out of a misread drawing from 1901.',
  },
  relation: {
    formula: 'flavour = 5 tastes + a pattern over about 400 smell sensors + touch, heat and cold',
    meaning: 'The brain adds several senses together. Take the smell away and an apple and an onion seem much more alike.',
  },
  tryThis: [
    'In “A bite to eat”, switch on “Blocked nose”. The bars of the tongue stay as they are, but the pattern of the nose collapses.',
    'Leave the nose blocked and change “Food” from “Apple” to “Raw onion”. The tongue gives nearly the same answer.',
    'Choose “Scent sensors” and switch between “Banana” and “Mint”. Each scent lights a different group of lamps.',
    'Choose “The tongue” and switch on “Show the old tongue map”. The drops prove it wrong.',
    'Choose “Chilli and mint” and press “Bite a chilli”. Then press “Sip iced water” and watch the heat gate close.',
  ],
  predict: {
    question: 'You bite into a chilli. How warm does your mouth get?',
    options: ['It gets hotter by several degrees', 'It stays as warm as before', 'It gets colder, because you sweat'],
    answer: 1,
    check: 'Choose “Chilli and mint”, press “Bite a chilli” and read the thermometer and the heat gate.',
    explain: 'The thermometer stays at 35 °C, but the heat gate opens most of the time. Capsaicin holds it open, so the nerve reports a burn that is not there.',
  },
  quiz: [
    {
      q: 'You hold your nose and eat a vanilla sweet. What do you notice?',
      options: ['Vanilla, only a little weaker', 'Nothing at all', 'Something sweet, but no vanilla'],
      answer: 2,
      why: 'Vanilla is a smell. With the nose held shut no air flows past the smell sensors, and only the sweetness on the tongue is left. Let go, and the vanilla appears.',
    },
    {
      q: 'Why does a sip of water help so little against a hot chilli?',
      options: ['Capsaicin does not dissolve in water', 'Water makes the chilli release more heat', 'The tongue cannot feel water'],
      answer: 0,
      why: 'Capsaicin is an oily substance. Water flows past it. Milk takes it along, because it holds fat and a protein that binds it.',
    },
    {
      q: 'How can 400 kinds of smell sensors tell apart far more than 400 smells?',
      options: ['Each sensor changes its shape for every new smell', 'Each smell excites its own combination of sensors', 'The tongue helps with the difficult ones'],
      answer: 1,
      why: 'A smell is a pattern, like a word made of letters. A few hundred letters give an enormous number of words.',
    },
  ],
  sources: [
    { title: 'Biology 2e, ch. 36.3: Taste and Smell', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/36-3-taste-and-smell' },
    { title: 'The receptors and cells for mammalian taste', by: 'J. Chandrashekar et al.', year: 2006, url: 'https://doi.org/10.1038/nature05401' },
    { title: 'Smell images and the flavour system in the human brain', by: 'G. M. Shepherd', year: 2006, url: 'https://doi.org/10.1038/nature05405' },
    { title: 'The capsaicin receptor: a heat-activated ion channel in the pain pathway', by: 'M. J. Caterina et al.', year: 1997, url: 'https://doi.org/10.1038/39807' },
  ],
};
