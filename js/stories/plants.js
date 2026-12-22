export default [
  {
    slug: 'how-does-water-climb-a-tall-tree',
    q: 'How does water climb a hundred-metre tree?',
    path: ['plants', 'surface-tension', 'water-cycle'],
    answer: 'It is pulled, not pushed. Water evaporating from the leaves draws on an unbroken thread of water that runs from root to leaf through fine pipes. Water molecules hold on to each other well enough to take that pull, so no pump is needed anywhere.',
    steps: [
      { title: 'A hundred metres of water', text: 'A redwood this tall lifts about five hundred litres a day to its crown. There is no pump anywhere in it, and nothing in the trunk moves. Here the trunk is cut open to show the pipes.', view: 'tree', set: { mode: 'tree', height: 100, pores: true, damp: false }, hold: 9, memos: [{ at: 'column', title: 'Fine pipes', text: 'Millions of them in a real trunk, each thinner than a hair, every one full of water.' }] },
      { title: 'Where the water leaves', text: 'At the top, each leaf is dotted with pores that open to let carbon dioxide in. Water vapour drifts out through the same gaps, hundreds of litres of it on a warm day.', view: 'under', set: { height: 60 }, ease: 5, hold: 10, memos: [{ at: 'pore', title: 'Two guard cells', text: 'They swell to open a slit. Carbon dioxide in, water vapour out, through the same gap.' }] },
      { title: 'Pulling, not pushing', text: 'As a molecule evaporates, it drags on the one behind it, and the whole thread comes up. Water molecules hold on to one another, so the thread can carry the pull like a rope.', view: 'lens', set: { height: 100 }, ease: 6, hold: 11, memos: [{ at: 'thread', title: 'Holding hands', text: 'Each molecule is held to the next. The grey dots are those bonds, breaking and forming again.' }] },
      { title: 'Why a sucking pump could not do it', text: 'A sucking pump can only take the pressure away and let the air push water up from below. That tops out near ten metres, marked by the red ring. This tree lifts water ten times further.', view: 'foot', hold: 10, memos: [{ at: 'foot', title: 'Ten metres', text: 'All the atmosphere can manage. Everything above the ring is beyond any sucking pump.' }] },
      { title: 'Shut the pores', text: 'In the heat of the day a thirsty tree closes its pores. The water stops moving and the pull falls by about half. It is safe, but while the pores are shut no food is being made either.', view: 'under', set: { height: 60, pores: false }, ease: 5, hold: 10, memos: [{ at: 'pore', title: 'Closed', text: 'The slit shuts, no vapour leaves, and the chains in the trunk stop moving.' }] },
      { title: 'A dry wind', text: 'Dry, moving air takes vapour away faster, so the pull at the top rises. Push it too far and a thread snaps, an air bubble fills the pipe, and that pipe is lost for the season.', view: 'tree', set: { pores: true, height: 100 }, act: 'dry', ease: 5, hold: 10, memos: [{ at: 'column', title: 'Faster, harder', text: 'More water leaving above means a stronger pull on everything below.' }] },
    ],
    sources: [
      { title: 'The limits to tree height', by: 'G. W. Koch, S. C. Sillett, G. M. Jennings, S. D. Davis', year: 2004, url: 'https://doi.org/10.1038/nature02417' },
      { title: 'The Cohesion-Tension theory of sap ascent: current controversies', by: 'M. T. Tyree', year: 1997, url: 'https://doi.org/10.1093/jxb/48.10.1753' },
      { title: 'The transpiration of water at negative pressures in a synthetic tree', by: 'T. D. Wheeler, A. D. Stroock', year: 2008, url: 'https://doi.org/10.1038/nature07226' },
      { title: 'OpenStax Biology 2e, 30.5 Transport of Water and Solutes in Plants', by: 'OpenStax', year: 2018, url: 'https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants' },
    ],
  },
  {
    slug: 'why-do-plants-bend-towards-light',
    q: 'Why do plants bend towards the light?',
    path: ['plants', 'light-color', 'cell-division'],
    answer: 'Because one side grows faster than the other. Blue light is sensed near the tip, and a growing substance called auxin is pushed across to the shaded side. Cells there stretch more, that flank becomes longer, and the stem curves towards the light.',
    steps: [
      { title: 'A seedling and a lamp', text: 'The lamp is on the left, the seedling upright. Nothing has happened yet. The plant has no muscles and cannot pull itself over, so whatever follows has to come from growing.', view: 'bend', set: { mode: 'bend', lamp: 'left' }, act: 'reset', hold: 8, memos: [{ at: 'tip', title: 'The tip senses light', text: 'Receptors near the top catch blue light and report which side it comes from.' }] },
      { title: 'Two hours later', text: 'The stem is leaning. Auxin made in the tip is being carried down the shaded side, about two thirds of it, and the cells it passes stretch a little more than their neighbours.', view: 'bend', act: ['hours', 'hours'], hold: 12, memos: [{ at: 'dark', title: 'More on the dark side', text: 'The dots are auxin. The crowded flank is the one away from the lamp.' }] },
      { title: 'A longer flank', text: 'Here are the cells themselves. On the shaded side each one has stretched further than its neighbour across the stem. A tube with one long side is a curve, and the leaves end up square-on to the lamp.', view: 'cells', act: 'hours', hold: 12, memos: [{ at: 'dark', title: 'Longer cells here', text: 'Count along: the shaded column is taller, cell for cell, than the lit one.' }] },
      { title: 'Move the lamp', text: 'Now the light comes from the right. Auxin gathers on the other flank, that side grows longer, and over the next hours the seedling straightens and then leans the other way.', view: 'bend', act: ['turn', 'hours', 'hours'], hold: 16, memos: [{ at: 'dark', title: 'The other side now', text: 'Same rule, new direction. This is why a pot plant needs turning now and then.' }] },
      { title: 'Light from above', text: 'With the lamp straight overhead there is no shaded side. Auxin runs down evenly, both flanks grow alike, and the seedling goes straight up, which is what it does outdoors at midday.', view: 'bend', set: { lamp: 'above' }, act: ['hours', 'hours'], hold: 14, memos: [{ at: 'dark', title: 'Evenly spread', text: 'Equal on both sides, so neither flank gains, and the stem stays upright.' }] },
    ],
    sources: [
      { title: 'Plant Phototropic Growth', by: 'C. Fankhauser, J. M. Christie', year: 2015, url: 'https://doi.org/10.1016/j.cub.2015.03.020' },
      { title: 'Phototropism: Some History, Some Puzzles, and a Look Ahead', by: 'W. R. Briggs', year: 2014, url: 'https://doi.org/10.1104/pp.113.230573' },
      { title: 'Lateral Movement of Auxin in Phototropism', by: 'R. K. dela Fuente, A. C. Leopold', year: 1968, url: 'https://doi.org/10.1104/pp.43.7.1031' },
    ],
  },
  {
    slug: 'why-do-leaves-change-colour-in-autumn',
    q: 'Why do leaves change colour in autumn?',
    path: ['plants', 'light-color', 'seasons'],
    answer: 'Mostly because the green goes. The tree breaks down its chlorophyll to get at the proteins around it, and carries their nitrogen into the wood. That leaves the yellow pigments showing. Red is different: many trees make it fresh in the last weeks of the leaf.',
    steps: [
      { title: 'Full summer', text: 'Early September. The leaves are green because chlorophyll is in the way of everything else. It is catching light and paying for the tree, and the proteins around it are full of nitrogen the tree would rather keep.', view: 'autumn', set: { mode: 'autumn', kind: 'maple', sunny: true, day: 0 }, hold: 9, memos: [{ at: 'leaf', title: 'Green on top', text: 'Yellow pigments sit in the same leaf all summer, hidden under the green.' }] },
      { title: 'Inside one cell', text: 'As the nights lengthen, the tree starts taking the chlorophyll apart to reach the proteins around it, and moves their nitrogen into its branches. In the cell the green granules fade, and what is left behind is yellow.', view: 'inside', set: { day: 28 }, ease: 7, hold: 12, memos: [{ at: 'cell', title: 'Emptying, not dying', text: 'The leaf is being unpacked in order. Most of its nitrogen goes back into the tree.' }] },
      { title: 'The yellow comes out', text: 'Six weeks in, little green is left. Nothing yellow has been made: it was always in the leaf, and you can only see it now.', view: 'autumn', set: { day: 45, kind: 'birch' }, ease: 6, hold: 11, memos: [{ at: 'leaf', title: 'A birch', text: 'Yellow and brown, and almost no red. Different trees end the season in different colours.' }] },
      { title: 'Red is made fresh', text: 'A maple spends energy on a new red pigment in these last weeks, most of all after bright days and cold nights. It seems to shade the leaf while the goods are carried out.', view: 'autumn', set: { kind: 'maple', sunny: true, day: 45 }, ease: 6, hold: 11, memos: [{ at: 'leaf', title: 'New colour', text: 'Not uncovered but built, in a leaf that has only weeks to live.' }] },
      { title: 'Letting go', text: 'When little is left worth keeping, a layer of cells across the stalk weakens, and the next breeze is enough. The leaf falls, and what it carried is already in the branches.', view: 'autumn', set: { day: 66 }, ease: 8, hold: 13, memos: [{ at: 'break', title: 'A clean break', text: 'A layer of cells across the stalk weakens, and the tree seals the scar before the leaf is down.' }] },
    ],
    sources: [
      { title: 'A Cellular Timetable of Autumn Senescence', by: 'J. Keskitalo, G. Bergquist, P. Gardeström, S. Jansson', year: 2005, url: 'https://doi.org/10.1104/pp.105.066845' },
      { title: 'Why Leaves Turn Red in Autumn. The Role of Anthocyanins in Senescing Leaves of Red-Osier Dogwood', by: 'T. S. Feild, D. W. Lee, N. M. Holbrook', year: 2001, url: 'https://doi.org/10.1104/pp.010063' },
      { title: 'Nitrogen metabolism and remobilization during senescence', by: 'S. Hörtensteiner, U. Feller', year: 2002, url: 'https://doi.org/10.1093/jexbot/53.370.927' },
    ],
  },
];
