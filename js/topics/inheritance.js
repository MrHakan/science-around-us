export default {
  id: 'inheritance',
  title: 'Genes and inheritance',
  field: 'biology',
  simple: [
    'You inherit two copies of almost every gene — one from each parent — and each gene can come in different versions.',
    'Some versions mask others, and each child gets a fresh random mix from both parents.',
    'These rules explain why family traits can skip a generation, how blood types pass down, and how plant breeders create new varieties.',
  ],
  sections: [
    {
      title: 'Why children resemble both parents',
      body: [
        '<p>You might have your mother’s nose and your father’s curls, or a trait that skipped your parents completely. That happens because most cells in animals and plants carry two copies of every chromosome — one from each parent.</p>',
        '<p>Each gene can come in different versions called <span class="term" data-def="One version of a gene, such as the yellow or green seed version in garden peas.">alleles</span>. In garden peas, for example, one allele makes yellow seeds and another makes green seeds.</p>',
        '<p>The pair of alleles an organism carries is its <span class="term" data-def="The pair of gene versions an organism carries, even if one is hidden.">genotype</span>. The trait that actually shows up is its <span class="term" data-def="The visible trait that shows up, such as yellow seeds or type A blood.">phenotype</span>. Two plants can look identical while carrying different hidden alleles.</p>',
      ].join(''),
    },
    {
      title: 'Hidden traits and the Punnett square',
      body: [
        '<p>When a pea plant carries one yellow allele and one green allele, its seeds are yellow. The yellow allele is <span class="term" data-def="A gene version that shows up in the trait even when only one copy is present.">dominant</span>, while the green allele is <span class="term" data-def="A gene version that is masked by a dominant one and only shows up when both copies match.">recessive</span>. The recessive allele is not erased. It is only masked, and it can pass unchanged to the next generation.</p>',
        '<p>When parents make egg or pollen cells — called <span class="term" data-def="An egg, sperm or pollen cell that carries one random copy of each gene.">gametes</span> — each gamete gets only one allele from each pair at random. A <span class="term" data-def="A grid that lists every equally likely combination of alleles a child could inherit from two parents.">Punnett square</span> lists every equally likely combination.</p>',
        '<p>Cross two yellow pea plants that each carry a hidden green allele. Three of the four boxes give yellow seeds and one gives green — a 3 : 1 ratio. The tray in the lab above is exactly this four-box grid.</p>',
      ].join(''),
    },
    {
      title: 'Chance resets with every child',
      body: [
        '<p>A Punnett square gives probabilities, not quotas. Each fertilisation is an independent draw from the parents’ alleles, much like flipping coins.</p>',
        '<p>With only four or ten offspring, random chance often pulls the counts far from 3 : 1. Over a hundred or a thousand offspring, random swings average out and the observed bars settle tightly onto the expected ratios.</p>',
      ].join(''),
    },
    {
      title: 'Beyond simple dominant and recessive',
      body: [
        '<p>Not every gene has one allele that hides the other. Human ABO blood types use three alleles: A, B and O. Both A and B are dominant over O, but they are <span class="term" data-def="When two different gene versions both show up side by side instead of one hiding the other.">co-dominant</span> with each other. Someone who inherits both puts both sugar markers on their red blood cells and has type AB blood.</p>',
        '<p>Even more commonly, traits such as height, skin tone and blood pressure are <span class="term" data-def="Shaped by many genes working together alongside environment, rather than a single gene.">polygenic</span>. Dozens or thousands of genes act together alongside nutrition and environment, producing smooth variation rather than a few neat categories.</p>',
      ].join(''),
    },
    {
      title: 'Genotype symbols and two-gene crosses', deeper: true,
      body: [
        '<p>Geneticists write a dominant allele with a capital letter (<em>Y</em>) and a recessive allele with a lowercase letter (<em>y</em>). An individual with two matching alleles (<em>YY</em> or <em>yy</em>) is <span class="term" data-def="Carrying two matching versions of a gene, such as YY or yy.">homozygous</span>; one with two different alleles (<em>Yy</em>) is <span class="term" data-def="Carrying two different versions of a gene, such as Yy.">heterozygous</span>.</p>',
        '<p>Crossing two <em>Yy</em> parents gives genotypes <em>YY</em>, <em>Yy</em>, <em>Yy</em> and <em>yy</em> — a 3 : 1 ratio of yellow to green phenotypes. Tracking two independent genes at once (<em>RrYy</em> × <em>RrYy</em>) produces 16 squares and the classic 9 : 3 : 3 : 1 ratio. Over many offspring, the law of large numbers brings observed counts tightly onto these expected ratios.</p>',
        '<p>In standard blood-group notation, the three ABO alleles are written I<sup>A</sup>, I<sup>B</sup> and i. A person with genotype I<sup>A</sup>I<sup>B</sup> produces both sugar markers and has type AB blood, while type O (ii) carries neither.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>Between 1856 and 1863, Gregor Mendel bred about 28,000 pea plants in a monastery garden in Brno and published his findings in 1866. By counting thousands of seeds across generations, he showed that traits are passed on as discrete particles rather than blended fluids — long before anyone knew what chromosomes or DNA did. His work was overlooked until 1900, when Hugo de Vries, Carl Correns and Erich von Tschermak independently rediscovered his ratios, and Reginald Punnett soon introduced the square grid still used today.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>The tray follows one gene at a time. Genes located close together on the same chromosome tend to travel as a linked package. The lab also leaves out genes on the X and Y chromosomes, versions that blend instead of hiding each other, and new mutations. For eye colour it uses only the most important switch.</p>',
        '<p>The faces in “A family” are built from made-up genes. Each bar holds five pieces that push ten features a little, and the child’s face is the sum. Real faces work in the same way, but with thousands of genes that interact, plus everything that happens as you grow.</p>',
        '<p>“Inside an eye” shows a few grains of pigment instead of millions, and light as single coloured balls.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'Two brown-eyed parents can have a blue-eyed child if both carry a hidden recessive allele.',
    'Blood banks match ABO types because the I<sup>A</sup> and I<sup>B</sup> alleles put different sugar markers on red blood cells while type O (ii) carries neither.',
    'Red-green colour blindness is much more common in men because the gene sits on the X chromosome, where men have only one copy.',
    'Plant breeders cross varieties to combine traits such as disease resistance and yield using the same rules Mendel found in peas.',
  ],
  misconception: {
    wrong: 'If two carrier parents have a 1-in-4 chance of a recessive trait and their first child has it, their next three children cannot inherit it.',
    right: 'Each child is an independent draw from the parents’ alleles. The chance stays 1 in 4 every time, regardless of earlier children.',
  },
  relation: {
    formula: '<i>P</i>(<i>A</i> and <i>B</i>) = <i>P</i>(<i>A</i>) × <i>P</i>(<i>B</i>)',
    meaning: 'For independent alleles, the probability of inheriting one specific allele from each parent is the product of their individual chances — giving ½ × ½ = ¼ for each box of a 2 × 2 square.',
  },
  tryThis: [
    'Press “Start again”, then “1 more” a few times and “10 more”. With few peas the tubes often miss the black rings by a lot.',
    'Now press “100 more” twice. The tubes settle close to the rings: three quarters yellow, one quarter green.',
    'Switch “Trait” to “Blood type”. A parent with type A and one with type B can have children of all four types: A, B, AB and O.',
    'Set “Parents” to “Both pure”. Now every pea is yellow, although each one carries a hidden green version.',
    'Choose “A family” and slide “Draw of the genes”. Each number is another child of the same two parents.',
  ],
  predict: {
    question: 'Two yellow pea plants that each carry a hidden green allele have just 10 offspring. Will exactly 3 in every 4 be yellow?',
    options: [
      'Yes, exactly 3 : 1 every time',
      'Probably not: small groups wander',
      'No, it will be nearer 1 : 1',
    ],
    answer: 1,
    check: 'Press “Start again”, then “10 more”. Compare the tubes with the black rings. Repeat it a few times.',
    explain: 'A 3 : 1 ratio is a chance for each offspring, not a quota. With only ten, the counts often wander far from it; with hundreds, they settle close to it.',
  },
  quiz: [
    {
      q: 'Two pea plants with yellow seeds produce some offspring with green seeds. How is that possible?',
      options: [
        'Both parents carry a hidden green allele',
        'The yellow colour faded as it passed down',
        'The green seeds grew a brand-new gene',
      ],
      answer: 0,
      why: 'Yellow is dominant, so a plant with one yellow and one green allele looks yellow. An offspring that gets the green allele from both parents has green seeds.',
    },
    {
      q: 'Two carrier parents have a 1-in-4 chance of a child with a recessive trait. Their first child has it. What is the chance for their next child?',
      options: [
        'Zero, because the 1 in 4 is used up',
        'Still 1 in 4, the same as before',
        'Higher, because it runs in the family',
      ],
      answer: 1,
      why: 'Each child is an independent draw from the parents’ alleles, like a fresh coin toss. Earlier children do not change the odds, so the chance stays 1 in 4.',
    },
    {
      q: 'One parent has type A blood and the other has type B. Could their child have type O blood?',
      options: [
        'No, type O needs a type O parent',
        'No, the child must be A, B or AB',
        'Yes, if both parents carry an O allele',
      ],
      answer: 2,
      why: 'A type A parent can carry a hidden O allele, and so can a type B parent. A child who inherits an O allele from each parent has type O blood.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 12.3: Laws of Inheritance', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/12-3-laws-of-inheritance' },
    { title: 'Biology 2e, section 11.1: The Process of Meiosis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/11-1-the-process-of-meiosis' },
    { title: 'Biology 2e, section 14.2: DNA Structure and Sequencing', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing' },
  ],
};
