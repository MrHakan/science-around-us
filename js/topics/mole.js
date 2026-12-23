export default {
  id: 'mole',
  title: 'Counting atoms: the mole',
  field: 'chemistry',
  simple: [
    'Atoms are far too small to count one by one, so chemists count them by weighing them in giant fixed batches.',
    'One batch, called a mole, always holds about six hundred thousand billion billion particles, no matter what substance you weigh.',
    'Because different atoms have different weights, one mole of water weighs about 18 grams while one mole of gold weighs about 197 grams.',
  ],
  sections: [
    {
      title: 'Counting by weighing',
      body: [
        '<p>Imagine trying to count ten thousand rice grains by hand. You would lose track in minutes. A faster way is to weigh a hundred grains, find their weight, and then weigh out the pile you need.</p>',
        '<p>Chemists face a much bigger counting problem. A single drop of water holds billions of billions of molecules. Counting them one by one is impossible.</p>',
        '<p>So chemists bundle particles into a huge fixed group called a <span class="term" data-def="A fixed counting unit for particles: about 6 × 10²³ atoms, molecules or ions.">mole</span>. Just as a dozen always means twelve eggs, a mole always means the same vast number of particles.</p>',
      ].join(''),
    },
    {
      title: 'How big is a mole?',
      body: [
        '<p>One mole holds about 6 followed by 23 zeros of particles. That number is so large that everyday pictures struggle to hold it.</p>',
        '<p>A mole of seconds is about 19 million billion years. That is more than a million times the age of the universe.</p>',
        '<p>Yet atoms are so tiny that a mole of them fits easily in your hand. One mole of water weighs about 18 grams, which is a little more than a tablespoon. One mole of pencil-lead carbon weighs about 12 grams, and one mole of table salt weighs about 58 grams.</p>',
      ].join(''),
    },
    {
      title: 'Same count, different weights',
      body: [
        '<p>A dozen apples weighs far more than a dozen peas, even though both groups have twelve pieces. Moles work in the same way.</p>',
        '<p>Each kind of atom has its own mass, so one mole of each substance has its own <span class="term" data-def="The mass in grams of one mole of a substance.">molar mass</span>. A gold atom is about eleven times heavier than a water molecule. One mole of gold therefore weighs about 197 grams, while one mole of water weighs about 18 grams.</p>',
        '<p>Gases have a neat surprise. At room temperature and normal air pressure, one mole of almost any gas fills about 24 litres. That is roughly the size of a small backpack, whether the gas is light hydrogen or heavy oxygen.</p>',
      ].join(''),
    },
    {
      title: 'Recipes in chemistry',
      body: [
        '<p>When you make cheese sandwiches, you pair slices of bread with slices of cheese. If you run out of bread first, the extra cheese sits unused on the plate.</p>',
        '<p>Chemical reactions follow the same rule, counted in moles rather than slices. To make water, two moles of hydrogen gas react with one mole of oxygen gas to make two moles of water.</p>',
        '<p>Whichever ingredient runs out first is the <span class="term" data-def="The starting substance that runs out first in a reaction and stops more product from forming.">limiting reactant</span>. It decides how much product you get, while the extra amount of the other ingredient is left over untouched.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1811 the Italian scientist Amedeo Avogadro proposed that equal volumes of gases at the same temperature and pressure contain equal numbers of particles. Few chemists accepted the idea during his lifetime.</p>',
        '<p>Decades later, measurements of gas behaviour, electrical charge and Brownian motion all gave the same huge count per mole, named the <span class="term" data-def="The exact number of particles in one mole: 6.022 140 76 × 10²³.">Avogadro constant</span> in his honour. In 2019 international metrology bodies fixed the Avogadro constant as an exact number: 6.022 140 76 × 10<sup>23</sup> particles per mole.</p>',
        '<p>Because the scale was matched to atomic masses, a particle’s mass in atomic mass units equals the mass of one mole in grams. Carbon is 12.011 g/mol, hydrogen is 1.008 g/mol and oxygen is 15.999 g/mol, which gives water 18.02 g/mol.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The samples on the shelf are pure and have the right size compared with each other, but salt is drawn as a tidy heap without the air between its grains. The nuts are all exactly alike; real ones differ a little, and so do the atoms of many elements. The silicon ball leaves out a thin skin of oxide and the few missing atoms that researchers had to correct for.</p><p>For Caesar’s breath we take half a litre and assume it is mixed evenly through all the air. Nearly all of its carbon dioxide and most of its oxygen have since reacted or dissolved in the sea, so the true number is almost a fifth lower. The layer of air around the globe is drawn about twenty times too thick.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Just over a tablespoon of water (18 grams) holds one mole of water molecules.',
    'A level teaspoon of table salt (about 6 grams) holds about a tenth of a mole of salt: a tenth of a mole of sodium ions and a tenth of a mole of chloride ions.',
    'A bicycle pump pushing 24 litres of air at room temperature moves about one mole of gas molecules.',
    'Bakers and chemists both follow recipes by proportion: when one ingredient runs out, no more product can be made.',
  ],
  misconception: {
    wrong: 'A mole of anything weighs the same.',
    right: 'A mole is a count of particles, not a fixed weight. One mole of sugar weighs nearly twenty times as much as one mole of water, even though both contain the same number of molecules.',
  },
  relation: {
    formula: '<i>n</i> = <i>m</i> / <i>M</i> &nbsp;&nbsp;and&nbsp;&nbsp; <i>N</i> = <i>n</i> × <i>N</i><sub>A</sub>',
    meaning: 'The number of moles n equals the sample mass m (in grams) divided by the molar mass M (in grams per mole). The particle count N equals n times the Avogadro constant N<sub>A</sub> (6.022 140 76 × 10²³ mol⁻¹).',
  },
  tryThis: [
    'Put Water, Carbon, Iron, Salt, Gold and Sugar on the scale one after the other, always at 1.0 mol. The weight changes every time, the number of particles never does.',
    'Compare Gold with Water. The gold cube is smaller than the sip of water, but weighs eleven times as much.',
    'Choose “Count by weighing”, set “Scoops of nuts” to 1 and work out the number from the weight. Then press “Count to check”.',
    'Choose “Caesar’s breath” and press “Take a breath” ten times. The average settles somewhere between one and two.',
  ],
  predict: {
    question: 'The scale shows 1 mole of water weighing about 18 grams. You swap in 1 mole of gold. What will the scale show?',
    options: [
      'The same 18 grams, since a mole is a fixed amount',
      'About eleven times more than the water',
      'Less, because the gold cube is so much smaller',
    ],
    answer: 1,
    check: 'Choose “One mole”, keep “Amount” at 1.0 mol, switch “On the scale” from Water to Gold, and read the scale.',
    explain: 'A mole is a count of particles, not a weight. Each gold atom is about eleven times heavier than a water molecule, so the same count weighs about 197 grams instead of 18.',
  },
  quiz: [
    {
      q: 'Just over a tablespoon of water holds one mole of water molecules. Roughly how many molecules is that?',
      options: [
        'About 6 followed by 23 zeros',
        'About eight billion, like people on Earth',
        'About six hundred thousand',
      ],
      answer: 0,
      why: 'One mole is about 6 × 10²³ particles: 6 followed by 23 zeros. Water molecules are so tiny that this vast number fits in about 18 grams of water.',
    },
    {
      q: 'At room temperature, one balloon holds a mole of hydrogen and another holds a mole of oxygen. How do their sizes compare?',
      options: [
        'The oxygen balloon is far bigger, as oxygen is heavier',
        'The hydrogen balloon is bigger, as hydrogen is lighter',
        'They are about the same size, roughly 24 litres each',
      ],
      answer: 2,
      why: 'At room temperature and normal air pressure, one mole of almost any gas fills about 24 litres, whether it is light hydrogen or heavy oxygen. The number of particles sets the volume, not their weight.',
    },
    {
      q: 'A fuel cell in a bus combines 2 moles of hydrogen with every mole of oxygen. It gets 10 moles of hydrogen and 6 of oxygen. Which runs out first?',
      options: [
        'Oxygen, because there is less of it',
        'Hydrogen, because it is needed twice over',
        'Both run out at the same moment',
      ],
      answer: 1,
      why: 'Ten moles of hydrogen need only 5 moles of oxygen. Hydrogen runs out first, so it is the limiting reactant, and 1 mole of oxygen is left over. The recipe ratio decides, not which pile is smaller.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 3.1: Formula Mass and the Mole Concept', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/3-1-formula-mass-and-the-mole-concept' },
    { title: 'Chemistry 2e, section 4.3: Reaction Stoichiometry', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/4-3-reaction-stoichiometry' },
    { title: 'BIPM — SI base unit: mole', url: 'https://www.bipm.org/en/si-base-units/mole' },
    { title: 'NIST CODATA — Avogadro constant', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?na' },
  ],
};
