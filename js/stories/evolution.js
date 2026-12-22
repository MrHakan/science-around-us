export default [
  {
    slug: 'why-do-antibiotics-stop-working',
    q: 'Why do antibiotics stop working?',
    path: ['evolution', 'microbes', 'dna-protein'],
    answer: 'Among billions of bacteria a few can carry a gene change that protects them. An antibiotic kills all the others, so the protected ones suddenly have all the space and food. They multiply, and soon nearly every one is resistant. It is the bacteria that change over generations, not your body.',
    steps: [
      { title: 'A crowd that copies itself', text: 'These are bacteria, enlarged thousands of times. In good conditions one becomes two within half an hour. In this lab it takes them about five hours. Each time the genes are copied, and now and then a mistake slips in. The orange ones carry a mistake that happens to protect them.', view: 'germs', set: { mode: 'germs', rare: 1, med: true, swap: false, hour: 20 }, ease: 7, hold: 15, memos: [{ at: 'rare', title: 'Just luck', text: 'They were resistant before any medicine came.' }] },
      { title: 'The antibiotic arrives', text: 'The violet dots are an antibiotic. It attacks parts that bacteria need and your own cells do not have. Within hours most of the bacteria die. In a healthy person the body’s defences often clear away the rest.', set: { hour: 31 }, ease: 5, hold: 14, memos: [{ at: 'medicine', title: 'Deadly for ordinary ones', text: 'It kills the green bacteria. The orange ones live on.' }] },
      { title: 'Room for the survivors', text: 'Before, the orange ones were a handful among two hundred and had to share food and space. Now their rivals are gone. They divide again and again, and their offspring inherit the change. The same medicine no longer helps.', set: { hour: 66 }, ease: 7, hold: 16, memos: [{ at: 'crowd', title: 'A new crowd', text: 'All descend from the few that survived.' }] },
      { title: 'A race on a giant plate', text: 'In 2016 researchers built a plate more than a metre long. At both ends there is no antibiotic, and towards the middle it gets about ten times stronger at each line. The bacteria start at the ends and stop at the first line.', view: 'plate', set: { mode: 'plate', kind: 'stairs', day: 2.6 }, ease: 6, hold: 16, memos: [{ at: 'fan', title: 'The first one across', text: 'A lucky mutant. Each colour is the family of one such mutant.' }] },
      { title: 'Eleven days', text: 'Line after line is crossed in the same way: wait, get lucky, spread out. After about eleven days bacteria live even in the middle, with thousands of times the dose that once killed them. Nobody planned it, and no bacterium tried to change.', set: { day: 11 }, ease: 9, hold: 16, memos: [{ at: 'middle', title: '3000 times the deadly dose', text: 'When the dose jumped up in one single step, they never got here.' }] },
      { title: 'What slows it down', text: 'Bacteria even hand resistance genes to their neighbours. So every needless antibiotic gives them a chance. Take one only when a doctor prescribes it, and exactly as told. Against colds and flu it does nothing. Vaccines and clean hands prevent many infections.', view: 'near', set: { mode: 'germs', swap: true, hour: 18 }, ease: 1, hold: 18, memos: [{ at: 'bridge', title: 'A gene is handed over', text: 'The red ring is a small loop of DNA.' }] },
    ],
    sources: [
      { title: 'Spatiotemporal microbial evolution on antibiotic landscapes', by: 'M. Baym et al.', year: 2016, url: 'https://doi.org/10.1126/science.aag0822' },
      { title: 'Antimicrobial resistance', by: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance' },
      { title: 'Microbiology, 14.5 Drug Resistance', by: 'OpenStax', url: 'https://openstax.org/books/microbiology/pages/14-5-drug-resistance' },
    ],
  },
  {
    slug: 'why-do-animals-hide-so-well',
    q: 'How did animals get so good at hiding?',
    path: ['evolution', 'inheritance', 'vision'],
    answer: 'By not being found. Animals of one kind always differ a little. Hunters find the ones that stand out, so those leave fewer young. The better hidden ones pass on their colours. Repeated over many generations, this sorts out a pattern that matches the surroundings, without any animal wanting it.',
    steps: [
      { title: 'How many moths do you see?', text: 'More than twenty peppered moths sit on this piece of bark. By day they rest and rely on not being noticed. Birds search the trees with sharp eyes. On clean bark with pale lichen, a pale speckled moth is hard to find.', view: 'bark', set: { mode: 'moths', air: 'real', wood: 'big', hunt: 70, year: 1800 }, hold: 16, memos: [{ at: 'pale', title: 'Here sits one', text: 'It flies at night and must not move all day.' }] },
      { title: 'Soot changes everything', text: 'In the 19th century the factories of England blackened the trees. The lichen died. Now the pale moths shone on the bark, and birds picked them off. In 1848 a rare dark one was noted near Manchester.', view: 'home', set: { year: 1856 }, ease: 8, hold: 15, memos: [{ at: 'pale', title: 'Easy to see', text: 'The same pattern that used to hide it now gives it away.' }] },
      { title: 'Fifty years later', text: 'Peppered moths live for about a year, so each year brings a new generation. Every time a few more dark ones were left to have young, and the young inherited the dark gene. By 1895 nearly all moths near Manchester were dark.', set: { year: 1895 }, ease: 8, hold: 15, memos: [{ at: 'dark', title: 'Hidden again', text: 'Not because it tried, but because its parents were not eaten.' }] },
      { title: 'No moth changed its wings', text: 'Here is the same wood without that one dark moth. The bark turns black, the birds hunt, and still all the moths stay pale. A grown moth cannot choose its colour. A new colour must first turn up by chance.', set: { wood: 'pale' }, ease: 1, hold: 15, memos: [{ at: 'pale', title: 'Nothing to choose from', text: 'The real dark moths go back to one piece of DNA that jumped into a gene.' }] },
      { title: 'And back again', text: 'From 1956 laws made the air cleaner. The bark grew pale, and now the dark moths stood out. In one experiment a researcher released 4864 moths over six years and watched them. A dark moth’s chance of surviving the day was about nine percent lower.', view: 'bark', set: { wood: 'big', year: 1994 }, ease: 9, hold: 16, memos: [{ at: 'dark', title: 'Now this one is easy prey', text: 'Dark peppered moths have become rare in Britain.' }] },
      { title: 'A walking leaf, a sandy fish', text: 'Moths needed only decades, because one gene makes the difference. Insects that look like leaves or twigs needed millions of years and many small steps. Each step hid them a little better than the one before. The hunters’ eyes did the sorting.', view: 'home', set: { year: 2010 }, ease: 5, hold: 16, memos: [{ at: 'bird', title: 'Who made the pattern?', text: 'In a way, the birds did.' }] },
    ],
    sources: [
      { title: 'Selective bird predation on the peppered moth: the last experiment of Michael Majerus', by: 'L. M. Cook et al.', year: 2012, url: 'https://doi.org/10.1098/rsbl.2011.1136' },
      { title: 'Avian vision models and field experiments determine the survival value of peppered moth camouflage', by: 'O. C. Walton, M. Stevens', year: 2018, url: 'https://doi.org/10.1038/s42003-018-0126-3' },
      { title: 'The industrial melanism mutation in British peppered moths is a transposable element', by: 'A. E. van’t Hof et al.', year: 2016, url: 'https://doi.org/10.1038/nature17951' },
      { title: 'Industrial Melanism in the Peppered Moth, Biston betularia: An Excellent Teaching Example of Darwinian Evolution in Action', by: 'M. E. N. Majerus', year: 2008, url: 'https://doi.org/10.1007/s12052-008-0107-y' },
    ],
  },
];
