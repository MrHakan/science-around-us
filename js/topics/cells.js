export default {
  id: 'cells',
  title: 'The cell',
  field: 'biology',
  simple: [
    'Every living thing — from a soil bacterium to a blue whale — is built from microscopic rooms called cells.',
    'A thin fatty skin seals each cell, holding water, chemical tools and genetic instructions so life’s reactions can run safely inside.',
    'Your body holds about 30 trillion human cells alongside a similar number of bacteria, and every cell comes from an earlier one dividing.',
  ],
  sections: [
    {
      title: 'The basic unit of life',
      body: [
        '<p>Look at a blade of grass, a blue whale or the back of your own hand. Every living thing is built from one or more <span class="term" data-def="The smallest living building block: a tiny sealed compartment of water, chemical tools and genetic instructions.">cells</span>. A cell is a tiny room of water, salts, proteins and genetic instructions wrapped inside a thin fatty skin.</p>',
        '<p>That boundary keeps the chemistry of life gathered and organised instead of drifting away. Your body is built from about 30 trillion human cells. A similar number of bacterial cells live alongside them, mainly in your gut and on your skin. Even the tallest redwood tree began as a single cell that copied its instructions and divided again and again.</p>',
      ].join(''),
    },
    {
      title: 'Simple cells and complex cells',
      body: [
        '<p>Biologists group all living cells into two main designs:</p>',
        '<ul> <li><strong><span class="term" data-def="A small, streamlined cell (like a bacterium) whose DNA sits loose inside with no separate nucleus.">Prokaryotes</span></strong> (bacteria and archaea) are small and streamlined. Most are about 1 to 2 micrometres across — roughly fifty fit across a human hair. Their DNA sits as a circular loop straight inside the cell, with no separate room around it.</li> <li><strong><span class="term" data-def="A larger, complex cell (in animals, plants, fungi and protists) divided into separate membrane-wrapped rooms.">Eukaryotes</span></strong> (animals, plants, fungi and protists) are usually ten times wider. Most kinds of human cell are about 10 to 30 micrometres wide — roughly five across a human hair. A human egg is larger still, about 0.1 millimetres (100 micrometres) wide, like a fine speck of dust.</li> </ul>',
        '<p>Complex cells divide their inside space into wrapped rooms called <span class="term" data-def="A membrane-wrapped compartment inside a complex cell that carries out a specific job, like a room in a workshop.">organelles</span>. Separating tasks into rooms lets different chemical reactions run at the same time without interfering.</p>',
      ].join(''),
    },
    {
      title: 'Inside the workshop',
      body: [
        '<p>Each cell part handles a specific job, much like stations in a workshop:</p>',
        '<ul> <li><strong><span class="term" data-def="The thin fatty outer skin around every cell that controls what enters and leaves.">Plasma membrane</span></strong> — a selective fatty barrier controlling what enters and leaves every cell.</li> <li><strong><span class="term" data-def="The wrapped vault inside a complex cell that stores its DNA and directs which proteins get built.">Nucleus</span></strong> — holds the complex cell’s DNA archive and directs which proteins get built.</li> <li><strong><span class="term" data-def="Tiny molecular machines found in every cell that read RNA recipes and assemble proteins.">Ribosomes</span></strong> — tiny machines, about 25 nanometres wide, that read RNA recipes and build proteins in every kind of cell.</li> <li><strong>Endoplasmic reticulum and Golgi apparatus</strong> — folded membrane sheets and stacks that fold, tag and ship proteins and fats.</li> <li><strong><span class="term" data-def="Power stations inside animal and plant cells that break down sugar with oxygen to make usable ATP energy.">Mitochondria</span></strong> — break down sugar with oxygen to make ATP, the cell’s usable energy currency.</li> <li><strong>Plant extras</strong> — plant cells add green <span class="term" data-def="Green compartments in plant cells that capture sunlight to make sugar from carbon dioxide and water.">chloroplasts</span> to capture sunlight, a rigid cell wall for support, and a large central vacuole holding water pressure.</li> </ul>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Cells were invisible until glassmakers improved lenses in the seventeenth century. In 1665 Robert Hooke looked at thin slices of cork under a compound microscope and named the tiny empty boxes “cells”. They reminded him of a honeycomb.</p>',
        '<p>A decade later Antonie van Leeuwenhoek ground tiny single lenses sharp enough to watch living bacteria and single-celled pond organisms swimming in rainwater. In 1838 and 1839 Matthias Schleiden and Theodor Schwann proposed that all plants and animals are built from cells. In 1855 Rudolf Virchow completed <span class="term" data-def="The core rule of biology: all living things are made of cells, and every new cell comes from an existing cell dividing.">cell theory</span> with the rule that every new cell arises only by the division of an existing cell.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>A real cell is not a tidy bowl with a few parts. It is packed almost shoulder to shoulder with proteins and criss-crossed by fibres called the <span class="term" data-def="A shifting web of protein fibres inside a cell that gives it shape and acts as tracks for carrying cargo.">cytoskeleton</span>. An active animal cell holds hundreds to thousands of mitochondria and millions of ribosomes. Ribosomes and membranes are drawn far too large here, or you could not see them. The colours are made up: most cells are nearly see-through.</p>',
        '<p>“Grow it” solves the real equation for oxygen spreading through tissue, with typical values. It treats the cell as an even jelly that uses oxygen at the same pace everywhere. Real cells also stir their contents and carry cargo along fibres, and needs differ widely, so the size where trouble starts is a rough guide.</p>',
        '<p>“An old guest” shows events nobody saw, squeezed into a few seconds. That mitochondria come from bacteria is well supported. How the bacterium got in, what the host was like, and whether the nucleus came before or after are still debated. The bluish pocket around the new guest is a guess, and nothing is left of it today. Both skins of a mitochondrion most likely come from the bacterium.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Crisp lettuce turns limp on the counter when plant central vacuoles lose water and stop pushing against the cell walls.',
    'Yoghurt and sourdough depend on single-celled microbes (bacteria and yeast) turning sugars into acids and gas.',
    'A grazed knee heals as neighbouring skin cells copy their DNA and divide to replace the lost layer.',
    'A fine speck of dust about a tenth of a millimetre wide is roughly the size of a human egg cell — about fifty times wider than a bacterium.',
  ],
  misconception: {
    wrong: 'Plant cells have chloroplasts instead of mitochondria.',
    right: 'Plant cells have both. Chloroplasts use sunlight to build sugars, and mitochondria break those sugars down into usable ATP energy day and night.',
  },
  relation: {
    formula: '<i>A</i> / <i>V</i> ∝ 1 / <i>r</i>',
    meaning: 'As a cell’s radius r grows, its surface area A grows more slowly than its volume V. Staying microscopic keeps the ratio high enough for nutrients and oxygen to diffuse in quickly.',
  },
  tryThis: [
    'Click any part of the cell, or press “Next part”. The part lifts a little, and its name, real size and job appear beside the scene.',
    'Set “Kind of cell” to “Plant” and find what is new: a stiff wall, green chloroplasts and a big water bag. The orange mitochondria are still there.',
    'Set it to “Bacterium”. There is no nucleus: the blue DNA lies loose as a loop. Look at the scale bar, which now shows only 0.5 µm.',
    'Choose “Grow it” and drag “Width of the cell” to 600 µm. A dark core appears that oxygen cannot reach. Then press “64 cells” and the dark core is gone.',
    'Choose “An old guest” and drag “Time” slowly to the right. A bacterium moves in, multiplies and hands over its genes.',
  ],
  predict: {
    question: 'A ball-shaped cell takes in oxygen through its skin. You let it grow from 0.1 to 0.6 millimetres wide. What happens inside?',
    options: [
      'A bigger cell has more skin, so it gets plenty',
      'The middle runs out of oxygen',
      'Oxygen runs low everywhere by the same amount',
    ],
    answer: 1,
    check: 'Choose “Grow it”, drag “Width of the cell” to 600 µm and look at the middle. Then press “64 cells”.',
    explain: 'The outer layers use up the oxygen before it reaches the core. Twice the width gives four times the skin but eight times the inside, so large cells cannot feed their middle.',
  },
  quiz: [
    {
      q: 'A sore throat is caused by bacteria. How are those bacterial cells different from your own cells?',
      options: [
        'They are much bigger than human cells',
        'Their DNA sits loose, with no nucleus',
        'They have no DNA inside them at all',
      ],
      answer: 1,
      why: 'Bacteria are prokaryotes. They are about ten times narrower than most kinds of human cell, and their DNA sits as a loose loop with no separate nucleus around it.',
    },
    {
      q: 'Every person started out as a single cell. How did that one cell become trillions of cells?',
      options: [
        'Cells copied themselves and divided again and again',
        'The first cell kept growing bigger and bigger',
        'New cells formed out of the food you ate',
      ],
      answer: 0,
      why: 'Every new cell comes from an earlier cell dividing. Your roughly 30 trillion cells all came from copying and dividing, again and again.',
    },
    {
      q: 'You cycle for an hour. Which part of your muscle cells releases most of the energy you need?',
      options: [
        'The nucleus',
        'The ribosomes',
        'The mitochondria',
      ],
      answer: 2,
      why: 'Mitochondria break down sugar with oxygen to make ATP, the cell’s usable energy. The nucleus stores DNA, and ribosomes build proteins.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 4.3: Eukaryotic Cells', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells' },
    { title: 'Biology 2e, section 22.2: Structure of Prokaryotes: Bacteria and Archaea', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/22-2-structure-of-prokaryotes-bacteria-and-archaea' },
    { title: 'Revised Estimates for the Number of Human and Bacteria Cells in the Body', by: 'R. Sender, S. Fuchs, R. Milo', year: 2016, url: 'https://doi.org/10.1371/journal.pbio.1002533' },
    { title: 'Biology 2e, section 5.1: Components and Structure', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/5-1-components-and-structure' },
    { title: 'Will the real Robert Hooke please stand up?', by: 'W. S. Peters', year: 2024, url: 'https://doi.org/10.1093/plcell/koae244' },
  ],
};
