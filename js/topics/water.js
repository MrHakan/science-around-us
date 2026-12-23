export default {
  id: 'water',
  title: 'Molecules, polarity and water',
  field: 'chemistry',
  simple: [
    'A water molecule is bent like a boomerang, with a slightly negative side and a slightly positive side.',
    'Those opposite sides pull neighbouring molecules together into a shifting web of weak links called hydrogen bonds.',
    'That sticky web keeps water liquid at room temperature, calms coastal weather and makes frozen ice float.',
  ],
  sections: [
    {
      title: 'Why water is bent and lopsided',
      body: [
        '<p>Watch raindrops cling to a window or ice cubes float in a glass. Both happen because of the shape of a single water molecule.</p>',
        '<p>Each water molecule has one oxygen atom joined to two hydrogen atoms. Instead of sitting in a straight line, the molecule bends at an angle of about 104.5 degrees, a little wider than the corner of a square.</p>',
        '<p>Oxygen pulls on the shared electrons much harder than hydrogen does. That uneven tug leaves the oxygen side slightly negative and the two hydrogen sides slightly positive.</p>',
        '<p>Because the molecule is bent, those pulls do not cancel out. Every water molecule ends up with two electrically opposite ends: a slightly negative oxygen end and a slightly positive hydrogen end. Chemists call a lopsided molecule like this a <span class="term" data-def="A molecule with a slightly positive end and a slightly negative end, because its atoms share electrons unevenly and its shape stops those pulls from cancelling.">polar molecule</span>.</p>',
      ].join(''),
    },
    {
      title: 'Sticky links between neighbours',
      body: [
        '<p>Because each water molecule is a polar molecule, neighbours attract one another. The slightly positive hydrogen of one molecule tugs on the slightly negative oxygen of the next. This electrical attraction is a <span class="term" data-def="A weak pull between a slightly positive hydrogen atom on one molecule and a slightly negative atom, such as oxygen, on a neighbour.">hydrogen bond</span>.</p>',
        '<p>One hydrogen bond is only about 5 to 10 percent as strong as the tight <span class="term" data-def="A strong chemical link formed when two atoms share electrons inside a molecule.">covalent bond</span> holding a water molecule together. Yet a glass of water holds about ten million million million million hydrogen bonds, and they snap and reform every instant.</p>',
        '<p>That shifting web makes water far harder to boil than similar molecules. Water’s heavier chemical cousins all boil below freezing: hydrogen sulfide at −60 °C, hydrogen selenide at −41 °C and hydrogen telluride at about −2 °C. Without hydrogen bonds, water would boil near −80 °C and Earth’s oceans would be steam. Instead, water boils at 100 °C.</p>',
      ].join(''),
    },
    {
      title: 'Why ice floats and salt dissolves',
      body: [
        '<p>Hydrogen bonds give water four unusual traits that life depends on:</p>',
        '<ul> <li><strong>Ice floats</strong> — When water freezes, hydrogen bonds lock the molecules into open six-sided rings with empty space inside. Solid ice is about 8 percent less dense than liquid water. Ponds and polar seas therefore freeze from the top down instead of turning solid from the bottom up.</li> <li><strong>Oceans calm the climate</strong> — Warming water takes energy to speed molecules up and also to bend and break hydrogen bonds. This high <span class="term" data-def="The amount of heat needed to raise a substance’s temperature by one degree. Water’s hydrogen bonds let it soak up a lot of heat without warming fast.">heat capacity</span> lets oceans soak up summer heat and release it slowly in winter, moderating coastal climates.</li> <li><strong>Water beads into drops</strong> — Surface molecules have no neighbours above them, so they pull inward tightly. This <span class="term" data-def="The inward pull at a liquid’s surface that makes it act like a stretched skin.">surface tension</span> lets water form round drops and lets pond skaters walk across a stream.</li> <li><strong>Salt and sugar dissolve easily</strong> — Polar water molecules crowd around charged salt particles and polar sugar molecules, pulling them apart. Non-polar oils have no charged ends for water to grab, so oil stays separate.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Why water bends, and the boiling-point trend', deeper: true,
      body: [
        '<p>In H<sub>2</sub>O, oxygen shares two electron pairs with hydrogen and also carries two unshared “lone pairs” of outer electrons. All four electron pairs repel one another — a rule called <span class="term" data-def="Valence-shell electron-pair repulsion: electron pairs around an atom push apart as far as possible, setting a molecule’s shape.">VSEPR</span> (valence-shell electron-pair repulsion) — pushing the two hydrogens to about 104.5°. Straight carbon dioxide (O=C=O) has no lone pairs on carbon, so its opposing pulls cancel out.</p>',
        '<p>Oxygen’s electronegativity is 3.44 versus hydrogen’s 2.20, giving oxygen a partial negative charge (δ−) and each hydrogen a partial positive charge (δ+). In bent water those pulls add up into an electric <span class="term" data-def="A pair of opposite electric charges separated by a small distance, such as the positive and negative ends of a polar molecule.">dipole</span>. That polarity lets water pull apart charged ions such as Na<sup>+</sup> and Cl<sup>−</sup> in table salt while excluding non-polar oils (“like dissolves like”).</p>',
        '<p>The boiling-point chart compares two periodic-table families. Group 14 hydrides (CH<sub>4</sub> at −161.5 °C, SiH<sub>4</sub> at −112 °C, GeH<sub>4</sub> at −88 °C, SnH<sub>4</sub> at −52 °C) are symmetric and non-polar, boiling higher as they get heavier. Group 16 hydrides follow the same trend from H<sub>2</sub>Te (−2 °C) down to H<sub>2</sub>Se (−41 °C) and H<sub>2</sub>S (−60 °C), predicting H<sub>2</sub>O near −80 °C rather than 100 °C.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1920 Wendell Latimer and Worth Rodebush proposed the hydrogen bond to explain why water, ammonia and hydrogen fluoride behave so differently from heavier cousins in the same columns of the periodic table. X-ray studies in the 1920s by William Henry Bragg and William Barnes revealed the open, tetrahedral arrangement of oxygen atoms in ice.</p>',
        '<p>In 1933 John Desmond Bernal and Ralph Fowler worked out how the hydrogens sit in that lattice and used X-ray patterns of liquid water to show that the liquid keeps a broken, constantly rearranging version of the same network. Today neutron scattering and ultrafast infrared lasers track individual hydrogen bonds in liquid water forming, stretching and snapping every few picoseconds.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The ice in “Molecules” is a true piece of ordinary ice, with every molecule and hydrogen in an allowed place, and the lid follows the measured density. The liquid, however, is a simple crowd of balls that jostle and point their hydrogens at neighbours. Real molecules do this about a trillion times faster. Real water also likes to stay liquid a few degrees below zero until a first crystal forms.</p>',
        '<p>The lake cools through its surface alone, without wind, sun or snow. The pipe is given a typical strength of 300 bar; real pipes vary a lot, and freezing takes hours. On the road, the amount of melted ice follows the measured freezing points of salt water, but the arrows for leaving and returning molecules exaggerate the difference between them.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Ice cubes float in a glass — and a frozen lake shelters fish underneath — because frozen water’s open rings are about 8 percent less dense than liquid water.',
    'A full water bottle left in a freezer can crack as the expanding ice pushes outward.',
    'Coastal cities have milder summers and winters than inland towns at the same latitude because oceans soak up and release huge amounts of heat.',
    'Salad dressing separates into oil and vinegar because polar water molecules stick together and squeeze non-polar oil out.',
  ],
  misconception: {
    wrong: 'Boiling water breaks the water molecules themselves into hydrogen and oxygen gas.',
    right: 'Boiling only breaks the weaker hydrogen bonds between neighbouring water molecules; each H₂O molecule stays intact as steam.',
  },
  relation: {
    formula: '<i>ρ</i><sub>ice</sub> ≈ 0.917 g/cm³ &nbsp;&lt;&nbsp; <i>ρ</i><sub>water (4 °C)</sub> ≈ 1.000 g/cm³',
    meaning: 'Liquid water reaches its highest density near 4 °C as the open ice lattice collapses into tighter packing; freezing expands the volume by about 9 percent.',
  },
  tryThis: [
    'In “Molecules”, press “Freeze the water”. The crowd turns into rows and the lid rises past the red line.',
    'Turn the ice so that you look at it from the front. Open six-sided tunnels run through the whole crystal.',
    'Raise “Temperature” from 4 °C to 95 °C. The lid creeps up a little: warm water needs more room too, but far less than ice.',
    'Open “Frozen lake” and compare the bottom of the lake with “Pretend ice sinks” switched off and on.',
    'Open “Icy road”, spread 40 g/m² of salt and lower “Road temperature” step by step. Find out where salt stops working.',
  ],
  predict: {
    question: 'You cool liquid water below 0 °C so it freezes into ice. What happens to the space the water takes up?',
    options: [
      'It shrinks, so the level drops',
      'It grows, so the level rises',
      'It stays the same, so the level holds',
    ],
    answer: 1,
    check: 'In “Molecules”, press “Freeze the water” and watch the lid. The red line marks where it stood at 4 °C.',
    explain: 'The lid ends up about 9 percent higher. Hydrogen bonds hold the molecules in open six-sided rings with empty space inside, so the density drops to about 0.92 g/cm³ and ice floats on liquid water.',
  },
  quiz: [
    {
      q: 'Ice cubes bob at the top of a glass of water instead of sinking. Why?',
      options: [
        'Air bubbles trapped inside the ice hold it up',
        'Its molecules lock into open rings with gaps',
        'Solids always float on top of liquids',
      ],
      answer: 1,
      why: 'When water freezes, hydrogen bonds hold the molecules in open six-sided rings with empty space inside. Ice is therefore less dense than liquid water, so it floats even when it has no bubbles.',
    },
    {
      q: 'A pan of water reaches a rolling boil and big bubbles rise. What is inside those bubbles?',
      options: [
        'Air that was dissolved in the water',
        'Hydrogen and oxygen gas from split molecules',
        'Whole water molecules that broke free as steam',
      ],
      answer: 2,
      why: 'Boiling breaks only the weak hydrogen bonds between neighbouring molecules. Each H₂O molecule stays whole and escapes as steam. Splitting the molecules into hydrogen and oxygen needs far more energy than boiling does.',
    },
    {
      q: 'You shake oil and vinegar together for a salad, but they soon separate again. Why?',
      options: [
        'Water molecules cling together and leave the oil out',
        'Oil molecules are too big to fit between water molecules',
        'Oil and water push each other away like two magnets',
      ],
      answer: 0,
      why: 'Vinegar is mostly water. Polar water molecules pull on each other through hydrogen bonds. Non-polar oil has no charged ends for water to grab, so the water holds together and the oil gathers in its own layer.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 10.1: Intermolecular Forces', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/10-1-intermolecular-forces' },
    { title: 'Chemistry 2e, section 7.6: Molecular Structure and Polarity', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity' },
    { title: 'Biology 2e, section 2.2: Water', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/2-2-water' },
  ],
};
