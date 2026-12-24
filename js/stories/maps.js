export default [
  {
    slug: 'why-does-greenland-look-as-large-as-africa',
    q: 'Why does Greenland look as large as Africa on many maps?',
    path: ['maps', 'navigation'],
    answer: 'Because a ball cannot be laid flat without stretching it. The best-known world map stretches everything more, the nearer it lies to the poles. Greenland is far north and grows to many times its size, while Africa lies at the equator and hardly grows. In truth Africa is fourteen times as large.',
    steps: [
      { title: 'The truth is round', text: 'On a globe everything has its true size. Greenland is the red land at the top, Africa the orange one in the middle. Fourteen Greenlands would fit into Africa.', view: 'ball', set: { mode: 'flat', open: 0, kind: 'angles', push: 72, dots: false }, hold: 13, memos: [{ at: 'greenland', title: 'Greenland', text: 'About 2.2 million square kilometres of land.' }] },
      { title: 'Now make it flat', text: 'We unroll the globe. Near the poles the lines from north to south meet at a point. On the flat map they must run side by side. So the skin of the globe is pulled apart there, and pulled upwards too, to keep the shapes right.', view: 'flat', set: { open: 100 }, ease: 9, hold: 15, memos: [{ at: 'pole', title: 'Stretched', text: 'The pole itself would lie infinitely far up.' }] },
      { title: 'Equal circles', text: 'These circles all have the same size on the globe. On the map they grow the further they lie from the equator. At 60 degrees, the latitude of Oslo, everything is drawn four times too large. They stay round, though: small shapes are right.', view: 'flat', set: { dots: true }, hold: 15, memos: [{ at: 'equator', title: 'True size', text: 'Only along this line.' }] },
      { title: 'Slide Greenland south', text: 'Now we push Greenland to the equator, as if it could slide over the globe. It keeps its true size all the time, but on the map it shrinks and shrinks. Next to Africa it is a small island.', view: 'flat', set: { dots: false, push: 0 }, ease: 8, hold: 16, memos: [{ at: 'greenland', title: 'The same land', text: 'Only its place on the map has changed. The pale patch shows where it was.' }] },
      { title: 'Why use such a map?', text: 'It was made for sailors. Gerhard Mercator drew it in 1569. A ship that keeps the same compass course moves along a straight line on it. Street maps on your phone use it as well, because crossings keep their angles everywhere. For sizes it is the wrong choice.', view: 'flat', set: { push: 72 }, ease: 3, hold: 15, memos: [{ at: 'africa', title: 'Hardly stretched', text: 'Africa lies on both sides of the equator.' }] },
      { title: 'A fair map', text: 'This map keeps all sizes right. But now shapes are squeezed, and compass courses are bent. A flat map can never keep everything. In 2026 the United Nations asked for maps of this kind wherever sizes are compared.', view: 'flat', set: { kind: 'sizes' }, hold: 15, memos: [{ at: 'greenland', title: 'Small again', text: 'About seven per cent of Africa, as on the globe.' }] },
    ],
    sources: [
      { title: 'Map Projections: A Working Manual (USGS Professional Paper 1395)', by: 'J. P. Snyder', year: 1987, url: 'https://pubs.usgs.gov/pp/1395/report.pdf' },
      { title: 'What different world maps get right - and what they get wrong', by: 'J. Lukiv (BBC News)', year: 2026, url: 'https://www.bbc.com/news/articles/cly5r60v4mro' },
      { title: 'The Mercator Projections', by: 'P. Osborne', year: 2013, url: 'https://doi.org/10.5281/zenodo.35392' },
    ],
  },
  {
    slug: 'what-do-the-brown-lines-on-a-hiking-map-say',
    q: 'What do the thin brown lines on a hiking map say?',
    path: ['maps', 'rivers'],
    answer: 'Each line joins places of the same height. If you walked along it, you would go neither up nor down. From one line to the next it is always the same step up, for example fifty metres. Where the lines crowd together, the slope is steep. Where they lie far apart, it is gentle.',
    steps: [
      { title: 'A mountain and its map', text: 'On the left stands a mountain, on the right lies its map. The brown lines run over both. On the mountain you can see what they are: rings at equal heights. On paper they are all that is left of the height.', view: 'hike', set: { mode: 'hike', gap: '50', flood: 300, way: 'round' }, hold: 14, memos: [{ at: 'paper', title: 'Seen from above', text: 'A map is a view straight down.' }] },
      { title: 'Let the water rise', text: 'Imagine the valley filling with water. The shore is level everywhere, so all its points have the same height. Every brown line is such a shore. Here the water rises to 700 metres, and the shore lies exactly on the line for 700.', view: 'hike', set: { flood: 700 }, ease: 9, hold: 16, memos: [{ at: 'shore', title: 'The shore', text: 'Blue on the map as well.' }] },
      { title: 'Close means steep', text: 'The water is gone. Look at the east side of the peak, on the right. The lines nearly touch there: each small step to the side takes you fifty metres higher. On the west side the same lines lie far apart, and you climb without noticing.', view: 'sheet', set: { flood: 300 }, ease: 2, hold: 15, memos: [{ at: 'steep', title: 'Out of breath', text: 'Many lines on a finger’s width.' }] },
      { title: 'Straight up', text: 'Two paths lead from the same place to the top. The red one goes straight up the east side. It is short, but it crosses all the lines at once. On its steepest stretch you climb about 120 metres for every hundred metres forward.', view: 'hike', set: { way: 'straight' }, act: 'walk', hold: 15, memos: [{ at: 'wayside', title: 'Steeper than a roof', text: 'Here you need your hands.' }] },
      { title: 'Round the back', text: 'The other path goes round the mountain and up the gentle side. It is three times as long, and never even half as steep. But the lines come one by one. So the map tells you before you start which way your legs will like.', view: 'hike', set: { way: 'round' }, act: 'walk', hold: 15, memos: [{ at: 'wayside', title: 'Longer, but walkable', text: 'Follow the red line in the chart below.' }] },
      { title: 'How fine should it be?', text: 'With a line for every 20 metres the map shows small bumps, but steep places turn into a brown blot. With 100 metres it is clear and hides a lot: a cliff of 60 metres may fall between two lines. The distance is printed at the edge of every map.', view: 'sheet', set: { gap: '20' }, hold: 15, memos: [{ at: 'steep', title: 'Almost solid brown', text: 'Try 100 metres for comparison.' }] },
    ],
    sources: [
      { title: 'Topographic Map Symbols', by: 'USGS', url: 'https://pubs.usgs.gov/gip/TopographicMapSymbols/topomapsymbols.pdf' },
      { title: 'US Topo Cartographic Specifications: Map Symbol Guide', by: 'USGS', url: 'https://www.usgs.gov/ngp-standards-and-specifications/us-topo-cartographic-specifications-map-symbol-guide' },
    ],
  },
  {
    slug: 'why-does-nobody-know-how-long-a-coast-is',
    q: 'Why can nobody say how long a coast is?',
    path: ['maps', 'evidence', 'scale'],
    answer: 'Because the answer depends on the ruler. A long ruler cuts off all small bays. A shorter one follows them, and the coast gets longer. Behind every bay there are smaller ones, down to single stones. So the length keeps growing. For Australia, different works give anything between about 19,000 and 60,000 kilometres.',
    steps: [
      { title: 'A long ruler', text: 'This island is invented, about 450 kilometres long. We measure its coast with a ruler of 200 kilometres, laid from point to point along the shore. It fits a little more than four times. That makes about 870 kilometres.', view: 'coast', set: { mode: 'coast', ruler: 0 }, hold: 14, memos: [{ at: 'chain', title: 'Straight across', text: 'Whole gulfs are cut off.' }] },
      { title: 'Half as long', text: 'Now a ruler of 100 kilometres. It can follow bays that the long one jumped over. It fits nearly twelve times, and the coast has become 300 kilometres longer. Nobody has moved a single stone.', view: 'coast', act: 'shorter', hold: 14, memos: [{ at: 'chain', title: 'Closer to the shore', text: 'The bar in front shows the ruler.' }] },
      { title: 'Shorter and shorter', text: 'With 25 kilometres the line already looks like the island. The coast now measures almost 1,500 kilometres. One might think that we are getting closer to the true value.', view: 'coast', set: { ruler: 3 }, hold: 13, memos: [{ at: 'chain', title: 'Every bay counts', text: 'Each has its own two shores.' }] },
      { title: 'It never settles', text: 'With three kilometres it is more than 2,200, and the dots in the chart still climb. On a smooth circle they would soon stay level. A coast has bays in its bays, and stones in those. There is no last, true length.', view: 'bay', set: { ruler: 6 }, hold: 15, memos: [{ at: 'cove', title: 'Bays in bays', text: 'A coast looks rough at every size.' }] },
      { title: 'The area does settle', text: 'Look at the last number below: the land inside the line. From the third ruler on it hardly changes any more, because what is cut off here is gained there. That is why every book gives nearly the same area for a country, but not the same coast.', view: 'coast', set: { ruler: 4 }, hold: 14, memos: [{ at: 'island', title: 'Land has a size', text: 'Only its edge has no fixed length.' }] },
      { title: 'So what is right?', text: 'All of them, as long as the ruler is named. For Australia one old handbook had 19,320 kilometres, and a newer list with all islands has 59,681. Lewis Fry Richardson noticed the puzzle, and in 1967 Benoit Mandelbrot made it famous with the coast of Britain.', view: 'coast', set: { ruler: 6 }, hold: 15, memos: [{ at: 'chain', title: 'Name your ruler', text: 'The same is true of rivers and borders.' }] },
    ],
    sources: [
      { title: 'Fractal dimension of coastline of Australia', by: 'A. Husain et al.', year: 2021, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7973742/' },
      { title: 'How Long Is the Coast of Britain? Statistical Self-Similarity and Fractional Dimension', by: 'B. Mandelbrot', year: 1967, url: 'https://doi.org/10.1126/science.156.3775.636' },
    ],
  },
];
