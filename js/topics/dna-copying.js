const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'dna-copying',
  title: 'Copying and reading DNA',
  field: 'biology',
  simple: [
    'Before a cell divides, it copies its DNA. The ladder is unzipped, and each half serves as a pattern for a new one.',
    'Each letter fits only one partner. The copying enzyme checks every letter, and a repair crew checks again.',
    'Machines can copy DNA too. That is how a trace of it is enough to recognise a person.',
  ],
  sections: [
    {
      title: 'Two halves that fit',
      body: [
        '<p>DNA looks like a twisted ladder. Its rungs are pairs of letters. There are four letters, A, T, G and C, and only two kinds of pairs: A with T, and G with C. So if you know one side, you know the other.</p>',
        '<p>That makes copying easy to imagine. Unzip the ladder and build a new side onto each half. You end up with two ladders, each half old and half new.</p>',
        `<p>In a cell a ring of proteins does the unzipping. Behind it follow copying enzymes, called ${term('polymerases', 'Enzymes that build a new strand of DNA letter by letter, following an old strand.')}. They add about 30 letters per second. At that speed one team would need years for your DNA. So thousands of teams start at the same time, and the job is done in about eight hours.</p>`,
      ].join(''),
    },
    {
      title: 'Why one side goes in pieces',
      body: [
        '<p>The two sides of the ladder run in opposite directions, like the lanes of a road. A copying enzyme can only work in one direction. On one side it follows the opening zip without a break.</p>',
        `<p>On the other side it has to work away from the zip. It copies a short piece, jumps back and starts the next one. In our cells the pieces are 100 to 200 letters long. They are called ${term('Okazaki fragments', 'Short pieces in which one of the two DNA strands is copied. They are joined together afterwards.')}. Another enzyme joins them.</p>`,
      ].join(''),
    },
    {
      title: 'Three billion letters, about one mistake',
      body: [
        '<p>A set of your DNA has 3.1 billion letters, enough to fill a thousand thick books. The copying enzyme alone would get about one letter in 100,000 wrong. That is 31 misprints in every book.</p>',
        '<p>But a wrong letter sits badly. The enzyme notices, takes a step back, cuts it out and tries again. This proofreading catches about 99 of 100 mistakes. Then a repair crew runs along the new ladder and mends most of the rest. About one misprint is left in the whole library.</p>',
        `<p>Such a lasting change is called a ${term('mutation', 'A lasting change in the letters of DNA, for example after a copying mistake.')}. Most do nothing. Some cause disease. And without any at all there would be no evolution.</p>`,
      ].join(''),
    },
    {
      title: 'Copying in a machine',
      body: [
        '<p>Laboratories copy DNA with heat. At 95 °C the ladder comes apart. At about 60 °C short starter pieces find their place. At 72 °C an enzyme from a bacterium of hot springs builds the missing sides. Every round doubles the number, and thirty rounds make a billion copies.</p>',
        '<p>The starters choose what is copied. The police copy about twenty places where a short word is repeated, a different number of times in different people. The lengths are compared. If all places agree, the DNA comes from the same person, or from an identical twin.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1953 James Watson and Francis Crick described the double helix, using X-ray pictures by Rosalind Franklin and Raymond Gosling. In 1958 Matthew Meselson and Franklin Stahl grew bacteria on heavy nitrogen and then on light nitrogen. After one division all DNA weighed something in between: half old, half new.</p>',
        '<p>Reiji and Tsuneko Okazaki discovered the short pieces in 1968. Kary Mullis had the idea of copying DNA by heating and cooling in 1983, during a night drive. In 1984 Alec Jeffreys saw that patterns in DNA differ from person to person. The first murder solved with it, in 1986 and 1987, also cleared an innocent man who had confessed.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>“The copying fork” runs about twenty times slower than life, and its pieces have eight letters instead of 100 to 200. Many helpers are missing. In reality both copying enzymes are tied together, and the DNA of the lower side forms a loop. Mistakes are drawn far too often, so that you get to see one.</p>',
        '<p>The three error rates are round numbers. They differ between enzymes, kinds of cells and even places in the DNA. “Double it” assumes that every round doubles everything. Real machines reach 90 to 100 per cent.</p>',
        '<p>Today’s laboratories compare lengths in hair-thin glass tubes with coloured light instead of a gel. The people and their bands are invented. The chance of a match multiplies typical values for 13 places. It does not hold for relatives, and it says nothing about how a trace got there.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A PCR test for a virus works the same way: it copies a piece of the virus until it can be seen.',
    'Tests for relatives compare hundreds of thousands of places in the DNA.',
    'Sunlight and smoke damage DNA. Repair crews mend tens of thousands of spots per cell and day.',
    'Food inspectors use DNA to check whether the expensive fish on sale is really that fish.',
  ],
  misconception: {
    wrong: 'A DNA test reads the whole DNA of a person.',
    right: 'It compares about twenty short places. They say who you are, but hardly anything about what you look like.',
  },
  relation: {
    formula: '<i>N</i> = 2<sup><i>n</i></sup>',
    meaning: 'After n rounds of copying, one piece of DNA has become 2 to the power n pieces: 1,024 after ten rounds, about a million after twenty, about a billion after thirty.',
  },
  tryThis: [
    'Press “Make a mistake” and look at the upper copier. It stops, and the wrong letter is thrown out.',
    'Set “Checks” to “None” and press the button again. Now the mistake stays, marked by a red ring.',
    'Choose “Count the mistakes” and go through the three kinds of checks. Red strips mark misprints in the library.',
    'Choose “Double it” and press “Play”. Follow one double strand through hot, cool and warm.',
    'Choose “Compare two samples” and set “Places compared” to 1. Suspect B looks guilty, too. Then raise it.',
  ],
  predict: {
    question: 'You have one piece of DNA and let the machine run ten rounds. How many pieces do you get?',
    options: ['About 20', 'About 1,000', 'About 1,000,000'],
    answer: 1,
    check: 'Choose “Double it” and drag “Rounds of heating and cooling” to 10.',
    explain: 'Every round doubles the number: 2, 4, 8, 16 and so on. Ten doublings give 1,024. Twenty give more than a million.',
  },
  quiz: [
    {
      q: 'One side of a piece of DNA reads A A G C. What does the other side read?',
      options: ['A A G C', 'C C T A', 'T T C G'],
      answer: 2,
      why: 'A always sits opposite T, and G opposite C. That is why one half is enough to rebuild the whole ladder.',
    },
    {
      q: 'A cell has copied its DNA once. Which part of the two new ladders is old?',
      options: ['One side of each ladder', 'All of one ladder', 'Neither, both are new'],
      answer: 0,
      why: 'The old ladder is unzipped and each half gets a new partner. So both copies are half old and half new.',
    },
    {
      q: 'A suspect’s DNA matches a hair at the scene at all 20 places. What does that prove?',
      options: ['The suspect committed the crime', 'The hair is almost surely the suspect’s', 'The suspect was there that day'],
      answer: 1,
      why: 'A match says whose hair it is. It does not say when or how it got there. Hairs travel on clothes, seats and other people.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 14.3: Basics of DNA Replication', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/14-3-basics-of-dna-replication' },
    { title: 'DNA Replication Fidelity', by: 'T. A. Kunkel', year: 2004, url: 'https://doi.org/10.1074/jbc.R400006200' },
    { title: 'Fidelity of DNA replication—a matter of proofreading', by: 'A. Bębenek, I. Ziuzia-Graczyk', year: 2018, url: 'https://doi.org/10.1007/s00294-018-0820-1' },
    { title: 'The future of forensic DNA analysis', by: 'J. M. Butler', year: 2015, url: 'https://doi.org/10.1098/rstb.2014.0252' },
  ],
};
