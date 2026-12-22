export default [
  {
    slug: 'what-lives-in-a-handful-of-soil',
    q: 'What lives in a handful of soil?',
    path: ['soil', 'microbes', 'nutrient-cycles'],
    answer: 'More living things than there are people on Earth. A handful of good soil holds about a hundred billion bacteria, kilometres of fungal threads, thousands of tiny roundworms and hundreds of mites and springtails. Together they eat dead leaves and roots and turn them back into food for plants.',
    steps: [
      { title: 'Just some dirt?', text: 'Take a handful of earth from a meadow. You see dark crumbs, bits of root, a few small stones and perhaps a worm. Nearly everything that lives in it is too small to see.', view: 'hand', set: { mode: 'life', look: 'hand' }, ease: 0, memos: [{ at: 'crawler', title: 'A young earthworm', text: 'By far the largest animal here.' }, { at: 'palm', title: 'Dark crumbs', text: 'Sand, clay and rotten leaves, glued together by slime and threads.' }] },
      { title: 'One crumb, thirty times larger', text: 'Between the grains there are caves and small ponds. Animals of about a millimetre graze here. A handful holds some hundreds of them, and thousands of roundworms that swim in the films of water.', view: 'crumb', set: { look: 'crumb' }, hold: 14, memos: [{ at: 'springtail', title: 'Springtail', text: 'It eats fungi and jumps with a fork under its tail.' }, { at: 'nematode', title: 'Roundworm', text: 'Most kinds eat bacteria.' }] },
      { title: 'Threads that trade with plants', text: 'White threads run from crumb to crumb. They are the bodies of fungi. Some wrap round roots and bring the plant water and phosphorus from far away. The plant pays with sugar.', view: 'threads', hold: 14, memos: [{ at: 'thread', title: 'The meeting place', text: 'Most plants on Earth have such partners.' }, { at: 'threads', title: 'Fungal threads', text: 'About a hundred metres in a teaspoon.' }] },
      { title: 'On one grain of sand', text: 'Magnify a hundred times more. Now a single grain fills the picture, and bacteria sit on it in small groups, with a lot of empty space between them. A handful holds about ten times as many as there are people.', view: 'grain', set: { look: 'grain' }, hold: 14, memos: [{ at: 'microbe', title: 'Bacteria', text: 'A thousand in a row are one or two millimetres long.' }, { at: 'amoeba', title: 'A hunter', text: 'This amoeba flows around bacteria and digests them.' }] },
      { title: 'What they do for us', text: 'Leaves fall every autumn, but they do not pile up. Worms pull them down and chew them, and fungi and bacteria do the rest. What is left makes the topsoil dark and feeds the plants again.', view: 'top', set: { mode: 'profile', age: 10, months: 0 }, ease: 0, act: 'rot', hold: 15, memos: [{ at: 'litter', title: 'Two years of leaves', text: 'One by one they shrink and vanish.' }, { at: 'worm', title: 'Earthworm', text: 'Its tunnels let air and rain into the ground.' }] },
      { title: 'It takes thousands of years', text: 'Watch it start on bare rock. Rain, frost and roots break the stone; life adds the dark part. In a mild climate a layer as thick as your thumb takes a century or more. A storm can wash it away in a day.', view: 'home', act: 'grow', hold: 17, memos: [{ at: 'subsoil', title: 'Subsoil', text: 'Clay and rust, washed down by the rain.' }, { at: 'rock', title: 'Where it began', text: 'Rock that slowly falls apart.' }] },
    ],
    sources: [
      { title: 'Enumerating soil biodiversity', by: 'M. A. Anthony et al.', year: 2023, url: 'https://doi.org/10.1073/pnas.2304663120' },
      { title: 'Spatial Ecology of Bacteria at the Microscale in Soil', by: 'X. Raynaud, N. Nunan', year: 2014, url: 'https://doi.org/10.1371/journal.pone.0087217' },
      { title: 'Soil nematode abundance and functional group composition at a global scale', by: 'J. van den Hoogen et al.', year: 2019, url: 'https://doi.org/10.1038/s41586-019-1418-6' },
      { title: 'Biology 2e, section 31.2: The Soil', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/31-2-the-soil' },
    ],
  },
  {
    slug: 'why-do-hillsides-slide-after-rain',
    q: 'Why do hillsides slide after heavy rain?',
    path: ['soil', 'friction', 'rivers'],
    answer: 'The soil on a slope is held by friction: its grains are pressed together by the weight above. Heavy rain fills the pores between them. The water then carries part of the weight and pushes the grains apart, so the friction gets weaker, while the soil gets heavier. When the pull is stronger than the grip, the slope slides.',
    steps: [
      { title: 'A steep hill in dry weather', text: 'Two metres of soil lie on a slope of solid rock. The slope is as steep as a staircase, and it has looked the same for a hundred years. A house stands at its foot.', view: 'slope', set: { mode: 'slope', tilt: 34, wet: 10, deep: 2, roots: true }, ease: 0, memos: [{ at: 'home', title: 'A house with a view', text: 'And with many tonnes of earth above it.' }] },
      { title: 'Pull against grip', text: 'Look at one slice. Its weight pulls it down along the slope: the red arrow. Friction on the rock and the roots of the trees can hold it: the green arrow. As long as green is longer than red, nothing moves.', view: 'forces', hold: 14, memos: [{ at: 'slice', title: 'One slice', text: 'Engineers divide grip by pull. Above 1, the slope holds.' }] },
      { title: 'Rain fills the pores', text: 'It rains for days. Water soaks in and collects above the rock. It fills the gaps between the grains and carries part of the load. The grains press on each other less, so there is less friction.', view: 'pores', set: { wet: 52 }, ease: 6, hold: 16, memos: [{ at: 'grains', title: 'Losing touch', text: 'The orange spots show how hard the grains press on each other.' }] },
      { title: 'The slope gives way', text: 'Now the pull wins. A sheet of soil breaks loose and rushes down, with the trees on it. Once it moves it is hard to stop, because sliding soil grips less than soil at rest.', view: 'slope', set: { wet: 85 }, ease: 3, hold: 14, memos: [{ at: 'scar', title: 'The scar', text: 'Bare ground where the soil was.' }, { at: 'home', title: 'Hit', text: 'Slides like this can be faster than a car in town.' }] },
      { title: 'The same hill without trees', text: 'The trees have been cut, and it rains again. This time the soil slides when less than a fifth of its pores are full. Roots had sewn the soil together and tied it to the ground.', set: { roots: false }, ease: 0, act: 'rain', hold: 15, memos: [{ at: 'wood', title: 'Only stumps', text: 'Dead roots rot, and after some years they hold nothing.' }] },
      { title: 'Steepness decides', text: 'A gentler hill with the same soil, no trees and every pore full of water. It holds. Most slopes in the world are safe like this. Cracks, leaning trees and new springs are warnings that one is not.', set: { tilt: 18, wet: 100 }, ease: 0, hold: 13, memos: [{ at: 'slice', title: 'Less pull', text: 'On a flatter slope most of the weight presses into the ground.' }] },
    ],
    sources: [
      { title: 'Finite-hillslope analysis of landslides triggered by excess pore water pressure: the roles of atmospheric pressure and rainfall infiltration during typhoons', by: 'L. Pelascini et al.', year: 2022, url: 'https://nhess.copernicus.org/articles/22/3125/2022/' },
      { title: 'Landslide triggering by rain infiltration', by: 'R. M. Iverson', year: 2000, url: 'https://doi.org/10.1029/2000WR900090' },
      { title: 'The variability of root cohesion as an influence on shallow landslide susceptibility in the Oregon Coast Range', by: 'K. M. Schmidt et al.', year: 2001, url: 'https://doi.org/10.1139/t01-031' },
      { title: 'The Landslide Handbook: A Guide to Understanding Landslides', by: 'L. M. Highland, P. Bobrowsky (US Geological Survey)', year: 2008, url: 'https://doi.org/10.3133/cir1325' },
    ],
  },
];
