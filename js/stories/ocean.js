export default [
  {
    slug: 'why-is-the-sea-salty',
    q: 'Why is the sea salty but rivers are not?',
    path: ['ocean', 'rocks', 'water-cycle'],
    answer: 'Both get the same salt. Rain wears it out of rocks, and rivers carry it along in traces too small to taste. A river passes it on. The sea is the end of the line: its water leaves only by evaporating, and the salt stays behind.',
    steps: [
      { title: 'Rain nibbles at the rocks', text: 'Rainwater is slightly acidic, because it takes up carbon dioxide from the air. It dissolves a little of every rock it touches. The orange grains stand for the dissolved salts. In real water they are far too small to see.', view: 'hill', set: { mode: 'salt', age: 300, load: 1, outlet: false }, memos: [{ at: 'rain', title: 'Fresh from the cloud', text: 'Rain itself holds almost no salt.' }] },
      { title: 'A river holds only a trace', text: 'One kilogram of river water carries about a tenth of a gram of dissolved minerals. That is too little to taste. But all the rivers together bring some four billion tonnes to the sea each year.', view: 'river', memos: [{ at: 'river', title: 'On its way', text: 'The salt does not stay in the river. It moves on with the water.' }] },
      { title: 'The Sun takes only the water', text: 'At sea, water evaporates and drifts back to the land as cloud and rain. Salt cannot evaporate, so it is left behind. Every round trip of the water brings a little more.', view: 'sea', memos: [{ at: 'sun', title: 'Pure water', text: 'What rises is fresh. That is why rain is not salty.' }] },
      { title: 'It adds up over millions of years', text: 'Here is a sea that starts out fresh. With today’s rivers it would need many millions of years to become as salty as the real one: 35 grams in each kilogram, about two tablespoons.', act: 'fresh', hold: 15, memos: [{ at: 'salty', title: 'The salt piles up', text: 'Mostly sodium and chloride, the same two as in table salt.' }] },
      { title: 'Test it: open an outlet', text: 'Now the sea can drain, like a lake with a river at its far end. The salt leaves together with the water, and the sea turns as fresh as the river. A dead end is what makes water salty. The Dead Sea has no outlet either.', set: { outlet: true }, hold: 14, memos: [{ at: 'fall', title: 'A way out', text: 'Salt goes out as fast as it comes in.' }] },
      { title: 'Why it does not get ever saltier', text: 'Salt also leaves the sea, but slowly. Shallow bays dry out and leave thick beds of rock salt. Mud and hot rock on the sea floor take up more. So the saltiness changes only slowly, over many millions of years.', set: { outlet: false }, hold: 14, memos: [{ at: 'bed', title: 'Salt beds', text: 'Many salt mines dig in the floor of a sea that dried up long ago.' }] },
    ],
    sources: [
      { title: 'Why is the ocean salty?', by: 'H. A. Swenson', url: 'https://doi.org/10.3133/70159082' },
      { title: 'Seawater Chemistry Through Phanerozoic Time', by: 'A. V. Turchyn, D. J. DePaolo', year: 2019, url: 'https://doi.org/10.1146/annurev-earth-082517-010305' },
      { title: 'Introduction to Oceanography, section 5.3: Salinity Patterns', by: 'P. Webb', url: 'https://rwu.pressbooks.pub/webboceanography/chapter/5-3-salinity-patterns/' },
    ],
  },
  {
    slug: 'how-did-bath-ducks-cross-the-ocean',
    q: 'How did 29,000 bath toys drift round the world?',
    path: ['ocean', 'storms', 'polymers'],
    answer: 'A container of plastic ducks, turtles, beavers and frogs fell off a ship in the Pacific in 1992. Wind and ocean currents carried them on. Many reached Alaska after ten months, others kept circling the North Pacific for years, and some probably drifted through the Arctic ice.',
    steps: [
      { title: 'Overboard', text: 'On 10 January 1992 a storm hit a cargo ship in the middle of the North Pacific. Twelve containers went over the side. One burst open and let out 28,800 floating bath toys. Each dot here stands for a hundred of them.', view: 'pacific', set: { mode: 'drift', place: 'pacific', months: 0, winds: false }, ease: 0.6, memos: [{ at: 'spill', title: 'The spot', text: 'Near the date line, about as far north as the south of France.' }] },
      { title: 'The wind sets the sea moving', text: 'The white cones show the usual winds. In this part of the world they blow from the west and drag the surface water along. The coasts and the spin of the Earth bend the flow into huge loops.', view: 'home', set: { winds: true, months: 4 }, ease: 8, hold: 13, memos: [{ at: 'westerly', title: 'West wind', text: 'It pushes the water, and also the part of the toy that sticks out.' }] },
      { title: 'Ten months to Alaska', text: 'In November 1992 a beachcomber near Sitka found the first ten toys. They had come about 4,000 kilometres, some 13 kilometres a day. Oceanographers had a computer model of the currents. Now they could test it.', view: 'sitka', set: { winds: false, months: 10 }, ease: 9, hold: 16, memos: [{ at: 'sitka', title: 'Sitka, Alaska', text: 'Hundreds more were picked up along this coast in the following months.' }] },
      { title: 'Two loops, two fates', text: 'The current splits at the American coast. Toys that turned north went round by Alaska and Siberia, one lap in about three years. Those that turned south ended in the quiet middle of the next loop, where drifting plastic collects.', view: 'pacific', set: { months: 40 }, ease: 9, hold: 17, memos: [{ at: 'patch', title: 'The quiet middle', text: 'Things drift in here, and few drift out.' }] },
      { title: 'Through the ice?', text: 'A few slip through the Bering Strait in the model. There they freeze into the ice, creep past the North Pole and come out in the Atlantic. The oceanographers expected this too, but a famous “find” in England turned out to be another duck.', view: 'arctic', set: { months: 128 }, ease: 9, hold: 18, memos: [{ at: 'ice', title: 'Slow going', text: 'Ice carries things only a few kilometres a day.' }] },
      { title: 'What the ducks taught us', text: 'For an experiment, scientists used to set out 500 or 1,000 drift bottles. Here they got 28,800 at one stroke. The toys showed how long a lap takes and where lost things end up. They also show that plastic at sea does not go away.', view: 'atlantic', hold: 13, memos: [{ at: 'duck', title: 'Eleven years on', text: 'The big duck and its line show the path of one toy in the model.' }] },
    ],
    sources: [
      { title: 'Tub toys orbit the Pacific subarctic gyre', by: 'C. C. Ebbesmeyer et al.', year: 2007, url: 'https://doi.org/10.1029/2007EO010001' },
      { title: 'Pacific toy spill fuels ocean current pathways research', by: 'C. C. Ebbesmeyer, W. J. Ingraham', year: 1994, url: 'https://doi.org/10.1029/94EO01056' },
      { title: 'The physical oceanography of the transport of floating marine debris', by: 'E. van Sebille et al.', year: 2020, url: 'https://doi.org/10.1088/1748-9326/ab6d7d' },
    ],
  },
];
