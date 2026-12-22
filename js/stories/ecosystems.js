export default [
  {
    slug: 'why-are-there-so-few-lions',
    q: 'Why are there so few lions?',
    path: ['ecosystems', 'energy', 'cell-energy'],
    answer: 'Because a lion lives on what is left over at the end of the food chain. Grass stores energy from the Sun. Only about a tenth of it ends up in the bodies of the grazers, and only a tenth of that in lions. So it takes hundreds of grazers and a huge piece of land to feed one lion.',
    steps: [
      { title: 'Find the lion', text: 'Ten square kilometres of African savanna. In good lion country, about 500 wildebeest and zebras can graze here. And how many lions? Only one. There is not enough food for more.', view: 'home', set: { mode: 'plain', land: 10, rain: 800 }, hold: 12, memos: [{ at: 'oneLion', title: 'Here it is', text: 'It eats large animals only, and it needs about 20 of them in a year.' }] },
      { title: 'It all begins with grass', text: 'To see why, we count the energy. Grass catches sunlight and stores a small part of it. Let these 1,000 cubes be everything the grass can store in one year.', view: 'grass', set: { mode: 'energy', share: 10 }, memos: [{ at: 'stack', title: '1,000 cubes', text: 'All the animals of the plain live on these, the lions too.' }] },
      { title: 'A tenth is left', text: 'Now a wildebeest eats the grass. It burns most of the energy to walk, to breathe and to stay warm. Another part leaves it as dung. Only about 100 cubes end up in its body.', view: 'eat', hold: 13, memos: [{ at: 'lost', title: 'Gone for good', text: 'Red cubes: energy that no hunter can ever eat.' }, { at: 'gnuStack', title: '100 cubes', text: 'This much is stored in muscles and fat.' }] },
      { title: 'And a tenth of that', text: 'The lion eats the wildebeest, and the same thing happens again. It hunts, digests and keeps warm. Of the 1,000 cubes in the grass, only about 10 have become lion.', view: 'top', hold: 12, memos: [{ at: 'lionStack', title: '10 cubes', text: 'So there can be only very little lion on a lot of grass.' }] },
      { title: 'Who eats lions?', text: 'Nobody does. An animal that lived on lions would get a single cube. It would have to search an area as large as a small country to find enough of them. So here the food chain ends.', view: 'top', hold: 12, memos: [{ at: 'single', title: 'One cube', text: 'Too little to live on. Most food chains have only four or five steps.' }] },
      { title: 'More land, more lions', text: 'Twice the land can feed two lions. With only half of it, there would be none. This is why large hunters need large reserves, and why they are the first to vanish when we take their land.', view: 'home', set: { mode: 'plain', land: 20 }, ease: 4, hold: 13, memos: [{ at: 'oneLion', title: 'One of two', text: 'And around them, about 1,000 grazers.' }] },
    ],
    sources: [
      { title: 'The predator-prey power law: Biomass scaling across terrestrial and aquatic biomes', by: 'I. A. Hatton et al.', year: 2015, url: 'https://doi.org/10.1126/science.aac6284' },
      { title: 'A Common Rule for the Scaling of Carnivore Density', by: 'C. Carbone, J. L. Gittleman', year: 2002, url: 'https://doi.org/10.1126/science.1067994' },
      { title: 'Consistent predator-prey biomass scaling in complex food webs', by: 'D. M. Perkins et al.', year: 2022, url: 'https://doi.org/10.1038/s41467-022-32578-5' },
      { title: 'Biology 2e, section 46.2: Energy Flow through Ecosystems', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/46-2-energy-flow-through-ecosystems' },
    ],
  },
  {
    slug: 'what-happens-when-a-predator-disappears',
    q: 'What happens when a predator disappears?',
    path: ['ecosystems', 'evolution', 'plants'],
    answer: 'Its prey multiplies, and then whatever the prey eats can vanish. When sea otters were gone from the coasts of the North Pacific, sea urchins spread and ate whole forests of kelp. Fish and many other animals lost their home. Where the otters came back, the forest grew again.',
    steps: [
      { title: 'A forest under water', text: 'Off the west coast of North America grow forests of kelp, a giant seaweed. They reach from the sea floor to the surface. Fish hide in them, and crabs, snails and seals find food here.', view: 'kelp', set: { mode: 'kelp' }, act: 'again', memos: [{ at: 'stalk', title: 'Kelp', text: 'It is not a plant but a brown alga. It holds on to the rock and can grow half a metre in a day.' }] },
      { title: 'A small hunter', text: 'Sea otters live here too. They have no thick layer of fat, so they must eat a lot to stay warm: about a quarter of their weight every day. They love sea urchins.', view: 'surface', memos: [{ at: 'otter', title: 'Dinner on its belly', text: 'It opens urchins with its paws and teeth. For hard snails and clams some otters use a stone.' }] },
      { title: 'The otters are gone', text: 'People hunted sea otters for their fur, until fewer than about two thousand were left in the whole ocean. On many coasts there were none. Now nobody ate the urchins any more, and they multiplied.', view: 'kelp', set: { otters: false }, ease: 1, hold: 11, speed: 0.55, memos: [{ at: 'urchin', title: 'More every year', text: 'Urchins can live for decades. The otters were what kept them few.' }] },
      { title: 'The forest falls', text: 'Hungry urchins creep over the sea floor in crowds. They gnaw through the stalks right at the bottom. A stalk that is cut off drifts away, even if it is thirty metres long.', view: 'floor', hold: 13, speed: 0.55, memos: [{ at: 'gnaw', title: 'Attacked at the foot', text: 'One bite in the wrong place, and the whole kelp is lost.' }] },
      { title: 'Only bare rock', text: 'After some years hardly any kelp is left, about a twelfth of what there was. The fish are gone as well. This can stay so for decades, because urchins survive long times of hunger.', view: 'kelp', hold: 14, speed: 1.5, memos: [{ at: 'bare', title: 'An urchin desert', text: 'Nobody touched the kelp. Only the hunter was taken away.' }] },
      { title: 'The otters return', text: 'In 1911 the hunt was banned, and otters spread again. Where they settled, they ate the urchins, and the kelp came back. A species on which so much depends is called a keystone species.', set: { otters: true }, ease: 1, hold: 16, speed: 1.6, memos: [{ at: 'stalk', title: 'The forest is back', text: 'On land, wolves and big cats can protect young trees in a similar way.' }] },
    ],
    sources: [
      { title: 'Do trophic cascades affect the storage and flux of atmospheric carbon? An analysis of sea otters and kelp forests', by: 'C. C. Wilmers et al.', year: 2012, url: 'https://doi.org/10.1890/110176' },
      { title: 'Killer Whale Predation on Sea Otters Linking Oceanic and Nearshore Ecosystems', by: 'J. A. Estes et al.', year: 1998, url: 'https://doi.org/10.1126/science.282.5388.473' },
      { title: 'Sea urchin barrens as alternative stable states of collapsed kelp ecosystems', by: 'K. Filbee-Dexter, R. E. Scheibling', year: 2014, url: 'https://doi.org/10.3354/meps10573' },
      { title: 'Future Directions in Sea Otter Research and Management', by: 'R. W. Davis et al.', year: 2019, url: 'https://doi.org/10.3389/fmars.2018.00510' },
      { title: 'Ecological drivers of variation in tool-use frequency across sea otter populations', by: 'J. A. Fujii et al.', year: 2015, url: 'https://doi.org/10.1093/beheco/aru220' },
    ],
  },
];
