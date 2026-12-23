export default {
  id: 'deep-time',
  title: 'Deep time: the story of the Earth',
  field: 'earth',
  simple: [
    'The Earth is about four and a half billion years old. No one can imagine such a time without a trick.',
    'Rock layers show what came first. Radioactive atoms in tiny crystals show how many years ago it was.',
    'For most of that time only microbes lived here. Animals are young, and people came at the very last moment.',
  ],
  sections: [
    {
      title: 'A year instead of billions',
      body: [
        '<p>4.57 billion is too large a number to feel anything. So squeeze the whole history of the Earth into one calendar year. Then one day stands for 12.5 million years, and one second for 145 years.</p>',
        '<p>The Earth forms on 1 January. At the end of March there are traces of <span class="term" data-def="Living things so small that you need a microscope to see them, such as bacteria.">microbes</span>. They have the planet almost to themselves for more than seven months. Oxygen collects in the air in late June. Animals with shells and legs appear on 18 November, dinosaurs on 13 December. On 26 December their time is over.</p>',
        '<p>People like us arrive at 23:25 on New Year’s Eve. The pyramids are built half a minute before midnight. A human life lasts about half a second.</p>',
      ].join(''),
    },
    {
      title: 'Layers: what came first',
      body: [
        '<p>In quarries and cliffs you can see that rock lies in layers. Mud, sand and shells sank to the ground and were pressed into stone. The lowest layer settled first, so it is the oldest, as long as no later folding has turned the pile over.</p>',
        '<p>Many layers hold <span class="term" data-def="Remains or traces of living things from the distant past, mostly turned to stone.">fossils</span>. Their order is the same everywhere: trilobites below, then fish, then ferns and coal, then dinosaurs, and people only at the very top. With them you can match layers from different continents. But this tells only the order, not the number of years.</p>',
      ].join(''),
    },
    {
      title: 'Atoms: how many years ago',
      body: [
        '<p>For numbers we need a clock. Some atoms are <span class="term" data-def="Able to change into another kind of atom by itself, giving off radiation.">radioactive</span>: they turn into other atoms by themselves. When one single atom does this is pure chance. But for a large crowd the rate is always the same. After one <span class="term" data-def="The time after which half of a crowd of radioactive atoms has changed.">half-life</span>, half of them have changed. For the common kind of uranium that takes 4.47 billion years. In the end it becomes lead.</p>',
        '<p>The best clock is a crystal called zircon. While it grows, it takes in uranium but keeps lead out. All the lead inside today was uranium once. Count both, and you know the age. Volcanic ash is full of zircons, so a layer of ash between two others gives them a date.</p>',
      ].join(''),
    },
    {
      title: 'How old is the Earth itself?',
      body: [
        '<p>The Earth keeps melting and remaking its own rock. So its first crust is gone. The oldest rocks with a widely accepted date are 4.03 billion years old. Some in Quebec may be 4.16 billion years old, but that is still debated. Single zircons from Australia are 4.4 billion years old. The Earth must be older than that.</p>',
        '<p>Help comes from space. Meteorites are left over from the time when the planets formed, and most were never melted again. Their oldest grains formed 4.567 billion years ago, wherever they are found. The Earth came together in the tens of millions of years after that.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1785 James Hutton told scientists in Edinburgh that the Earth must be immensely old. The printed paper of 1788 found “no vestige of a beginning”. In the same year he saw a clear proof at Siccar Point in Scotland, where flat layers rest on older, upright ones. In the 19th century William Thomson, Lord Kelvin, worked out from the heat of the Earth that it could hardly be older than some tens of millions of years. He did not know about radioactivity, and he thought that the mantle does not move.</p>',
        '<p>From 1905 Ernest Rutherford and Bertram Boltwood used radioactive decay as a clock. In 1956 Clair Patterson measured lead in meteorites and found 4.55 billion years, very close to today’s value. To do this he had to build a laboratory without dust. That is how he noticed how much lead from petrol was in the air, and he fought for years to have it banned.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “One year” each event has its day, but many of these dates are uncertain. Some researchers see traces of life in even older rocks, which would move it to February. The cell nucleus may be some hundred million years older or younger. The Moon may have formed up to two weeks later on this calendar. Whether our forefathers walked upright seven million years ago is disputed, and some researchers doubt the date of the oldest stone tools. Only a few of countless events are shown, and the models are not to scale with each other.</p>',
        '<p>In “A clock in a crystal” 340 atoms stand for billions. In reality only about one atom in ten thousand is uranium, and it passes through a chain of other atoms before it becomes lead. The crystal is shown many hundred times larger than it is, its atoms many million times. In meteorites other grains than zircon are measured, with the same clock. When lead leaks out, real crystals lose it at some moment in their history, not evenly.</p>',
        '<p>In “Layers of rock” a cliff with all these layers is made up. Such complete piles are very rare, and in most places large parts are missing.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A limestone wall or window sill often shows shells: animals from a sea that dried up millions of years ago.',
    'Coal and natural gas are sunlight that plants and plankton caught hundreds of millions of years ago. We burn it in a few minutes.',
    'A pile of newspapers works like rock: the lowest one is the oldest.',
    'The atoms in your body are older than the Earth. They have only been borrowed again and again.',
  ],
  misconception: {
    wrong: 'Early people lived at the same time as the dinosaurs.',
    right: 'The last large dinosaurs died 66 million years ago, the first people like us lived 0.3 million years ago. On the calendar more than five days lie between them.',
  },
  relation: {
    formula: '<i>t</i> = ln(1 + <i>D</i>⁄<i>P</i>) ⁄ <i>λ</i>',
    meaning: 'The age t follows from the number of daughter atoms D (lead), the number of parent atoms P (uranium) and the decay constant λ. For uranium-238, λ is 1.55 × 10⁻¹⁰ per year.',
  },
  tryThis: [
    'Press “Let the year run” and watch how long nothing seems to happen before November.',
    'Move “Day of the year” to the end of March, of June and of November and read what is new.',
    'Choose “The last day” and press “Let the last day run”. See how late people arrive.',
    'Choose “A clock in a crystal”, press “A new crystal” and wait. Then switch on “It lost some lead” and compare the two clocks.',
    'Choose “Layers of rock” and move “Way down the cliff”. Watch where the age jumps although the depth hardly changes.',
  ],
  predict: {
    question: 'The history of the Earth is one year long. When do the first dinosaurs appear?',
    options: [
      'In early spring',
      'In the middle of summer',
      'In the middle of December',
    ],
    answer: 2,
    check: 'Press “Let the year run” and stop when the dinosaur appears, or look for it on the calendar.',
    explain: 'They appear on 13 December and are gone on the 26th. What seems endlessly long ago to us is, for the Earth, quite recent.',
  },
  quiz: [
    {
      q: 'In a cliff with undisturbed layers you find a trilobite in one layer and an ammonite in the layer above it. What can you say for certain?',
      options: [
        'The trilobite lived earlier than the ammonite',
        'Both lived at the same time',
        'The trilobite is exactly 500 million years old',
      ],
      answer: 0,
      why: 'The lower layer settled first, so its animals lived first. For a number of years you need a clock, for example zircons in volcanic ash.',
    },
    {
      q: 'Why do we use meteorites to find the age of the Earth?',
      options: [
        'They broke off from the Earth long ago',
        'They were hardly changed since the planets formed',
        'They contain more uranium than any rock on Earth',
      ],
      answer: 1,
      why: 'The Earth has melted and remade its oldest rocks. Many meteorites have stayed as they were in the beginning, so they still show the starting time of the Solar System.',
    },
    {
      q: 'A crystal holds as many lead atoms from uranium-238 as it holds uranium-238 atoms. How old is it?',
      options: [
        'Twice the half-life',
        'Half of the half-life',
        'Exactly one half-life',
      ],
      answer: 2,
      why: 'Equal numbers mean that half of the uranium has turned into lead. That is what one half-life means: here 4.47 billion years.',
    },
  ],
  sources: [
    { title: 'Radiometric dating, geologic time, and the age of the Earth; a reply to “scientific” creationism', by: 'G. B. Dalrymple', year: 1986, url: 'https://doi.org/10.3133/ofr86110' },
    { title: 'Astronomy 2e, section 7.3: Dating Planetary Surfaces', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/7-3-dating-planetary-surfaces' },
    { title: 'International Chronostratigraphic Chart', by: 'International Commission on Stratigraphy', url: 'https://stratigraphy.org/chart' },
    { title: 'Evidence for Hadean mafic intrusions in the Nuvvuagittuq Greenstone Belt, Canada', by: 'C. Sole et al.', year: 2025, url: 'https://doi.org/10.1126/science.ads8461' },
    { title: 'Geologic Time: Age of the Earth', by: 'U.S. Geological Survey', url: 'https://pubs.usgs.gov/gip/geotime/age.html' },
  ],
};
