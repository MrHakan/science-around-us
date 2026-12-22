export default [
  {
    slug: 'why-is-tiny-gold-red',
    q: 'Why does gold turn red when it is tiny?',
    path: ['nano', 'light-color', 'periodic-table'],
    answer: 'In a ball of gold only 20 nanometres wide, light makes all the loose electrons swing back and forth together. They swing best with green light and swallow it. White light without its green looks red. Larger balls take out other colours and look purple or blue.',
    steps: [
      { title: 'All of this is gold', text: 'The bars are solid gold, and yellow. In the flasks, equally much gold is spread through water as tiny balls. The size of the balls is written above. Nothing else was changed.', view: 'row', set: { mode: 'gold', dia: 20, nm: 520 }, memos: [{ at: 'flask', title: 'Red gold', text: 'Balls 20 nanometres wide: four thousand of them span a hair.' }] },
      { title: 'Electrons that swing together', text: 'Here is one ball. The gold atoms stay in place, but their loose electrons, blue, belong to the whole ball. The push of a light wave shoves them up and down, nearly 600 million million times a second.', view: 'ball', speed: 0.8, memos: [{ at: 'swing', title: 'Loose electrons', text: 'They are what makes gold a metal.' }, { at: 'wave', title: 'Green light comes in', text: 'Behind the ball, hardly any of it is left.' }] },
      { title: 'Try red light', text: 'A swing goes high only if you push in its own rhythm. Red light has a slower rhythm that does not suit these electrons. They barely move, and the red light passes.', set: { nm: 660 }, memos: [{ at: 'wave', title: 'Red gets through', text: 'The wave is as strong behind the ball as before.' }] },
      { title: 'White minus green is red', text: 'Daylight holds all colours. The balls take out most of the green and some of the blue. What reaches your eye is mostly red. The chart shows how much of each colour is lost.', view: 'home', set: { nm: 520 }, memos: [{ at: 'small', title: 'What is left over', text: 'This red is computed from measured values of gold.' }] },
      { title: 'Make the balls larger', text: 'In a larger ball the electrons need more time to cross, so their rhythm is slower. Now yellow and orange light is taken out, and the water turns purple, then blue.', set: { dia: 110, nm: 580 }, ease: 6, hold: 13, memos: [{ at: 'small', text: 'The same amount of gold, and a different colour.' }] },
      { title: 'An old trick with a new use', text: 'Glassmakers have coloured precious red glass with a little gold since the 1600s, without knowing why it works. Today many quick tests use it: the red line that you see is made of gold balls.', view: 'row', set: { dia: 20, nm: 520 }, memos: [{ at: 'flask', text: 'The red of a rapid test line and of ruby glass.' }] },
    ],
    sources: [
      { title: 'Syntheses of gold and silver dichroic nanoparticles; looking at the Lycurgus cup colors', by: 'F. Dekker et al.', year: 2020, url: 'https://doi.org/10.1515/cti-2019-0011' },
      { title: 'Methods of Gold and Silver Nanoparticles Preparation', by: 'P. Slepička et al.', year: 2019, url: 'https://doi.org/10.3390/ma13010001' },
    ],
  },
  {
    slug: 'why-is-a-lotus-leaf-always-clean',
    q: 'Why is a lotus leaf always clean?',
    path: ['nano', 'surface-tension', 'plants'],
    answer: 'The leaf is covered with tiny bumps, and the bumps with wax hairs. Raindrops rest on their tips, with air below, and stay round like balls. They roll off at the slightest tilt and take the dirt along, because dirt sticks better to water than to the wax tips.',
    steps: [
      { title: 'Rain on a lotus leaf', text: 'Lotus grows in muddy ponds, and yet its leaves are spotless. Look at the drops: they do not spread out. They sit on the leaf like glass beads.', view: 'drops', set: { mode: 'leaf', leafKind: 'lotus', slope: 0 }, act: ['again', 'dust'], memos: [{ at: 'drop', title: 'Almost a ball', text: 'Its edge meets the leaf at 164 degrees.' }] },
      { title: 'What lies under the drop', text: 'Five thousand times larger, the leaf is a field of bumps. Each bump is the top of one cell, covered with fine hairs of wax. The water touches only the tips. Between them there is air.', view: 'bumps', hold: 12, memos: [{ at: 'air', title: 'Mostly air', text: 'The drop touches only about 6 percent of the leaf.' }] },
      { title: 'Tilt the leaf a little', text: 'A few degrees are enough. The drops roll like marbles and pick up the brown dust on their way. Dirt clings to water better than to the tips of the wax.', view: 'leaf', set: { slope: 12 }, act: 'rain', hold: 12, memos: [{ at: 'dirt', title: 'Dirt gets a lift', text: 'It turns with the drop and leaves with it.' }] },
      { title: 'The same wax, but smooth', text: 'Now a leaf with wax and no bumps. The drops are flatter and hold on. If they move at all, they slide over the dirt and leave it behind. The bumps make the difference.', view: 'drops', set: { leafKind: 'flat', slope: 12 }, act: ['again', 'dust'], hold: 12, memos: [{ at: 'drop', title: 'Stuck', text: 'This drop needs a slope more than ten times as steep.' }, { at: 'dirt', text: 'The dust stays.' }] },
      { title: 'Soap spoils it', text: 'Soap makes water creep into the gaps and push out the air. Then even a lotus leaf gets wet. Rubbing the wax off with a finger does the same, until the plant has made new wax.', view: 'bumps', set: { leafKind: 'soap' }, hold: 12, memos: [{ at: 'air', title: 'No more air', text: 'Water now fills the valleys between the bumps.' }] },
      { title: 'Copied from the plant', text: 'Paint for house walls, sprays for shoes and coated glass copy this trick with tiny bumps of silica. They work well when new. Unlike a leaf, they cannot repair themselves when they are rubbed.', view: 'leaf', set: { leafKind: 'lotus', slope: 14 }, act: ['again', 'rain'], hold: 12, memos: [{ at: 'drop', text: 'Every drop clears a path of its own.' }] },
    ],
    sources: [
      { title: 'Superhydrophobicity in perfection: the outstanding properties of the lotus leaf', by: 'H.-J. Ensikat et al.', year: 2011, url: 'https://doi.org/10.3762/bjnano.2.19' },
      { title: 'When and how self-cleaning of superhydrophobic surfaces works', by: 'F. Geyer et al.', year: 2020, url: 'https://doi.org/10.1126/sciadv.aaw9727' },
      { title: 'The Barthlott effect', by: 'L. Vonna', year: 2023, url: 'https://doi.org/10.1017/qpb.2023.15' },
    ],
  },
  {
    slug: 'where-do-microplastics-end-up',
    q: 'Where do tiny bits of plastic end up?',
    path: ['nano', 'polymers', 'ocean'],
    answer: 'Nearly everywhere. Most tyre dust stays in the soil beside roads. Fibres from clothes travel down rivers into the sea, where most plastic sinks to the bottom sooner or later. Wind carries the smallest bits onto mountains. They have been found in drinking water, in air and in people.',
    steps: [
      { title: 'It starts at home', text: 'A polyester jacket sheds threads in the wash. Many are caught in the sewage plant, and some slip through into the river. They are drawn thousands of times too large here.', view: 'town', set: { mode: 'land', stuff: 'pet', bit: 0.05, slime: true }, act: 'again', memos: [{ at: 'laundry', title: 'Threads from clothes', text: 'Hundreds of thousands in one wash.' }] },
      { title: 'Down the river, down to the bottom', text: 'Polyester is heavier than sea water. A thread as thin as a hair needs months to sink through four kilometres of water, but it gets there. The floor of the sea collects what falls.', view: 'sea', speed: 1.4, hold: 14, memos: [{ at: 'floor', title: 'End of the journey', text: 'Mud from the deep sea is full of such fibres.' }] },
      { title: 'And plastic that floats?', text: 'Bags and bottle caps are lighter than water. Crumbs of them drift at the surface. Then algae settle on them, they turn green and heavy, and slowly they go down as well.', set: { stuff: 'pe', bit: 0.5 }, act: 'again', speed: 1.6, hold: 15, memos: [{ at: 'surface', title: 'Floating for now', text: 'Most of the plastic that ever reached the sea is no longer up here.' }] },
      { title: 'Dust from the road', text: 'Every car tyre loses a kilogram or more in its life. The black crumbs are among the largest sources of tiny plastic. Most stay in the soil beside the road, and rain washes the rest into the river.', view: 'town', set: { stuff: 'tyre', bit: 0.05 }, act: 'again', speed: 1.3, hold: 13, memos: [{ at: 'road', title: 'Tyre dust', text: 'Rubber in tyres is partly made from oil, like plastic.' }] },
      { title: 'Up into the mountains', text: 'The smallest bits are light enough for the wind. Breaking waves throw them into the air as well. Researchers have found them in fresh snow in the Alps and in the Arctic.', view: 'land', set: { stuff: 'pet', bit: 0.01 }, act: 'again', speed: 2.2, hold: 15, memos: [{ at: 'snow', title: 'Snow', text: 'Bits too small to see fall with the flakes.' }] },
      { title: 'And in us', text: 'We eat, drink and breathe them. They have been found in blood and in many organs. What that does to our health is not yet known: studies have begun, and the methods for counting such small bits are still being improved.', view: 'sea', set: { bit: 0.2 }, act: 'again', speed: 1.4, memos: [{ at: 'fishes', title: 'Mistaken for food', text: 'Fish and mussels swallow them too.' }] },
    ],
    sources: [
      { title: 'A Review of Microplastics in Table Salt, Drinking Water, and Air: Direct Human Exposure', by: 'Q. Zhang et al.', year: 2020, url: 'https://doi.org/10.1021/acs.est.9b04535' },
      { title: 'Release of synthetic microplastic plastic fibres from domestic washing machines: Effects of fabric type and washing conditions', by: 'I. E. Napper, R. C. Thompson', year: 2016, url: 'https://doi.org/10.1016/j.marpolbul.2016.09.025' },
      { title: 'Examination of the ocean as a source for atmospheric microplastics', by: 'S. Allen et al.', year: 2020, url: 'https://doi.org/10.1371/journal.pone.0232746' },
      { title: 'White and wonderful? Microplastics prevail in snow from the Alps to the Arctic', by: 'M. Bergmann et al.', year: 2019, url: 'https://doi.org/10.1126/sciadv.aax1157' },
    ],
  },
];
