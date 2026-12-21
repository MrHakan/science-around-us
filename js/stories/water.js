export default [
  {
    slug: 'why-does-ice-float',
    q: 'Why does ice float on water?',
    path: ['water', 'bonding', 'pressure-buoyancy'],
    answer: 'When water freezes, its molecules move apart. Each one takes a fixed place with four neighbours at arm’s length, and hollow channels stay open between them. The same water now needs about nine percent more room, so ice is lighter than the water around it and floats.',
    steps: [
      { title: 'A twelfth looks out', text: 'An ice cube swims in a glass. Eleven twelfths of it are under the surface and one twelfth is above. So the ice must be a little lighter than the same amount of water. Why?', view: 'glass', set: { mode: 'ice', temp: 4 }, memos: [{ at: 'above', title: 'Above the water', text: 'Icebergs show just as small a part of themselves.' }] },
      { title: 'Liquid water is a crowd', text: 'Here are 160 water molecules, enlarged some twenty million times. They cling to each other by weak links between a white hydrogen and a red oxygen. These hydrogen bonds snap and form again within trillionths of a second, so molecules slip into every gap.', view: 'molecules', hold: 14, memos: [{ at: 'link', title: 'A hydrogen bond', text: 'Blue lines mark the links of this moment.' }] },
      { title: 'Freezing gives each a place', text: 'Now the box cools to ten degrees below zero. The links hold for longer, and one molecule after another locks into the growing crystal. Watch the lid: the same 160 molecules push it up.', set: { temp: -10 }, hold: 16, memos: [{ at: 'lid', title: 'Nine percent higher', text: 'The red line shows where the lid stood before.' }] },
      { title: 'Look through the channels', text: 'From this side the crystal shows its plan: rings of six molecules, stacked into empty tunnels. Each molecule holds exactly four others. Nobody can slip into the hollow, because all links are taken.', view: 'tunnels', hold: 13, memos: [{ at: 'ring', title: 'Empty', text: 'This wasted space is what makes ice light.' }] },
      { title: 'Lakes freeze from the top', text: 'Water is heaviest at 4 °C. In a cold spell the surface cools, sinks and is replaced, until the whole lake has reached 4 °C. After that, colder water stays on top and freezes there. The ice then shields the rest.', view: 'lake', set: { mode: 'lake', air: -10, heavy: false }, act: 'again', hold: 20, memos: [{ at: 'sheet', title: 'Ice', text: 'It grows slower the thicker it gets.' }, { at: 'deep', title: '4 °C all winter', text: 'Fish stay down here.' }] },
      { title: 'If ice sank', text: 'Most substances are heavier as a solid: a lump of candle wax sinks in melted wax. If ice did that, it would pile up from the bottom, and the open surface would go on losing heat. A lake could freeze solid.', set: { heavy: true }, act: 'again', hold: 24, memos: [{ at: 'sheet', title: 'Ice from below', text: 'Little room is left for the fish, and summer warmth would hardly reach it.' }] },
    ],
    sources: [
      { title: 'Water’s Hydrogen Bond Strength', by: 'M. F. Chaplin', year: 2007, url: 'https://arxiv.org/abs/0706.1355' },
      { title: 'Structure and hydrogen bonding at the limits of liquid water stability', by: 'F. S. Cipcigan et al.', year: 2018, url: 'https://doi.org/10.1038/s41598-017-18975-7' },
      { title: 'The under-ice microbiome of seasonally frozen lakes', by: 'S. Bertilsson et al.', year: 2013, url: 'https://doi.org/10.4319/lo.2013.58.6.1998' },
    ],
  },
  {
    slug: 'why-do-pipes-burst-in-winter',
    q: 'Why do pipes burst in winter?',
    path: ['water', 'materials', 'phase-changes'],
    answer: 'Ice needs more room than water. But it is not the ice that splits the pipe. A plug of ice shuts the pipe, and as it grows it squeezes the water trapped between it and the closed tap. The pressure climbs until the pipe tears at a weak spot.',
    steps: [
      { title: 'A pipe through a cold corner', text: 'This copper pipe runs through an unheated crawl space into the kitchen. It is cut open so you can see the water. The tap is closed for the night, so the water stands still. Outside, it is getting frosty.', view: 'pipe', set: { mode: 'pipe', cold: 3, drip: false }, act: 'again', memos: [{ at: 'tap', title: 'Closed tap', text: 'No water moves, so it has time to cool.' }] },
      { title: 'Ice grows inwards', text: 'The water next to the cold metal freezes first. A white ring of ice gets thicker and leaves a narrower channel, until it closes. Up to here no harm is done: water can still give way towards the street.', view: 'plug', set: { cold: -2 }, hold: 13, memos: [{ at: 'plug', title: 'A ring, then a plug', text: 'Each litre of water makes 1.09 litres of ice.' }] },
      { title: 'A trap has closed', text: 'Now the plug is tight and keeps growing along the pipe. On the kitchen side the water is now shut in between ice and tap. Water can hardly be squeezed, so every bit of new ice drives its pressure up.', hold: 16, memos: [{ at: 'trapped', title: 'Trapped water', text: 'It pushes against the pipe on all sides.' }] },
      { title: 'It tears where there is no ice', text: 'The night gets colder and the pressure passes 300 bar, as much as three kilometres down in the sea. The copper gives way at its weakest spot. That is often in a warm room, well away from the ice.', view: 'split', set: { cold: -8 }, act: 'burst', hold: 12, memos: [{ at: 'slit', title: 'The tear', text: 'Only a little water escapes for now. The ice still blocks the way.' }] },
      { title: 'The flood comes with the thaw', text: 'When it gets milder, the plug melts and water from the street rushes through. That is why many people find the damage only after the frost is over.', view: 'pipe', set: { cold: 8 }, act: 'burst', hold: 12, memos: [{ at: 'slit', title: 'Now it pours', text: 'Knowing where the main valve is saves the kitchen.' }] },
      { title: 'A dripping tap helps', text: 'The same frost again, but this time the tap drips. Ice still forms and may block the pipe. The trapped water has a way out, though, and the pressure stays low. Wrapping pipes and heating the room is better still.', set: { drip: true, cold: -8 }, act: 'again', hold: 15, memos: [{ at: 'gauge', title: 'No pressure builds up', text: 'The needle hardly moves.' }] },
    ],
    sources: [
      { title: 'An Investigation into Freezing and Bursting Water Pipes in Residential Construction', by: 'J. R. Gordon', year: 1996, url: 'https://www.ideals.illinois.edu/handle/2142/54757' },
      { title: 'Freezing water at constant volume and under confinement', by: 'M. J. Powell-Palm et al.', year: 2020, url: 'https://doi.org/10.1038/s42005-020-0303-9' },
      { title: 'Testing Analysis of Freezing Phenomenon in Conventional Carbon Steel Pipes', by: 'M. Rezvani Rad et al.', year: 2018, url: 'https://doi.org/10.25071/10315/35356' },
    ],
  },
  {
    slug: 'why-does-salt-melt-ice-on-roads',
    q: 'Why does salt melt ice on roads?',
    path: ['water', 'mixtures', 'phase-changes'],
    answer: 'Water molecules leave the surface of ice all the time, and others freeze back on. Salt gets in the way of those coming back, so more leave than return and the ice melts. The salty water that forms stays liquid below zero, down to about −21 °C.',
    steps: [
      { title: 'A road at minus five', text: 'A thin sheet of ice covers the asphalt. It is one millimetre thick and drawn much thicker here. At −5 °C it will not melt by itself. Tyres find almost no grip.', view: 'road', set: { mode: 'road', frost: -5, salt: 0 }, act: 'again', memos: [{ at: 'icy', title: 'Ice', text: 'Its surface carries a film of water only a few molecules thick.' }] },
      { title: 'A busy border', text: 'Look closely at that surface. Molecules shake loose from the ice, and others from the film click into place. On bare ice both happen equally often. Nothing seems to change, yet the border never rests.', view: 'film', hold: 14, memos: [{ at: 'leave', title: 'Equal traffic', text: 'Red arrow: shaken free. Blue arrow: caught again.' }] },
      { title: 'Salt takes up places', text: 'Now salt dissolves in the film and splits into charged particles. They do not fit into the ice, but they crowd its border and hold on to water molecules. Fewer molecules return, while just as many leave. The ice shrinks.', set: { salt: 40 }, hold: 15, memos: [{ at: 'ion', title: 'A salt particle', text: 'Water molecules gather around it instead of joining the ice.' }] },
      { title: 'A little goes a long way', text: 'On the road each grain eats a hole and spreads as brine. At −5 °C one gram of salt can melt up to 12 grams of ice. Then the brine is so diluted that returning and leaving are equal again.', view: 'road', hold: 13, memos: [{ at: 'melted', title: 'Brine', text: 'Liquid, although it is as cold as the ice.' }] },
      { title: 'Too cold for salt', text: 'The colder it is, the stronger the brine must be, and at −21 °C water cannot hold enough salt. Below that the grains lie on the ice and nothing happens. Then roads need grit or other salts.', view: 'grains', set: { frost: -22 }, act: 'again', hold: 12, memos: [{ at: 'grain', title: 'Dry salt', text: 'It gives the tyres a little grip, no more.' }] },
      { title: 'Where the salt goes', text: 'The brine runs off into soil, streams and lakes, where it harms small water animals, and it makes cars rust. Many towns therefore spread less, or spray brine before the ice forms, which stops it from sticking.', view: 'road', set: { frost: -5 }, memos: [{ at: 'melted', title: 'Next stop: the stream', text: 'Salt does not break down. It can only be diluted.' }] },
    ],
    sources: [
      { title: 'Chemistry 2e, section 11.4: Colligative Properties', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/11-4-colligative-properties' },
      { title: 'Molecular dynamics simulation of ice growth from supercooled pure water and from salt solution', by: 'M. A. Carignano et al.', year: 2006, url: 'https://doi.org/10.3189/172756406781811646' },
      { title: 'The ecosystem implications of road salt as a pollutant of freshwaters', by: 'H. A. Dugan, S. E. Arnott', year: 2022, url: 'https://doi.org/10.1002/wat2.1629' },
    ],
  },
];
