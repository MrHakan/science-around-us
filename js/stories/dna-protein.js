export default [
  {
    slug: 'how-can-four-letters-build-a-person',
    q: 'How can a four-letter code build a whole person?',
    path: ['dna-protein', 'cells', 'embryo'],
    answer: 'The four letters spell recipes for proteins, the molecules that build and run your body. Three billion letters hold about 20,000 recipes, plus switches that say when to use them. Almost every kind of cell has the whole set but uses only part of it, so a nerve cell and a skin cell turn out different.',
    steps: [
      { title: 'Only four letters', text: 'DNA is a long ladder. Its rungs are pairs of four chemical letters: A, T, C and G. This short piece of ladder is one gene, a recipe for one protein. Real genes are thousands of letters long.', view: 'ladder', set: { mode: 'read', typo: 'none', part: 0 }, memos: [{ at: 'pair', title: 'Fixed partners', text: 'A sits opposite T, and C opposite G. Always.' }] },
      { title: 'First, a copy is made', text: 'The original stays safe. When a cell needs the protein, it opens the ladder at this gene and copies one side, letter by letter. The copy is called messenger RNA. It uses U instead of T.', set: { part: 18 }, ease: 6, hold: 15, memos: [{ at: 'copy', title: 'The working copy', text: 'It leaves the cell’s nucleus and goes to where proteins are built.' }] },
      { title: 'Three letters make a word', text: 'A machine called a ribosome reads the copy three letters at a time. Each word stands for one building block, and there are 20 kinds. It hooks them into a chain. A real chain has hundreds, and folds into its own shape.', view: 'home', set: { part: 90 }, ease: 9, hold: 18, memos: [{ at: 'chainEnd', title: 'The new protein', text: 'The order of the blocks decides the shape, and the shape decides the job.' }] },
      { title: 'A thousand books of code', text: 'One full set of your DNA has 3.1 billion letters. Printed, it would fill about a thousand books of a thousand pages. Almost every kind of cell in your body holds this library twice, one set from each parent.', view: 'library', set: { mode: 'library', recipes: false }, ease: 0, hold: 14, memos: [{ at: 'shelf', title: 'Two metres of thread', text: 'That is how long both sets in one single cell are together, wound up very tightly.' }] },
      { title: 'The recipes fill few of them', text: 'Recipes for proteins would fill only about 15 of the thousand books. Much of the rest has no known job. But some of it works as switches, which decide when and where each recipe is used.', set: { recipes: true }, hold: 14, memos: [{ at: 'recipe', title: 'About 20,000 recipes', text: 'Roughly as many as a mouse has. The difference lies mostly in how they are used.' }] },
      { title: 'Same library, different cells', text: 'A nerve cell and a muscle cell hold the same DNA. Many genes run in both, but some are switched on in only one. No gene is a plan of your nose. Trillions of cells, each reading its own part and signalling to its neighbours, build you together.', view: 'cells', set: { mode: 'cells', cell: 'nerve' }, ease: 0, hold: 16, memos: [{ at: 'special', title: 'Only in this kind of cell', text: 'Orange genes make a nerve cell special. Green ones run in nearly all kinds of cells.' }] },
    ],
    sources: [
      { title: 'The complete sequence of a human genome', by: 'S. Nurk et al.', year: 2022, url: 'https://doi.org/10.1126/science.abj6987' },
      { title: 'Biology 2e, section 15.1: The Genetic Code', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/15-1-the-genetic-code' },
      { title: 'Biology 2e, section 16.1: Regulation of Gene Expression', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/16-1-regulation-of-gene-expression' },
    ],
  },
  {
    slug: 'how-does-an-mrna-vaccine-work',
    q: 'How does an mRNA vaccine work?',
    path: ['dna-protein', 'immunity', 'cells'],
    answer: 'It brings your cells a short-lived message: the recipe for one harmless piece of a virus. Your cells build that piece and show it on their surface. Your immune system learns to recognise it and remembers. When the real virus comes, the defence is ready much sooner.',
    steps: [
      { title: 'A message in a bubble', text: 'The vaccine holds tiny bubbles of fat. Inside each are strands of messenger RNA, the same kind of message your own cells use every day. This one is the recipe for a single piece of a virus, its spike.', view: 'drop', set: { mode: 'vaccine', time: 0 }, memos: [{ at: 'bubble', title: 'Why the fat?', text: 'Bare RNA would fall apart within minutes. The fat protects it and helps it into cells.' }] },
      { title: 'Into the cell, not into the DNA', text: 'Cells near the injection take the bubble in. It opens and lets the message out. Your DNA stays in the nucleus. The message does not go in there and cannot change it.', view: 'vaccine', set: { time: 1.8 }, ease: 7, hold: 15, memos: [{ at: 'core', title: 'Left alone', text: 'Messages normally travel out of the nucleus, not into it.' }] },
      { title: 'Your cell follows the recipe', text: 'Ribosomes read the message, just as they read all the others, and build the spike. It is only one piece. Without the rest there is no virus, and nobody can catch the disease from it.', view: 'message', set: { time: 2.5 }, ease: 4, hold: 14, memos: [{ at: 'message', title: 'Read again and again', text: 'One message is good for many copies before it falls apart.' }] },
      { title: 'On show for the guards', text: 'The spikes appear on the outside of the cell. Immune cells passing by notice something that does not belong there. The one whose shape fits best starts to multiply.', view: 'outside', set: { time: 3.7 }, ease: 5, hold: 15, memos: [{ at: 'spike', title: 'Unknown shape', text: 'This is what the immune system learns to look for.' }] },
      { title: 'Learning takes about two weeks', text: 'Some of these cells release antibodies, small Y-shaped proteins that stick to the spike. Others stay as memory. Meanwhile most of the message falls apart within days, and the spikes are cleared away. Traces of both can last some weeks in the lymph nodes.', view: 'vaccine', set: { time: 4.7 }, ease: 5, hold: 15, memos: [{ at: 'antibody', title: 'Made to fit', text: 'A sore arm or a tired day often means that this work is going on.' }] },
      { title: 'When the real virus comes', text: 'Now the virus arrives with the same spikes. Antibodies cover them, so it can hardly get into cells, and memory cells quickly make more. You may still catch it, but serious illness becomes much less likely.', set: { time: 6 }, ease: 5, hold: 15, memos: [{ at: 'caught', title: 'Wrapped up', text: 'With its spikes covered, the virus cannot dock onto a cell.' }] },
    ],
    sources: [
      { title: 'A Comprehensive Review of mRNA Vaccines', by: 'V. Gote et al.', year: 2023, url: 'https://doi.org/10.3390/ijms24032700' },
      { title: 'mRNA vaccines — a new era in vaccinology', by: 'N. Pardi et al.', year: 2018, url: 'https://doi.org/10.1038/nrd.2017.243' },
      { title: 'Revolutionizing immunization: a comprehensive review of mRNA vaccine technology and applications', by: 'K. Y. Leong et al.', year: 2025, url: 'https://doi.org/10.1186/s12985-025-02645-6' },
      { title: 'Immune imprinting, breadth of variant recognition, and germinal center response in human SARS-CoV-2 infection and vaccination', by: 'K. Röltgen et al.', year: 2022, url: 'https://doi.org/10.1016/j.cell.2022.01.018' },
    ],
  },
];
