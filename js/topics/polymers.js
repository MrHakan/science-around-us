export default {
  id: 'polymers',
  title: 'Polymers and plastics',
  field: 'chemistry',
  simple: [
    'Polymers are giant molecules built by linking thousands of small repeating units into long chains.',
    'How long the chains are, and whether bridges tie chains together, decides if a material is soft, stretchy, tough or rigid.',
    'Both plastics and living things rely on polymers, from shopping bags and tyres to cotton, wool, proteins and DNA.',
  ],
  sections: [
    {
      title: 'Giant molecules made of repeating links',
      body: [
        '<p>Pick up a plastic bag, a rubber band and a cotton shirt. They feel nothing alike, yet all three are built the same way.</p>',
        '<p>Each is made of <span class="term" data-def="A very large molecule built from many small repeating units linked into a long chain.">polymers</span>. Every polymer starts with small molecules called <span class="term" data-def="A small molecule that can link with many others to build a long polymer chain.">monomers</span>. Chemical bonds join them end to end like beads on a string, often tens of thousands of units long.</p>',
        '<p>Nature invented polymers long before factories did. Starch and plant fibres are long chains of sugar units. Proteins are chains of amino acids, and DNA is a polymer that stores genetic instructions. Natural rubber, silk and wool are polymers too.</p>',
      ].join(''),
    },
    {
      title: 'Why long chains feel tough',
      body: [
        '<p>Short chains slide past each other easily, like cooked macaroni coated in oil. Candle wax and light oils have short carbon chains, so they melt easily and feel soft.</p>',
        '<p>Make those same chains thousands of units long and they tangle like a bowl of long spaghetti. Neighbouring chains cling along their length, so pulling them apart takes real force. That is why a thin polyethylene bag can carry heavy groceries without snapping.</p>',
        '<p>Synthetic plastics use different monomers for different jobs. Polyethylene is the most-produced plastic and makes bags and milk bottles. Other common plastics include polyester drink bottles, water pipes and nylon fibres.</p>',
      ].join(''),
    },
    {
      title: 'Melting versus springing back',
      body: [
        '<p>Warm a plastic bottle in hot water and it softens. In a <span class="term" data-def="A polymer made of separate tangled chains that softens when heated and can be remoulded.">thermoplastic</span>, separate chains are held together only by weak attractions. Heat makes the chains jiggle faster so they slide past one another and can be reshaped.</p>',
        '<p>Now think of a car tyre. Tyre rubber is warmed with sulfur so strong chemical bridges called <span class="term" data-def="A strong chemical bond that links two different polymer chains together into a single network.">cross-links</span> tie neighbouring chains into one giant net.</p>',
        '<p>When you pull rubber, the tangled chains straighten out, and the cross-links remember where every chain belongs. Let go and the rubber snaps back. Because cross-links do not break easily when heated, heavily cross-linked polymers — called <span class="term" data-def="A polymer whose chains are locked together by cross-links so it keeps its shape and does not melt when heated.">thermosets</span> — do not melt.</p>',
      ].join(''),
    },
    {
      title: 'The problem of plastic waste',
      body: [
        '<p>The same strong carbon chains that make plastics tough and waterproof also make them hard for microbes to break down. Most synthetic plastics linger in the environment for decades or centuries.</p>',
        '<p>According to global figures for 2019, people produced about 460 million tonnes of plastic in a single year. Of all plastic waste, about 9 percent was recycled, about 19 percent was burned and about 50 percent went to landfills. About 22 percent was mismanaged or leaked into rivers, soil and the sea.</p>',
        '<p>Sunlight and waves slowly crack discarded plastic into tiny specks called microplastics. Because thermoplastics can be melted and remoulded while thermosets cannot, sorting and recycling mixed plastics remains a hard engineering challenge.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Long before anyone understood polymer chains, Charles Goodyear discovered vulcanisation in 1839 by heating sticky natural rubber with sulfur. Without knowing the chemistry, he had added sulfur cross-links that turned soft gum into tough, elastic rubber.</p>',
        '<p>For decades many chemists thought rubber, starch and cellulose were loose clumps of small molecules. In 1920 Hermann Staudinger argued instead that they were giant molecules held together by ordinary chemical bonds. Other chemists doubted him at first, but measurements of viscosity and X-ray scattering proved him right, and Staudinger won the 1953 Nobel Prize in Chemistry.</p>',
        '<p>Once chemists understood chain building, new materials followed quickly. Wallace Carothers and his team made nylon in 1935, the first fully synthetic fibre drawn from long designed polymer chains.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The lab shows a flat layer of about seventy beads instead of trillions of three-dimensional chains thousands of units long. Real rubber springs back mostly because tangled chains have far more random shapes than stretched ones (an entropy effect), whereas the lab uses simple elastic springs for both backbone bonds and cross-links. Real plastics also vary in branching, crystallinity and chemical side groups, which are left out here so chain length, cross-links and temperature stand out cleanly.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Polyethylene bags are flexible thermoplastics whose long chains stretch and deform before tearing.',
    'Vulcanised rubber tyres have sulfur cross-links that let them grip, flex and spring back without melting on hot roads.',
    'Starch in bread and cellulose in paper are both natural polymers built from repeating glucose sugar units.',
    'Rigid saucepan handles and electrical plugs use cross-linked thermosets so they stay solid near heat.',
  ],
  misconception: {
    wrong: 'Polymers are artificial, factory-made plastics.',
    right: 'Many of the most important polymers are natural. Your own body is built from polymers, including proteins, DNA and glycogen, and plants are built from cellulose and starch.',
  },
  relation: {
    formula: '<i>n</i> CH<sub>2</sub>=CH<sub>2</sub> &nbsp;→&nbsp; –(CH<sub>2</sub>–CH<sub>2</sub>)<sub><i>n</i></sub>–',
    meaning: 'Many ethylene monomer molecules (n can be tens of thousands) open their double bonds and join end to end to form one long polyethylene chain.',
  },
  tryThis: [
    'Click “Pull and release” with the starting settings (long chains, cross-links). The sample stretches and snaps nearly all the way back like rubber.',
    'Set Cross-links to 0 and click “Pull and release”. The long tangled chains stretch out and only partly recover, like a plastic bag.',
    'With Cross-links still at 0, raise Temperature to 120 °C and pull again. Heat weakens chain grip so the thermoplastic softens and flows.',
    'Lower Chain length to 2 and pull. Short chains cannot hold together and flow apart with almost no recovery.',
  ],
  predict: {
    question: 'The sample starts as rubber, with cross-links between its long chains. You remove every cross-link, then stretch it and let go. What happens?',
    options: [
      'It springs back fully, because long chains are elastic',
      'It stays partly stretched, because the chains slide apart',
      'It breaks into short pieces and falls apart',
    ],
    answer: 1,
    check: 'Set “Cross-links” to 0, click “Pull and release”, and compare “Recovery after pull” with the starting settings.',
    explain: 'Without cross-links, the tangled chains slide past one another while stretched, so they only partly recover, like a plastic bag. Cross-links tie every chain back to its place, so rubber springs back.',
  },
  quiz: [
    {
      q: 'A cotton T-shirt, a wooden spoon and a slice of bread lie on the table. What do they have in common?',
      options: [
        'They are built from natural polymers made of sugar units',
        'They contain no polymers, because they are natural',
        'They contain plastic fibres added in factories',
      ],
      answer: 0,
      why: 'Cotton and wood are built largely from cellulose, and bread is rich in starch. Both are long chains of glucose sugar units. Polymers are not only factory-made: nature built them first.',
    },
    {
      q: 'Candle wax crumbles and melts easily, yet a thin plastic bag holds heavy shopping. Both are carbon chains. What makes the bag strong?',
      options: [
        'Its carbon atoms are packed much more tightly',
        'Its chains are much longer, so they tangle and cling',
        'Its chains are tied together by sulfur, like a tyre',
      ],
      answer: 1,
      why: 'Wax chains are short and slide past each other easily. Bag chains are thousands of units long, so they tangle like spaghetti and cling along their length. Pulling them apart takes real force.',
    },
    {
      q: 'A plastic drink bottle can be melted and remoulded into new things, but an old car tyre cannot. Why?',
      options: [
        'Tyre rubber would melt too, but only at a far higher heat',
        'Tyre rubber is natural, while bottle plastic is factory-made',
        'Cross-links tie the tyre’s chains into one net that does not melt',
      ],
      answer: 2,
      why: 'A bottle is a thermoplastic: its separate chains are held only by weak attractions, so heat lets them slide and be reshaped. Tyre rubber is cross-linked into one giant net, so it does not melt.',
    },
  ],
  sources: [
    { title: 'OpenStax Organic Chemistry, ch. 31 — Synthetic Polymers', url: 'https://openstax.org/books/organic-chemistry/pages/31-why-this-chapter' },
    { title: 'Nobel Prize in Chemistry 1953 — Hermann Staudinger', url: 'https://www.nobelprize.org/prizes/chemistry/1953/staudinger/facts/' },
    { title: 'Our World in Data — Plastic Pollution', url: 'https://ourworldindata.org/plastic-pollution' },
  ],
};
