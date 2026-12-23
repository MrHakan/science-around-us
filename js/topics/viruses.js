const term = (word, def) => `<span class="term" data-def="${def}">${word}</span>`;

export default {
  id: 'viruses',
  title: 'Viruses',
  field: 'biology',
  simple: [
    'A virus is a tiny package of genes with a coat around it. It is far smaller than a bacterium.',
    'By itself it does nothing. Inside a living cell its genes make the cell build new viruses.',
    'Viruses change all the time, because they are copied carelessly. That is why the flu comes back every year.',
  ],
  sections: [
    {
      title: 'A package with a key',
      body: [
        '<p>A bacterium is a complete living cell. It eats, grows and divides. A virus is something else: a few genes, a shell of protein, and in many cases a skin of fat with spikes. A flu virus is about 100 millionths of a millimetre wide. Between 500 and 1,000 of them side by side would span a hair.</p>',
        `<p>It has no way to make energy and no ${term('ribosomes', 'The protein factories of a cell. They read genetic messages and build proteins from them.')}, the factories in which cells build protein. So it cannot make a copy of itself. It needs a cell that does the work.</p>`,
        `<p>The spikes are the key. They fit certain molecules on the skin of certain cells. That is one reason why a flu virus settles in your throat and lungs and not in your skin. The living thing in which a virus multiplies is called its ${term('host', 'The living thing in or on which a virus or parasite lives and multiplies.')}.</p>`,
      ].join(''),
    },
    {
      title: 'One goes in, thousands come out',
      body: [
        '<p>When a virus has docked, the cell swallows it. The shell opens and the genes come out. Now the cell reads them as if they were its own. It copies them, builds the parts of new viruses and puts them together at its skin.</p>',
        '<p>For some hours nothing can be seen from outside. Then new viruses leave, hundreds or thousands from one cell. The cell is worn out and often dies.</p>',
        '<p>Antibiotics do not help against this. They attack the machinery of bacteria, and a virus has no machinery. Some medicines block single steps, for example the opening of the shell or the way out. Soap destroys the fatty skin of many viruses before they reach you.</p>',
      ].join(''),
    },
    {
      title: 'Alive or not?',
      body: [
        '<p>Viruses have genes and they evolve. But they do not eat, grow or react, and outside a cell they are as quiet as a grain of salt. Biologists do not agree on what to call them. It depends on where you draw the line, and nature has not drawn one.</p>',
        '<p>There are more viruses than anything else that carries genes. A spoonful of sea water holds millions, and nearly all of them attack only microbes. Every day they kill a good part of the bacteria in the sea.</p>',
      ].join(''),
    },
    {
      title: 'Why the flu comes back',
      body: [
        `<p>After an illness or a vaccine your body keeps ${term('antibodies', 'Proteins made by your body that stick to one particular shape, for example on a virus, and mark or block it.')}. They fit the spikes of that virus and block them. If the same virus comes again, it hardly gets anywhere.</p>`,
        '<p>But the flu virus makes a mistake in almost every copy. Most of these changes do harm or nothing. Now and then a small change in the spikes makes the old antibodies fit less well. That virus spreads, and so the coat drifts a little further every year. Measles viruses make mistakes as well, but their spikes cannot change without failing. So for most people one course of vaccine lasts for life.</p>',
      ].join(''),
    },
    {
      title: 'How we found out', deeper: true,
      body: [
        '<p>In 1892 Dmitri Ivanovsky pressed the sap of sick tobacco plants through a filter so fine that no bacterium got through. The sap still made plants ill. Martinus Beijerinck repeated this in 1898, saw that the cause multiplied only in living plants, and called it a virus. Nobody could see one until the electron microscope came in the 1930s.</p>',
        '<p>In 1935 Wendell Stanley turned the tobacco virus into crystals, like a salt. The crystals could be kept in a bottle for years, and they still infected plants. The argument whether viruses are alive has gone on since then.</p>',
      ].join(''),
    },
    {
      title: 'What the lab leaves out', deeper: true,
      body: [
        '<p>In “Inside a cell” the virus is drawn far too large: a real cell is a hundred times wider than a flu virus. The curve of new viruses is a typical shape, not a measurement. Numbers and times differ a lot between viruses and cells.</p>',
        '<p>“Alive or not?” compares a bacterium with a flu virus. There are much larger viruses with hundreds of genes, and there are bacteria that can only live inside other cells. The line is less sharp than in the table.</p>',
        '<p>“The changing coat” changes three or four of 329 building blocks per year. That is the average for one type of flu virus from 1968 to 2003. The blocks change fairly steadily, but what this means for antibodies comes in jumps, with quiet years in between. The curve shows only how well antibodies stick. How well a vaccine protects also depends on age, on other parts of the immune system and on luck with the forecast.</p>',
      ].join(''),
    },
  ],
  everyday: [
    'A cold, the flu, measles, chickenpox and Covid are caused by viruses, so antibiotics do not help.',
    'Cold sores come back because the virus hides in nerve cells for life.',
    'Tulips with flamed petals were once the fashion. The pattern came from a plant virus.',
    'Doctors test viruses that attack bacteria against infections that no antibiotic can stop.',
  ],
  misconception: {
    wrong: 'Viruses are a kind of small bacteria.',
    right: 'Bacteria are living cells that feed and divide. Viruses are packages of genes that need a cell to be copied.',
  },
  relation: {
    formula: 'grip = 2<sup>−<i>d</i></sup>',
    meaning: 'In laboratory tests, antibodies stick half as well for every step d that a flu virus has moved away from the one they were made for. It moves a little more than one step per year.',
  },
  tryThis: [
    'Press “Play” and follow the purple virus. Between hour one and hour five there is no virus anywhere, only its genes.',
    'Switch on “Medicine that keeps copies stuck” and play again. New viruses are built, but they hang on to the cell.',
    'Choose “Alive or not?” and go through the five tests. Watch which parts glow on each side.',
    'Pick the test “Multiplies” and wait. Then switch on “Living cells in the right dish”.',
    'Choose “The changing coat”, drag “Virus of year” to 6 and watch the antibodies let go. Then press “New vaccine”.',
  ],
  predict: {
    question: 'You put bacteria on one dish and viruses on another, both with sugar and all they could want. What will you see after a day?',
    options: ['Both dishes are full', 'Only the bacteria have multiplied', 'Only the viruses have multiplied'],
    answer: 1,
    check: 'Choose “Alive or not?” and the test “Multiplies”, with the living cells switched off.',
    explain: 'Bacteria eat and divide. Viruses cannot do anything with food. They need living cells that copy their genes and build their parts.',
  },
  quiz: [
    {
      q: 'You have a bad cold. Why does the doctor not give you an antibiotic?',
      options: ['It would make the virus stronger', 'It works only in the stomach', 'It attacks bacteria, not viruses'],
      answer: 2,
      why: 'Antibiotics jam the machinery of bacteria, such as their protein factories or cell wall. A virus has neither. Taking them for nothing also helps bacteria to become resistant.',
    },
    {
      q: 'Why is there a new flu vaccine every year, but not a new measles vaccine?',
      options: ['Flu spikes keep changing, measles spikes hardly do', 'Measles has died out everywhere', 'The flu vaccine goes bad after a year'],
      answer: 0,
      why: 'Both viruses make copying mistakes. But the measles virus stops working when its spikes change, so the old antibodies still fit.',
    },
    {
      q: 'A virus has entered a cell. Who builds the new viruses?',
      options: ['The virus divides in two', 'The cell, following the virus’s genes', 'Special viruses inside the shell'],
      answer: 1,
      why: 'The virus brings plans, but no tools. The cell’s own factories read the plans and build the parts.',
    },
  ],
  sources: [
    { title: 'Biology 2e, section 21.1: Viral Evolution, Morphology, and Classification', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/21-1-viral-evolution-morphology-and-classification' },
    { title: 'Are viruses alive? The replicator paradigm sheds decisive light on an old but misguided question', by: 'E. V. Koonin, P. Starokadomskyy', year: 2016, url: 'https://doi.org/10.1016/j.shpsc.2016.02.016' },
    { title: 'Mapping the Antigenic and Genetic Evolution of Influenza Virus', by: 'D. J. Smith et al.', year: 2004, url: 'https://doi.org/10.1126/science.1097211' },
    { title: 'Masking of antigenic epitopes by antibodies shapes the humoral immune response to influenza', by: 'V. I. Zarnitsyna et al.', year: 2015, url: 'https://doi.org/10.1098/rstb.2014.0248' },
  ],
};
