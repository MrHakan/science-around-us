export default {
  id: 'redox',
  title: 'Oxidation and reduction',
  field: 'chemistry',
  simple: [
    'Many everyday changes — from rusting iron to running a battery — happen when electrons pass from one substance to another.',
    'One substance gives up electrons while another pulls them in. The bigger the difference in pull, the stronger the electric push.',
    'This electron trade powers phone batteries, burns gas on a stove, releases energy from food, and protects steel ships from rust.',
  ],
  sections: [
    {
      title: 'Passing electrons from hand to hand',
      body: [
        '<p>A campfire, a rusty nail, a phone battery and the breakdown of food in your cells look completely different. Yet all four run on the same trade: tiny charged particles called electrons moving from one substance to another.</p>',
        '<p>Chemists split every transfer into two halves. <span class="term" data-def="A chemical change where an atom or molecule loses electrons.">Oxidation</span> is the loss of electrons. <span class="term" data-def="A chemical change where an atom or molecule gains electrons.">Reduction</span> is the gain of electrons. A handy reminder is OIL RIG: Oxidation Is Loss, Reduction Is Gain.</p>',
        '<p>Electrons cannot vanish into thin air. One substance can lose them only if another takes them. Because the two halves always happen together, chemists call the pair a <span class="term" data-def="A paired chemical reaction where one substance loses electrons and another gains them.">redox</span> reaction. The word joins “reduction” and “oxidation”. Oxidation is named after oxygen, which pulls electrons fiercely, even though many redox reactions happen with no oxygen at all.</p>',
      ].join(''),
    },
    {
      title: 'How a simple battery works',
      body: [
        '<p>Different metals hold onto their outer electrons with very different strengths. Metals like lithium, magnesium and zinc give up electrons easily. Metals like copper, silver and gold hold onto electrons tightly, which is why gold coins stay bright for centuries.</p>',
        '<p>Put two different metals into separate solutions of their dissolved <span class="term" data-def="An atom or molecule with an electric charge because it has lost or gained electrons.">ions</span>. Connect the two metals with a wire, and link the two liquids with a salty wick called a <span class="term" data-def="A damp salty path joining two solutions in a battery so charged particles can drift across and keep both liquids balanced.">salt bridge</span>. You have built a <span class="term" data-def="A simple battery that turns a redox reaction between two different metals into an electric current.">galvanic cell</span> — a simple battery.</p>',
        '<p>The metal that gives up electrons more easily becomes the <span class="term" data-def="The metal strip in a battery that loses electrons into the wire and slowly dissolves.">anode</span>. Its atoms send electrons into the wire and dissolve into the liquid as positive ions. The metal that pulls harder becomes the <span class="term" data-def="The metal strip in a battery where electrons arrive from the wire and turn dissolved ions into fresh metal.">cathode</span>. Arriving electrons turn dissolved ions into a fresh coating of solid metal. Meanwhile, ions drift through the salt bridge so neither liquid builds up extra charge.</p>',
      ].join(''),
    },
    {
      title: 'Rust, fire and protecting ships',
      body: [
        '<p>Rusting is an unwanted battery acting on one piece of iron. When iron meets both water and dissolved oxygen, iron atoms give up electrons to oxygen and crumble into flaky rust. Painting or oiling steel slows rust by blocking water and air, though a single scratch lets the reaction start again.</p>',
        '<p>Ship engineers turn this electron tug of war into protection. They bolt blocks of zinc or aluminium onto steel ship hulls, which are mostly iron. Because zinc gives away electrons more willingly than iron, the zinc acts as a <span class="term" data-def="A more reactive metal attached to steel so it corrodes first and shields the steel from rusting.">sacrificial anode</span>.</p>',
        '<p>Electrons flow from the zinc into the steel, forcing the hull to act as the cathode. The zinc blocks steadily dissolve and get replaced in dry dock, while the steel hull stays intact. Burning fuel and breaking down food in your cells follow the same downhill flow of electrons from carbon-rich fuels to oxygen, releasing energy along the way.</p>',
      ].join(''),
    },
    {
      title: 'Measuring the pull: electrode potentials', deeper: true,
      body: [
        '<p>Chemists rank metals in a <span class="term" data-def="A list of metals ranked from those that give up electrons most easily to those that hold onto them most tightly.">reactivity series</span> by measuring each metal’s <span class="term" data-def="A number in volts showing how strongly a metal’s ions pull on electrons, measured against a hydrogen reference set at 0 V.">standard electrode potential</span> (<i>E</i>°) in volts against a hydrogen reference set at 0 V.</p>',
        '<p>Reactive metals sit far below zero — lithium at −3.04 V, magnesium at −2.37 V, zinc at −0.76 V and iron at −0.44 V — because they give up electrons readily. Unreactive metals sit above zero — copper at +0.34 V, silver at +0.80 V and gold at +1.50 V — because their ions pull electrons tightly back.</p>',
        '<p>A cell’s open-circuit voltage is the gap between the two potentials: <i>E</i>°<sub>cell</sub> = <i>E</i>°<sub>cathode</sub> − <i>E</i>°<sub>anode</sub>. On a steel ship hull (mostly iron at −0.44 V), zinc (−0.76 V) sits lower on the scale, so it becomes the anode while iron is protected. Magnesium (−2.37 V) does the same job in fresh water. In rusting, iron combines with water and oxygen to form flaky hydrated iron oxide.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1786 the Italian anatomist Luigi Galvani saw dissected frog legs twitch when they touched two different metals: a brass hook and an iron railing. He thought he had discovered “animal electricity”. His countryman Alessandro Volta disagreed: the frog was only a damp detector, and the real engine was two different metals separated by salty fluid.</p>',
        '<p>In 1800 Volta stacked alternating discs of zinc and copper with brine-soaked cardboard between them to build the <span class="term" data-def="The first battery to give a steady electric current, built in 1800 from stacked zinc and copper discs with salty cardboard.">voltaic pile</span>, the first battery to deliver a steady electric current. Within months, William Nicholson and Anthony Carlisle used a voltaic pile to split water into hydrogen and oxygen gas, showing that electricity can drive a chemical reaction — the birth of electrochemistry.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The voltages in “Two metals” apply under fixed conditions: 25 °C, equally strong solutions of 1 mol/L and no current drawn. In a working battery the voltage drops a little under load and drifts as the solutions change. Each ball stands for a huge number of atoms, and the electrons are drawn far too large and in a neat row. Real iron and magnesium strips would also react a little with the water itself.</p>',
        '<p>In “Ship” the scratch and the zinc blocks are drawn too large. We use typical numbers: bare steel loses about a tenth of a millimetre a year in the sea, and the blocks are nearly used up after five years. Warm, fast or dirty water changes both. Big ships often use an electric current from a generator in place of zinc.</p>',
        '<p>In “Statue of Liberty” the layers grow by a smooth formula that fits what is known about old copper roofs. We have no year-by-year measurements of the statue itself. The real green layer holds several minerals, and the molecules from the air are drawn thousands of times too large compared with it.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Zinc blocks on a steel ship hull, or a magnesium rod inside a hot-water tank, corrode first so the steel does not.',
    'An alkaline battery pushes electrons from powdered zinc to manganese dioxide to power a torch or remote.',
    'A sliced apple browns in air as oxygen pulls electrons from compounds in the cut fruit.',
    'A gas stove transfers electrons from methane fuel to oxygen in the air, releasing heat and light.',
  ],
  misconception: {
    wrong: 'Oxidation always needs oxygen.',
    right: 'Oxidation means losing electrons. Oxygen is a strong electron-taker, but copper ions, chlorine and many other substances can oxidise a metal with no oxygen present.',
  },
  relation: {
    formula: '<i>E</i>°<sub>cell</sub> = <i>E</i>°<sub>cathode</sub> − <i>E</i>°<sub>anode</sub>',
    meaning: 'The standard voltage of a galvanic cell equals the standard reduction potential of the cathode (electron gainer) minus that of the anode (electron loser), in volts.',
  },
  tryThis: [
    'Follow the yellow electrons from the zinc through the wire to the copper. The zinc strip gets thinner, the copper strip thicker.',
    'Set “Left metal” to Magnesium and “Right metal” to Silver. The gap on the scale is wide, and the meter shows 3.17 volts.',
    'Set both sides to the same metal. The voltage drops to 0.00, and no electron moves.',
    'Switch “Wire connected” off. The push of 1.10 volts is still there, but the electrons have no way across.',
    'Choose “Ship”, switch “Zinc blocks” off and drag “Time at sea” to 5 years. Rust covers the scratch.',
  ],
  predict: {
    question: 'A steel ship hull (iron) is joined to a block of zinc in seawater. Which metal will slowly dissolve away?',
    options: [
      'The iron hull',
      'The zinc block',
      'Both, at the same rate',
    ],
    answer: 1,
    check: 'Choose “Ship”, drag “Time at sea” to 5 years and compare the zinc blocks with the scratch in the paint.',
    explain: 'Zinc gives up electrons more easily than iron, so the zinc dissolves: after five years only 15 % is left. Its electrons flow into the steel, and the scratch stays free of rust.',
  },
  quiz: [
    {
      q: 'An alkaline battery works inside a sealed case with no air. How can its zinc still be oxidised?',
      options: [
        'Oxidation means losing electrons, not adding oxygen',
        'A little oxygen always leaks in through the seal',
        'The zinc makes its own oxygen as it dissolves',
      ],
      answer: 0,
      why: 'Oxidation is the loss of electrons. Inside the battery, zinc hands electrons to manganese dioxide through the circuit, so it is oxidised with no air at all.',
    },
    {
      q: 'Old gold coins stay bright for centuries, while an iron nail left outside soon rusts. Why?',
      options: [
        'Gold has a thin clear coating on it',
        'Gold holds its electrons far more tightly',
        'Gold is too dense for water to get in',
      ],
      answer: 1,
      why: 'Rusting is iron giving up electrons to oxygen. Gold holds onto its electrons so tightly that air and water cannot take them, so it stays bright.',
    },
    {
      q: 'A painted steel gate stays rust-free for years, but then rust starts at a scratch. Why there?',
      options: [
        'The scratch heats the metal underneath',
        'The paint itself turns into rust there',
        'Water and air can reach the bare iron',
      ],
      answer: 2,
      why: 'Rust needs iron, water and oxygen together. Paint blocks water and air, but a scratch exposes bare iron, so the electron transfer starts again.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 17.2: Galvanic Cells', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-2-galvanic-cells' },
    { title: 'Chemistry 2e, section 17.3: Electrode and Cell Potentials', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/17-3-electrode-and-cell-potentials' },
    { title: 'Chemistry 2e, section 4.2: Classifying Chemical Reactions', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-2-classifying-chemical-reactions' },
    { title: 'Guidance Notes on Cathodic Protection of Ships', by: 'American Bureau of Shipping', year: 2017, url: 'https://ww2.eagle.org/content/dam/eagle/rules-and-guides/current/conventional_ocean_service/289_cathodicprotectionofships_2017/cathodic-protection-gn-dec17.pdf' },
    { title: 'Biology 2e, section 7.1: Energy in Living Systems', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/7-1-energy-in-living-systems' },
  ],
};
