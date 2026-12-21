export default {
  id: 'materials',
  title: 'Why materials behave as they do',
  field: 'chemistry',
  simple: [
    'Everything is made of particles, and the way those particles hold on to each other decides how a material behaves.',
    'In metals, layers of atoms can slide, so metals bend. In glass, atoms are locked in place, so it snaps. Rubber’s long chains straighten and spring back.',
    'You meet this every day: a bent paper clip, a broken glass, a stretched rubber band and a rusty bike.',
  ],
  sections: [
    {
      title: 'Bend, snap or stretch?',
      body: [
        '<p>Drop a steel spoon and it bounces. Drop a drinking glass and it shatters. Pull a rubber band and it stretches far, then springs back. All three are solids. So why do they behave so differently?</p>',
        '<p>The answer lies in their particles and how they hold on to each other. Engineers describe materials with a few plain words. <span class="term" data-def="How hard it is to stretch or bend something a little. A stiff material hardly gives at all.">Stiffness</span> is how hard it is to stretch something a little. <span class="term" data-def="How big a pull a material can take before it breaks or bends for good.">Strength</span> is how big a pull it takes to break it.</p>',
        '<p>A <span class="term" data-def="Breaks suddenly, with almost no stretching or bending first, like glass or china.">brittle</span> material snaps with almost no warning. A <span class="term" data-def="Able to stretch or bend a long way without breaking, like copper wire.">ductile</span> material stretches and bends a long way before it breaks. Glass is stiff but brittle. Steel is both stiff and ductile.</p>',
      ].join(''),
    },
    {
      title: 'Metals: layers that can slide',
      body: [
        '<p>In a metal, the atoms sit in neat layers. Their outer electrons are not tied to any one atom. Instead they roam through the whole metal like a shared “sea” that glues the atoms together.</p>',
        '<p>Push hard enough and one layer slides over the next. The electron glue moves with the atoms, so the metal bends instead of breaking. That is why copper can be hammered flat or pulled into wire. The roaming electrons also carry electricity and heat, so metals are good conductors.</p>',
        '<p>Pure metals bend quite easily. An <span class="term" data-def="A metal mixed with small amounts of other elements to change its properties. Steel is an alloy of iron and carbon.">alloy</span> mixes in atoms of a different size. Steel is iron with a little carbon. The odd-sized atoms jam the layers, so they slide less easily. That makes steel stronger than pure iron.</p>',
      ].join(''),
    },
    {
      title: 'Glass and ceramics: strong bonds, no give',
      body: [
        '<p>In glass, china and brick, each atom is locked to its neighbours by strong bonds that point in fixed directions. Nothing can slide. These materials are hard and survive great heat. That is why ovens and kilns are lined with ceramic bricks.</p>',
        '<p>The same locked bonds make them brittle. Every real piece of glass has tiny scratches. When you pull, the force crowds at the tip of a scratch. In a metal, sliding layers would blunt that tip. In glass nothing gives, so the crack races straight through.</p>',
      ].join(''),
    },
    {
      title: 'Rubber: chains that spring back',
      body: [
        '<p>Rubber is a <span class="term" data-def="A material made of very long chain molecules built from many small repeating units.">polymer</span>. Its molecules are very long chains, tangled like cooked spaghetti and tied together here and there. Pull it and the chains straighten out. Let go and they wriggle back into a tangle. A rubber band can stretch to about five to seven times its length and still spring back.</p>',
      ].join(''),
    },
    {
      title: 'Why iron rusts',
      body: [
        '<p>Leave a steel bike out in the rain and brown flakes appear. Rust is not dirt. It is a new substance, made when iron, water and oxygen from the air react together. This slow eating-away of a metal is called <span class="term" data-def="Slow damage to a metal when it reacts with things around it, such as water and oxygen. Rusting is the corrosion of iron.">corrosion</span>.</p>',
        '<p>Salt water speeds rusting up, so ships and seaside railings suffer most. Paint keeps water and air away. Galvanised steel has a coat of zinc. Stainless steel contains chromium, which forms a thin, tough skin of chromium oxide. Ships also carry zinc blocks on their hulls, called <span class="term" data-def="A block of a more reactive metal, such as zinc, fixed to steel so that it corrodes instead of the steel.">sacrificial anodes</span>. The zinc corrodes instead of the steel.</p>',
      ].join(''),
    },
    {
      title: 'Stress, strain and the curve in the lab', deeper: true,
      body: [
        '<p>Engineers compare bars of any size with two ratios. <em>Stress</em> is the pulling force divided by the bar’s cross-section area, measured in megapascals (1 MPa is a force of 1 newton on each square millimetre). <em>Strain</em> is the stretch divided by the starting length, shown here in percent.</p>',
        '<p>At first, stress and strain rise together in a straight line. This is the elastic range: let go and the bar springs back. The slope of that line is the stiffness, Young’s modulus <i>E</i>: about 200 GPa for steel, 120 GPa for copper and 70 GPa for glass (1 GPa = 1000 MPa). At the <em>yield point</em>, layers of atoms begin to slide and the stretch becomes permanent. The highest stress on the curve is the <em>tensile strength</em>. After it, a metal bar thins at one spot (necking) and soon breaks.</p>',
        '<p>Let go of a bar that has yielded and it shrinks back only by its springy part, along a line parallel to the first one. The rest of the stretch stays.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1678 Robert Hooke published the rule behind springs: the stretch grows in step with the force (<em>ut tensio, sic vis</em>, “as the extension, so the force”). It holds for most solids while the stretch stays small.</p>',
        '<p>Why glass breaks far below the strength of its bonds stayed a puzzle until 1921. Alan Arnold Griffith showed that tiny cracks concentrate stress at their tips. He also found that very thin, fresh glass fibres are much stronger than ordinary glass, because they carry fewer flaws.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The curves use typical values, not data for any one product. Real steels range from soft wire to hardened tool steel, and heat treatment changes them a lot. The strength of glass depends almost entirely on its surface flaws; about 50 MPa is a practical value for ordinary glass. Rubber’s curve depends on its recipe.</p>',
        '<p>The pull test ignores temperature and how fast the bar is pulled, and it treats rubber as perfectly springy. Stress is worked out on the starting cross-section, as test machines usually report it. So the stress seems to fall during necking, even though the thin neck carries a higher true stress.</p>',
        '<p>The bar is drawn to scale; the atoms are not. A real bar has billions of layers and many small crystals, and its slips are spread over all of them. The glass is drawn as two flat sheets, while real glass is a network in all directions.</p>',
        '<p>The number of bends follows a rule of thumb for soft steel (Coffin and Manson). Two real paper clips can easily differ by half. The beam follows the engineers’ bending formulas for one shape, 20 cm wide and 30 cm high, with four bars of 12 mm; two are drawn. Its sag is drawn 25 times too large. How fast rust starts depends on the concrete, the depth of the bars and the weather; the years here are only an example.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A paper clip bent too far stays bent: you pushed the metal past its yield point.',
    'Copper wire bends into any shape because layers of copper atoms slide without coming apart.',
    'Oven dishes and bricks are ceramics: they shrug off heat but crack when dropped.',
    'Galvanised buckets and fences carry a coat of zinc that keeps the steel underneath from rusting.',
    'A rubber band stretches far and snaps back because its long chains straighten and then tangle again.',
  ],
  misconception: {
    wrong: 'A material that is hard to bend must be strong.',
    right: 'Stiffness and strength are different things. Glass is stiff — it hardly bends — but a tiny crack lets it snap at a low pull. Steel stretches before it fails and takes a far bigger pull.',
  },
  relation: {
    formula: 'stress = <i>F</i> / <i>A</i> &nbsp;&nbsp; strain = Δ<i>L</i> / <i>L</i><sub>0</sub> &nbsp;&nbsp; <i>E</i> = stress / strain',
    meaning: 'Stress is the pulling force F on each unit of cross-section area A. Strain is the change in length ΔL divided by the starting length L<sub>0</sub>. In the elastic range their ratio is the stiffness E (Young’s modulus).',
  },
  tryThis: [
    'The steel bar on screen has been pulled past its springy range. Slide “Pull” back to 0: the atoms have changed places, so the bar stays longer than 100 mm.',
    'Press “Pull to the end”. Past about 15 % the bar thins at one spot, the stress falls, and near 20 % it breaks.',
    'Choose “Glass” and pull slowly. It snaps at about 0.07 % stretch. Then switch off “Tiny scratch in the glass” and pull again: it now takes seventy times the force.',
    'Show “Paper clip” and change “Bend by” from 90 to 180 degrees. The wire lasts for 5 bends instead of 15.',
    'Show “Concrete beam” and raise “Weight on the beam” until it breaks. Then switch on “Steel bars inside” and try the same weight again.',
  ],
  predict: {
    question: 'You pull a glass bar 100 mm long until it breaks. How much longer does it get before it snaps?',
    options: [
      'About 20 mm longer, like steel',
      'Less than a tenth of a millimetre',
      'Several times longer, like rubber',
    ],
    answer: 1,
    check: 'Choose “Glass”, leave the scratch in and move “Pull” slowly to the right. Read off how long a 100 mm bar is now.',
    explain: 'Glass snaps at about 0.07 % stretch: 100 mm becomes about 100.07 mm. Its atoms are locked by strong bonds, so nothing slides to blunt a growing crack.',
  },
  quiz: [
    {
      q: 'A metal spoon bends when you drop it hard, but a china mug shatters. What is the main reason?',
      options: [
        'Metal atoms sit in layers that can slide over each other',
        'Metal is harder than china, so cracks cannot start in it',
        'China is full of tiny air bubbles that burst on impact',
      ],
      answer: 0,
      why: 'Layers of metal atoms can slide while the shared electrons hold them together, so the spoon bends. In china the bonds are locked in place, so a crack runs straight through.',
    },
    {
      q: 'Builders use steel, not pure iron, for beams and bridges. What does the little carbon in steel do?',
      options: [
        'It makes the metal lighter for its size',
        'It stops the metal from ever rusting',
        'It jams the layers of iron atoms so they slide less',
      ],
      answer: 2,
      why: 'Carbon atoms are a different size from iron atoms and get in the way of sliding layers, so steel is stronger. Ordinary steel still rusts; stainless steel resists rust because of its chromium.',
    },
    {
      q: 'Many ships have blocks of zinc bolted to the hull below the waterline. What are they for?',
      options: [
        'They add weight low down to keep the ship upright',
        'They corrode in the sea water instead of the steel',
        'They stop barnacles and weed from growing on the hull',
      ],
      answer: 1,
      why: 'Zinc reacts more readily than iron. In salt water the zinc slowly corrodes and protects the steel hull. These sacrificial anodes are replaced when they wear away.',
    },
  ],
  sources: [
    { title: 'OpenStax University Physics Vol. 1, 12.3 — Stress, Strain, and Elastic Modulus', url: 'https://openstax.org/books/university-physics-volume-1/pages/12-3-stress-strain-and-elastic-modulus' },
    { title: 'OpenStax Chemistry 2e, 10.5 — The Solid State of Matter', url: 'https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter' },
    { title: 'OpenStax Chemistry 2e, 17.6 — Corrosion', url: 'https://openstax.org/books/chemistry-2e/pages/17-6-corrosion' },
    { title: 'DoITPoMS (University of Cambridge) — Mechanical Testing of Metals', url: 'https://www.doitpoms.ac.uk/tlplib/mechanical_testing_metals/index.php' },
    { title: 'Polymers (2024) — Effect of Proteins on the Vulcanized Natural Rubber Crosslinking Network Structure and Mechanical Properties', url: 'https://www.mdpi.com/2073-4360/16/21/2957' },
  ],
};
