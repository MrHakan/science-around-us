export default [
  {
    slug: 'why-do-snowflakes-have-six-sides',
    q: 'Why do snowflakes have six sides?',
    path: ['crystals', 'water', 'atmosphere'],
    answer: 'Because water molecules join up in rings of six when they freeze. A snowflake grows by adding molecule after molecule to that pattern, so it starts as a tiny plate with six corners. The corners reach furthest into the moist air, grow fastest, and become six arms.',
    steps: [
      { title: 'It starts with a speck of dust', text: 'High up in a cold cloud, water freezes around a grain of dust. From then on the crystal feeds on vapour: single water molecules fly in from the air and settle. It is never a drop that freezes into this shape.', view: 'home', set: { mode: 'snow', temp: -15, moist: 70 }, act: 'again', hold: 10, memos: [{ at: 'vapour', title: 'Water vapour', text: 'Invisible in real life.' }, { at: 'middle', title: 'The oldest part', text: 'Dust from a desert, a fire or a volcano.' }] },
      { title: 'Water freezes in rings of six', text: 'Look at the molecules. In ice each one holds on to its neighbours at a fixed angle, and at that angle they close into rings of six. The rings join up like the cells of a honeycomb.', view: 'six', set: { mode: 'ice', speed: 10 }, act: 'again', hold: 12, memos: [{ at: 'six', title: 'Six molecules, one ring', text: 'Count the red oxygen atoms.' }] },
      { title: 'Gaps fill first', text: 'A molecule that lands on a straight edge has little to hold on to, and often leaves again. In a gap it has more neighbours and stays. So every row is completed before the next begins. Straight edges and six corners are the result.', view: 'ring', set: { speed: 10 }, act: 'again', hold: 15, memos: [{ at: 'newest', title: 'The latest to settle', text: 'Watch how it runs along an edge.' }] },
      { title: 'The corners win the race', text: 'Back to the whole flake. Its corners stick out into fresh, moist air, so more molecules reach them than the sides. They grow faster, stick out further and get even more. Six corners turn into six arms, and the arms sprout branches.', view: 'home', set: { mode: 'snow', temp: -15, moist: 85 }, act: 'again', hold: 15, memos: [{ at: 'tip', title: 'First in line', text: 'The tip catches vapour before it can reach the hollow behind.' }] },
      { title: 'Six arms, one journey', text: 'No arm knows what the others are doing. But all six pass through the same cold and the same moisture at the same moment, so they change in step. Another flake takes another path. In truth most flakes are lopsided; photographers pick the best.', view: 'arm', act: 'full', hold: 13, memos: [{ at: 'hollow', title: 'A branch', text: 'It sprouts at sixty degrees, following the rings.' }] },
      { title: 'Some snow has no star at all', text: 'At minus five degrees the same molecules build long, thin columns. Look closely and they have six sides too. Why a few degrees switch between plates and columns is still not fully understood.', view: 'home', set: { temp: -5, moist: 70 }, act: 'full', hold: 13, memos: [{ at: 'side', title: 'A snow column', text: 'You find them on your sleeve on mild winter days.' }] },
    ],
    sources: [
      { title: 'The physics of snow crystals', by: 'K. G. Libbrecht', year: 2005, url: 'https://doi.org/10.1088/0034-4885/68/4/r03' },
      { title: 'Snow Crystals', by: 'K. G. Libbrecht', year: 2019, url: 'https://arxiv.org/abs/1910.06389' },
      { title: 'A phase field model for snow crystal growth in three dimensions', by: 'G. Demange et al.', year: 2017, url: 'https://doi.org/10.1103/physreve.96.022803' },
    ],
  },
  {
    slug: 'why-are-salt-grains-tiny-cubes',
    q: 'Why are salt grains tiny cubes?',
    path: ['crystals', 'bonding', 'mixtures'],
    answer: 'Salt is built from two kinds of charged particles, sodium and chloride. They pack best in rows at right angles, always taking turns. New particles settle where a layer still has a gap, so layers fill up one by one. The faces stay flat and the corners square, right up to visible size.',
    steps: [
      { title: 'Take a close look', text: 'Let a spoonful of salty water dry in a dish and look with a magnifying glass. Nobody has cut these grains, yet they have flat faces and square corners. The grains in a salt cellar look the same, only a little worn.', view: 'dish', set: { mode: 'salt', speed: 10 }, act: 'full', memos: [{ at: 'cubes', title: 'One grain', text: 'In table salt about a third of a millimetre wide.' }] },
      { title: 'The water leaves, the salt stays', text: 'In the water, salt is broken up into single charged particles. As water evaporates, they get crowded. When the crowd is dense enough, some of them clump together and stay together. That is the seed of a crystal.', view: 'salt', act: 'again', hold: 13, memos: [{ at: 'dish', title: 'Drying', text: 'A cup of water can hold about five tablespoons of salt, no more.' }, { at: 'ion', title: 'Still dissolved', text: 'It drifts about until it finds a place.' }] },
      { title: 'Always taking turns', text: 'Violet sodium carries a positive charge, green chloride a negative one. Opposites attract, equals push each other away. So every particle has six neighbours of the other kind: left, right, above, below, in front, behind.', view: 'lattice', act: 'full', memos: [{ at: 'face', title: 'A chessboard', text: 'Rows cross at right angles, as on every face.' }] },
      { title: 'Corners are the best seats', text: 'Alone on a smooth face, a newcomer is held from one side only and soon drifts off. In the corner of an unfinished row it is held from three sides, and stays. So a layer fills up before the next one starts.', view: 'lattice', act: 'again', hold: 15, memos: [{ at: 'kink', title: 'The latest to settle', text: 'Mostly in a gap, seldom on top.' }] },
      { title: 'From a few to a million', text: 'Nothing changes when the crystal gets bigger. A grain of table salt has about a million particles along each edge, still in straight rows. The cube in your hand has the shape of its smallest building block.', view: 'lattice', act: 'full', memos: [{ at: 'corner', title: 'A square corner', text: 'Hit a large salt crystal and it splits along these planes, into smaller blocks.' }] },
      { title: 'In a hurry it gets untidy', text: 'When water dries fast, particles arrive in a rush and new layers start before the old ones are full. Edges run ahead of the faces, and the salt becomes stepped, hollow or lumpy. The crunchy pyramids of some sea salts are made this way.', view: 'lattice', set: { speed: 100 }, act: 'full', hold: 13, memos: [{ at: 'face', title: 'Full of gaps', text: 'The rows still cross at right angles, but the faces are rough.' }] },
    ],
    sources: [
      { title: 'Hopper Growth of Salt Crystals', by: 'J. Désarnaud et al.', year: 2018, url: 'https://doi.org/10.1021/acs.jpclett.8b01082' },
      { title: 'Membrane-Assisted Crystallization: A Molecular View of NaCl Nucleation and Growth', by: 'J.-H. Tsai et al.', year: 2018, url: 'https://doi.org/10.3390/app8112145' },
      { title: 'The structure of some crystals as indicated by their diffraction of X-rays', by: 'W. L. Bragg', year: 1913, url: 'https://doi.org/10.1098/rspa.1913.0083' },
      { title: 'Chemistry 2e, section 10.6: Lattice Structures in Crystalline Solids', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids' },
    ],
  },
];
