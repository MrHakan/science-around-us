export default {
  id: 'dna-protein',
  title: 'DNA, RNA and protein',
  field: 'biology',
  simple: [
    'DNA is a four-letter instruction manual inside your cells, telling them how to build all the proteins your body needs.',
    'To make a protein, the cell copies one gene into a working message and reads it three letters at a time.',
    'Small spelling changes can leave a protein unchanged, swap one building block, or scramble the rest of the message.',
  ],
  sections: [
    {
      title: 'A four-letter recipe book',
      body: [
        '<p>Your skin, muscles and digestive enzymes are all built from proteins, and your cells know how to make them. Almost every kind of cell in your body carries the same instruction manual, stored in <span class="term" data-def="The twisted-ladder molecule inside cells that stores genetic instructions using four chemical letters.">DNA</span>. Red blood cells are the big exception: they throw theirs out as they mature. DNA looks like a twisted ladder whose rungs are pairs of four chemical letters called <span class="term" data-def="The four chemical letters of DNA — adenine (A), thymine (T), cytosine (C) and guanine (G) — that pair up across the ladder.">bases</span>: A, T, C and G.</p>',
        '<p>The pairing rules are strict: A always pairs with T, and C always pairs with G. Because each side fixes the exact letters of its partner, a cell can unzip the ladder and build two identical copies when it divides. The human genome holds about 3.1 billion base pairs, including roughly 20,000 protein-coding <span class="term" data-def="A stretch of DNA carrying the recipe to build a specific protein or functional RNA molecule.">genes</span>.</p>',
      ].join(''),
    },
    {
      title: 'Copying one recipe to go',
      body: [
        '<p>In cells with a nucleus, DNA stays inside the nucleus like a reference book that never leaves the library. When a cell needs a protein, an enzyme unzips one gene and builds a single-strand working copy called <span class="term" data-def="A single-strand working copy of one gene that carries the recipe from DNA out to the cell’s protein builders.">messenger RNA</span> (mRNA). Biologists call this copying step <span class="term" data-def="The step where an enzyme reads a DNA gene and builds a matching messenger RNA copy.">transcription</span>.</p>',
        '<p>The working copy uses a slightly different letter: U takes the place of DNA’s T. Once copied, the messenger RNA leaves the nucleus and heads out into the cell to be read.</p>',
      ].join(''),
    },
    {
      title: 'Reading three letters at a time',
      body: [
        '<p>Outside the nucleus, the messenger RNA threads through a tiny molecular machine called a <span class="term" data-def="A tiny molecular factory that reads messenger RNA three letters at a time and links amino acids into a protein.">ribosome</span>. The ribosome reads the message in three-letter groups called <span class="term" data-def="A three-letter group on messenger RNA that names one amino acid or a stop signal.">codons</span> — a step called <span class="term" data-def="The step where a ribosome reads three-letter codons on messenger RNA and stitches amino acids into a protein.">translation</span>.</p>',
        '<p>Four letters read three at a time give 64 possible codons. They map to the 20 standard amino acids that build proteins, plus three stop signals. Reading starts at AUG and stops at UAA, UAG or UGA. Because 61 coding codons share only 20 amino acids, most amino acids have several backup spellings, often differing only in the third letter.</p>',
      ].join(''),
    },
    {
      title: 'Small typos, different outcomes',
      body: [
        '<p>Copying billions of letters occasionally produces a typo, called a <span class="term" data-def="A change in the sequence of letters in DNA, such as a swapped, inserted or deleted base.">mutation</span>. What happens to the protein depends on which letter changes and how:</p>',
        '<ul> <li><strong>Silent mutation</strong> — a base changes, but the new three-letter codon still names the same amino acid.</li> <li><strong>Missense mutation</strong> — one amino acid swaps for another, which may have little effect or may change how the protein works.</li> <li><strong>Nonsense mutation</strong> — a coding codon turns into a stop signal, cutting the protein short.</li> <li><strong>Frameshift mutation</strong> — adding or deleting one or two bases shifts every later triplet out of alignment, scrambling the rest of the chain.</li> </ul>',
      ].join(''),
    },
    {
      title: 'Full names and DNA strand directions', deeper: true,
      body: [
        '<p>DNA stands for deoxyribonucleic acid. Its four bases are adenine (A), thymine (T), cytosine (C) and guanine (G). RNA uses uracil (U) in place of thymine (T), so an A on the DNA template pairs with U on the mRNA.</p>',
        '<p>During transcription, the enzyme reads the DNA <span class="term" data-def="The DNA strand (read 3′ to 5′) that the copying enzyme pairs with to build messenger RNA.">template strand</span> (3′ to 5′). Because of base pairing, the finished mRNA matches the opposite DNA <span class="term" data-def="The DNA strand (5′ to 3′) whose sequence matches the messenger RNA, except with T where RNA has U.">coding strand</span>, with U in place of every T. Four bases taken three at a time give 4<sup>3</sup> = 64 codons. The start codon AUG also places methionine as the first amino acid.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1953 James Watson and Francis Crick worked out the double-helix structure of DNA, drawing on X-ray diffraction measurements made by Rosalind Franklin and Maurice Wilkins. Crick, Watson and Wilkins shared the 1962 Nobel Prize in Physiology or Medicine (Franklin had died in 1958). Base pairing immediately suggested how DNA might copy itself, though the dictionary linking bases to amino acids was still unknown.</p>',
        '<p>During the 1960s Marshall Nirenberg, Har Gobind Khorana and colleagues cracked the code by feeding synthetic mRNA strings into cell extracts and checking which amino acids linked together. A string of pure UUU produced pure phenylalanine, unlocking the first entry in a table shared, with rare minor variations, by every living organism on Earth.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The gene in the lab is far shorter than any real one. Real genes in plants and animals are also interrupted by non-coding stretches called <span class="term" data-def="Non-coding stretches inside a gene that are snipped out of messenger RNA before a ribosome reads it.">introns</span> that are snipped out before the message reaches a ribosome. The lab leaves out the adaptors (transfer RNA) that bring each amino acid, and the folding that turns a flat chain into a working protein.</p>',
        '<p>In “Three kinds of cell” the lamps show a made-up pattern. The share is realistic, though: a cell uses roughly half of its genes. “mRNA vaccine” is not to scale. A real bubble is about a hundred times narrower than a cell, it carries several messages, and many other immune cells take part.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Sickle-cell trait traces back to a single letter change in the haemoglobin gene, swapping one amino acid out of 146.',
    'Messenger RNA vaccines carry a temporary recipe that your own ribosomes read to build a harmless viral surface protein and train your immune system.',
    'Adult lactose tolerance persists because a DNA switch keeps the lactase enzyme gene turned on after infancy.',
    'Ultraviolet light from the Sun can damage DNA bases in skin cells; repair enzymes fix most errors before they become permanent mutations.',
  ],
  misconception: {
    wrong: 'Every single-letter change in DNA alters the protein and harms the organism.',
    right: 'Many single-letter changes are silent because the genetic code has backup spellings, and even amino-acid swaps are often harmless.',
  },
  relation: {
    formula: '4<sup>3</sup> = 64 codons → 20 amino acids + 3 stop signals',
    meaning: 'Reading four bases three at a time creates 64 triplets — enough to code all 20 amino acids with backup codons left over.',
  },
  tryThis: [
    'Press “Read the gene” and watch. The ladder opens, a message grows, and then the ribosome turns three letters at a time into a chain.',
    'Slide “Progress” to 100 % and choose the spelling “Harmless swap”. One letter is different, yet the chain stays the same: Met, Ala, Phe and so on.',
    'Choose “Early stop”. One swapped letter turns AAG into UAG, which means stop. Only four building blocks remain.',
    'Choose “One letter lost”. From there on every word of three letters shifts, and all the building blocks after the first are wrong.',
    'Choose “Three kinds of cell” and switch between them. The thread of DNA stays the same, but other lamps light up.',
  ],
  predict: {
    question: 'Letter 6 of this gene is the T at the end of GCT. You change it to C. What happens to the protein?',
    options: [
      'One amino acid is swapped for another',
      'Nothing: it is exactly the same protein',
      'It is cut short by a stop signal',
      'Every amino acid after it changes',
    ],
    answer: 1,
    check: 'Slide “Progress” to 100 %, then switch “Spelling of the gene” from “Correct” to “Harmless swap” and compare the two chains.',
    explain: 'GCU and GCC both spell the same amino acid, alanine, so the protein does not change: a silent mutation. Most amino acids have several spellings that differ only in the third letter.',
  },
  quiz: [
    {
      q: 'A skin cell and a muscle cell from your arm do very different jobs. How does their DNA compare?',
      options: [
        'Each holds only the genes for its own job',
        'They carry the same full set of instructions',
        'Muscle cells hold more DNA because they work harder',
      ],
      answer: 1,
      why: 'Almost every kind of cell carries the same instruction manual. Cells differ because they use different genes from it, not because they hold different DNA.',
    },
    {
      q: 'An mRNA vaccine delivers the recipe for one virus protein into your cells. What reads that recipe?',
      options: [
        'Ribosomes, which build the protein from it',
        'The nucleus, which writes it into your DNA',
        'White blood cells, which read it directly',
      ],
      answer: 0,
      why: 'Messenger RNA is read by ribosomes, three letters at a time, to build a protein. The message works outside the nucleus and is not written into your DNA.',
    },
    {
      q: 'One DNA letter near the start of a gene is deleted. Why does this usually do more harm than a swapped letter?',
      options: [
        'It removes one amino acid from the middle',
        'It turns that one codon into a stop signal',
        'Every later three-letter group shifts out of line',
      ],
      answer: 2,
      why: 'The ribosome reads in fixed groups of three. Remove one letter and every later codon is read from the wrong place, scrambling the rest of the chain. A swapped letter changes only one codon.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 14.2: DNA Structure and Sequencing', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing' },
    { title: 'Biology 2e, section 15.5: Ribosomes and Protein Synthesis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/15-5-ribosomes-and-protein-synthesis' },
    { title: 'NHGRI Talking Glossary of Genetic Terms — Codon', url: 'https://www.genome.gov/genetics-glossary/Codon' },
  ],
};
