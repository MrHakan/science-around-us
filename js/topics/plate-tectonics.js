export default {
  id: 'plate-tectonics',
  title: 'Moving plates: earthquakes and volcanoes',
  field: 'earth',
  simple: [
    'Earth’s outer shell is cracked into giant slabs of rock called plates that drift a few centimetres every year.',
    'Heat deep inside Earth drives this motion: cold, heavy plates sink at ocean trenches and pull the rest along.',
    'Where plates pull apart, crash together or grind past each other, rock bends and snaps, causing earthquakes, volcanoes and mountains.',
  ],
  sections: [
    {
      title: 'A cracked shell on slow-moving rock',
      body: [
        '<p>The ground beneath your feet feels completely fixed. Over human lifetimes, it mostly is. Yet Earth’s rigid outer shell, called the <span class="term" data-def="Earth’s rigid outer shell, made of the crust and the stiff top of the mantle, broken into moving plates.">lithosphere</span>, is cracked into about a dozen large plates and many smaller ones.</p>',
        '<p>These plates drift at about 2 to 10 centimetres a year. That is roughly as fast as your fingernails grow. Over millions of years, that slow creep opens oceans and pushes continents together.</p>',
        '<p>Beneath the plates lies the <span class="term" data-def="The thick layer of hot, mostly solid rock between Earth’s crust and core that creeps very slowly.">mantle</span>. It is not a sea of molten lava. It is almost entirely solid rock that bends and creeps very slowly under huge heat and pressure.</p>',
        '<p>Heat deep inside Earth keeps the whole system turning. Part of that heat is left over from when Earth formed, and part comes from radioactive decay in rock. Cold, dense ocean plates sink back into the mantle at deep trenches and pull the rest of each plate behind them, while hotter mantle rock rises where plates pull apart.</p>',
      ].join(''),
    },
    {
      title: 'Three ways plates meet',
      body: [
        '<p>Almost all of Earth’s volcanoes, mountain belts and major earthquakes sit along the edges where plates meet. What happens depends on which way the plates move.</p>',
        '<ul> <li><strong>Pulling apart</strong> — Hot mantle rock rises into the gap, partly melts, and cools into new ocean floor. This happens along the Mid-Atlantic Ridge and rises above sea level in Iceland.</li> <li><strong>Crashing together</strong> — When a heavy ocean plate meets a lighter plate, the ocean plate sinks beneath it in a process called <span class="term" data-def="The sinking of a dense ocean plate beneath another plate down into the mantle.">subduction</span>. That builds deep trenches, huge earthquakes and chains of volcanoes like Japan and the Andes. When two lighter continents collide, neither sinks easily, so the rock crumples upward into high mountains like the Himalaya.</li> <li><strong>Sliding sideways</strong> — Two plates grind past each other along a long crack called a <span class="term" data-def="A fracture in Earth’s rock where two blocks grind and slip past each other.">fault</span>. The San Andreas Fault in California and the North and East Anatolian Faults in Türkiye work this way.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Why the ground suddenly jumps',
      body: [
        '<p>Take a dry wooden stick and bend it slowly. At first it bends without breaking, storing energy. Then it snaps all at once.</p>',
        '<p>Plates along a fault behave in much the same way. Far from the boundary, the plates keep gliding smoothly every year. Right at the fault, rough rock surfaces jam together and refuse to move.</p>',
        '<p>Over decades or centuries, rock near the fault bends and builds up stress. When the pull finally beats friction, the rock jumps forward in seconds and shakes the ground. Geologists call this snap-back <span class="term" data-def="The sudden spring-back of bent rock when friction along a fault finally gives way, causing an earthquake.">elastic rebound</span>.</p>',
        '<p>Earthquake sizes span a huge range. Each step of 1 in magnitude releases about 32 times more energy. Going up by two full steps releases about 1 000 times more energy.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1912 the German scientist Alfred Wegener noticed that continents such as South America and Africa fit together like puzzle pieces. Matching fossils and ancient rock layers also lined up across wide oceans. Wegener proposed continental drift, but many geologists doubted him because he could not show what moved the continents.</p>',
        '<p>The missing piece came from the ocean floor in the 1960s. Ships towing magnetometers across mid-ocean ridges found matching stripes of reversed magnetism on both sides of each ridge. As hot volcanic rock cools at a ridge, iron minerals lock in the direction of Earth’s magnetic field. Because the field reverses over geological time, symmetrical stripes proved that new seafloor forms at ridges and spreads outward.</p>',
        '<p>Today, GPS stations track plate speeds directly to the millimetre, and seismic networks map active faults in detail. Along Türkiye’s sliding boundaries, the 17 August 1999 İzmit earthquake (magnitude 7.6) ruptured the North Anatolian Fault about 80 kilometres east of Istanbul, and the 6 February 2023 Kahramanmaraş earthquakes (magnitudes 7.8 and 7.5) broke the East Anatolian Fault system.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Earthquakes:</strong> the dots are real. They come from the catalogue of the US Geological Survey and show earthquakes of magnitude 6.6 and more from 1990 to 2025. Where many happened at the same place, only one is drawn. The lines are simplified.</p>',
        '<p><strong>Stuck fault:</strong> the bend of the ground is drawn a few thousand times too large. A real fault has bends and branches, and each earthquake changes the pull on its neighbours. That is why real earthquakes do not keep to a timetable. The magnitude assumes that a longer jump goes with a longer crack.</p>',
        '<p><strong>Volcano:</strong> the picture is not to scale. The rock melts at about 100 km depth, the chamber lies only a few kilometres down. The share of gas is calculated for water as the only gas, and for magma that rises so slowly that all bubbles can form. Whether real magma flows or explodes also depends on its crystals, on how fast it rises and on ground water.</p>',
        '<p><strong>Drifting continents:</strong> Africa is held still, although it moved as well, and all other continents are left out. The turning of South America follows measured sea floor, but with few steps. The brown areas and the reptiles only mark regions. The reptiles are about a million times too large.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Your fingernails grow at roughly the same speed — a few centimetres a year — as the tectonic plates under your feet.',
    'Iceland’s volcanic hot springs and geysers sit right on top of the Mid-Atlantic Ridge, where two plates pull apart.',
    'The high peaks of the Himalaya are still rising slowly as India continues to push northward into Asia.',
    'Building codes in earthquake zones brace walls and columns to flex with sudden sideways ground motion.',
  ],
  misconception: {
    wrong: 'The continents float on a sea of molten lava.',
    right: 'The mantle beneath the plates is almost entirely solid rock. Under intense heat and pressure it creeps slowly over millions of years; magma forms only in small pockets.',
  },
  relation: {
    formula: '<i>E</i> ∝ 10<sup>1.5<i>M</i></sup>',
    meaning: 'Earthquake energy E rises sharply with magnitude M. Each step of 1 in magnitude means about 32 times more energy, and 2 steps mean 1 000 times more.',
  },
  tryThis: [
    'Press “Replay 35 years of earthquakes”, then switch on “Show the edges of the plates”. How many dots lie far from a line?',
    'Choose “Stuck fault” and press “Let the rock slip”. Watch the fences jump, and read the magnitude.',
    'In “Stuck fault”, raise “Plate speed” to 10 cm/year. The pull builds up four times faster, and earthquakes come more often.',
    'Choose “Volcano” and press “Erupt”. Then change “The magma is” to runny and press it again.',
    'Choose “Drifting continents” and drag “Million years ago” from 0 to 132. Watch the old brown rock and the fossils meet.',
  ],
  predict: {
    question: 'You make the rock along the fault rougher, so it grips harder. What happens to the earthquakes?',
    options: [
      'They stop, because the rock holds tight',
      'They come more often but stay small',
      'They come less often but are bigger',
    ],
    answer: 2,
    check: 'Choose “Stuck fault” and set “Rock friction” to 0.9. Watch how long the curve climbs, and compare the magnitudes above it.',
    explain: 'Rougher rock holds on longer, so more slip is stored before it gives way. Earthquakes come less often, but each jump is longer and reaches a higher magnitude.',
  },
  quiz: [
    {
      q: 'A friend says the continents float on a sea of molten lava. What really lies under the plates?',
      options: [
        'A sea of molten lava, as they say',
        'Hot, solid rock that creeps very slowly',
        'Liquid metal from Earth’s core',
      ],
      answer: 1,
      why: 'The mantle under the plates is almost entirely solid rock. Under huge heat and pressure it bends and creeps very slowly. Molten rock forms only in small pockets.',
    },
    {
      q: 'The Himalaya are the highest mountains on Earth. How did plate motion build them?',
      options: [
        'An ocean plate sank and built volcanoes',
        'Two plates pulled apart and lifted rock',
        'Two continents collided and crumpled upward',
      ],
      answer: 2,
      why: 'India pushed into Asia. Continents are too light to sink easily, so the rock crumpled and piled up into high mountains. They are still rising slowly today.',
    },
    {
      q: 'A fault in an earthquake zone has had no earthquakes for 150 years. What is most likely going on?',
      options: [
        'Stress keeps building until the rock slips',
        'The fault is now safe for good',
        'The plates there have stopped moving',
      ],
      answer: 0,
      why: 'Away from the fault the plates keep moving every year, while the stuck rock bends and stores stress. When the pull finally beats friction, the rock jumps forward in a sudden earthquake.',
    },
  ],
  sources: [
    { title: 'USGS — This Dynamic Earth: The Story of Plate Tectonics', url: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html' },
    { title: 'USGS — The Science of Earthquakes', url: 'https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes' },
    { title: 'USGS — Where do earthquakes occur?', url: 'https://www.usgs.gov/faqs/where-do-earthquakes-occur' },
    { title: 'USGS — Search Earthquake Catalog', url: 'https://earthquake.usgs.gov/earthquakes/search/' },
    { title: 'OpenStax Astronomy 2e, section 8.2 — Earth’s Crust', url: 'https://openstax.org/books/astronomy-2e/pages/8-2-earths-crust' },
  ],
};
