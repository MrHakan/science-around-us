export default {
  id: 'magnetism',
  title: 'Magnets and magnetic fields',
  field: 'physics',
  simple: [
    'Every magnet has a north pole and a south pole; opposite poles pull together while matching poles push apart.',
    'A magnet surrounds itself with an invisible magnetic field created by moving electric charges and spinning electrons.',
    'Earth acts like a giant magnet whose field guides compasses and shields us from particles from the Sun.',
  ],
  sections: [
    {
      title: 'Poles always come in pairs',
      body: [
        '<p>Hold two fridge magnets close and you feel them snap together or shove apart through empty air. Every magnet has two ends, called its <span class="term" data-def="One of the two ends of a magnet — north or south — where its magnetic pull is strongest.">poles</span>: a north pole and a south pole. Opposite poles attract each other, while two north poles or two south poles repel.</p>',
        '<p>Snap a bar magnet cleanly in half and you do not end up with a lone north pole. Instead, you get two smaller magnets, each with its own north and south pole. As far as we know, magnetic poles always come in pairs.</p>',
      ].join(''),
    },
    {
      title: 'The invisible field around a magnet',
      body: [
        '<p>A magnet pushes or pulls another magnet without touching it because it fills the space around it with a <span class="term" data-def="The invisible region around a magnet or electric current where magnetic forces act on compasses and other magnets.">magnetic field</span>. Sprinkle iron filings near a bar magnet and they line up in curved loops showing the field’s shape.</p>',
        '<p>Scientists draw those loops as field lines pointing out of the north pole and curving back into the south pole. Where the lines pack tightly near the poles, the field is strong. Where they spread wide apart, the field is weak. A tiny compass needle lines up straight along the field line at its spot.</p>',
      ].join(''),
    },
    {
      title: 'Where magnetism comes from',
      body: [
        '<p>All magnetism comes from moving electric charges. Send an electric current through a coil of wire and the coil behaves like a bar magnet — an <span class="term" data-def="A magnet made by passing electric current through a coil of wire; its field switches off when the current stops.">electromagnet</span>. Turn up the current and the field grows stronger. Reverse the current and the north and south poles swap places.</p>',
        '<p>Permanent magnets work by a tiny version of the same idea. Electrons inside atoms behave like microscopic spinning magnets. In most materials their directions cancel out, but in iron, nickel and cobalt whole neighbourhoods of atoms can line up together and stay locked in step.</p>',
        '<p>Magnetic fields vary hugely in strength. Earth’s field at the ground is gentle, about 25 to 65 microteslas. A fridge magnet is roughly a hundred times stronger at about 5 milliteslas, while a hospital MRI scanner reaches 1.5 to 3 teslas — tens of thousands of times stronger than Earth’s field.</p>',
      ].join(''),
    },
    {
      title: 'Earth is a giant magnet',
      body: [
        '<p>A compass needle swings to point north because Earth itself generates a vast magnetic field. Deep underground, swirling currents of molten iron in Earth’s outer core act like a giant natural electromagnet, a process called the <span class="term" data-def="The motion of molten iron in Earth\'s outer core that generates our planet\'s magnetic field.">geodynamo</span>.</p>',
        '<p>Opposite poles attract, so the north end of your compass needle points toward the Arctic because the magnetic pole up there is actually a magnetic south pole. The magnetic pole in the north wanders by tens of kilometres each year, and over millions of years the whole field has flipped completely many times, leaving magnetic stripes frozen into seafloor rock.</p>',
        '<p>High above us, this field turns aside most of the stream of charged particles from the Sun. Some of the stream’s energy still gets in. It drives electrons down along the field lines. Where they hit the air, they light up auroras, in a ring around each magnetic pole.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People used lodestones — naturally magnetised iron ore — for navigation about a thousand years ago. In 1600, William Gilbert argued that Earth itself is a giant magnet, explaining why compass needles dip downward near the poles.</p>',
        '<p>The link to electricity arrived in 1820, when Hans Christian Ørsted noticed an electric current in a wire deflecting a nearby compass needle during a lecture. Soon after, André-Marie Ampère showed that coils carrying current attract and repel like bar magnets, and Michael Faraday introduced the picture of magnetic field lines filling space.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>On the table, each magnet or coil is modelled as a pair of poles. The lines inside the metal are not drawn, and the Earth’s own weak field is made even weaker, so that you can see the pattern of the magnet far out. The coil stands for about 160 turns of wire without iron. In a coil as short as this one, an iron core would make the field several times stronger.</p>',
        '<p>“Compass on the Earth” uses a perfect magnet, tilted by nine degrees, as measured for the year 2025. The real field is lumpier, so a real compass can differ from the lab by ten degrees or more in some places. The compass and the swirls in the iron are drawn far too large.</p>',
        '<p>In “Fridge and can”, the magnetic patches in the steel are drawn many thousands of times too large. Their pull is estimated for a common dark fridge magnet; a neodymium magnet pulls much harder.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A hiking compass aligns with Earth’s magnetic field to show direction even in thick fog.',
    'Scrapyard cranes lift heavy steel cars with huge electromagnets that drop the load the moment the current switches off.',
    'Doorbell chimes, loudspeakers and electric motors all use coils that turn magnetic when a current flows, and so make something move.',
    'Hospital MRI scanners use powerful superconducting electromagnets to image soft tissues inside the body without X-rays.',
  ],
  misconception: {
    wrong: 'A compass needle points toward Earth’s Arctic north because like magnetic poles attract each other.',
    right: 'Opposite poles attract. The north end of a compass needle points toward the Arctic because Earth’s northern magnetic pole is magnetically a south pole.',
  },
  relation: {
    formula: '<i>B</i> = <i>μ</i><sub>0</sub><i>I</i> / (2<i>π</i><i>r</i>)',
    meaning: 'At distance r from a long straight wire carrying electric current I, the magnetic field strength B is proportional to the current and falls off with distance. μ₀ is the magnetic constant (4π × 10⁻⁷ T·m/A).',
  },
  tryThis: [
    'Drag the big compass around the bar magnet and watch its red tip follow the loop from N back to S.',
    'Move “Magnet angle”. Every needle on the table swings round to follow the field.',
    'Choose “Two magnets” and press “Flip the poles” to change between pushing and pulling.',
    'Choose “Electromagnet” and slide “Current in the coil” through zero to minus: the field vanishes at 0 A, then the poles swap.',
    'Choose “Fridge and can”, bring the magnets close, and find out how many sheets of paper the magnet can hold.',
  ],
  predict: {
    question: 'You drag a compass right up to the blue S end of the bar magnet. Which end of the needle will point at the magnet?',
    options: [
      'The red north tip',
      'The grey south tail',
      'Neither: a compass always points north',
    ],
    answer: 0,
    check: 'Drag the big compass next to the blue S end and see which end of the needle faces it.',
    explain: 'The red north tip points at the south pole, because opposite poles attract. Real compasses work the same way: the magnetic pole near the Arctic is a magnetic south pole, so it pulls the north tip.',
  },
  quiz: [
    {
      q: 'You snap a bar magnet cleanly in half. What do you end up with?',
      options: [
        'One north piece and one south piece',
        'Two smaller magnets, each with N and S',
        'Two plain pieces of metal with no pull',
      ],
      answer: 1,
      why: 'Magnetic poles always come in pairs. Each half becomes a complete smaller magnet with its own north and south pole, so you never get a lone north pole.',
    },
    {
      q: 'A scrapyard crane lifts a car with an electromagnet. Why does the car drop when the operator switches it off?',
      options: [
        'With no current, the magnetic field disappears',
        'The switch swaps the poles and pushes the car off',
        'The car becomes a magnet and repels the crane',
      ],
      answer: 0,
      why: 'An electromagnet’s field comes from the current in its coil. Stop the current and the field vanishes. Swapping the poles would not help, because plain steel is pulled toward either pole.',
    },
    {
      q: 'A hiker’s compass points north almost anywhere on Earth. What makes Earth’s magnetic field?',
      options: [
        'A giant bar of magnetised iron at the centre',
        'Magnetic rocks buried near the North Pole',
        'Swirling molten iron deep in Earth’s outer core',
      ],
      answer: 2,
      why: 'Swirling molten iron in the outer core acts like a giant natural electromagnet, called the geodynamo. Because that molten iron keeps moving, the magnetic poles wander, the northern one by tens of kilometres each year.',
    },
  ],
  sources: [
    { title: 'University Physics Volume 2, section 11.2: Magnetic Fields and Lines', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/11-2-magnetic-fields-and-lines' },
    { title: 'University Physics Volume 2, section 12.7: Magnetism in Matter', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-2/pages/12-7-magnetism-in-matter' },
    { title: 'British Geological Survey — Earth’s magnetic field', url: 'https://geomag.bgs.ac.uk/education/earthmag.html' },
    { title: 'NOAA NCEI — Wandering of the Geomagnetic Poles', url: 'https://www.ncei.noaa.gov/products/wandering-geomagnetic-poles' },
    { title: 'NOAA SWPC — Aurora Tutorial', url: 'https://www.swpc.noaa.gov/content/aurora-tutorial' },
  ],
};
