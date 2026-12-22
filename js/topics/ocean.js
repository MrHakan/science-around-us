export default {
  id: 'ocean',
  title: 'Ocean currents and salty seas',
  field: 'earth',
  simple: [
    'The sea is salty because rivers bring tiny amounts of minerals from rocks, and the salt stays behind when sea water evaporates.',
    'Cold, salty water is heavier than warm, fresh water of the same size, so it sinks and slides underneath.',
    'Winds push the surface currents, while differences in saltiness and warmth drive slow currents deep below.',
  ],
  sections: [
    {
      title: 'Why the sea is salty',
      body: [
        '<p>Rain is very slightly acidic. Over time it wears away rocks on land and carries tiny amounts of dissolved minerals into rivers. River water still tastes fresh, but rivers pour these minerals into the sea all the time.</p>',
        '<p>At sea, the sun makes water evaporate. The water leaves as vapour, but the salt stays behind. Over a very long time, the sea became salty. Today about 35 grams in every kilogram of sea water is salt, mostly the same salt we put on food. Scientists call this saltiness the <span class="term" data-def="How much salt is dissolved in water, usually given in grams of salt per kilogram of water.">salinity</span> of the water.</p>',
        '<p>That adds up to a vast amount of salt. If all of it were spread over the land, it would make a layer about 166 metres thick. That is about as tall as a 40-storey building.</p>',
      ].join(''),
    },
    {
      title: 'Heavier water sinks',
      body: [
        '<p>A bucket of sea water is a little heavier than the same bucket of fresh water. The salt adds weight but hardly any size. How heavy a material is for its size is called its <span class="term" data-def="How much mass is packed into a given volume, for example kilograms per cubic metre.">density</span>.</p>',
        '<p>Two things set the density of sea water. More salt makes it denser. Colder water is denser too, because water shrinks a little as it cools. Denser water sinks below lighter water. So fresh river water spreads out on top of the sea, while cold, salty water sinks to the bottom.</p>',
        '<p>The differences are small. A cubic metre of sea water weighs about 1025 kilograms, only about 2.5 percent more than fresh water. Yet that is enough to drive huge, slow currents.</p>',
      ].join(''),
    },
    {
      title: 'Rivers in the sea',
      body: [
        '<p>Winds push the surface of the ocean along. Because Earth spins, these currents curve and form huge loops called <span class="term" data-def="A huge loop of surface currents that circles an ocean basin, turned by Earth’s spin.">gyres</span>. The Gulf Stream is part of one. It carries warm water from the tropics across the Atlantic toward north-western Europe.</p>',
        '<p>Deep down, a much slower current flows. Near Greenland and Antarctica, sea water gets very cold. When sea ice forms, it leaves most of its salt behind in the water below. That cold, extra-salty water is dense, so it sinks to the ocean floor. Then it creeps along the bottom across the oceans, and elsewhere water rises to replace it. This worldwide loop is called the <span class="term" data-def="The slow worldwide loop of ocean water driven by differences in temperature and saltiness.">global conveyor belt</span>. One trip around it takes about 1000 years, more than ten human lifetimes.</p>',
      ].join(''),
    },
    {
      title: 'Two seas in one strait: the Bosphorus',
      body: [
        '<p>Istanbul sits on a <span class="term" data-def="A narrow channel of sea that joins two larger seas.">strait</span> between two seas. To the north lies the Black Sea. Big rivers such as the Danube pour fresh water into it. So its surface water has only about half the salt of the Mediterranean. To the south lies the Sea of Marmara, whose deep water comes from the Mediterranean.</p>',
        '<p>So the Bosphorus has two layers that move in opposite directions. The lighter Black Sea water runs south at the surface, toward the Sea of Marmara. The heavier, saltier Mediterranean water creeps north along the bottom, toward the Black Sea. The top layer carries more water than the bottom one: about twice as much in older estimates, a third more in measurements of 2008 and 2009. The Black Sea gets more fresh water from rivers and rain than it loses to the air, and the extra flows out on top.</p>',
        '<p>Ships passing Istanbul feel the surface current, which can run at several knots. Fishermen know the deep current too. A net lowered deep enough drifts the other way.</p>',
      ].join(''),
    },
    {
      title: 'The maths', deeper: true,
      body: [
        '<p>The tank uses a straight-line rule for the density of sea water near the surface: <i>ρ</i> ≈ 1027 × (1 − 0.00017 (<i>T</i> − 10) + 0.00076 (<i>S</i> − 35)) kg/m³, with temperature <i>T</i> in °C and salinity <i>S</i> in grams per kilogram. Each extra gram of salt adds about 0.8 kg/m³. Each degree of warming takes away about 0.17 kg/m³.</p>',
        '<p>When the divider lifts, the denser water slides under as a gravity current. Its speed depends on the reduced gravity <i>g</i>′ = <i>g</i> Δ<i>ρ</i> / <i>ρ</i>, the pull of gravity weakened by the small difference in density. In an ideal tank of depth <i>H</i>, each front moves at ½ √(<i>g</i>′<i>H</i>), a result of T. Brooke Benjamin (1968). With the Bosphorus preset, Δ<i>ρ</i> ≈ 16 kg/m³ and <i>g</i>′ ≈ 0.15 m/s², about one sixty-fifth of normal gravity. In the 50 cm tank the fronts then move at about 14 cm/s.</p>',
        '<p>The currents on the globe come from an equation that Henry Stommel published in 1948: <i>β</i> ∂<i>ψ</i>/∂<i>x</i> + <i>r</i> ∇²<i>ψ</i> = curl <i>τ</i> / (<i>ρD</i>). The twist of the wind (curl <i>τ</i>) is balanced by the change of the Earth’s spin with latitude (<i>β</i>) and by drag (<i>r</i>). It explains why the strongest currents, such as the Gulf Stream, run along the western side of an ocean.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Fishermen in the Bosphorus knew about the under-current long before scientists did. In 1680 a young Italian, Luigi Ferdinando Marsili (also spelled Marsigli), studied it while visiting Constantinople with a Venetian embassy. Fishermen told him that nets let down from an anchored boat were carried the other way once they sank deep enough.</p>',
        '<p>Marsili weighed water from the surface and from the deep with a hydrometer and found the deep water denser. He then built a box split in two, with holes near the top and bottom of the divider. He filled the halves with water of different density. The heavier water flowed one way through the lower hole and the lighter water the other way through the upper hole. He published his results in 1681. The tank in the lab is a modern version of his box.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p><strong>Currents:</strong> the lab works them out from smooth yearly mean winds and the real coastlines on a two-degree grid. Seasons, storms, tides and the deep conveyor belt are missing, and swirls appear only as a random push. The strong narrow currents come out too wide and too slow. The drift of the polar ice is put in by hand. So the paths are typical ones, not a forecast for a single toy.</p>',
        '<p><strong>River to sea:</strong> the grains of salt are drawn enormously too large. The model starts with a fresh sea and constant rivers. The real sea was probably salty from early on, because volcanoes and hot springs gave off chlorine. A grain of salt stays about 80 million years in the model; real values differ from substance to substance.</p>',
        '<p><strong>Two waters:</strong> real waters mix where they meet, so the boundary is blurred. The density rule is approximate: fresh water is densest at about 4 °C, which a straight line cannot show. The front speed is the ideal one without friction. The real Bosphorus is long and winding, with shallow sills and changing winds.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Floating is easier in the sea than in a lake, because salt water is denser and holds you up more.',
    'Where a river meets the sea, the fresh river water often spreads out over the top of the salty water.',
    'Leave sea water in a dish in the sun: the water evaporates and leaves a crust of white salt.',
    'Ships heading north through the Bosphorus usually push against the surface current, while ships heading south ride it.',
  ],
  misconception: {
    wrong: 'The sea is salty because rivers carry salt water into it.',
    right: 'River water is fresh, with only tiny traces of dissolved minerals. The sea collects them, and when its water evaporates the minerals stay behind. Over a very long time they built up into the salty sea.',
  },
  relation: {
    formula: '<i>ρ</i> ≈ 1027 × [1 − 0.00017 (<i>T</i> − 10) + 0.00076 (<i>S</i> − 35)]',
    meaning: 'The density ρ of sea water, in kg/m³, rises with salinity S (grams of salt per kilogram) and falls with temperature T (°C). Denser water sinks below lighter water. This straight-line rule is approximate.',
  },
  tryThis: [
    'Press “Drop the toys” and follow the big duck. Its yellow line shows the way it has come.',
    'Set “Toys fall in the” to “Gulf Stream”, then to “Indian Ocean”. The toys go round different loops, and most never leave their ocean.',
    'Choose “River to sea” and switch on “Give the sea an outlet”. The salt drains away with the water, and the sea turns fresh.',
    'Choose “Two waters” and press “Lift the divider”. The saltier water slides along the bottom, the fresher water runs over the top.',
    'Give both sides the same salt and the same temperature, then lift the divider: nothing flows.',
  ],
  predict: {
    question: 'Ice-cold river water with no salt meets warm sea water. A divider between them is lifted. Which water slides along the bottom?',
    options: [
      'The cold river water, because cold water sinks',
      'The warm sea water, because its salt makes it heavier',
      'Neither: they mix evenly straight away',
    ],
    answer: 1,
    check: 'In “Two waters”, set the left side to 0 g/kg and 5 °C, the right side to 35 g/kg and 25 °C, then press “Lift the divider”.',
    explain: 'The sea water is denser, about 1024 against 1001 kg/m³. Its salt adds more weight than its warmth takes away, so the warm sea water slides under the cold river water.',
  },
  quiz: [
    {
      q: 'You float on your back in a lake, then in the sea. Where do you float higher, and why?',
      options: [
        'In the sea, because salt water is denser',
        'In the lake, because fresh water is purer',
        'The same in both, because water is water',
      ],
      answer: 0,
      why: 'Salt makes sea water denser, so it pushes up harder on you. You float a little higher in the sea, and higher still in very salty water such as the Dead Sea.',
    },
    {
      q: 'A fisherman in the Bosphorus lets a heavy net sink deep. The surface water is running south. Which way does the deep part of the net drift?',
      options: [
        'South, along with the surface water',
        'North, against the surface water',
        'Nowhere, because deep water stays still',
      ],
      answer: 1,
      why: 'Below the light Black Sea water, heavy, salty Mediterranean water flows north toward the Black Sea. A net that sinks into it is carried the other way. Deep water is not still.',
    },
    {
      q: 'Sea ice forms near Greenland every winter. Why does the sea water under the new ice start to sink?',
      options: [
        'The weight of the ice pushes it down',
        'Warm currents from the south force it under',
        'Freezing leaves salt behind, so the water gets denser',
      ],
      answer: 2,
      why: 'Sea ice holds little salt, so the salt stays in the water below. That water is very cold and extra salty, so it is denser than the water around it and sinks. This feeds the deep part of the conveyor belt.',
    },
  ],
  sources: [
    { title: 'NOAA Ocean Service — Why is the ocean salty?', url: 'https://oceanservice.noaa.gov/facts/whysalty.html' },
    { title: 'NOAA Ocean Service — The Global Conveyor Belt', url: 'https://oceanservice.noaa.gov/education/tutorial_currents/05conveyor2.html' },
    { title: 'US Geological Survey — Why is the ocean salty?', url: 'https://www.usgs.gov/faqs/why-ocean-salty' },
    { title: 'B. Soffientino & M. E. Q. Pilson — The Bosporus Strait: a special place in the history of oceanography (Oceanography, 2005)', url: 'https://tos.org/oceanography/article/the-bosporus-strait-a-special-place-in-the-history-ofoceanography' },
    { title: 'Observed volume fluxes in the Bosphorus Strait', by: 'E. Jarosz et al.', year: 2011, url: 'https://doi.org/10.1029/2011GL049557' },
  ],
};
