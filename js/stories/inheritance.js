export default [
  {
    slug: 'why-do-you-look-like-your-parents',
    q: 'Why do you look like your parents — but not exactly?',
    path: ['inheritance', 'dna-protein', 'cell-division'],
    answer: 'Half of your genes come from your mother and half from your father, so you share features with both. But which half you get is a matter of chance, and the draw is new for every child. Most features are shaped by many genes together, so the result is a blend that never existed before.',
    steps: [
      { title: 'Two people, two sets of genes', text: 'Below each parent you see 23 pairs of bars. These are chromosomes, long bundles of DNA. In each pair, one came from that person’s own mother and one from their father.', view: 'family', set: { mode: 'family', kids: 'one', child: 1 }, memos: [{ at: 'pairs', title: '46 bundles', text: 'Together they hold about 20,000 genes, each of them twice.' }] },
      { title: 'Only half is passed on', text: 'An egg or a sperm carries just one bar of each pair. Before they part, the two partners swap pieces. So the child’s bars are striped: a bit from one grandparent, a bit from the other.', view: 'genes', hold: 15, memos: [{ at: 'egg', title: 'The child’s bars', text: 'Red and yellow came from the mother, blue and pale green from the father.' }] },
      { title: 'A new face', text: 'Here is the child those bars make. Each gene nudges something a little: the width of the nose, the shade of the hair, the size of the ears. Some features lean towards the mother, others towards the father.', view: 'faces', hold: 14, memos: [{ at: 'kidFace', title: 'A bit of both', text: 'Yet no feature is an exact copy.' }] },
      { title: 'Brothers and sisters differ', text: 'The same parents have three children, and each one is a fresh draw. Without any swapping, one couple could already make 70 trillion different combinations. That is far more than all the people who ever lived.', view: 'family', set: { kids: 'three', child: 3 }, hold: 15, memos: [{ at: 'sibling', title: 'Another draw', text: 'Siblings share about half of their draw, so they look alike but not the same.' }] },
      { title: 'Most features need many genes', text: 'There is no single gene for being tall. Researchers have found about 12,000 places in our DNA that each add or remove a tiny bit of height. That is why children often end up somewhere in between.', set: { child: 8 }, hold: 14, memos: [{ at: 'dad', title: 'Tall father?', text: 'His children are often tall too, but usually closer to the average than he is.' }] },
      { title: 'And genes are not everything', text: 'Identical twins grew from one egg, so they got the very same draw. Still, their parents can tell them apart. Food, sleep, illness, sunlight and pure chance leave their marks as well.', set: { kids: 'twins' }, hold: 13, memos: [{ at: 'twin', title: 'Same genes', text: 'Even their fingerprints are different.' }] },
    ],
    sources: [
      { title: 'A saturated map of common genetic variants associated with human height', by: 'L. Yengo et al.', year: 2022, url: 'https://doi.org/10.1038/s41586-022-05275-y' },
      { title: 'Heritability of Adult Body Height: A Comparative Study of Twin Cohorts in Eight Countries', by: 'K. Silventoinen et al.', year: 2003, url: 'https://doi.org/10.1375/136905203770326402' },
      { title: 'Biology 2e, section 11.1: The Process of Meiosis', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/11-1-the-process-of-meiosis' },
    ],
  },
  {
    slug: 'can-brown-eyed-parents-have-a-blue-eyed-child',
    q: 'Can two brown-eyed parents have a blue-eyed child?',
    path: ['inheritance', 'dna-protein', 'light-color'],
    answer: 'Yes. You have two copies of every gene, and one that makes brown pigment is usually enough for brown eyes. So a brown-eyed parent can carry a hidden blue version. If both parents do, and both happen to pass it on, the child has blue eyes. The chance is about one in four.',
    steps: [
      { title: 'Brown eyes are full of pigment', text: 'The coloured ring in your eye is the iris. On the right is a tiny piece of it, enlarged. In brown eyes its front layer is packed with brown grains that swallow most of the light.', view: 'eye', set: { mode: 'eye', pigment: 85 }, memos: [{ at: 'grain', title: 'Melanin', text: 'The same pigment darkens skin and hair.' }] },
      { title: 'Blue eyes have no blue in them', text: 'Take most of the grains away and the eye turns blue. Yet there is no blue pigment. Fine threads scatter blue light back towards you, while the other colours sink in and vanish in the dark layer behind.', set: { pigment: 4 }, ease: 6, hold: 16, memos: [{ at: 'blueBack', title: 'Blue comes back', text: 'The sky is blue for a similar reason.' }] },
      { title: 'A switch, twice', text: 'How much pigment is made depends mostly on one spot in the DNA that works like a switch. You have it twice, once from each parent. Here B keeps the pigment coming, and b turns it down.', view: 'tray', set: { mode: 'tray', trait: 'eye', who: 'both', n: 0 }, ease: 0, hold: 15, memos: [{ at: 'tokens', title: 'One B is usually enough', text: 'Both parents here have one B and one b. Both have brown eyes.' }] },
      { title: 'Four ways to combine', text: 'Each parent passes on one of the two, by chance. That gives four equally likely boxes. Three of them hold at least one B, so brown. In the last box two b meet, and the eyes are blue.', set: { n: 4 }, hold: 14, memos: [{ at: 'blueBox', title: 'Two quiet switches', text: 'The blue version was there all along. It was only hidden.' }] },
      { title: 'One in four, by chance', text: 'Imagine 200 such children. About a quarter have blue eyes. In a real family with three or four children it can be none, or two. Every child is a new draw.', view: 'home', set: { n: 200 }, ease: 6, hold: 14, memos: [{ at: 'tube', title: 'Close to a quarter', text: 'The black ring marks exactly 25 per cent.' }] },
      { title: 'Real eyes are messier', text: 'Dozens of other genes join in. They make eyes green, grey or hazel, and now and then they overrule the main switch. So even two blue-eyed parents can have a brown-eyed child. Eye colour proves nothing about who the parents are.', view: 'eye', set: { mode: 'eye', pigment: 30 }, ease: 2, hold: 15, memos: [{ at: 'wholeEye', title: 'In between', text: 'A little pigment plus scattered blue light looks green.' }] },
    ],
    sources: [
      { title: 'Genetics of human iris colour and patterns', by: 'R. A. Sturm, M. Larsson', year: 2009, url: 'https://doi.org/10.1111/j.1755-148x.2009.00606.x' },
      { title: 'Genotype–phenotype associations and human eye color', by: 'D. White, M. Rabago-Smith', year: 2011, url: 'https://doi.org/10.1038/jhg.2010.126' },
      { title: 'Association between Variants in the OCA2-HERC2 Region and Blue Eye Colour in HERC2 rs12913832 AA and AG Individuals', by: 'N. M. Salvo et al.', year: 2023, url: 'https://doi.org/10.3390/genes14030698' },
    ],
  },
];
