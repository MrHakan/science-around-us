export default [
  {
    slug: 'is-a-virus-alive',
    q: 'Is a virus alive?',
    path: ['viruses', 'cells', 'evolution'],
    answer: 'It depends on what you call alive. A virus has genes and it evolves, as living things do. But it cannot eat, grow or copy itself. Alone it is a tiny package that does nothing. Only inside a living cell do its genes come to work.',
    steps: [
      { title: 'A dot beside a bacterium', text: 'On the left is a bacterium, one of the smallest living cells. We have cut it open. The red dot at its edge is a virus at the same scale. On the right you see that virus twenty times larger, also cut open.', view: 'test', set: { mode: 'test', test: 'genes', host: false }, memos: [{ at: 'small', title: 'The virus, true size', text: 'About 100 millionths of a millimetre. No ordinary microscope can show it.' }] },
      { title: 'What both have', text: 'Both carry genes: instructions written in long molecules (blue). The bacterium has thousands of them. This flu virus gets by with about a dozen. And both change over time, because copying is never perfect.', memos: [{ at: 'cellPart', title: 'A long ring of DNA', text: 'Instructions for a whole living cell.' }, { at: 'virusPart', title: 'Eight short strands', text: 'The complete plan for a flu virus.' }] },
      { title: 'What the virus lacks', text: 'A cell builds its own parts in thousands of protein factories (glowing). The virus has not a single one. It has plans, but no workshop.', set: { test: 'build' }, memos: [{ at: 'cellPart', title: 'Protein factories', text: 'Called ribosomes. Every living cell has them.' }, { at: 'virusPart', title: 'None in here', text: 'It does not eat or breathe either.' }] },
      { title: 'Alone, nothing happens', view: 'dishes', text: 'We put both on the same food. The bacteria eat, grow and divide, and soon fill the dish. The viruses lie there like dust. You could wait for a year.', set: { test: 'multiply', host: false }, hold: 16, memos: [{ at: 'dishes', title: 'Six stay six', text: 'Outside a cell, a virus does not move, eat or age as a cell does.' }] },
      { title: 'Now add living cells', text: 'We give the viruses living cells that they can enter. Suddenly there are hundreds, then thousands, and the cells break down. The virus did not do the work. The cells did, following its plans.', set: { host: true }, hold: 16, memos: [{ at: 'dishes', title: 'Borrowed life', text: 'Many viruses attack only bacteria. They could help us against germs that medicines no longer stop.' }] },
      { title: 'So, is it alive?', text: 'Many biologists say no, because it does nothing by itself. Others say that the infected cell is the living form of a virus, as a plant is of a seed. The line is one that we draw. Nature did not.', view: 'package', set: { test: 'evolve' }, memos: [{ at: 'virusPart', title: 'It takes part in evolution', text: 'About 8 % of your own DNA comes from viruses that got into our ancestors.' }] },
    ],
    sources: [
      { title: 'Are viruses alive? The replicator paradigm sheds decisive light on an old but misguided question', by: 'E. V. Koonin, P. Starokadomskyy', year: 2016, url: 'https://doi.org/10.1016/j.shpsc.2016.02.016' },
      { title: 'Defining Life: The Virus Viewpoint', by: 'P. Forterre', year: 2010, url: 'https://doi.org/10.1007/s11084-010-9194-1' },
      { title: 'A Place for Viruses on the Tree of Life', by: 'H. M. B. Harris, C. Hill', year: 2021, url: 'https://doi.org/10.3389/fmicb.2020.604048' },
    ],
  },
  {
    slug: 'why-do-you-need-a-new-flu-shot-every-year',
    q: 'Why do you need a new flu shot every year?',
    path: ['viruses', 'immunity', 'evolution'],
    answer: 'The flu virus copies its genes carelessly, so its spikes change a little every year. The antibodies your body made after the last shot fit the old spikes, and they grip the new ones less and less well. The protection also fades by itself. So the vaccine is renewed every year.',
    steps: [
      { title: 'One virus gets in', text: 'With its spikes a flu virus holds on to a cell in your throat. The cell takes it for something useful and swallows it. Inside, the shell opens and lets out the genes.', view: 'home', set: { mode: 'life', hours: 2, drug: false }, ease: 7, hold: 13, memos: [{ at: 'genes', title: 'Eight strands of genes', text: 'They are on their way to the nucleus of the cell.' }] },
      { title: 'Thousands leave', text: 'The cell copies the genes and builds the parts, as it is told. Hours later, new viruses leave through its skin. The virus copies without careful checking. Nearly every new one carries a small mistake.', set: { hours: 11 }, ease: 8, hold: 15, memos: [{ at: 'crowd', title: 'A new virus', text: 'Not quite the same as the one that came in.' }] },
      { title: 'Your body learns the spike', text: 'This is one spike, bead by bead. After a flu shot your body makes antibodies (blue). Each fits one spot on the spike like a key in a lock. A spike with antibodies on it cannot hold on to a cell.', view: 'coat', set: { mode: 'coat', year: 0, shot: 0, swap: false }, memos: [{ at: 'fits', title: 'A good grip', text: 'It blocks the spike and calls in the clean-up crew.' }, { at: 'needle', title: 'The vaccine', text: 'Most hold killed viruses or pieces of them. They train you without making you ill.' }] },
      { title: 'Three or four beads a year', text: 'Year after year some building blocks of the spike are swapped (orange). Most changes do harm or nothing. But a virus that shakes off antibodies infects more people, so exactly those changes spread.', view: 'key', set: { year: 3 }, ease: 6, hold: 14, memos: [{ at: 'blocks', title: 'A changed block', text: 'About 1 in 100 changes each year, many of them where antibodies grip.' }, { at: 'misses', title: 'It no longer fits', text: 'The key is the same, but the lock has changed.' }] },
      { title: 'A new vaccine for a new coat', text: 'Laboratories in over 100 countries collect flu viruses all year. Twice a year experts choose the ones that will probably spread next. They have to guess half a year ahead. Some years the guess is good, some years it is not.', set: { shot: 3 }, act: 'update', memos: [{ at: 'fits', title: 'Fits again', text: 'Even a moderate fit often makes the illness milder.' }] },
      { title: 'When the whole coat is swapped', text: 'If a human flu and a bird flu meet in one cell, their strands can be mixed. A virus with a completely new coat may come out. Few people have antibodies then, and it can go round the world. That happened in 1957 and 1968. In 2009 a mixed virus came from pigs. Where the one of 1918 came from is unknown.', set: { swap: true }, hold: 15, memos: [{ at: 'misses', title: 'Nothing fits', text: 'Researchers are testing vaccines against the stalk, which hardly changes.' }] },
    ],
    sources: [
      { title: 'Mapping the Antigenic and Genetic Evolution of Influenza Virus', by: 'D. J. Smith et al.', year: 2004, url: 'https://doi.org/10.1126/science.1097211' },
      { title: 'Low 2012–13 Influenza Vaccine Effectiveness Associated with Mutation in the Egg-Adapted H3N2 Vaccine Strain Not Antigenic Drift in Circulating Viruses', by: 'D. M. Skowronski et al.', year: 2014, url: 'https://doi.org/10.1371/journal.pone.0092153' },
      { title: 'Biology 2e, section 21.2: Virus Infections and Hosts', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/21-2-virus-infections-and-hosts' },
      { title: 'Integrating influenza antigenic dynamics with molecular evolution', by: 'T. Bedford et al.', year: 2014, url: 'https://doi.org/10.7554/eLife.01914' },
      { title: 'The 2009 H1N1 pandemic influenza virus: what next?', by: 'D. M. Morens et al.', year: 2010, url: 'https://doi.org/10.1128/mBio.00211-10' },
      { title: 'Origins and evolutionary genomics of the 2009 swine-origin H1N1 influenza A epidemic', by: 'G. J. D. Smith et al.', year: 2009, url: 'https://doi.org/10.1038/nature08182' },
      { title: 'Global Influenza Surveillance and Response System (GISRS)', by: 'World Health Organization', url: 'https://www.who.int/initiatives/global-influenza-surveillance-and-response-system' },
    ],
  },
];
