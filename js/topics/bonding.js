export default {
  id: 'bonding',
  title: 'Chemical bonds',
  field: 'chemistry',
  simple: [
    'Atoms join together by sharing or handing over outer electrons so their outer shells become full.',
    'How evenly they share decides the bond: equal or uneven sharing makes molecules like chlorine and water, a very one-sided pull makes salts, and roaming electrons hold metals together.',
    'Those bonds explain why copper wire bends and carries electricity, while salt crystals shatter if struck.',
  ],
  sections: [
    {
      title: 'Why atoms join together',
      body: [
        '<p>Salt, water, rock and the air you breathe are almost never made of lone, separate atoms. Except for the noble gases on the right edge of the periodic table, most atoms have partly filled outer electron shells. By sharing or handing over outer electrons, two atoms settle into a lower-energy state with full outer shells.</p>',
        '<p>The electric pull between negative electrons and positive nuclei holds the joined atoms together. Pulling a bond apart requires putting energy back in — that cost is the <span class="term" data-def="The amount of energy needed to break a chemical bond and pull two atoms apart.">bond energy</span>. Strong bonds like the triple bond in nitrogen gas make air calm and unreactive at room temperature. Weaker bonds break and rearrange easily.</p>',
      ].join(''),
    },
    {
      title: 'A tug of war over electrons',
      body: [
        '<p>Picture two people holding a blanket. Sometimes they share it evenly, and sometimes one pulls almost all of it away. Bonding between non-metals, or between a metal and a non-metal, works the same way.</p>',
        '<p>How hard an atom pulls on bonding electrons is its <span class="term" data-def="A number measuring how strongly an atom pulls shared electrons toward itself in a chemical bond.">electronegativity</span>. The difference between two atoms’ pulls places every bond along a smooth scale rather than inside hard boxes:</p>',
        '<ul> <li><strong><span class="term" data-def="A bond where two atoms pull on shared electrons almost equally, leaving the electron cloud balanced.">Non-polar covalent</span> (difference below about 0.4)</strong> — The two atoms pull almost equally, so the electron cloud sits evenly between them, as in chlorine gas or methane.</li> <li><strong><span class="term" data-def="A bond where one atom pulls shared electrons closer, leaving its end slightly negative and its partner slightly positive.">Polar covalent</span> (difference about 0.4 to 1.8)</strong> — The stronger atom pulls the electron cloud closer, leaving its end slightly negative and its partner slightly positive, as in hydrogen chloride and water.</li> <li><strong><span class="term" data-def="A bond where one atom pulls an electron almost completely from the other, creating positive and negative ions that attract.">Mostly ionic</span> (difference above about 1.8)</strong> — The pull is so one-sided that an electron effectively moves across. The positive ion and negative ion then lock together by electric attraction, as in table salt.</li> </ul>',
        '<p>Even table salt is not 100 percent ionic in a single isolated pair. Sharing and transfer are two ends of one electric pull.</p>',
      ].join(''),
    },
    {
      title: 'Metals and the sea of electrons',
      body: [
        '<p>Hit a salt crystal with a hammer and it shatters. Hit a copper bar and it bends without breaking. The difference is <span class="term" data-def="Bonding between metal atoms where outer electrons break loose and roam freely around a grid of positive cores.">metallic bonding</span>.</p>',
        '<p>When metal atoms meet other metal atoms, neither grips its outer electrons tightly. Instead of belonging to any single pair, those outer electrons break loose and roam freely as a shared “sea” around a neat grid of positive metal cores.</p>',
        '<p>Because those electrons drift freely, metals conduct electricity and heat easily. And because the pull works in every direction, layers of metal atoms can slide past each other under a hammer without breaking the bond.</p>',
      ].join(''),
    },
    {
      title: 'Symbols and bond energies', deeper: true,
      body: [
        '<p>Chemists write electronegativity as <em>χ</em> and the difference between two bonded atoms as Δ<em>χ</em>. In a polar covalent bond such as HCl or H<sub>2</sub>O, the slight negative and positive ends are marked δ− and δ+. Non-polar examples include Cl<sub>2</sub> and the C–H bonds of methane (CH<sub>4</sub>); a classic mostly ionic salt is NaCl.</p>',
        '<p>Bond energy is measured in kilojoules per mole (kJ/mol). The triple bond in nitrogen gas (N<sub>2</sub>) has a bond energy of about 945 kJ/mol, which is why nitrogen makes up most of the air yet barely reacts at room temperature.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1916 Gilbert N. Lewis proposed that non-metal atoms bond by sharing pairs of outer electrons. In 1932 Linus Pauling built the electronegativity scale from measured bond energies and showed that covalent and ionic bonds form one continuous spectrum — work that earned him the 1954 Nobel Prize in Chemistry.</p>',
        '<p>Simple tests confirm the differences: melted salt or salty water conducts electricity because its ions are free to move, whereas pure sugar water does not because covalent sugar molecules stay electrically neutral. X-ray diffraction maps the electron clouds directly inside crystals, showing dense bridges in covalent bonds and separated spheres in salts.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>For covalent and ionic pairs, the lab draws just two isolated atoms connected by a single bond. Real compounds form three-dimensional molecules (such as tetrahedral methane) or vast lattices containing trillions of alternating ions (a single grain of salt is a huge Na<sup>+</sup>/Cl<sup>−</sup> checkerboard, not isolated NaCl pairs). Some atoms also share two or three pairs of electrons in double or triple bonds, and real electron clouds are quantum orbitals rather than moving dots.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Table salt (NaCl) forms hard, brittle cubes that melt only at 801 °C because strong ionic pull locks every ion to six neighbours.',
    'Copper wiring carries electricity through your home because its roaming sea of electrons drifts easily under a voltage.',
    'Oil does not mix with water because oil’s C–H bonds (pull difference 0.35) are nearly non-polar, while water’s O–H bonds (1.24) are strongly polar.',
    'Nitrogen makes up about 78 percent of air yet barely reacts with your lungs because its two atoms share three pairs of electrons tightly.',
  ],
  misconception: {
    wrong: 'Every chemical bond is either purely covalent or purely ionic, with a sharp wall between them.',
    right: 'Covalent and ionic are ends of a smooth scale set by electronegativity difference; most bonds between different elements are partly polar.',
  },
  relation: {
    formula: 'Δ<i>χ</i> = |<i>χ</i><sub>B</sub> − <i>χ</i><sub>A</sub>|',
    meaning: 'The electronegativity difference Δχ between two bonded atoms predicts where the bond sits on the continuum: non-polar covalent (&lt; ~0.4), polar covalent (~0.4–1.8) or mostly ionic (&gt; ~1.8).',
  },
  tryThis: [
    'Click Cl₂, CH₄, HCl, H₂O and NaCl in order. Watch the electron cloud bulge toward the stronger atom until it jumps across.',
    'Click “Cu metal” (or pick any two metals like Fe and Al) to switch into the roaming electron-sea view.',
    'Drag either atom sideways to stretch the bond, then let go and watch the pair spring back.',
    'Pick sodium (Na) and fluorine (F) for the biggest pull difference in the lab (3.05, about 90 percent ionic).',
  ],
  predict: {
    question: 'You click Cl₂, then HCl, H₂O and NaCl in turn. How does the bond change from one to the next?',
    options: [
      'It jumps suddenly from shared to ionic at one point',
      'The electrons shift a little more toward one atom each time',
      'It stays the same, because every bond shares equally',
    ],
    answer: 1,
    check: 'Click Cl₂, HCl, H₂O and NaCl in turn. Watch the pin on the scale and the “Ionic share” readout.',
    explain: 'The pin slides along one smooth scale, and the ionic share climbs from 0 % to about 21 %, 32 % and 71 %. Covalent and ionic bonds are two ends of one scale, not separate boxes.',
  },
  quiz: [
    {
      q: 'Air is about 78 percent nitrogen, yet it does not react inside your lungs. Why not?',
      options: [
        'Its two atoms are locked by a very strong triple bond',
        'Nitrogen is a noble gas, so it never forms bonds',
        'Your lungs filter the nitrogen out before it can react',
      ],
      answer: 0,
      why: 'A nitrogen molecule is two atoms sharing three pairs of electrons. That triple bond takes a lot of energy to break, so nitrogen barely reacts at body temperature. It is not a noble gas: it does form compounds such as ammonia.',
    },
    {
      q: 'You hit a salt crystal and a copper bar with a hammer. The salt shatters, but the copper bends. Why?',
      options: [
        'Copper’s atoms are held more weakly, so the metal gives way',
        'Copper’s roaming electrons let its layers slide without breaking',
        'Salt dissolves in water, so its bonds must be fairly weak',
      ],
      answer: 1,
      why: 'In copper, outer electrons roam as a shared sea that pulls in every direction, so layers can slide past each other and stay bonded. Salt’s ions are locked in fixed places, so a hard blow cracks the crystal.',
    },
    {
      q: 'In a glass of water, each oxygen atom pulls the shared electrons harder than its hydrogen partners do. What does that uneven pull do?',
      options: [
        'Electrons move fully to oxygen, turning water into a salt',
        'Nothing, because shared electrons always sit in the middle',
        'The oxygen end becomes slightly negative, hydrogen slightly positive',
      ],
      answer: 2,
      why: 'Water’s bonds are polar covalent: the electrons are still shared, but they sit closer to oxygen. That end turns slightly negative and the hydrogen ends slightly positive. A full handover needs a much bigger pull difference, as in salt.',
    },
  ],
  sources: [
    { title: 'OpenStax Chemistry 2e, ch. 7 — Chemical bonding and molecular geometry', url: 'https://openstax.org/books/chemistry-2e/pages/7-introduction' },
    { title: 'OpenStax Chemistry 2e, ch. 6 — Electronic structure and periodic properties', url: 'https://openstax.org/books/chemistry-2e/pages/6-introduction' },
    { title: 'PubChem Periodic Table of Elements', url: 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/' },
  ],
};
