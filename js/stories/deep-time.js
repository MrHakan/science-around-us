export default [
  {
    slug: 'how-old-is-the-earth',
    q: 'How do we know how old the Earth is?',
    path: ['deep-time', 'nuclear', 'rocks'],
    answer: 'Certain crystals hold a clock. They take in uranium when they grow, and uranium turns into lead at a rate that nothing can change. Counting both kinds of atoms gives the age. The oldest crystals are 4.4 billion years old, meteorites 4.57 billion. The Earth formed at about the same time: 4.5 billion years ago.',
    steps: [
      { title: 'Rock keeps things in order', text: 'Sand and mud settle in layers, one on top of the other. So what lies deeper is older. Somebody is let down along this cliff, and every metre leads further into the past.', view: 'layers', set: { mode: 'layers', dig: 62 }, ease: 7, hold: 12, memos: [{ at: 'low', title: 'The oldest is at the bottom', text: 'This rock was already there when the first mud settled on it.' }] },
      { title: 'Each layer has its own animals', text: 'Trilobites lie deep down, ammonites higher, bones of dinosaurs higher still. All over the world the order is the same. But order is not age: a layer does not tell how many years ago it settled.', view: 'middle', set: { dig: 45 }, ease: 3, hold: 13, memos: [{ at: 'ammonite', title: 'Ammonite', text: 'Never found together with people.' }, { at: 'bones', title: 'Bone of a dinosaur', text: 'Never found above the dark clay.' }] },
      { title: 'A thin white line helps', text: 'Now and then a volcano covered everything with ash. In the ash are tiny crystals called zircon. They are as old as the eruption, and they carry a clock.', view: 'middle', set: { dig: 23 }, ease: 3, hold: 11, memos: [{ at: 'ash', title: 'Volcanic ash', text: 'The orange sparks are zircons. In reality you need a microscope.' }] },
      { title: 'The clock starts at zero', text: 'This is one zircon, hugely enlarged, still in the melt. As it grows, it builds uranium into its structure. Lead does not fit in and stays outside. So any lead that we find inside later must have been uranium.', view: 'zircon', set: { mode: 'zircon', sample: 'jack', leak: false, age: 0 }, ease: 0, act: 'melt', speed: 0.2, hold: 13, memos: [{ at: 'leadOut', title: 'Lead stays out', text: 'Orange atoms swim past.' }] },
      { title: 'Atom by atom', text: 'Again and again a uranium atom breaks up and in the end becomes lead. For half of the common kind this takes 4.47 billion years. Heat, pressure and time of day do not matter.', view: 'inside', set: { age: 4404 }, ease: 9, hold: 14, memos: [{ at: 'atoms', title: 'Uranium became lead', text: 'Count both kinds, and you know the age.' }] },
      { title: 'Two clocks watch each other', text: 'There are two kinds of uranium with different speeds, so each crystal holds two clocks. Here some lead has leaked out. Now the clocks disagree, and we know that we must not trust this crystal.', view: 'inside', set: { leak: true }, hold: 13, memos: [{ at: 'crystal', title: 'Damaged', text: 'One clock says 3.4, the other 4.0 billion years.' }] },
      { title: 'As old as the meteorites', text: 'The Earth melts its own oldest rocks again and again. Meteorites were never melted since the beginning. They all give nearly the same age, 4.57 billion years. The Earth grew together shortly after that.', view: 'zircon', set: { leak: false, sample: 'star', age: 4567 }, ease: 2, hold: 14, memos: [{ at: 'sampleAt', title: 'A stone from space', text: 'Left over from the time when the planets formed.' }] },
    ],
    sources: [
      { title: 'The Absolute Chronology and Thermal Processing of Solids in the Solar Protoplanetary Disk', by: 'J. N. Connelly et al.', year: 2012, url: 'https://doi.org/10.1126/science.1226919' },
      { title: 'Radiometric dating, geologic time, and the age of the Earth; a reply to “scientific” creationism', by: 'G. B. Dalrymple', year: 1986, url: 'https://doi.org/10.3133/ofr86110' },
      { title: 'Hadean age for a post-magma-ocean zircon confirmed by atom-probe tomography', by: 'J. W. Valley et al.', year: 2014, url: 'https://doi.org/10.1038/ngeo2075' },
      { title: 'Geologic Time: Age of the Earth', by: 'U.S. Geological Survey', url: 'https://pubs.usgs.gov/gip/geotime/age.html' },
    ],
  },
  {
    slug: 'what-if-earths-history-were-one-year',
    q: 'What if the Earth’s whole history were one year?',
    path: ['deep-time', 'evolution', 'scale'],
    answer: 'Then the Earth would form on 1 January and life would appear in March. Until November there would be hardly anything but microbes. Dinosaurs would live from 13 to 26 December, and people like us would arrive half an hour before midnight on the last day. The pyramids would be half a minute old.',
    steps: [
      { title: 'One day for 12.5 million years', text: 'We squeeze 4.57 billion years into one calendar. On 1 January the young Earth is a glowing ball. Four or five days later something as large as Mars hits it, and from the splash the Moon forms.', view: 'january', set: { mode: 'year', day: 6 }, ease: 3, hold: 13, memos: [{ at: 'fire', title: '1 January', text: 'No sea, no air to breathe, no solid ground.' }, { at: 'moonAt', title: '5 January', text: 'The Moon.' }] },
      { title: 'Life in March', text: 'At the end of March there are sure traces of life. Microbes in shallow water build stone cushions, layer upon layer. Some still grow today, in Australia.', view: 'spring', set: { day: 90 }, ease: 5, hold: 12, memos: [{ at: 'stro', title: 'Built by microbes', text: 'Each layer was once a living, slimy film.' }] },
      { title: 'Months of slime', text: 'Spring and summer pass, and nothing larger than a speck appears. But the microbes change the world. They give off oxygen. In late June it collects in the air and makes iron rust.', view: 'summer', set: { day: 236 }, ease: 7, hold: 14, memos: [{ at: 'rust', title: 'Oxygen, 23 June', text: 'Bands of red, rusty iron tell of that time.' }, { at: 'cell', title: 'Late August', text: 'Cells with a nucleus, like ours.' }] },
      { title: 'Animals in November', text: 'In early November ice covers nearly the whole Earth. Only after that, on 18 November, the sea is suddenly full of animals with shells, legs and eyes. Plants reach the land a week later.', view: 'november', set: { day: 330 }, ease: 6, hold: 14, memos: [{ at: 'ice', title: 'A ball of ice', text: 'It thawed, and froze again.' }, { at: 'animals', title: 'Trilobite, 18 November', text: 'You can find its relatives in many museums.' }] },
      { title: 'Dinosaurs for two weeks', text: 'December gets crowded. The first dinosaurs appear on the 13th. On the 26th an asteroid ends their time. Mammals take over, and it is still only the day after Christmas.', view: 'december', set: { day: 361 }, ease: 6, hold: 13, memos: [{ at: 'dino', title: '13 December', text: 'They were around for two weeks.' }, { at: 'crater', title: '26 December', text: 'The great impact.' }] },
      { title: 'The last day', text: 'Now only 31 December is left. At half past ten in the morning our forefathers begin to walk upright. The first stone tools come in the late afternoon. People like us turn up at 23:25.', view: 'last', set: { mode: 'last', left: 3.3 }, ease: 8, hold: 15, memos: [{ at: 'sapiens', title: '23:25', text: 'Half an hour before the year is over.' }] },
      { title: 'All of history in 80 seconds', text: 'Farming starts 80 seconds before midnight, the pyramids stand for 30 seconds. A long human life lasts half a second. Everything in your history book fits into the last minute and a half.', view: 'row', set: { left: -0.5 }, ease: 8, hold: 15, memos: [{ at: 'figure', title: 'Half a second ago', text: 'The first people on the Moon.' }] },
    ],
    sources: [
      { title: 'International Chronostratigraphic Chart', by: 'International Commission on Stratigraphy', url: 'https://stratigraphy.org/chart' },
      { title: 'Biology 2e, section 20.1: Organizing Life on Earth', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/20-1-organizing-life-on-earth' },
      { title: 'The rise of oxygen in Earth’s early ocean and atmosphere', by: 'T. W. Lyons, C. T. Reinhard, N. J. Planavsky', year: 2014, url: 'https://doi.org/10.1038/nature13068' },
      { title: 'New fossils from Jebel Irhoud, Morocco and the pan-African origin of Homo sapiens', by: 'J.-J. Hublin et al.', year: 2017, url: 'https://doi.org/10.1038/nature22336' },
    ],
  },
];
