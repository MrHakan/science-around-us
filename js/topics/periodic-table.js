export default {
  id: 'periodic-table',
  title: 'The periodic table',
  field: 'chemistry',
  simple: [
    'The periodic table puts all 118 known elements in order of how many protons they have.',
    'Elements in the same column share the same number of outer electrons, so they behave like chemical cousins.',
    'An element’s spot on the map tells you its size, whether it is a metal, and how strongly it reacts.',
  ],
  sections: [
    {
      title: 'A map, not a list',
      body: [
        '<p>A wall calendar stacks days into rows of seven so every Monday lines up. The periodic table does the same thing for all 118 known elements, from hydrogen (1 proton) to oganesson (118 protons).</p>',
        '<p>Line the elements up by <span class="term" data-def="The number of protons in an atom, which decides which element it is.">atomic number</span>, and their chemical behaviour repeats in a clear rhythm. Start a new row each time a new electron shell begins, and a flat list turns into a map.</p>',
        '<p>Each row across is a <span class="term" data-def="A horizontal row of the periodic table; moving down one row adds a new shell of electrons.">period</span>, adding one more electron shell. Each column down is a <span class="term" data-def="A vertical column of the periodic table whose elements have the same number of outer electrons and similar chemistry.">group</span>, gathering elements with the same number of outer electrons and matching behaviour. Group 1 holds the soft, fiercely reactive alkali metals (lithium, sodium, potassium). Group 17 holds the reactive halogens (fluorine, chlorine, bromine). Group 18 holds the unreactive noble gases (helium, neon, argon).</p>',
      ].join(''),
    },
    {
      title: 'Patterns across the table',
      body: [
        '<p>Moving right across a row adds protons one by one. Moving down a column adds whole new electron shells. Together, those two shifts create smooth trends across the whole map:</p>',
        '<ul> <li><strong><span class="term" data-def="The size of an atom, measured from its centre to the edge of its electron cloud.">Atomic radius</span></strong> generally shrinks from left to right across a row, because extra protons pull the same shell tighter. It grows going down a column as new shells stack on top.</li> <li><strong><span class="term" data-def="The energy needed to pull an outer electron off an atom.">Ionisation energy</span></strong> rises toward the upper right, where atoms are small and hold their electrons tightly.</li> <li><strong><span class="term" data-def="A measure of how strongly an atom pulls shared electrons toward itself in a chemical bond.">Electronegativity</span></strong> peaks at fluorine (3.98) in the upper right. It drops lowest among the big alkali metals in the lower left (caesium 0.79, francium 0.70).</li> </ul>',
      ].join(''),
    },
    {
      title: 'Metals, non-metals and the step between',
      body: [
        '<p>Think of a copper wire, a breath of air and a computer chip. Those three belong to three different regions of the table.</p>',
        '<p>More than three-quarters of the elements are <span class="term" data-def="Elements that hold their outer electrons loosely, so they conduct heat and electricity, shine and bend.">metals</span>, filling the left and middle. Their outer electrons are held loosely, so metals carry heat and electricity, reflect light and bend without snapping. At the upper right sit the <span class="term" data-def="Elements that hold their electrons tightly, including gases like oxygen and brittle solids like carbon.">non-metals</span> — gases like oxygen and nitrogen, or brittle solids like carbon and sulfur — which grip their electrons tightly.</p>',
        '<p>Between them runs a narrow diagonal strip of <span class="term" data-def="Elements sitting between metals and non-metals whose ability to conduct electricity can be tuned.">metalloids</span> such as silicon and germanium. Sitting halfway between conductors and insulators, their electrical behaviour can be tuned with tiny impurities, which is why silicon runs modern microchips.</p>',
      ].join(''),
    },
    {
      title: 'How we found out: Mendeleev’s gaps', deeper: true,
      body: [
        '<p>In 1869 the Russian chemist Dmitri Mendeleev arranged the roughly 63 elements then known into a table by chemical family and atomic weight. Where the pattern seemed to break, he refused to force an element into the wrong family; instead he left empty boxes and predicted the missing elements’ weights, densities and melting points.</p>',
        '<p>Within twenty years three of those predicted elements were discovered: gallium in 1875, scandium in 1879 and germanium in 1886, each matching Mendeleev’s numbers remarkably closely. In 1913 Henry Moseley measured the X-ray spectra of elements and proved that atomic number (proton count), rather than atomic weight, is the true key that puts every element in its exact place.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>To fit neatly on a table, the usual 18-column layout lifts the lanthanides and actinides out into two rows at the front. In a strict layout they sit between columns 2 and 3, which makes the map 32 columns wide. “Atom size” uses PubChem’s van der Waals radii, so neighbours show small bumps instead of a smooth slope. A tile that lies almost flat has no measured value.</p>',
        '<p>Melting and boiling also depend on pressure. The Temperature slider assumes normal sea-level pressure, where arsenic turns straight from solid to gas. The heaviest elements decay too quickly for anyone to melt a lump of them.</p>',
        '<p>In “Two balloons” each ball stands for about 10<sup>22</sup> particles, the arrows show the lift of the gas without the weight of the rubber, and the fire is slowed down. In “Iron and gold” the years are a rough guess: how fast iron rusts depends on rain, salt and air. Real rust also holds water, and its atoms are not stacked as neatly as here.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Lithium, at the top of group 1, is the lightest of all metals and gives up its outer electron easily. That is why lithium-ion batteries store a lot of energy per gram.',
    'Gallium melts at about 30 °C (303 K), so a solid lump turns into a silvery puddle in the palm of your hand.',
    'Only two elements — mercury and bromine — are liquid at room temperature (25 °C / 298 K).',
    'Silicon and germanium sit next to carbon in group 14 and share its four-bond pattern, making silicon the backbone of computer chips.',
  ],
  misconception: {
    wrong: 'The periodic table is an arbitrary filing system arranged alphabetically or by discovery date.',
    right: 'Its rows and columns come directly from electron shells; an element’s address predicts its size, bonding and reactivity.',
  },
  relation: {
    formula: 'Period = electron shells &nbsp;·&nbsp; Main group = outer electrons',
    meaning: 'For main-group elements (columns 1–2 and 13–18), the row tells you how many shells hold electrons and the column’s last digit tells you how many sit in the outermost shell (except helium, which is full with 2).',
  },
  tryThis: [
    'Press “Find gold”, then set the height to “Electronegativity”. Gold becomes the tallest of all the metals.',
    'Press “Warm to 32 °C”. Gallium (Ga) and caesium (Cs) turn blue: they melt, next to mercury and bromine, which were liquid already. Francium (Fr) changes too, but its melting point is only an estimate.',
    'Set the colour to “Solid, liquid or gas” and drag Temperature up to about 1,540 °C. Iron melts, while tungsten (W) stays solid until 3,422 °C.',
    'Press “Mendeleev’s gaps”. Scandium, gallium and germanium rise: he left their places empty and described them before anyone had seen them.',
    'Press “Bring a flame” and compare what the two balloons leave behind.',
  ],
  predict: {
    question: 'Heavier elements hold more protons and electrons. Where on the table do you expect to find the biggest atoms?',
    options: [
      'Lower right, where the heaviest elements sit',
      'Lower left, among the alkali metals',
      'Upper right, near fluorine and neon',
    ],
    answer: 1,
    check: 'Set “Height of the tiles” to “Atom size”. The tallest tiles are the biggest atoms; click one to read its radius.',
    explain: 'The biggest atoms are caesium and francium in the lower left. Going down a column adds electron shells, so atoms grow; going right, extra protons pull the shells tighter.',
  },
  quiz: [
    {
      q: 'Sodium reacts fiercely with water. Which element would you expect to behave most like it?',
      options: [
        'Potassium, in the same column',
        'Magnesium, next door in the same row',
        'Neon, which has one proton fewer',
      ],
      answer: 0,
      why: 'Elements in one column have the same number of outer electrons, so they behave alike. Sodium and potassium are both fiercely reactive alkali metals in group 1.',
    },
    {
      q: 'Computer chips are built from silicon rather than copper. What makes silicon so useful there?',
      options: [
        'It carries electricity better than any metal',
        'It never lets any electricity through',
        'Tiny impurities can tune how well it conducts',
      ],
      answer: 2,
      why: 'Silicon is a metalloid, halfway between conductors and insulators. Adding tiny amounts of impurities tunes how well it conducts, which is exactly what a chip needs.',
    },
    {
      q: 'A friend says the periodic table is just a filing system, like a phone book. What really decides where each element goes?',
      options: [
        'The year in which it was discovered',
        'Its number of protons and electron shells',
        'Whether it is a gas, a liquid or a solid',
      ],
      answer: 1,
      why: 'Elements go in order of their proton count, and a new row starts with each new electron shell. That is why elements in the same column behave alike.',
    },
  ],
  sources: [
    { title: 'Chemistry 2e, section 6.5: Periodic Variations in Element Properties', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/6-5-periodic-variations-in-element-properties' },
    { title: 'Chemistry 2e, section 2.5: The Periodic Table', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/2-5-the-periodic-table' },
    { title: 'PubChem Periodic Table of Elements', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/' },
  ],
};
