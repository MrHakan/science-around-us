export default [
  {
    slug: 'where-have-your-atoms-been',
    q: 'Where were the atoms in your body a thousand years ago?',
    path: ['nutrient-cycles', 'greenhouse', 'mole'],
    answer: 'Your carbon atoms are billions of years old and only pass through you. A few months ago most of them were in plants, and before that in the air. Go back a thousand years, and about nine out of ten were dissolved in the deep sea. The rest was in soil, air and living things.',
    steps: [
      { title: 'You, in dots', text: 'Nearly a fifth of your weight is carbon. We let 300 yellow dots stand for all of it. You did not make a single one of these atoms. They came in with your food.', view: 'home', set: { mode: 'you', ago: 0 }, memos: [{ at: 'body', title: 'On loan', text: 'Most of your carbon is swapped for new within months or a few years.' }] },
      { title: 'Two years ago: leaves and air', text: 'Bread, apples, cheese: in the end all food comes from plants, and plants build themselves from carbon dioxide in the air. So two years ago, most of you was hanging in the leaves of trees and fields, or blowing about in the wind.', view: 'land', set: { ago: 2 }, ease: 4, hold: 13, memos: [{ at: 'leafy', title: 'In a leaf', text: 'Orange dots in the sky are carbon in the air.' }] },
      { title: 'Thirty years ago: soil', text: 'Leaves fall, animals die, and tiny creatures in the soil eat the remains. Bit by bit they breathe the carbon out again. That can take decades. A good third of your atoms were down here.', set: { ago: 30 }, ease: 5, hold: 13, memos: [{ at: 'ground', title: 'In the soil', text: 'Soil holds more carbon than all plants and all the air together.' }] },
      { title: 'A thousand years ago: the deep sea', text: 'The sea and the air trade carbon dioxide all the time, and slow currents carry it down. The deep sea holds nine tenths of all the carbon that takes part in this traffic. So the odds are clear: most of you was down there.', view: 'home', set: { ago: 1000 }, ease: 8, hold: 16, memos: [{ at: 'deepSea', title: 'Most of you', text: 'Dissolved in cold, dark water, for several hundred years.' }] },
      { title: 'One atom on its way', text: 'Now we follow a single atom forwards. Chance decides when it leaves and where it goes, with realistic odds for every place. In the air it stays four or five years. In the deep sea it may stay for nine hundred.', view: 'home', set: { mode: 'cycle', burn: false }, act: 'another', hold: 16, memos: [{ at: 'atom', title: 'It never wears out', text: 'A carbon atom can go round a million times and still be as good as new.' }] },
      { title: 'A new way in', text: 'Coal, oil and gas are plants and plankton that dropped out of the wheel hundreds of millions of years ago. We bring their carbon back within a few lifetimes. The wheel cannot take it all, so about half stays in the air.', view: 'land', set: { burn: true }, hold: 15, memos: [{ at: 'stack', title: 'Old carbon', text: 'About ten billion tonnes of it every year.' }] },
    ],
    sources: [
      { title: 'Global Carbon Budget 2024', by: 'P. Friedlingstein et al.', year: 2025, url: 'https://doi.org/10.5194/essd-17-965-2025' },
      { title: 'Global Carbon and Other Biogeochemical Cycles and Feedbacks', by: 'J. G. Canadell et al., IPCC', year: 2021, url: 'https://doi.org/10.1017/9781009157896.007' },
      { title: 'Biology 2e, section 46.3: Biogeochemical Cycles', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/46-3-biogeochemical-cycles' },
    ],
  },
  {
    slug: 'how-do-beans-feed-the-soil',
    q: 'How do beans feed the soil?',
    path: ['nutrient-cycles', 'microbes', 'equilibrium'],
    answer: 'Air is mostly nitrogen, but plants cannot use it in that form. Beans, peas and clover let bacteria live in small knots on their roots. The bacteria turn nitrogen from the air into ammonia and get sugar in return. What stays in roots and leaves feeds the next crop.',
    steps: [
      { title: 'Two bean plants, one difference', text: 'Both stand in poor soil with very little nitrogen. In the left half live certain bacteria, in the right half they are missing. After three weeks there is hardly any difference to see.', view: 'beans', set: { mode: 'beans', week: 3, guests: true, rich: 0 }, memos: [{ at: 'knob', title: 'Something is growing here', text: 'Little pink knots, no bigger than a lentil.' }] },
      { title: 'Hunger in the middle of plenty', text: 'Four fifths of the air is nitrogen, and plants need it for protein and for their green colour. But its atoms cling together in pairs so tightly that no plant can part them. The right plant turns yellow.', set: { week: 6.5 }, ease: 6, hold: 14, memos: [{ at: 'pale', title: 'Starving', text: 'It has air all around it, and cannot use it.' }] },
      { title: 'Inside a knot', text: 'Here is one of the knots, cut open. Its rooms are packed with bacteria. The plant built the rooms and let them in, after both had recognised each other by chemical signals.', view: 'nodule', memos: [{ at: 'splitter', title: 'A guest', text: 'Each room holds thousands of these, where we show five.' }] },
      { title: 'A fair trade', text: 'The bacteria tear the pairs apart and add hydrogen. That makes ammonia, which the plant can use. In return they get sugar from the leaves. It costs the bean roughly a tenth of the sugar it makes, but it no longer goes hungry.', hold: 15, memos: [{ at: 'sugar', title: 'Wages', text: 'Sugar in, ammonia out. Factories need 400 °C and high pressure for the same step.' }] },
      { title: 'Two fields', text: 'On the left a farmer grows maize every year, on the right beans and maize in turn, both without fertiliser. The beans carry off less than they fetch from the air. Their roots and leaves stay in the ground and rot.', view: 'field', set: { mode: 'field', year: 0.75, feed: 0 }, ease: 5, hold: 14, memos: [{ at: 'beansAt', title: 'Beans, year one', text: 'About 100 kilograms of nitrogen per hectare come out of thin air.' }] },
      { title: 'The next crop says thank you', text: 'In the second year both fields carry maize, and the right one stands taller. Farmers have known this for more than two thousand years. The bacteria behind it were only found in 1888.', set: { year: 1.8 }, ease: 6, hold: 15, memos: [{ at: 'better', title: 'About a third more', text: 'With plenty of fertiliser the gap shrinks. Try it.' }] },
    ],
    sources: [
      { title: 'Rhizobium-Legume Symbiosis and Nitrogen Fixation under Severe Conditions and in an Arid Climate', by: 'H. H. Zahran', year: 1999, url: 'https://doi.org/10.1128/MMBR.63.4.968-989.1999' },
      { title: 'Utilization of Net Photosynthate for Nitrogen Fixation and Protein Production in an Annual Legume', by: 'D. F. Herridge, J. S. Pate', year: 1977, url: 'https://doi.org/10.1104/pp.60.5.759' },
      { title: 'Metabolic control of nitrogen fixation in rhizobium-legume symbioses', by: 'C. C. M. Schulte et al.', year: 2021, url: 'https://doi.org/10.1126/sciadv.abh2433' },
      { title: 'Global systematic review with meta-analysis reveals yield advantage of legume-based rotations and its drivers', by: 'J. Zhao et al.', year: 2022, url: 'https://doi.org/10.1038/s41467-022-32464-0' },
      { title: 'Biology 2e, section 31.3: Nutritional Adaptations of Plants', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/31-3-nutritional-adaptations-of-plants' },
    ],
  },
];
