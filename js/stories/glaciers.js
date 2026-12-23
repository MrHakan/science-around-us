export default [
  {
    slug: 'how-can-solid-ice-flow',
    q: 'How can solid ice flow like a river?',
    path: ['glaciers', 'materials', 'ice-ages'],
    answer: 'Ice is solid, but it gives way under a steady push. In a thick glacier the weight of the ice above presses so hard that sheets of water molecules inside the crystals slip over each other. The ice bends out of shape and creeps downhill, some metres to hundreds of metres a year, fastest at the top and in the middle.',
    steps: [
      { title: 'A river of ice', text: 'A glacier fills a mountain valley. It is 200 metres thick and looks as fixed as rock. We cut it open along its middle and mark it: a row of red stakes on top, and lines of orange beads down through the ice.', view: 'home', set: { mode: 'flow', years: 0, thick: 200, tilt: 5, temp: 0 }, ease: 0, memos: [{ at: 'pole', title: 'A straight row', text: 'From the middle of the glacier to its edge.' }, { at: 'beads', title: 'Straight lines', text: 'From the surface down to the rock.' }] },
      { title: 'Thirty years later', text: 'The stakes have moved, but not all by the same amount. In the middle they travelled about 500 metres; at the edge the valley wall held them back. Below, the lines of beads bend: the rock slows the lowest ice.', view: 'stakes', set: { years: 30 }, ease: 6, hold: 16, memos: [{ at: 'pole', title: 'Ahead in the middle', text: 'A river of water does the same.' }, { at: 'bottom', title: 'Held back by the rock', text: 'Here the ice only slides a little, on a film of water.' }] },
      { title: 'Sheets that slip', text: 'Look inside one ice crystal. Its water molecules sit in flat sheets. When the ice is pushed for a long time, the sheets glide over each other like cards in a pack. Nothing melts and nothing breaks.', view: 'crystal', hold: 14, memos: [{ at: 'sheets', title: 'Billions of small slips', text: 'Added up over a whole glacier they make a flow.' }] },
      { title: 'Thin ice stays put', text: 'Now a glacier only 50 metres thick, on the same slope and for the same thirty years. The lines are still almost straight. Twice as thick means more than ten times as fast, because the push grows and more ice takes part.', view: 'home', set: { thick: 50, years: 30 }, ease: 2, hold: 14, memos: [{ at: 'beads', title: 'Hardly bent', text: 'Without enough weight above, ice behaves like any other solid.' }] },
      { title: 'It grinds the rock', text: 'Sliding ice drags stones over its bed like sandpaper. In a narrow valley the ice at the very bottom is stuck, so the sides are worn away first. Over hundreds of thousands of years the V becomes a U.', view: 'grind', set: { mode: 'valley', ice: true, carve: 300 }, ease: 9, hold: 17, memos: [{ at: 'teeth', title: 'Longer arrow, faster grinding', text: 'Here about one millimetre a year at most. The fastest glaciers of Alaska manage more than ten.' }] },
      { title: 'What the ice leaves behind', text: 'The climate warms and the ice melts. The valley is far too wide for its little river. Yosemite and the fjords of Norway were shaped like this. The small side valley was cut less deeply, so its stream now falls down the wall.', view: 'valley', set: { ice: false, carve: 500 }, ease: 0, hold: 16, memos: [{ at: 'wall', title: 'Steep walls, round floor', text: 'The mark of a glacier.' }, { at: 'fall', title: 'Hanging valley', text: 'Its thin glacier could not keep up.' }] },
    ],
    sources: [
      { title: 'The creep of polycrystalline ice', by: 'J. W. Glen', year: 1955, url: 'https://doi.org/10.1098/rspa.1955.0066' },
      { title: 'Creep enhancement and sliding in a temperate, hard-bedded alpine glacier', by: 'J.-P. Roldán-Blasco et al.', year: 2025, url: 'https://doi.org/10.5194/tc-19-267-2025' },
      { title: 'Application of a general sliding law to simulating flow in a glacier cross-section', by: 'J. M. Harbor', year: 1992, url: 'https://doi.org/10.3189/S0022143000009710' },
      { title: 'The empirical basis for modelling glacial erosion rates', by: 'S. J. Cook et al.', year: 2020, url: 'https://doi.org/10.1038/s41467-020-14583-8' },
      { title: 'Numerical modeling of the development of U-shaped valleys by glacial erosion', by: 'J. M. Harbor', year: 1992, url: 'https://doi.org/10.1130/0016-7606(1992)104<1364:NMOTDO>2.3.CO;2' },
    ],
  },
  {
    slug: 'what-if-all-the-ice-melted',
    q: 'How high would the sea rise if all the ice melted?',
    path: ['glaciers', 'ocean', 'greenhouse'],
    answer: 'About 66 metres. Nearly all of that would come from Antarctica (58 metres) and Greenland (7 metres). Ice that floats already, such as the sea ice at the North Pole, adds almost nothing. It would take thousands of years, but even one metre would flood the homes of many millions of people.',
    steps: [
      { title: 'A town by the sea', text: 'This town lies a few metres above the water, like many big cities. The blocks of ice in front show all the ice on land: Antarctica, Greenland and the glaciers in the mountains.', view: 'sea', set: { mode: 'sea', green: 0, ant: 0, small: 0 }, ease: 0, memos: [{ at: 'staff', title: 'Measuring pole', text: 'Each red or white piece is ten metres.' }, { at: 'blocks', title: 'Nine tenths is here', text: 'Antarctica’s ice is two kilometres thick on average.' }] },
      { title: 'Which ice counts?', text: 'Two tanks hold the same amount of water. In one the ice lies on a stone, in the other it floats. When it melts, only the first tank gets fuller. Floating ice had already pushed its share of water aside.', view: 'bowls', set: { mode: 'bowls' }, act: 'warm', hold: 16, memos: [{ at: 'mark', title: 'Higher', text: 'This water is new to the tank.' }, { at: 'floats', title: 'No change', text: 'Sea ice does not raise the sea.' }] },
      { title: 'Greenland melts', text: 'All the ice of Greenland, spread over all the oceans, makes a layer of a little more than seven metres. The houses near the beach are gone. So are Venice, much of Shanghai and a large part of the Netherlands.', view: 'sea', set: { mode: 'sea', melted: 0, green: 100, small: 0 }, ease: 5, hold: 15, memos: [{ at: 'town', title: 'Seven metres', text: 'Up to the roofs of the lowest houses.' }] },
      { title: 'Antarctica melts too', text: 'Now the big one. Its ice adds 58 metres more. Together that is about 66 metres, as high as a building of 20 floors. Only the hills stand out of the sea.', set: { ant: 100, small: 100 }, ease: 6, hold: 15, memos: [{ at: 'surface', title: '66 metres up', text: 'The sea stood at least this high when the Earth had no ice, 50 million years ago.' }, { at: 'hill', title: 'The first dry house', text: 'About 90 metres above the sea of today.' }] },
      { title: 'How soon?', text: 'Not in our lifetime. Melting all of it would take many thousands of years. For the year 2100, climate scientists expect between 0.3 and 1 metre more than around the year 2000. How much, depends on how much coal, oil and gas we burn.', set: { ant: 0, green: 10, small: 60 }, ease: 4, hold: 16, memos: [{ at: 'surface', title: 'Almost one metre', text: 'It looks small, but storm waves then reach far more streets.' }] },
    ],
    sources: [
      { title: 'BedMachine v3: Complete Bed Topography and Ocean Bathymetry Mapping of Greenland From Multibeam Echo Sounding Combined With Mass Conservation', by: 'M. Morlighem et al.', year: 2017, url: 'https://doi.org/10.1002/2017GL074954' },
      { title: 'Deep glacial troughs and stabilizing ridges unveiled beneath the margins of the Antarctic ice sheet', by: 'M. Morlighem et al.', year: 2020, url: 'https://doi.org/10.1038/s41561-019-0510-8' },
      { title: 'Contribution of the Greenland Ice Sheet to sea level over the next millennium', by: 'A. Aschwanden et al.', year: 2019, url: 'https://doi.org/10.1126/sciadv.aav9396' },
      { title: 'Ocean, Cryosphere and Sea Level Change', by: 'B. Fox-Kemper et al. (IPCC)', year: 2023, url: 'https://doi.org/10.1017/9781009157896.011' },
    ],
  },
];
