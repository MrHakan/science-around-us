export default {
  id: 'gene-editing',
  title: 'Reading and editing genes',
  field: 'biology',
  simple: [
    'Your genes are written in DNA, a text of about three billion letters. Machines can now read all of it within a day.',
    'A tool borrowed from bacteria can search that text for one chosen spot and cut it there.',
    'The cell mends the cut, and in doing so it changes the text. This already helps plant breeders and some patients.',
  ],
  sections: [
    {
      title: 'A text you can read',
      body: [
        '<p>Almost every kind of cell in your body holds the same long text. It is written in <span class="term" data-def="The long molecule in your cells that stores the instructions for building and running your body.">DNA</span>, with four chemical letters: A, T, G and C. Printed as a book, it would fill about a million pages.</p>',
        '<p>Parts of this text are <span class="term" data-def="A stretch of DNA that holds the instructions for one part of the body, usually one protein.">genes</span>. Each gene tells the cell how to build something, usually a protein. The complete text is called the <span class="term" data-def="All of the DNA of a living thing, taken together.">genome</span>.</p>',
        '<p>Reading a genome for the first time took more than ten years. Today a machine cuts the DNA into millions of short pieces and reads them all at once. A computer then puts the pieces in order. That takes about a day.</p>',
      ].join(''),
    },
    {
      title: 'Scissors with a search text',
      body: [
        '<p>Reading is one thing. Changing a chosen spot is much harder, because the text is so long. The breakthrough came from bacteria, which have to fight viruses. They keep short pieces of old viruses and use them to recognise the same enemy later. This defence is called <span class="term" data-def="A defence system of bacteria that stores pieces of virus DNA, and the editing tool that was built from it.">CRISPR</span>.</p>',
        '<p>Its best-known part is a protein called <span class="term" data-def="A protein from bacteria that carries a guide strand and cuts DNA where the guide fits.">Cas9</span>. It carries a <span class="term" data-def="A short strand of about 20 letters that tells Cas9 where to cut.">guide</span>, a short strand of 20 letters. Cas9 stops at many places on the DNA, opens the ladder a little and compares. It cuts only where the letters fit the guide.</p>',
        '<p>To send Cas9 to another gene, you order another guide. That is why this method spread so fast. Older tools needed a newly built protein for every single target.</p>',
      ].join(''),
    },
    {
      title: 'The cell does the rest',
      body: [
        '<p>A cut through both strands is dangerous for a cell, so it mends the break at once. The quick way is to glue the two ends together. Often a few letters get lost or added. Then the gene no longer makes sense, and it is switched off.</p>',
        '<p>The careful way needs a <span class="term" data-def="A piece of DNA that the cell can copy from while it mends a break.">template</span>. Researchers can add a piece of DNA with the wanted text. Some cells copy it while they mend the break, and so new letters are written in. This works less often than gluing.</p>',
        '<p>Newer tools do not cut both strands at all. They swap a single letter for another, or write in a few new ones.</p>',
      ].join(''),
    },
    {
      title: 'What it is good for, and where to be careful',
      body: [
        '<p>Researchers use this tool every day to find out what a gene does. They switch it off in a plant, a fly or a cell in a dish, and watch what changes. Breeders use it to make crops that resist diseases.</p>',
        '<p>In medicine, the first treatment was approved in 2023. It helps people with <span class="term" data-def="An inherited blood disease in which red blood cells bend into a sickle shape and block small vessels.">sickle cell disease</span>. Their own blood stem cells are taken out, edited and given back. For most other diseases, it is still hard to bring the tool into enough cells of the living body.</p>',
        '<p>There are risks too. Cas9 sometimes cuts at a place that only looks similar. And a change in an egg, a sperm or an early embryo would be passed on to all descendants, who cannot be asked. Many countries forbid this.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1987 Japanese researchers noticed strange repeats in the DNA of a gut bacterium and could not explain them. Francisco Mojica later found the same pattern in many microbes, and in 2005 he and others saw that the pieces between the repeats came from viruses. In 2007 a team at a maker of yoghurt cultures, led by Rodolphe Barrangou and Philippe Horvath, showed that bacteria become resistant when they gain such a piece.</p>',
        '<p>In 2012 Emmanuelle Charpentier and Jennifer Doudna, with their teams, turned the system into a tool: Cas9 plus one guide cut any DNA they chose in a test tube. They shared the 2020 Nobel Prize in Chemistry. Within months, in early 2013, the groups of Feng Zhang and George Church edited human cells with it. In 2018 a researcher in China announced the birth of edited babies. Scientists around the world condemned it, and he went to prison.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Find and cut” you see 42 letter pairs instead of three billion, and only two places where two G stand in a row. In a real cell Cas9 tests a great many such places, and the search takes hours. The protein is drawn as smooth lumps; its real shape is known atom by atom. Which letters are lost during mending differs from cell to cell. The 20 letters of the guide are real: they are the ones used in the sickle cell treatment.</p>',
        '<p>“Guide letters that match” counts from the double G outwards, because that is where Cas9 starts to compare. The limit of 17 in the lab is a rule of thumb. In reality it depends on which letters are wrong.</p>',
        '<p>In “Sickle cells” and “A treatment” the share of bent cells is chosen to be easy to see. Real blood holds fewer of them at any moment, and the number changes. The lab also leaves out most of what patients go through, such as many blood transfusions before the treatment.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A saliva or cheek swab test reads a few hundred thousand chosen letters of your DNA, not the whole text.',
    'Bacteria that turn milk into yoghurt and cheese are chosen for a good CRISPR list, so that viruses do not spoil the batch.',
    'In Japan you can buy tomatoes edited to hold more of a substance called GABA.',
    'Newborn babies are tested for certain inherited diseases, so that treatment can start early.',
  ],
  misconception: {
    wrong: 'CRISPR writes new text into a gene like a word processor.',
    right: 'The classic tool only finds a place and cuts it. The change comes from the cell, when it mends the cut, and it does not always turn out as planned.',
  },
  relation: {
    formula: '4<sup>20</sup> ≈ 1.1 × 10<sup>12</sup>',
    meaning: 'With four letters, 20 places allow about a trillion different texts. The human genome has about 6 × 10⁹ places to compare on its two strands, so a random text of 20 letters would usually not appear in it even once.',
  },
  tryThis: [
    'Press “Play” and watch Cas9 test the wrong place first, then open the right one, cut it and leave.',
    'Set “Guide letters that match” to 8 and press “Play” again. The ladder opens only halfway, and Cas9 lets go without cutting.',
    'Set the letters back to 20, switch “How the cell mends it” to “Copy a template” and play it again. Three new letters are written in.',
    'Choose “Where it comes from” and press “Play”. Watch a piece of the virus move into the list, and see what happens at the second attack.',
    'Choose “Sickle cells” and slide “Fetal haemoglobin” from 3 to 40. The rods fall apart and the vessel clears.',
  ],
  predict: {
    question: 'The guide fits the DNA in only 8 of its 20 letters. What will Cas9 do at this place?',
    options: [
      'Cut there, but more slowly',
      'Let go without cutting',
      'Change the wrong letters',
    ],
    answer: 1,
    check: 'Set “Guide letters that match” to 8 and press “Play”. Watch how far the ladder opens.',
    explain: 'Cas9 opens the ladder letter by letter. When the letters stop pairing, the ladder closes again and the protein drifts away. It cuts only when nearly all of the 20 letters hold.',
  },
  quiz: [
    {
      q: 'A team wants Cas9 to cut a different gene from yesterday. What do they have to change?',
      options: [
        'The blades of the protein',
        'The temperature of the cell',
        'The short guide strand',
      ],
      answer: 2,
      why: 'The protein stays the same. The guide holds the search text of 20 letters, so a new guide sends the same scissors to another place.',
    },
    {
      q: 'After a cut, the cell glues the ends together and loses two letters. What usually happens to the gene?',
      options: [
        'It no longer works',
        'It works twice as well',
        'It moves to another place',
      ],
      answer: 0,
      why: 'Genes are read three letters at a time. If two are missing, everything after the gap is read in the wrong groups, and no useful protein comes out.',
    },
    {
      q: 'An adult has edited blood stem cells after a treatment. Will a child born later inherit the change?',
      options: [
        'Yes, because all cells share their DNA',
        'No, because only blood cells were edited',
        'Yes, but only if it is a daughter',
      ],
      answer: 1,
      why: 'Children get their genes from an egg and a sperm. The treatment changed blood stem cells only, so eggs and sperm keep the old text.',
    },
  ],
  sources: [
    { title: 'Nobel Prize in Chemistry 2020 — Popular information: Genetic scissors', url: 'https://www.nobelprize.org/prizes/chemistry/2020/popular-information/' },
    { title: 'What are genome editing and CRISPR-Cas9?', by: 'MedlinePlus Genetics', url: 'https://medlineplus.gov/genetics/understanding/genomicresearch/genomeediting/' },
    { title: 'CRISPR/Cas9 in Genome Editing and Beyond', by: 'H. Wang, M. La Russa, L. S. Qi', year: 2016, url: 'https://doi.org/10.1146/annurev-biochem-060815-014607' },
    { title: 'Structures of Cas9 Endonucleases Reveal RNA-Mediated Conformational Activation', by: 'M. Jinek et al.', year: 2014, url: 'https://doi.org/10.1126/science.1247997' },
    { title: 'Biology 2e, section 17.1: Biotechnology', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/17-1-biotechnology' },
  ],
};
