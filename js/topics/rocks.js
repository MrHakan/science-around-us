export default {
  id: 'rocks',
  title: 'Rocks and the rock cycle',
  field: 'earth',
  simple: [
    'Rocks are mixtures of natural crystals. They form in three ways: from melted rock, from layers of grains, or by being squeezed and heated.',
    'Over millions of years rocks are broken down, carried away, buried, changed and melted, then made into new rock.',
    'You see it in beach sand, muddy rivers, granite kitchen tops, slate roofs and fossils in cliffs.',
  ],
  sections: [
    {
      title: 'What rocks are made of',
      body: [
        '<p>Pick up a piece of granite and look closely. You will see grains of different colours, locked together like a jigsaw. Each grain is a crystal of a <span class="term" data-def="A natural solid with a fixed chemical make-up, usually built as a crystal, such as quartz or calcite.">mineral</span>. Rocks are mixtures of minerals.</p>',
        '<p>A few minerals make up most rocks. Quartz is hard and glassy, and it makes up much of the sand on beaches. Feldspar is often white or pink. Calcite is softer; sea creatures use it to build their shells.</p>',
        '<p>Soil is not a rock, but it starts from one. It is broken-down rock mixed with the remains of plants and animals, plus water and air.</p>',
      ].join(''),
    },
    {
      title: 'Three ways to make a rock',
      body: [
        '<p><span class="term" data-def="Rock that formed when melted rock cooled and turned solid.">Igneous</span> rock forms when melted rock cools. Deep underground it cools slowly, so the crystals grow big, as in granite. Lava at the surface cools fast, so the crystals stay tiny, as in dark basalt.</p>',
        '<p><span class="term" data-def="Rock made of grains, shells or other bits that settled in layers and were pressed and cemented together.">Sedimentary</span> rock forms from layers of grains that settle, often under water. Buried under more layers, they are pressed and cemented together. Sand becomes sandstone, mud becomes shale and shells become limestone. This is where fossils are found.</p>',
        '<p><span class="term" data-def="Rock that was changed by heat and pressure deep underground, without melting.">Metamorphic</span> rock is rock that was changed by heat and pressure without melting. Limestone becomes marble. Shale becomes slate, which splits into thin sheets.</p>',
      ].join(''),
    },
    {
      title: 'The rock cycle',
      body: [
        '<p>Rocks seem to last forever, but they change all the time, very slowly. Rain, frost, plant roots and air crack rocks and wear them down. This is called <span class="term" data-def="The slow breaking down of rock by rain, frost, plants, air and living things.">weathering</span>. Rivers, wind and ice then carry the pieces away.</p>',
        '<p>The pieces settle in layers and are buried, and the layers turn into new rock. The slow movement of the giant plates that make up Earth’s surface can push rocks deep down. There heat and pressure change them, or melt them. Later, the same movements lift rocks up again as mountains.</p>',
        '<p>This endless loop is the rock cycle. One trip round it takes millions to hundreds of millions of years.</p>',
      ].join(''),
    },
    {
      title: 'Why grains sort themselves into layers',
      body: [
        '<p>Shake a jar of soil and water, then put it down. Big grains sink quickly and small grains sink slowly, so the soil sorts itself. Gravel lands first, then sand, then silt. The finest clay can keep the water cloudy for hours or even days.</p>',
        '<p>Size matters a lot. A sand grain a fifth of a millimetre wide sinks about 2 centimetres every second. A clay speck a hundred times smaller sinks thousands of times slower.</p>',
        '<p>Rivers sort grains in the same way. Where a river slows down, it drops its sand first. The fine mud travels on, which is why river mouths and the sea near them are often muddy.</p>',
      ].join(''),
    },
    {
      title: 'The maths of settling', deeper: true,
      body: [
        '<p>For small grains, the sinking speed follows Stokes’ law: <i>v</i> = (<i>ρ</i><sub>grain</sub> − <i>ρ</i><sub>water</sub>) <i>g</i> <i>d</i>² / 18<i>μ</i>, where <i>d</i> is the grain size and <i>μ</i> the viscosity (stickiness) of water. Speed grows with the square of the size: a grain twice as wide sinks four times as fast.</p>',
        '<p>For quartz in water at 20 °C this gives about 0.35 mm/s for 0.02 mm silt and about 0.004 mm/s for 0.002 mm clay, which needs about 9 hours to sink 12 cm. For grains bigger than fine sand, the water swirls behind them and the drag grows faster, so they sink slower than Stokes’ law says. The lab uses a formula for natural grains (Ferguson and Church, 2004) that matches Stokes’ law for small grains: 0.2 mm sand sinks about 2 cm/s.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1788 the Scottish geologist James Hutton argued that the rocks we see were made by slow, everyday processes — erosion, settling, burial and heat — repeated over immense times. Of Earth’s history he wrote that he found “no vestige of a beginning, no prospect of an end”.</p>',
        '<p>In 1851 George Gabriel Stokes worked out how fast a small sphere sinks through a sticky liquid. Geologists still use his result to sort grains by size in the lab.</p>',
        '<p>The rock cycle runs on two engines: Earth’s inner heat, which moves the plates, and the water cycle, driven by the Sun. The Moon has no moving plates, no air and no liquid water, so its rock cycle has almost stopped.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><b>Rock cycle.</b> The lab shows one simple trip in about 200 million years. Real rocks take short cuts, turn back or stay where they are for billions of years. Most never melt again. Pure quartz and pure marble melt only at far higher temperatures; they are taken up by magma from the rock around them. The plates that push the rock down and lift it up are not shown.</p>',
        '<p><b>Fossil.</b> The shell is drawn much too big beside the person, and the time scale is not even: each part of the slider stands for a far longer time than the one before. The share of new crystals is made up. Fossils form in several other ways too. A shell can dissolve completely and leave a hollow print, wood can be soaked with silica, and insects can be trapped in resin.</p>',
        '<p><b>Beach sand.</b> The curves for quartz, feldspar and mica are a plain rule of thumb, not measurements. Real sand depends on the rock it came from, the climate and the time it rested in soils, more than on the distance alone. Quartz grains lose their edges only very slowly in water. Wind in deserts rounds them faster, and many round grains have been through the rock cycle more than once.</p>',
        '<p><b>Settling jar.</b> The jar treats every grain as quartz in still water, and grains do not bump into each other. Real clay is made of flat flakes that can clump together and sink faster, or stay floating for weeks. Plant remains in soil float. The grains are drawn far bigger than life, and the soil mix is made up.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Much of the sand on beaches is grains of quartz, worn out of older rocks.',
    'After heavy rain, rivers turn brown: they carry fine mud that settles out only slowly.',
    'A granite kitchen top shows big crystals, because the rock cooled slowly deep underground.',
    'Slate roof tiles split into thin, flat sheets because the rock was squeezed into layers.',
    'Fossils turn up in sedimentary rocks such as limestone and shale, where layers buried shells and bones.',
  ],
  misconception: {
    wrong: 'Rocks never change, and every rock was once lava.',
    right: 'Rocks change all the time, only slowly. Many were never melted: sandstone is cemented sand, limestone is often made of shells, and marble is limestone changed by heat and pressure.',
  },
  relation: {
    formula: '<i>v</i> = (<i>ρ</i><sub>grain</sub> − <i>ρ</i><sub>water</sub>) <i>g</i> <i>d</i>² / 18<i>μ</i> &nbsp;&nbsp; so &nbsp;&nbsp; <i>v</i> ∝ <i>d</i>²',
    meaning: 'Stokes’ law: the sinking speed v of a small grain grows with the square of its size d. Twice the size sinks four times as fast.',
  },
  tryThis: [
    'Press “Once round the cycle” and follow the orange stone. Granite becomes sand, sandstone, quartzite, magma and then granite again.',
    'Set “On the sea floor settles” to Mud or Shells and move “Trip round the cycle” to 48 % and then to 60 %. Mud becomes shale and slate; shells become limestone and marble.',
    'Choose Fossil and press “Let the animal sink”. Then switch off “Buried quickly” and press it again: this time nothing is left.',
    'Choose Beach sand and press “Send the grains to sea”. The share of quartz grows from 30 % to almost 90 %. Then compare the sand of a coral reef and of a volcano.',
    'Choose Settling jar, set “Speed-up” to ×10,000 and press “Shake the jar”. The clay lands last, after five to six hours of real time.',
  ],
  predict: {
    question: 'You shake a jar of soil and water and put it down. Which grains reach the bottom first?',
    options: [
      'The fine clay, because it is lightest',
      'The gravel and sand',
      'All grains land at the same time',
    ],
    answer: 1,
    check: 'Choose Settling jar, set “Speed-up” to ×1, press “Shake the jar” and watch the bottom.',
    explain: 'Gravel lands in under a second and typical sand in about 4 seconds. Silt takes minutes and clay hours to days. Sinking speed grows with the square of the grain size.',
  },
  quiz: [
    {
      q: 'You find a rock made of big, glittering crystals you can see by eye, all locked together. How did it most likely form?',
      options: [
        'Melted rock cooled slowly deep underground',
        'Lava cooled quickly at the surface',
        'Sand grains were pressed and cemented',
      ],
      answer: 0,
      why: 'Big crystals need time to grow, so the melted rock cooled slowly underground, like granite. Fast-cooled lava has tiny crystals, and sandstone is made of worn grains glued together, not of crystals that grew into each other.',
    },
    {
      q: 'A muddy river flows into a calm lake. Where does most of the fine mud settle?',
      options: [
        'Right at the river mouth, with the sand',
        'Further out, because fine grains sink slowly',
        'Nowhere, because mud never sinks in water',
      ],
      answer: 1,
      why: 'When the river slows, sand sinks fast and drops first near the mouth. Fine mud sinks much more slowly, so it is carried further before it settles.',
    },
    {
      q: 'Marble is used for statues and kitchen tops. What was marble before it became marble?',
      options: [
        'Lava that cooled very slowly',
        'Sand that was cemented together',
        'Limestone changed by heat and pressure',
      ],
      answer: 2,
      why: 'Marble is a metamorphic rock: limestone that was heated and squeezed deep underground without melting, so its grains grew into crystals.',
    },
  ],
  sources: [
    { title: 'USGS — What are igneous rocks?', url: 'https://www.usgs.gov/faqs/what-are-igneous-rocks' },
    { title: 'USGS — What are sedimentary rocks?', url: 'https://www.usgs.gov/faqs/what-are-sedimentary-rocks' },
    { title: 'USGS — What are metamorphic rocks?', url: 'https://www.usgs.gov/faqs/what-are-metamorphic-rocks' },
    { title: 'A Simple Universal Equation for Grain Settling Velocity', by: 'R. I. Ferguson, M. Church', year: 2004, url: 'https://doi.org/10.1306/051204740933' },
    { title: 'Earle, Physical Geology 2e (BCcampus) — 3.1 The rock cycle', url: 'https://opentextbc.ca/physicalgeology2ed/chapter/3-1-the-rock-cycle/' },
  ],
};
