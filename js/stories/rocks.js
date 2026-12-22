export default [
  {
    slug: 'how-does-a-fossil-form',
    q: 'How does a fossil form?',
    path: ['rocks', 'evolution', 'mixtures'],
    answer: 'An animal or plant dies and is quickly covered by mud or sand, before others can eat it or waves can break it. The soft parts usually rot. Shell or bone stays, and over a very long time new minerals fill or replace it. Later the rock rises, wears away, and the fossil comes to light.',
    steps: [
      { title: 'A warm sea, 150 million years ago', text: 'This animal is an ammonite, a relative of today’s squid. It lives in the last part of its coiled shell. The shell is hard and made of the same material as a snail’s. That is important, because hard parts have the best chance to become a fossil.', view: 'fossil', set: { mode: 'fossil', stage: 0, quick: true }, hold: 14, memos: [{ at: 'creature', title: 'Soft and hard', text: 'The pink arms are soft. The shell is hard.' }] },
      { title: 'It dies and sinks', text: 'One day the ammonite dies and comes to rest on the sea floor. Fish, crabs and bacteria find the soft parts within hours or days. Nearly always, this is the end of the story: everything is eaten, broken and dissolved. A fossil is a rare exception.', set: { stage: 1.15 }, hold: 14, memos: [{ at: 'shell', title: 'A meal for others', text: 'What is soft is gone after days or months.' }] },
      { title: 'Mud covers the shell', text: 'But here a river brings a lot of mud, or a storm stirs it up. It rains down on the empty shell and covers it. Under the mud there is little oxygen, and no animal or wave can reach the shell. It is safe.', set: { stage: 2.5 }, hold: 15, memos: [{ at: 'mud', title: 'A blanket of mud', text: 'Layer upon layer settles. The lowest is always the oldest.' }] },
      { title: 'What if no mud comes?', text: 'We play it again without the quick cover. The shell lies open on the sea floor. Waves roll it about, small animals bore into it, and sea water eats at it. It falls to pieces. Then there is nothing left that could become a fossil.', set: { quick: false, stage: 2.35 }, hold: 14, memos: [{ at: 'crumbs', title: 'Only crumbs', text: 'This happens to nearly every shell and every bone.' }] },
      { title: 'New crystals for old', text: 'Back to the buried shell. The mud above it is now rock, and water creeps through it. It dissolves the thin old tablets of the shell and leaves larger new crystals in their place. The shape stays, the material changes. In bones, minerals also fill the many tiny holes.', view: 'pores', set: { quick: true, stage: 3.6 }, hold: 16, memos: [{ at: 'hole', title: 'Gold: new crystals', text: 'White: what is left of the shell the animal built.' }] },
      { title: 'Back to the light', text: 'Movements inside the Earth lift the old sea floor up and turn it into land. Rain and frost take away one layer after the other. One day the edge of a stone shell looks out of a cliff. If nobody finds it, the rain will crumble the fossil as well.', view: 'fossil', set: { stage: 5 }, hold: 15, memos: [{ at: 'shell', title: '150 million years old', text: 'The shape of a real animal, now in stone.' }, { at: 'cliff', title: 'Once the sea floor', text: 'That is why sea shells turn up high in the mountains.' }] },
    ],
    sources: [
      { title: 'From pristine aragonite to blocky calcite: Exceptional preservation and diagenesis of cephalopod nacre in porous Cretaceous limestones', by: 'K. Janiszewska et al.', year: 2018, url: 'https://doi.org/10.1371/journal.pone.0208598' },
      { title: 'Soft-Bodied Fossils Are Not Simply Rotten Carcasses – Toward a Holistic Understanding of Exceptional Fossil Preservation', by: 'L. A. Parry et al.', year: 2017, url: 'https://doi.org/10.1002/bies.201700167' },
      { title: 'How Fossils Form', by: 'US National Park Service', url: 'https://www.nps.gov/subjects/fossils/how-fossils-form.htm' },
      { title: 'Ammonites', by: 'British Geological Survey', url: 'https://www.bgs.ac.uk/discovering-geology/fossils-and-geological-time/ammonites/' },
    ],
  },
  {
    slug: 'where-does-sand-come-from',
    q: 'Where does beach sand come from?',
    path: ['rocks', 'ocean', 'water-cycle'],
    answer: 'Most of it comes from mountains and hills. Frost, rain and roots break rock into grains, and rivers carry them to the sea. On the way the weak grains fall apart, and hard quartz is left. Near coral reefs, sand is made of broken coral and shells. Near volcanoes it can be black lava.',
    steps: [
      { title: 'Mountains fall to pieces', text: 'Granite is a mix of crystals that hold each other tight. Water gets into the finest cracks. It freezes and pushes them open, and it slowly eats at the crystals. One day the rock crumbles into its grains. This is where most sand is born.', view: 'sand', set: { mode: 'sand', source: 'mountain', km: 0 }, hold: 14, memos: [{ at: 'origin', title: 'Up here it starts', text: 'Frost, rain and roots loosen grain after grain.' }, { at: 'handful', title: 'Fresh from the rock', text: 'Pink feldspar, clear quartz and black mica, with sharp edges.' }] },
      { title: 'The river takes them along', text: 'Rain washes the grains into streams. The river rolls them over its bed and drops them on a bank. There they may lie for thousands of years, until the next big flood takes them further. The way to the sea is a journey with long breaks.', set: { km: 400 }, hold: 14, memos: [{ at: 'stream', title: 'Sand on its way', text: 'A flood moves more sand than many quiet months.' }] },
      { title: 'The tough ones are left', text: 'Resting in wet soil, feldspar slowly turns into soft clay. Mica splits into thin flakes. Only quartz hardly changes, because water can do little to it. So the longer the journey, the more of the sand is quartz. Most beaches far from volcanoes and reefs are full of it.', view: 'grains', set: { km: 2000 }, hold: 15, memos: [{ at: 'handful', title: 'Nearly all quartz', text: 'A thin coat of rust makes many of the grains yellowish.' }] },
      { title: 'The waves build the beach', text: 'At the coast the river slows down and drops its sand. The much finer mud floats on and settles far out in quiet water. Waves push the sand along the shore and up onto the beach. About a third of all ice-free coasts are sandy.', view: 'beach', hold: 14, memos: [{ at: 'waves', title: 'Always on the move', text: 'Storms pull sand out to sea, and calm waves bring it back.' }] },
      { title: 'White sand from a reef', text: 'Many tropical islands have no river and no granite. Their sand was once alive: bits of coral, shells and hard algae. Parrotfish bite off pieces of the reef to eat the algae on them. They grind the stone and drop it again as fine white sand.', view: 'beach', set: { source: 'reef' }, hold: 15, memos: [{ at: 'origin', title: 'A sand factory', text: 'A big parrotfish can make more than a hundred kilograms of sand in a year.' }] },
      { title: 'Black sand from a volcano', text: 'When glowing lava runs into the sea, it cools so fast that it shatters. Waves grind the pieces into black sand. So a pinch of sand tells you what lies behind the beach: old mountains, a living reef or a volcano.', view: 'sand', set: { source: 'lava' }, hold: 14, memos: [{ at: 'handful', title: 'Young and dark', text: 'Broken lava, with a few green crystals of olivine.' }] },
    ],
    sources: [
      { title: 'How does sand form?', by: 'NOAA National Ocean Service', url: 'https://oceanservice.noaa.gov/facts/sand.html' },
      { title: 'Chemical Weathering, First Cycle Quartz Sand, and its bearing on Quartz Arenite', by: 'A. Basu', year: 2020, url: 'https://doi.org/10.51710/jias.v37i2.161' },
      { title: 'Quantifying production rates and size fractions of parrotfish-derived sediment: A key functional role on Maldivian coral reefs', by: 'R. T. Yarlett et al.', year: 2021, url: 'https://doi.org/10.1002/ece3.8306' },
      { title: 'The State of the World’s Beaches', by: 'A. Luijendijk et al.', year: 2018, url: 'https://doi.org/10.1038/s41598-018-24630-6' },
    ],
  },
];
