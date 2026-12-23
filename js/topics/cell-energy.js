export default {
  id: 'cell-energy',
  title: 'Photosynthesis and respiration',
  field: 'biology',
  simple: [
    'Plants capture sunlight to build sugar from carbon dioxide and water, releasing the oxygen we breathe.',
    'Every living cell — in both plants and animals — breaks that sugar down to recharge tiny energy-carrying molecules that power life.',
    'Photosynthesis runs only as fast as its scarcest ingredient: light, carbon dioxide or a comfortable temperature.',
  ],
  sections: [
    {
      title: 'Two halves of one cycle',
      body: [
        '<p>Step outside on a sunny day and take a deep breath. Almost all the energy in living things starts as sunlight, and nearly all the oxygen you breathe came from green life over billions of years.</p>',
        '<p>In <span class="term" data-def="The process by which plants, algae and some bacteria use sunlight to build sugar from carbon dioxide and water, releasing oxygen.">photosynthesis</span>, plants, algae and some bacteria use light to combine carbon dioxide from the air and water from the soil into sugar (glucose), releasing oxygen as a by-product. Inside plant cells, this happens in green rooms called <span class="term" data-def="Green compartments inside plant and algae cells where photosynthesis takes place.">chloroplasts</span>. Their pigment, <span class="term" data-def="The green pigment inside chloroplasts. It catches blue and red light best and green light least.">chlorophyll</span>, catches blue and red light best. More of the green light bounces out of the leaf again and reaches your eyes.</p>',
        '<p><span class="term" data-def="The process by which living cells break down sugar with oxygen to release usable energy, producing carbon dioxide and water.">Cellular respiration</span> runs the same trade in reverse. Plants, animals, fungi and many microbes break glucose down with oxygen, turning it back into carbon dioxide and water while releasing the stored energy. In complex cells, the main energy-releasing steps happen inside <span class="term" data-def="Power stations inside animal and plant cells that break down sugar with oxygen to recharge ATP.">mitochondria</span>.</p>',
      ].join(''),
    },
    {
      title: 'The cell’s rechargeable battery',
      body: [
        '<p>If a cell released all the energy in a sugar molecule at once, it would cook itself. Instead, respiration steps the energy down safely through a chain of enzyme-guided reactions and loads it onto a tiny carrier molecule called <span class="term" data-def="A small rechargeable carrier molecule (adenosine triphosphate) that delivers neat packets of energy for cell jobs.">ATP</span>.</p>',
        '<p>ATP works like a rechargeable battery. Releasing one piece from ATP powers a flexing muscle, a nerve signal or building a new protein. Respiration then recharges it again and again.</p>',
        '<p>With oxygen available (<span class="term" data-def="Respiration using oxygen, which extracts about 30 to 32 ATP molecules from each glucose molecule.">aerobic respiration</span>), one glucose molecule makes about 30 to 32 molecules of ATP. Without oxygen, cells fall back on <span class="term" data-def="Backup energy release without oxygen, yielding only 2 ATP per glucose plus lactic acid or alcohol.">fermentation</span>, which extracts only 2 ATP per glucose. That backup leaves lactic acid in hard-working human muscles, or alcohol and carbon dioxide in yeast.</p>',
      ].join(''),
    },
    {
      title: 'What sets the speed',
      body: [
        '<p>Photosynthesis needs three things at once: light, carbon dioxide and a workable temperature for its enzymes. Whichever one is in shortest supply sets the pace of the whole process. Biologists call it the <span class="term" data-def="Whichever needed ingredient (light, carbon dioxide or temperature) is in shortest supply and sets the speed of photosynthesis.">limiting factor</span>.</p>',
        '<p>Giving a shaded leaf extra carbon dioxide does nothing until you also turn up the light. In bright sunlight at normal outdoor carbon dioxide (about 420 parts per million), carbon dioxide often becomes the bottleneck instead.</p>',
        '<p>Temperature acts differently because protein enzymes drive the reactions. Warming from cold speeds reactions up, but above roughly 35 to 40 °C the enzymes lose their shape and activity drops steeply. Meanwhile, a plant respires day and night to stay alive, taking in oxygen in the dark. The light level where photosynthesis matches respiration — zero net gas exchange — is the <span class="term" data-def="The dim light level where a plant makes oxygen by photosynthesis at the exact same speed it uses oxygen by respiration.">compensation point</span>.</p>',
      ].join(''),
    },
    {
      title: 'ATP and fermentation in detail', deeper: true,
      body: [
        '<p>ATP stands for adenosine triphosphate. Removing one phosphate group from ATP releases a neat packet of energy to drive cell work, and respiration reattaches that phosphate group to recharge it.</p>',
        '<p>During fermentation without oxygen, human muscle cells convert glucose into lactic acid while harvesting 2 ATP per glucose. Yeast cells ferment sugar into ethanol and carbon dioxide — the gas that makes bread dough rise.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1771 Joseph Priestley noticed that a sprig of mint could restore air that a burning candle or a mouse had “injured” inside a sealed bell jar. Eight years later, in 1779, the Dutch physician Jan Ingenhousz showed that plants only purify air in sunlight, that only their green parts do it, and that in the dark they spoil air as animals do.</p>',
        '<p>In the 1950s Melvin Calvin and his colleagues traced radioactive carbon-14 through algae to map the steps that turn carbon dioxide into sugar. In 1961 Peter Mitchell proposed how membranes use a gradient of hydrogen ions to drive ATP synthesis. Both discoveries earned Nobel Prizes.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The pondweed breathes at one fixed rate, whereas real respiration rises with warmth. Its oxygen is counted in made-up units, and the two stages of photosynthesis are lumped into one curve. Real leaves also open and close tiny pores to save water, which the lab ignores.</p>',
        '<p>In “Light in a leaf” the cells are far too few and too large, and the pigments are simplified to a handful of bumps in a curve. The share of light that is swallowed or bounced back comes from following many random paths, and it lands close to what is measured on real leaves.</p>',
        '<p>“Sealed room” uses middling values: 40 cubic metres of air, an adult who mostly sits, and pot plants with 0.2 square metres of leaves each under strong lamps. In a normal living room with weak light a plant does far less. The curve in “All of Earth” is a rough sketch, since the oxygen of the distant past is known only within wide limits.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Greenhouse growers pump extra carbon dioxide into bright glasshouses so crops do not run short of carbon at midday.',
    'Houseplants on a dim north-facing shelf survive without growing much because they sit close to their compensation point.',
    'Your legs burn during an all-out sprint when muscles switch partly to fermentation faster than oxygen can arrive.',
    'Bread dough rises as yeast ferments sugar into bubbles of carbon dioxide.',
  ],
  misconception: {
    wrong: 'Plants do photosynthesis instead of respiration; only animals respire.',
    right: 'Plants do both. They use photosynthesis to make sugar in the light, and cellular respiration day and night to turn that sugar into ATP.',
  },
  relation: {
    formula: '6 CO<sub>2</sub> + 6 H<sub>2</sub>O + light ⇌ C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6 O<sub>2</sub>',
    meaning: 'Forward is photosynthesis (storing light energy in glucose); reverse is aerobic respiration (releasing about 30–32 ATP per glucose).',
  },
  tryThis: [
    'Press “Night”. The bubbles stop and the arrow turns round: the pondweed now takes oxygen in, because it still breathes in the dark.',
    'Press “Just break even”. In this dim light the plant makes exactly as much oxygen as it uses, so nothing goes in or out.',
    'Set “Light” to 100 % and raise “Carbon dioxide” from 420 to 1,500 ppm: more bubbles. Now do the same with “Light” at 5 %. This time nothing changes.',
    'In bright light, slide “Temperature” from 25 to 45 °C. The bubbles stop, because the heat ruins the enzymes.',
    'Choose “Light in a leaf” and lower “Chlorophyll in the leaf” to 0. The leaf turns yellow, and the bars show that only blue light is still caught.',
  ],
  predict: {
    question: 'The pondweed gives off oxygen bubbles in bright light. You switch the light off completely. What happens to its oxygen?',
    options: [
      'Everything pauses: it neither makes nor uses oxygen',
      'It keeps using oxygen, so oxygen now flows in',
      'It keeps releasing oxygen it stored during the day',
    ],
    answer: 1,
    check: 'Press “Night”, or slide “Light” to 0 %. Look at the arrow beside the glass and at the last line of numbers.',
    explain: 'Without light, photosynthesis stops, but the plant breathes day and night. It keeps using oxygen, so the net figure drops below zero and the bubbles stop.',
  },
  quiz: [
    {
      q: 'In the last seconds of an all-out sprint, your leg muscles start to burn. What is going on inside them?',
      options: [
        'They have used up every bit of their sugar',
        'They switch partly to fermentation, as oxygen runs short',
        'Their muscle fibres are tearing under the strain',
      ],
      answer: 1,
      why: 'When oxygen cannot arrive fast enough, muscles fall back on fermentation. It releases only 2 ATP per glucose instead of about 30 to 32, and it leaves lactic acid behind.',
    },
    {
      q: 'A grower turns up the lamps in a sunny glasshouse, but the tomato plants grow no faster. What is the most likely reason?',
      options: [
        'The plants can only use real sunlight, not lamp light',
        'The plants already hold all the sugar they can store',
        'Another need, such as carbon dioxide, is now in short supply',
      ],
      answer: 2,
      why: 'Photosynthesis runs only as fast as its scarcest ingredient. Once light is plentiful, carbon dioxide or temperature becomes the limiting factor, so extra light adds nothing. Growers often add carbon dioxide as well.',
    },
    {
      q: 'Why do most leaves look green to us?',
      options: [
        'Chlorophyll catches blue and red best, so more green escapes',
        'Chlorophyll absorbs green light, the colour plants use most',
        'Leaves are full of green sap that carries water',
      ],
      answer: 0,
      why: 'Chlorophyll swallows nearly all blue and red light to power photosynthesis. It catches green less well, so more green light bounces out of the leaf and reaches your eyes.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 8.1: Overview of Photosynthesis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis' },
    { title: 'Biology 2e, section 7.4: Oxidative Phosphorylation', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation' },
    { title: 'Biology 2e, section 6.4: ATP: Adenosine Triphosphate', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/6-4-atp-adenosine-triphosphate' },
  ],
};
