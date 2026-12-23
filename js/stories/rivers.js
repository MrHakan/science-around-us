export default [
  {
    slug: 'how-did-a-river-cut-the-grand-canyon',
    q: 'How could a river cut the Grand Canyon?',
    path: ['rivers', 'rocks', 'deep-time'],
    answer: 'With sand, pebbles and time. The land there was lifted high above the sea, so the Colorado River runs fast and drags stones over its bed. On average they wore away about a quarter of a millimetre of rock a year. Over some six million years that adds up to 1.5 kilometres. Rain and rockfalls widened the gap.',
    steps: [
      { title: 'A gap 1.5 kilometres deep', text: 'This block is 20 kilometres wide. Its canyon is so deep that four skyscrapers, one on top of the other, would only just reach the rim. At the bottom runs one river.', view: 'home', set: { mode: 'canyon', age: 6, lift: 2.2, layers: true, rain: true }, ease: 0, memos: [{ at: 'skyscraper', title: 'For comparison', text: 'A tower of 100 floors beside the river.' }, { at: 'rim', title: 'The old surface', text: 'Once the whole block was as high as this.' }] },
      { title: 'Six million years ago', text: 'Go back, and the canyon is gone. A river runs over a high plain, about two kilometres above the sea. Under it lie layers of rock that are hundreds of millions of years old.', set: { age: 0 }, ease: 3.5, hold: 12, memos: [{ at: 'river', title: 'The young river', text: 'It drops a long way on its road to the sea, so it runs fast.' }] },
      { title: 'Pebbles do the cutting', text: 'Down on the bed the fast water rolls and throws stones. Each landing chips a speck off the rock. The red line shows where the bed was when you arrived. Without stones, clear water hardly scratches hard rock.', view: 'hits', set: { mode: 'bed', load: 45 }, ease: 0, hold: 13, memos: [{ at: 'chip', title: 'A hit', text: 'The stones are the teeth of the saw. Real chips are as fine as dust.' }] },
      { title: 'The river alone saws a slit', text: 'Now let six million years pass, but without rain and rockfalls. The river only cuts straight down. What you get is a deep, narrow slit.', view: 'home', set: { mode: 'canyon', rain: false, age: 6 }, ease: 6, hold: 14, memos: [{ at: 'river', title: 'Straight down', text: 'On average a quarter of a millimetre a year: two or three sheets of paper.' }] },
      { title: 'Rain and rockfalls open it', text: 'Now add the weather. Rain and side streams eat into the walls, and rocks fall. The river carries the rubble away. The canyon becomes ten times as wide as it is deep.', view: 'walls', set: { rain: true }, hold: 13, memos: [{ at: 'stairs', title: 'Giant stairs', text: 'Hard limestone and sandstone stand up as cliffs. Soft shale crumbles into slopes.' }] },
      { title: 'It needs high land', text: 'The same river on land only 400 metres above the sea makes a shallow valley. The canyon is there because the land was lifted. Geologists still argue about its age. The river now cuts only 0.10 to 0.16 millimetres a year. Perhaps it was faster once, or some parts are much older than six million years.', view: 'home', set: { lift: 0.4 }, ease: 0, hold: 14, memos: [{ at: 'side', title: 'Low land', text: 'Close to sea level a river has no height left to cut down.' }] },
    ],
    sources: [
      { title: 'Formation of the Grand Canyon 5 to 6 million years ago through integration of older palaeocanyons', by: 'K. E. Karlstrom et al.', year: 2014, url: 'https://par.nsf.gov/biblio/10077963-formation-grand-canyon-million-years-ago-through-integration-older-palaeocanyons' },
      { title: 'Cenozoic incision history of the Little Colorado River: Its role in carving Grand Canyon and onset of rapid incision in the past ca. 2 Ma in the Colorado River System', by: 'K. E. Karlstrom et al.', year: 2017, url: 'https://doi.org/10.1130/GES01304.1' },
      { title: 'Steady incision of Grand Canyon at the million year timeframe: A case for mantle-driven differential uplift', by: 'R. S. Crow et al.', year: 2014, url: 'https://pubs.usgs.gov/publication/70155928' },
      { title: 'Sediment and rock strength controls on river incision into bedrock', by: 'L. S. Sklar, W. E. Dietrich', year: 2001, url: 'https://doi.org/10.1130/0091-7613(2001)029<1087:SARSCO>2.0.CO;2' },
      { title: 'Geology: Grand Canyon National Park', by: 'US National Park Service', url: 'https://www.nps.gov/grca/learn/nature/grca-geology.htm' },
    ],
  },
  {
    slug: 'why-do-rivers-wind',
    q: 'Why do rivers wind like snakes?',
    path: ['rivers', 'fluid-flow', 'chaos'],
    answer: 'Because every small bend makes itself bigger. In a bend the fast surface water swings to the outside and eats into the bank, while slow water along the bed carries the sand to the inside and drops it there. The bend grows, until the river cuts through its neck and starts again.',
    steps: [
      { title: 'A nearly straight river', text: 'A river crosses a plain of loose sand and mud. It is almost straight, with only small wobbles. Straight rivers are rare, and they do not stay that way.', view: 'wind', set: { mode: 'wind', years: 0, banks: 1 }, ease: 0, memos: [{ at: 'cottage', title: 'Remember this house', text: 'It stands about 700 metres from the water.' }] },
      { title: 'On top: outwards', text: 'Here is one bend, cut open. Moving water wants to go straight on, and the water near the surface is the fastest. So it swings to the outside of the bend and wears the bank away.', view: 'bend', set: { mode: 'bend', follow: 'top', pace: 1 }, hold: 13, memos: [{ at: 'cliff', title: 'Cut bank', text: 'Steep, bare and crumbling: here the river takes land.' }, { at: 'topflow', title: 'Way of the top water', text: 'Outwards, then down.' }] },
      { title: 'At the bottom: inwards', text: 'The water piles up a few centimetres higher on the outside. This pushes back. The slow water at the bed cannot resist and slides to the inside, taking sand with it.', view: 'section', set: { follow: 'low' }, hold: 13, memos: [{ at: 'lowflow', title: 'Way of the bottom water', text: 'Inwards, up the slope.' }, { at: 'bar', title: 'Sand bank', text: 'What was taken upstream is dropped here.' }] },
      { title: 'The same in a glass of tea', text: 'Stir tea with loose leaves and take the spoon out. The leaves gather in the middle of the bottom, not at the edge. Albert Einstein used this in 1926 to explain why rivers wind.', view: 'glass', act: 'stir', hold: 14, memos: [{ at: 'tea', title: 'Swept inwards', text: 'The glass slows the lowest layer of tea, and the pressure pushes it to the middle.' }] },
      { title: 'The bends grow', text: 'Back to the plain, 300 years on. The outside of every bend has moved out, and the inside has followed with sand. The river takes from one bank and gives to the other.', view: 'wind', set: { mode: 'wind', follow: 'all', years: 300 }, ease: 7, hold: 15, memos: [{ at: 'outer', title: 'Taken', text: 'Up to seven metres a year. The house is gone.' }, { at: 'inner', title: 'Given', text: 'New sand. Grass and trees will follow.' }] },
      { title: 'A short cut', text: 'Two bends eat towards each other until the strip between them breaks. The river takes the short way at once. The old loop is left behind as a lake shaped like a horseshoe. Tree roots hold the banks and slow all this down about ten times.', set: { years: 450 }, ease: 7, hold: 15, memos: [{ at: 'lake', title: 'Oxbow lake', text: 'Cut off from the river, it slowly fills with mud and plants.' }] },
    ],
    sources: [
      { title: 'Sufficient Conditions for River Meandering: A Simulation Approach', by: 'A. D. Howard, T. R. Knutson', year: 1984, url: 'https://doi.org/10.1029/WR020i011p01659' },
      { title: 'Theoretical Morphodynamics: River Meandering', by: 'G. Seminara et al.', year: 2023, url: 'https://doi.org/10.36253/979-12-215-0303-6' },
      { title: 'A tenfold slowdown in river meander migration driven by plant life', by: 'A. Ielpi, M. G. A. Lapôtre', year: 2020, url: 'https://doi.org/10.1038/s41561-019-0491-7' },
      { title: 'Albert Einstein and Meandering Rivers', by: 'K. A. Bowker', year: 1988, url: 'https://doi.org/10.17704/eshi.7.1.yk72n55q84qxu5n6' },
    ],
  },
];
