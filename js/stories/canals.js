export default [
  {
    slug: 'how-does-a-ship-climb-a-mountain',
    q: 'How can a ship climb over a mountain?',
    path: ['canals', 'pressure-buoyancy', 'rivers'],
    answer: 'Step by step, in locks. The ship floats into a chamber and a gate shuts behind it. Then a valve lets water run in from the higher chamber, and the ship rises with the water. Nothing is pumped. All the water comes from a lake at the top, and rain has to fill that lake again.',
    steps: [
      { title: 'A lake above the sea', text: 'The Panama Canal leads ships right across the hills between two oceans. On top lies a lake, 26 metres above the sea, about as high as a house with eight floors. A loaded ship weighs tens of thousands of tonnes. These three chambers, called locks, will lift it.', view: 'home', set: { mode: 'locks', valve: 100 }, act: 'again', hold: 13, memos: [{ at: 'lake', title: 'Gatun Lake', text: 'Rivers and rain fill it. The steps are drawn too high here; the real chambers are 305 metres long.' }] },
      { title: 'Shut the gate, open a valve', text: 'The ship floats into the first chamber, and the gate shuts behind it. Then a valve opens in a pipe under the floor. Water from the next chamber runs down through it, and the ship goes up. There is no pump and no crane.', view: 'gate', act: 'climb', hold: 15, memos: [{ at: 'pipe', title: 'Only a pipe and a valve', text: 'Water runs down by its own weight, and up through holes in the floor.' }] },
      { title: 'Until both sides are level', text: 'The higher the water stands on one side, the faster it flows. When both chambers are level, it stops by itself. Only now can the gate open. The ship has gone up 8.7 metres and moves on to the next step.', view: 'gate', hold: 12, memos: [{ at: 'gates', title: 'Gates shaped like a V', text: 'They point at the higher water. Its pressure holds them shut.' }] },
      { title: 'The weight of the ship does not matter', text: 'A floating ship has already pushed aside as much water as it weighs. So a full ship and an empty one need the same water for each step: about 89,000 cubic metres here, or 35 Olympic pools.', view: 'home', hold: 14, memos: [{ at: 'ship', title: 'It floats', text: 'Look at the line below: the ship climbs like the water.' }] },
      { title: 'The price is fresh water', text: 'The last step is filled from the lake. With every ship, this water runs down from chamber to chamber, and in the end into the sea. One trip through the old locks costs about 200,000 cubic metres. In dry years the canal runs short of water.', view: 'top', act: 'down', hold: 14, memos: [{ at: 'chamber', title: 'Downhill', text: 'Going down works the same way, with the valve on the lower side.' }] },
      { title: 'Using water twice', text: 'New, larger locks opened in 2016. Beside each chamber lie three basins, one lower than the other. Each takes in a slice of water when the chamber is emptied, and gives it back for the next lift. In this way 60 percent of the water is used again.', view: 'basins', set: { mode: 'basins', basins: 3 }, act: 'refill', ease: 0, hold: 16, memos: [{ at: 'basin', title: 'A slice of water', text: 'It waits here until the next ship goes up.' }] },
    ],
    sources: [
      { title: 'Design of the filling and emptying system of the new Panama Canal locks', by: 'L. E. Calvo Gobbetti', year: 2013, url: 'https://doi.org/10.1080/23249676.2013.827899' },
      { title: 'How Do Canal Locks Work?', by: 'Practical Engineering', year: 2020, url: 'https://practical.engineering/blog/2020/4/7/how-do-canal-locks-work' },
      { title: 'Panama Canal Expands to Meet Demand', by: 'ASME', url: 'https://asme.org/topics-resources/content/panama-canal-expands-to-meet-demand' },
      { title: 'The New Panama Canal', by: 'A. B. Berrocal Menárguez, J. Pous de la Flor', year: 2017, url: 'https://doi.org/10.5772/intechopen.69605' },
    ],
  },
  {
    slug: 'how-could-one-ship-block-the-suez-canal',
    q: 'How could one ship block the Suez Canal?',
    path: ['canals', 'fluid-flow', 'propellers'],
    answer: 'The ship was longer than the canal is wide. In March 2021 strong wind pushed the Ever Given towards one bank. There the water between ship and bank pulled at her stern and turned her bow away, across the canal. She ran into both banks and stayed there for six days.',
    steps: [
      { title: 'Longer than the canal is wide', text: 'The Ever Given is 400 metres long. The canal is 313 metres wide at the surface, and only the middle is deep enough for her. As long as she points along the canal, all is well. If she turns too far, she is stuck.', view: 'above', set: { mode: 'above', speed: 8.6, off: 0 }, act: 'again', hold: 12, memos: [{ at: 'bow', title: 'The bow', text: 'It is 400 metres away from the stern. The wheel turns a rudder back there.' }] },
      { title: 'The water has to get past', text: 'The canal cut across. The hull fills 18 percent of it. As the ship moves on, water must run back past her sides and under her keel. Water that runs faster presses less, so its level sinks, and the ship sinks with it. Sailors call that squat.', view: 'cut', set: { mode: 'cut', speed: 10.6, off: 0, beam: 59 }, ease: 2, hold: 15, memos: [{ at: 'gap', title: 'Room under the keel', text: 'At 10.6 knots she sits about 1.2 metres deeper. That alone does not ground her.' }] },
      { title: 'Too close to one side', text: 'Now she is 50 metres off the middle, and faster: 12 knots. On the near side there is little room, so the water must run faster there. Its pressure falls below that on the far side. The ship is pulled towards the near bank.', set: { off: 50, speed: 12 }, ease: 3, hold: 13, memos: [{ at: 'level', title: 'Fast and low', text: 'The white dashes show where the water stood before.' }] },
      { title: 'Stern in, bow out', text: 'Seen from above. The pull acts mostly behind the middle of the ship, so the stern is drawn in. At the bow, piled-up water pushes the other way. Here nobody steers. The bow turns only a few degrees, but within minutes she runs across to the other bank.', view: 'above', set: { mode: 'above', off: 50, speed: 12 }, act: 'sail', ease: 0, speed: 0.7, hold: 14, memos: [{ at: 'aft', title: 'Bank suction', text: 'It grows quickly with speed. Slow ships feel little of it.' }] },
      { title: '23 March 2021', text: 'Strong wind blows sand across the canal: 14 metres per second on the recorder, gusts of 20 in the crew’s report. To steer better, the ship speeds up to 13 knots; 8.6 are allowed. Close to the west bank she suddenly swings to the right. Full rudder does not stop her. At 7:41 the bow hits the east bank.', view: 'above', set: { off: 0 }, act: 'replay', ease: 0, hold: 18, memos: [{ at: 'bow', title: 'From the ship’s recorder', text: 'The directions are the recorded ones. In between, and sideways, we filled in the path.' }] },
      { title: 'Six days', text: 'Over 400 ships had to wait. Diggers and dredgers moved about 30,000 cubic metres of sand, and tugs pulled her free on 29 March. The official report names wind, squat, bank effects, speed, hard rudder orders and missing tugs. How much each of them did, it does not say.', view: 'stuck', hold: 16, memos: [{ at: 'digger', title: 'A digger at the bow', text: 'Drawn to scale: about ten metres long.' }] },
    ],
    sources: [
      { title: 'Marine Safety Investigation Report R-026-2021: M/V Ever Given', by: 'Panama Maritime Authority', year: 2023, url: 'https://gcaptain.com/wp-content/uploads/2023/07/Final-Investigation-Report-Ever-Given-23-March-2021.pdf' },
      { title: 'The Simulation of Sloped Bank Effect Influence on Container Ship Trajectory', by: 'M. Barić et al.', year: 2021, url: 'https://doi.org/10.3390/jmse9111283' },
      { title: 'Ankudinov Ship Squat Predictions, Part II: Laboratory and Field Comparisons and Validations', by: 'M. J. Briggs', year: 2009, url: 'https://archive.org/details/DTIC_ADA508447' },
      { title: 'Ship stuck in Suez Canal is freed', by: 'ABC News', year: 2021, url: 'https://www.goodmorningamerica.com/news/story/engineers-start-refloat-ship-stuck-egypts-suez-canal-76743668' },
    ],
  },
];
