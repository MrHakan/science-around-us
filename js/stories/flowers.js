export default [
  {
    slug: 'why-do-flowers-need-bees',
    q: 'Why do so many flowers need bees?',
    path: ['flowers', 'ecosystems', 'evolution'],
    answer: 'A flower makes seeds only when pollen from a flower of its kind reaches its sticky tip. Many plants refuse their own pollen, and they cannot walk to a partner. Bees carry it, dusted in their fur, while they collect food. Grasses and many trees use wind instead.',
    steps: [
      { title: 'A meeting place', text: 'We cut a flower in half. Around the outside stand stamens, which make yellow pollen. In the middle stands the pistil, with egg cells deep inside. Pollen and egg are only a few centimetres apart, but many plants will not accept their own pollen.', view: 'home', set: { mode: 'flower', after: 0, grains: 0 }, memos: [{ at: 'anther', title: 'Pollen', text: 'Each grain will bring two sperm cells to an egg.' }, { at: 'ovule', title: 'Egg cells', text: 'Each can become one seed.' }] },
      { title: 'A guest brings some', text: 'A bee comes for sugar water and pollen to eat. Its hair is full of grains from the last flower. Some of them stick to the tip of the pistil. The flower’s colour and scent are advertising for exactly this visit.', view: 'tip', act: 'land', hold: 9, memos: [{ at: 'stigma', title: 'Glue', text: 'The tip is sticky and wet. Here the grains wake up.' }] },
      { title: 'A tube grows down', text: 'Now each grain grows a thin tube, right through the pistil, towards an egg cell. Two sperm cells (blue) travel in it. The grey grains are the flower’s own: their tubes are stopped halfway.', view: 'home', set: { after: 1.3 }, ease: 7, hold: 14, memos: [{ at: 'tube', title: 'The tip of a tube', text: 'It can grow several millimetres in an hour. The plant guides it with chemical signals.' }] },
      { title: 'From flower to fruit', text: 'Where a tube arrives, a seed forms. The petals have done their job and wither. The wall around the seeds swells: that is the fruit. No pollen, no seeds, and usually no apple, cherry or pumpkin.', view: 'fruit', set: { after: 30 }, ease: 9, hold: 16, memos: [{ at: 'fruit', title: 'A fruit is a packed ovary', text: 'It feeds animals, so that they carry the seeds away.' }] },
      { title: 'A strawberry tells on its visitors', text: 'A strawberry only swells around pips that were fertilised. Left alone, the flower manages about half of them. The rest stays small, pale and hard, and the berry grows crooked.', view: 'berry', set: { mode: 'berry', visits: 0 }, memos: [{ at: 'lonely', title: 'No pollen came here', text: 'So this side did not swell.' }] },
      { title: 'After fifteen visits', text: 'Bees walk all over the flower and reach nearly every pip. In a field trial, berries visited by bees were about 11 % heavier than those pollinated by wind alone, kept longer and were worth 39 % more. Three quarters of our most important crops gain from animals like these.', view: 'berry', set: { visits: 15 }, ease: 6, hold: 15, memos: [{ at: 'bees', title: 'Round and red', text: 'Nine out of ten pips are fertilised.' }, { at: 'flowerAt', title: 'The dome of pistils', text: 'Here 150, in nature roughly 80 to 500. Each needs its own grain of pollen.' }] },
    ],
    sources: [
      { title: 'Bee pollination improves crop quality, shelf life and commercial value', by: 'B. K. Klatt et al.', year: 2014, url: 'https://doi.org/10.1098/rspb.2013.2440' },
      { title: 'Components of Pollination of Commercial Strawberries in Michigan', by: 'L. J. Connor, E. C. Martin', year: 1973, url: 'https://doi.org/10.21273/hortsci.8.4.304' },
      { title: 'Importance of pollinators in changing landscapes for world crops', by: 'A.-M. Klein et al.', year: 2007, url: 'https://doi.org/10.1098/rspb.2006.3721' },
      { title: 'Biology 2e, section 32.2: Pollination and Fertilization', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization' },
      { title: 'Novelties of the flowering plant pollen tube underlie diversification of a key life history stage', by: 'J. H. Williams', year: 2008, url: 'https://doi.org/10.1073/pnas.0800036105' },
    ],
  },
  {
    slug: 'how-does-a-seed-know-when-to-sprout',
    q: 'How does a seed know when to sprout?',
    path: ['flowers', 'plants', 'hormones'],
    answer: 'A seed adds up signals. A hormone called ABA holds it back until enough cold weeks have broken it down. Then it needs water and warmth. When a second hormone, GA, wins, the seed opens its food store and pushes out a root.',
    steps: [
      { title: 'Alive, but on hold', text: 'Inside a hard coat lies a tiny plant with a packed lunch. A dry seed holds only about a tenth of its weight as water, and it uses almost no energy. In this state it can wait for years.', view: 'inside', set: { mode: 'seed', winter: 0, wet: 5, warmth: 18, day: 0 }, memos: [{ at: 'store', title: 'The packed lunch', text: 'Starch, fat and protein. It is the same stuff that makes beans, rice and nuts good food.' }] },
      { title: 'Rain in autumn', text: 'Now the soil is wet and still warm. The seed soaks up water and swells. And yet nothing happens. A plant that sprouted in October would freeze in January.', view: 'seed', set: { wet: 60, day: 12 }, ease: 5, hold: 13, memos: [{ at: 'brakeAt', title: 'The brake is on', text: 'The hormone ABA (red) outweighs everything else.' }] },
      { title: 'Winter releases the brake', text: 'Weeks of cold, damp soil slowly break the brake down. That is how the seed knows that winter has passed. Gardeners copy this: they keep some seeds in the fridge for two or three months.', set: { day: 0, winter: 12, warmth: 3 }, ease: 6, hold: 14, memos: [{ at: 'brakeAt', title: 'The scales tip', text: 'Little ABA is left. Now the other signals count.' }] },
      { title: 'Spring: it starts counting', text: 'The soil warms up. Every warm, damp day counts, and more so the warmer and wetter it is. When the sum is full, the hormone GA (green) wins and the food store is broken down into sugar.', view: 'inside', set: { warmth: 18, day: 5.2 }, ease: 6, hold: 14, memos: [{ at: 'store', title: 'Unpacking', text: 'Enzymes cut starch into sugar (yellow), which flows to the young plant.' }] },
      { title: 'Root first, then the shoot', text: 'The root breaks through the coat and heads down for water. Only then does the shoot rise, bent like a hook to protect its tip. Until its leaves open, the plant lives on its lunch.', view: 'soil', set: { day: 14 }, ease: 8, hold: 15, memos: [{ at: 'root', title: 'Down first', text: 'Without water everything else would be useless.' }, { at: 'shoot', title: 'Up second', text: 'It must reach the light before the store is empty.' }] },
      { title: 'Never all at once', text: 'Brothers and sisters from one plant do not agree on the date. With less winter, some stay asleep until next year. If a late frost kills the early ones, the late ones are still there.', set: { winter: 5, day: 16 }, ease: 3, hold: 13, memos: [{ at: 'late', title: 'Still waiting', text: 'A reserve. Some seeds have sprouted after more than a thousand years.' }] },
    ],
    sources: [
      { title: 'Regulation of Seed Germination and Abiotic Stresses by Gibberellins and Abscisic Acid', by: 'B. Vishal, P. P. Kumar', year: 2018, url: 'https://doi.org/10.3389/fpls.2018.00838' },
      { title: 'Seed Dormancy and Germination', by: 'L. Bentsink, M. Koornneef', year: 2008, url: 'https://doi.org/10.1199/tab.0119' },
      { title: 'Germination, Genetics, and Growth of an Ancient Date Seed', by: 'S. Sallon et al.', year: 2008, url: 'https://doi.org/10.1126/science.1153600' },
    ],
  },
];
