export default [
  {
    slug: 'how-does-milk-turn-into-yogurt',
    q: 'How does milk turn into yoghurt?',
    path: ['microbes', 'acids-bases', 'cooking'],
    answer: 'Bacteria do it. They feed on the sugar in the milk and give off lactic acid. As the milk turns sour, its tiny protein balls stop pushing each other away, stick together and form a soft net. The net holds the water, and that is yoghurt.',
    steps: [
      { title: 'Milk under a strong magnifier', text: 'The jar on the left holds plain milk. The box shows a speck of it, enormously enlarged. Pale balls of protein drift about in water, together with yellow specks of milk sugar.', view: 'milk', set: { mode: 'milk', batch: 'warm', hours: 0 }, hold: 12, memos: [{ at: 'casein', title: 'Protein balls', text: 'They carry a small electric charge and push each other away.' }] },
      { title: 'A spoon of old yoghurt goes in', text: 'It carries living bacteria, the rods and the bead chains. Kept at about 43 °C, warm as a hot bath, they eat the milk sugar and split in two again and again.', view: 'clump', set: { hours: 2 }, ease: 5, hold: 12, memos: [{ at: 'starter', title: 'Milk bacteria', text: 'Drawn much too small here. Real ones are about as long as this whole box.' }] },
      { title: 'Sugar becomes acid', text: 'The waste they leave behind is lactic acid, shown in red. Hour by hour the milk gets sourer. That is the fresh, tangy taste of yoghurt.', set: { hours: 3.2 }, ease: 5, hold: 12, memos: [{ at: 'acid', title: 'Lactic acid', text: 'The curve below shows the milk turning sour.' }] },
      { title: 'The protein starts to stick', text: 'Acid takes away the charge on the protein balls. Now they cling wherever they touch. Chains join into a net that runs through all of the milk, with the water trapped in its gaps.', set: { hours: 5.2 }, ease: 5, hold: 14, memos: [{ at: 'net', title: 'A net of protein', text: 'It is only a few parts in a hundred of the milk, yet it holds all the water.' }] },
      { title: 'Liquid no more', text: 'Tilt the jar and the surface tilts along: the milk has set. Then it goes into the fridge. Cold slows the bacteria down, so the yoghurt does not get sourer and sourer.', view: 'jar', hold: 11, memos: [{ at: 'jar', title: 'Set', text: 'Nothing was added to thicken it except bacteria.' }] },
    ],
    sources: [
      { title: 'Formation and Physical Properties of Yogurt', by: 'W. J. Lee, J. A. Lucey', year: 2010, url: 'https://doi.org/10.5713/ajas.2010.r.05' },
      { title: 'Conventional and Innovative Processing of Milk for Yogurt Manufacture; Development of Texture and Flavor: A Review', by: 'P. Sfakianakis, C. Tzia', year: 2014, url: 'https://doi.org/10.3390/foods3010176' },
    ],
  },
  {
    slug: 'do-you-have-more-bacteria-than-cells',
    q: 'Do you have more bacteria than human cells?',
    path: ['microbes', 'cells', 'digestion'],
    answer: 'In an average man, only just, if at all. Good estimates give about 38 trillion bacteria and 30 to 36 trillion human cells. In women and babies the bacteria may be twice as many. You may have read “ten to one”, but that was a rough guess. By weight you are almost entirely human.',
    steps: [
      { title: 'You are never alone', text: 'Bacteria live on your skin, in your mouth and above all in your large intestine, where they feed on what you cannot digest. The gut alone holds nearly all of them.', view: 'gut', set: { mode: 'count', by: 'number' }, memos: [{ at: 'gut', title: 'Large intestine', text: 'One gram of what is in here holds around a hundred billion bacteria.' }] },
      { title: 'Count both sides', text: 'Each token stands for a trillion cells, a million million. About 30 tokens are you and about 38 are bacteria. These are estimates for an average man, and the true numbers vary from person to person. A newer count from 2023 finds 36 trillion human cells.', view: 'heaps', hold: 13, memos: [{ at: 'bugs', title: '38 trillion bacteria', text: 'Give or take a quarter or so.' }] },
      { title: 'Most of your cells are red', text: 'About five out of six of your own cells are red blood cells. They are tiny, and there are very many of them. All the other kinds together make up the small heap.', memos: [{ at: 'red', title: 'Red blood cells', text: 'About 25 trillion of your 30 trillion.' }, { at: 'human', title: 'Everything else', text: 'Skin, nerve, muscle, bone, fat and more.' }] },
      { title: 'The famous ten to one', text: 'For decades, books said bacteria outnumber our cells ten to one. It goes back to a quick estimate from 1972 that was copied again and again. In 2016 researchers counted afresh with better data.', set: { by: 'old' }, hold: 13, memos: [{ at: 'bugs', title: 'Too many', text: 'The guess overrated how much of the gut is packed with bacteria.' }, { at: 'human', title: 'Too few', text: 'It took you for only 10 trillion cells.' }] },
      { title: 'Now put them on the scales', text: 'A bacterium is far smaller than most of your cells. All your bacteria together weigh about 0.2 kilograms, as much as an apple. Your own cells weigh some 46 kilograms.', set: { by: 'weight' }, hold: 12, memos: [{ at: 'bugs', title: '0.2 kg', text: 'Older books say one to two kilograms, also too much.' }] },
      { title: 'A close race', text: 'Back to numbers. The two sides are so evenly matched that one trip to the toilet, which takes a good share of the bacteria with it, can tip the balance in your favour.', set: { by: 'number' }, hold: 11, memos: [{ at: 'human', text: 'Few in number, but they make up nearly all of your weight.' }] },
    ],
    sources: [
      { title: 'Revised Estimates for the Number of Human and Bacteria Cells in the Body', by: 'R. Sender et al.', year: 2016, url: 'https://doi.org/10.1371/journal.pbio.1002533' },
      { title: 'The human cell count and size distribution', by: 'I. A. Hatton et al.', year: 2023, url: 'https://doi.org/10.1073/pnas.2303077120' },
    ],
  },
];
