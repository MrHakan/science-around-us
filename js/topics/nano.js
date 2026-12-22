export default {
  id: 'nano',
  title: 'When things get very small',
  field: 'chemistry',
  simple: [
    'A nanometre is a millionth of a millimetre. A hair is about 80 000 nanometres wide.',
    'At this size a material gets new properties: gold turns red, and bumps too small to see make water roll away.',
    'Tiny things also travel far. Crumbs of plastic have reached the deep sea, the mountains and our own bodies.',
  ],
  sections: [
    {
      title: 'A different world, same stuff',
      body: [
        '<p>Cut a gold bar in half, and you have two pieces of gold. Yellow, shiny, heavy. Cut again and again, and nothing changes for a long time. But at a few dozen <span class="term" data-def="One millionth of a millimetre. About four atoms side by side.">nanometres</span>, something odd happens: the gold turns red.</p>',
        '<p>It is still gold, with the same atoms. What has changed is the size. In a large piece, the loose electrons of the metal can run anywhere. In a tiny ball they are locked in. Light makes them swing back and forth together, like water in a bathtub. For balls of 20 nanometres the best rhythm is that of green light. The green is swallowed, and what remains looks red.</p>',
        '<p>So the colour depends on the size. Balls of 60 nanometres are still red. Those of 80 to 90 look purple, and larger ones look blue.</p>',
      ].join(''),
    },
    {
      title: 'Everything is surface',
      body: [
        '<p>Every cut makes new surface. A gold cube of one centimetre has as much surface as a large stamp. Cut into cubes of ten nanometres, the same gold has 600 square metres, more than two tennis courts.</p>',
        '<p>Things react at their surface. So a powder of tiny grains reacts much faster than one lump. Cars use this: a few grams of metal, spread as <span class="term" data-def="Particles between about 1 and 100 nanometres in size.">nanoparticles</span>, clean the exhaust gas. The same effect is a danger too, for example when fine flour dust meets a spark.</p>',
      ].join(''),
    },
    {
      title: 'Bumps that keep a leaf clean',
      body: [
        '<p>Rain runs off a lotus leaf in round beads. Under a strong microscope you see why. The leaf is covered with small bumps, and each bump with fine hairs of wax. A drop rests on the tips, as a person rests on a bed of nails. Below it there is mostly air.</p>',
        '<p>Such a surface is called <span class="term" data-def="So water-repellent that drops stay almost round and roll off.">superhydrophobic</span>. The drop hardly holds on, and it starts to roll at a tilt of a few degrees. On the way it collects dust and spores, because these stick better to water than to wax tips. For the plant this is useful: a clean leaf catches more light, and fungi cannot settle.</p>',
      ].join(''),
    },
    {
      title: 'Small enough to go anywhere',
      body: [
        '<p>Plastic does not rot. Sun, waves and wear break it into smaller and smaller pieces. Bits under five millimetres are called <span class="term" data-def="Pieces of plastic smaller than five millimetres.">microplastics</span>. They come from tyres, clothes, paint and litter.</p>',
        '<p>Where they go depends on their size and weight. Heavy ones stay in the soil or sink. Light ones float until algae grow on them and drag them down. The smallest fly with the wind. Scientists have found them in every place where they have looked, also in blood. What they do to our health is still an open question.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1857 Michael Faraday made ruby-red liquids from gold and concluded that the metal must be in them as extremely fine particles. In 1908 Gustav Mie solved the equations of light for a small ball and could compute the colours. The lab uses his formula.</p>',
        '<p>In the 1970s the botanist Wilhelm Barthlott looked at thousands of leaves under an electron microscope. He noticed that some of them never had to be cleaned first. It took until 1997 before the explanation was published and accepted.</p>',
        '<p>Richard Thompson and his colleagues introduced the word “microplastics” in 2004. They had found fibres in sand from British beaches, and in plankton samples that had been kept since the 1960s.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“Tiny gold” uses Mie’s exact formula with measured values for gold in water. The atoms and electrons in the enlarged ball are not to scale: a real ball of 20 nanometres holds about 250 000 atoms. The colour is that of light shining through the glass. In light that bounces back, large balls look brownish.</p>',
        '<p>“Lotus leaf” uses the law of Cassie and Baxter for the edge angle. The bumps are drawn from microscope pictures, but fewer and simpler. Drops in the lab are about 4 millimetres wide and drawn larger.</p>',
        '<p>“Tiny plastic” takes the sinking speed from a law for sand grains in water. The shares in the bars show the principle. Nobody knows the true shares exactly, and the paths and times are greatly shortened.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'The red line of a pregnancy test or a rapid virus test is made of tiny gold balls.',
    'Powdered sugar dissolves faster than a sugar cube, because it has much more surface.',
    'Sunscreen can hold tiny grains of zinc oxide. They block ultraviolet light and are too small to look white.',
    'Drops roll off cabbage, tulips and nasturtium leaves for the same reason as on lotus.',
  ],
  misconception: {
    wrong: 'A gold particle has the colour of gold, however small it is.',
    right: 'Below about 100 nanometres the colour depends on the size. Balls of 20 nanometres look red, larger ones purple and blue.',
  },
  relation: {
    formula: '<i>A</i> ⁄ <i>V</i> = 6 ⁄ <i>d</i>',
    meaning: 'For a cube of side d (and also for a ball of diameter d) the surface divided by the volume is 6/d. Make things ten times smaller, and there is ten times as much surface for the same amount of material.',
  },
  tryThis: [
    'Move “Size of the gold balls” from 3 to 140. The beaker goes from red through purple to blue.',
    'Slide “Colour of the light” to 660 and then back to 520. Watch how far the blue electrons swing, and how strong the wave is behind the ball.',
    'Choose “Cut a cube” and raise the number of cuts. After 20 cuts the surface is larger than two tennis courts.',
    'In “Lotus leaf”, press “Put dust on the leaf” and then “Let it rain”. Do the same on “Smooth leaf” and compare.',
    'In “Tiny plastic”, choose “Polyethylene” and switch “Algae may grow on them” off. Now the crumbs stay at the surface.',
  ],
  predict: {
    question: 'You make the gold balls in the beaker larger, from 20 to 110 nanometres, with the same amount of gold. What happens to the colour?',
    options: ['It becomes golden yellow', 'It stays red but gets darker', 'It changes from red to blue'],
    answer: 2,
    check: 'Slide “Size of the gold balls” from 20 to 110 and watch the beaker.',
    explain: 'In a larger ball the electrons swing more slowly and take out yellow, orange and red light. What remains is blue. Only lumps far larger than that look yellow.',
  },
  quiz: [
    {
      q: 'A sugar cube and the same amount of powdered sugar go into two cups of tea. Which dissolves first, and why?',
      options: ['The cube, because it is heavier', 'The powder, because it has more surface', 'Both together, because the amount is equal'],
      answer: 1,
      why: 'Water can only reach the outside of each grain. The powder has hundreds of times more outside for the same amount of sugar.',
    },
    {
      q: 'You rub a lotus leaf between your fingers. Afterwards water sticks to it. What have you done?',
      options: ['Rubbed off the fine wax hairs', 'Warmed the leaf up', 'Added salt from your skin'],
      answer: 0,
      why: 'The wax hairs hold the drop up and keep air below it. Without them water touches the leaf everywhere. The plant can grow new ones.',
    },
    {
      q: 'Bottle caps are lighter than sea water. Why do crumbs of them still end up on the sea floor?',
      options: ['Salt water slowly dissolves them', 'Fish press them down', 'Algae grow on them and make them heavier'],
      answer: 2,
      why: 'A living film on the crumb adds weight until it is heavier than water. Then it sinks, sometimes in the droppings of small animals.',
    },
  ],
  sources: [
    { title: 'Syntheses of gold and silver dichroic nanoparticles; looking at the Lycurgus cup colors', by: 'F. Dekker et al.', year: 2020, url: 'https://doi.org/10.1515/cti-2019-0011' },
    { title: 'Mie theory and the dichroic effect for spherical gold nanoparticles: an experimental approach', by: 'E. G. Wrigglesworth, J. H. Johnston', year: 2021, url: 'https://doi.org/10.1039/d1na00148e' },
    { title: 'Superhydrophobicity in perfection: the outstanding properties of the lotus leaf', by: 'H.-J. Ensikat et al.', year: 2011, url: 'https://doi.org/10.3762/bjnano.2.19' },
    { title: 'A Review of Microplastics in Table Salt, Drinking Water, and Air: Direct Human Exposure', by: 'Q. Zhang et al.', year: 2020, url: 'https://doi.org/10.1021/acs.est.9b04535' },
  ],
};
