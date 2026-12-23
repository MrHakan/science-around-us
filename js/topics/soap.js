export default {
  id: 'soap',
  title: 'Soap and other go-betweens',
  field: 'chemistry',
  simple: [
    'A soap molecule has two ends: a head that holds on to water and a long tail that slips into grease.',
    'Many of them surround a bit of grease, roll it up into tiny balls and keep these floating, so that water can carry them away.',
    'The same trick holds mayonnaise together, helps you digest fat, and breaks the fatty coat of some viruses.',
  ],
  sections: [
    {
      title: 'One molecule, two tastes',
      body: [
        '<p>Oil and water do not mix. Shake them as hard as you like: after a while the oil floats on top again. Water molecules pull on each other strongly, and oil has nothing to offer them. So water pushes oil out.</p>',
        '<p>Soap settles the quarrel, because it belongs to both sides. Its head carries an electric charge, and water molecules crowd around it. Its tail is a chain of twelve to eighteen carbon atoms with hydrogen. That is nearly the same as in fat or oil, and it mixes with them well.</p>',
        '<p>Molecules with two such ends are called <span class="term" data-def="A substance whose molecules have one end that holds on to water and one that avoids it. Soap, detergents and egg yolk contain such substances.">surfactants</span>. Washing-up liquid, shampoo and laundry powder all rely on them.</p>',
      ].join(''),
    },
    {
      title: 'What soap does in water',
      body: [
        '<p>Put soap into plain water and its tails are in the wrong place. The first molecules go to the surface and stand on their heads, tails up in the air. This layer weakens the pull of the surface. Water then spreads out and creeps into cloth instead of forming beads. It can also stretch into thin films: soap bubbles.</p>',
        '<p>When the surface is full, the next molecules gather in tiny balls, with all tails inside and all heads outside. Such a ball is a <span class="term" data-def="A tiny ball of some fifty to a hundred soap molecules, with the tails inside and the heads outside in the water.">micelle</span>. It is only a few millionths of a millimetre wide. Inside there is a little room without water, where grease can hide.</p>',
      ].join(''),
    },
    {
      title: 'How grease leaves your hands',
      body: [
        '<p>When soap reaches a patch of grease, the tails push in and the heads stay in the water. The patch gets a coat that water likes. It draws in its edges, rolls up and hardly touches the skin any more. A little rubbing is enough to break it off.</p>',
        '<p>Small drops of oil, spread through water, form an <span class="term" data-def="Tiny drops of one liquid spread through another that it does not mix with, such as oil drops in water. Milk is one.">emulsion</span>. Without soap the drops would soon join up again. With soap all of them wear charged heads on the outside, and equal charges push each other away. So they stay small and are rinsed off, along with the dirt and germs in them.</p>',
        '<p>Warm water helps, because it makes grease softer. But rubbing and rinsing matter most. Soap without water only spreads the grease around.</p>',
      ].join(''),
    },
    {
      title: 'Go-betweens everywhere',
      body: [
        '<p>Mayonnaise is mostly oil, in tiny drops, in a little vinegar or lemon juice. What holds it together are proteins and lecithin from the egg yolk. Like soap, they have parts that like water and parts that like fat. Milk works in a similar way: proteins and lecithin-like molecules wrap its drops of fat.</p>',
        '<p>Your body uses the trick too. Your liver makes bile, which breaks up fat from food into tiny drops, so that you can digest it. And every cell of your body is wrapped in a double layer of two-ended molecules.</p>',
        '<p>Flu and corona viruses carry such a wrapping as well, and that is their weak spot. Soap molecules squeeze into it. With enough of them it can tear. Viruses without a wrapping, such as norovirus, are not harmed by soap. They are only washed away.</p>',
      ].join(''),
    },
    {
      title: 'How soap is made', deeper: true,
      body: [
        '<p>A fat molecule consists of three long chains, tied together at one end by a small molecule called glycerol. Boil fat with a strong base such as sodium hydroxide, and the ties break. Each chain gets a charged end, −COO<sup>−</sup>, with a sodium ion next to it. That is soap. The glycerol is left over and is often kept in, because it is kind to the skin.</p>',
        '<p>In hard water, soap has a problem. Calcium ions carry a double charge, and each grabs two soap molecules. The result does not dissolve and forms the grey ring in the bath tub. Modern detergents have other heads, for example sulphate, which calcium hardly disturbs.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>People have washed with mixtures of fat and wood ash for thousands of years. Ash gives water a strong base, so they made soap without knowing what it was.</p>',
        '<p>In the early nineteenth century the French chemist Michel Eugène Chevreul took fats and soaps apart and found the long acids inside. Around 1913 James William McBain noticed that strong soap solutions carried electricity better than they should. He suggested that the molecules gather in charged clusters, the micelles. Colleagues did not believe him at first.</p>',
        '<p>In 1917 Irving Langmuir measured films of oily molecules on water and showed that they stand upright, only one molecule thick.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The water molecules are not drawn, and sizes are not to scale. A real micelle has about sixty molecules instead of 26. A real drop of grease carries millions of them, and it is a thousand times larger than drawn next to its soap. The surface curve and the 2.4 grams per litre belong to one common detergent, sodium dodecyl sulphate. Other soaps form balls at other amounts. The loss under “Hard water” is an estimate for true soap in water rich in lime.</p>',
        '<p>Under “Greasy skin” the times are made up. Only the order of events is right, and that rubbing speeds things up.</p>',
        '<p>The envelope under “Virus” is drawn three times too thick, and it falls apart in a neat way. In experiments some soaps tore the envelope, while others left it whole and still made the virus harmless. The bars in the chart are measured values: one soap test in a dish, and one study of washing hands with two harmless viruses that stand in for the dangerous ones. In that study plain water removed about as many viruses as soap did, so do not skip washing when there is no soap.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A drop of washing-up liquid in a greasy pan drives the fat aside: soap covers the surface and pulls it apart.',
    'Mayonnaise holds together because of proteins and lecithin from egg yolk, natural go-betweens.',
    'Shampoo takes the oil out of your hair, and conditioner puts a thin film back.',
    'Wet, dirty clothes come clean in soapy water because it creeps between the fibres.',
    'Hand sanitizer works differently: its alcohol attacks many germs, but it does not remove grease or dirt.',
  ],
  misconception: {
    wrong: 'Soap kills all germs, like a poison.',
    right: 'Soap mainly loosens germs so that water can carry them away. Some of them, such as flu and corona viruses, are also damaged by it. For most others, rubbing and rinsing do the work.',
  },
  relation: {
    formula: '<i>c</i><sub>balls</sub> = <i>c</i> − <i>c</i><sub>0</sub>',
    meaning: 'Up to the amount c<sub>0</sub>, soap molecules float singly or sit at the surface. All soap added beyond that goes into balls. For the detergent in the lab, c<sub>0</sub> is 2.4 grams per litre.',
  },
  tryThis: [
    'Move “Soap in the water” slowly from 0 to 6. First the surface fills up. The balls appear only beyond 2.4 grams per litre.',
    'Set “Soap in the water” to 3 and switch on “Hard water”. Grey scum sinks down, and all the balls are gone.',
    'Show “Greasy skin” and switch on “Add soap”. Watch how slowly the grease rolls up. Then press “Start again” with “Rub” switched on.',
    'Show “Virus” and switch on “Add soap”. Then change “Kind of virus” and compare.',
  ],
  predict: {
    question: 'You hold greasy skin under running water, without soap, for half a minute. How much of the grease goes?',
    options: [
      'Nearly all of it',
      'About half of it',
      'Hardly any of it',
    ],
    answer: 2,
    check: 'Show “Greasy skin”, switch on “Run water” and wait. Then switch on “Add soap” and “Rub” as well.',
    explain: 'Water molecules hold on to each other and find nothing to grip in grease. Only when soap wraps the grease in water-loving heads can the water take it along.',
  },
  quiz: [
    {
      q: 'What makes a soap molecule special?',
      options: [
        'It eats up grease and turns it into water',
        'One end holds on to water, the other slips into grease',
        'It is so heavy that it pulls dirt to the bottom',
      ],
      answer: 1,
      why: 'The head carries a charge and holds on to water. The tail is built like fat. So one molecule links two things that otherwise avoid each other.',
    },
    {
      q: 'Mayonnaise is oil and vinegar, yet it does not separate. Why?',
      options: [
        'Egg yolk contains molecules with a water end and a fat end',
        'The oil has dissolved in the vinegar like sugar',
        'Beating has turned the oil into a solid',
      ],
      answer: 0,
      why: 'Proteins and lecithin from the yolk wrap every drop of oil. Their water-loving parts point outwards, so the drops cannot join up. They do the same job as soap.',
    },
    {
      q: 'Norovirus has no fatty envelope. Does washing your hands with soap still help?',
      options: [
        'No, because soap cannot harm it',
        'Yes, because soap tears its shell apart',
        'No, only very hot water helps',
        'Yes, because it is loosened and rinsed away',
      ],
      answer: 3,
      why: 'Soap does not destroy this virus. But together with rubbing and running water it takes the virus off your skin, and that is what counts.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, 11.5 — Colloids', url: 'https://openstax.org/books/chemistry-2e/pages/11-5-colloids' },
    { title: 'Hubbe et al. (2022) — Detergency mechanisms and cellulosic surfaces: A review', url: 'https://doi.org/10.15376/biores.17.4.hubbe' },
    { title: 'Routh et al. (1996) — Soaps: From the phoenicians to the 20th century—A historical review', url: 'https://doi.org/10.1016/0738-081x(95)00101-k' },
    { title: 'Yamamoto et al. (2026) — Differential mechanisms of SARS-CoV-2 inactivation by anionic surfactants', url: 'https://doi.org/10.1038/s41598-026-36858-8' },
    { title: 'Anderson et al. (2023) — Investigating the Efficacy of Various Handwashing Methods against Enveloped and Non-Enveloped Viruses', url: 'https://doi.org/10.4269/ajtmh.22-0287' },
  ],
};
