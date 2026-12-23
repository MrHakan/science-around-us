export default [
  {
    slug: 'is-a-mushroom-a-plant',
    q: 'Is a mushroom a plant or an animal?',
    path: ['tree-of-life', 'microbes', 'evolution'],
    answer: 'Neither. Mushrooms belong to the fungi, a kingdom of their own. They cannot make food from sunlight like plants, and they do not swallow it like animals. They digest it outside their body and soak it up. In the family tree of life, fungi sit closer to animals, and so to you, than to plants.',
    steps: [
      { title: 'It looks like a plant', text: 'A mushroom stands in the ground and does not walk away. That is why people counted fungi as plants for a long time. But look for leaves or anything green. There is nothing of the kind.', view: 'food', set: { mode: 'food', day: 40, wall: false }, ease: 6, hold: 14, memos: [{ at: 'cap', title: 'Made for spreading', text: 'The mushroom lets tiny spores fall, a little like a fruit with its seeds.' }] },
      { title: 'The real body is hidden', text: 'What you pick is only a small part. The fungus itself is a web of fine threads in soil or rotten wood. It lives there all year, and sends up mushrooms when it is damp enough.', view: 'soil', hold: 14, memos: [{ at: 'thread', title: 'The fungus', text: 'In real life each thread is about ten times thinner than a hair.' }] },
      { title: 'It eats without a mouth', text: 'The tip of a thread lets out juices that break wood into small pieces, violet here. Then the thread soaks up the sugar, the yellow cubes. An animal does it the other way round: first swallow, then digest.', view: 'thread', hold: 16, memos: [{ at: 'juice', title: 'Digesting outside', text: 'That is how fungi turn fallen trees back into soil.' }] },
      { title: 'A plant makes its own food', text: 'The green plant next to it needs no wood to eat. With light, air and water it builds sugar in its leaves. A fungus cannot do that. It lives on what others have made, just as animals do.', view: 'food', hold: 14, memos: [{ at: 'leaf', title: 'Sugar from light', text: 'Even in the dark a mushroom grows, because it does not need any light for food.' }] },
      { title: 'Built like a beetle’s shell', text: 'Now colours show the material. Plants stiffen their cells with cellulose, green here. Fungi use chitin, orange, and so does the beetle in its hard shell. Like animals, fungi also store sugar as glycogen and not as starch.', view: 'beetle', set: { wall: true }, ease: 1, hold: 16, memos: [{ at: 'beetle', title: 'Chitin', text: 'Crabs and spiders are clothed in it too.' }] },
      { title: 'What the genes say', text: 'Researchers have compared hundreds of genes. The branches of mushrooms and animals meet roughly 1.1 billion years ago, give or take a few hundred million. The branch of the plants had already split off before. So the mushroom on your plate is closer to you than to the salad beside it.', view: 'home', set: { mode: 'tree', a: 'human', b: 'mushroom', back: 1.1 }, ease: 7, hold: 18, memos: [{ at: 'join', title: 'Shared ancestor', text: 'Probably a single cell that swam in water. Fungi and animals both came from it.' }] },
    ],
    sources: [
      { title: 'A taxon-rich and genome-scale phylogeny of Opisthokonta', by: 'H. Liu et al.', year: 2024, url: 'https://doi.org/10.1371/journal.pbio.3002794' },
      { title: 'Estimating the timing of early eukaryotic diversification with multigene molecular clocks', by: 'L. W. Parfrey et al.', year: 2011, url: 'https://doi.org/10.1073/pnas.1110633108' },
      { title: 'Divergent genomic trajectories predate the origin of animals and fungi', by: 'E. Ocaña-Pallarès et al.', year: 2022, url: 'https://doi.org/10.1038/s41586-022-05110-4' },
      { title: 'Biology 2e, 24.1 Characteristics of Fungi', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/24-1-characteristics-of-fungi' },
    ],
  },
  {
    slug: 'are-you-related-to-a-banana',
    q: 'Are you really related to a banana?',
    path: ['tree-of-life', 'dna-protein', 'evolution'],
    answer: 'Yes, very distantly. If you follow your ancestors and those of the banana far enough back, both lines end in the same living thing: a single tiny cell, roughly 1.6 billion years ago. You both still use some of its tools, and they are so alike that you can compare them piece by piece.',
    steps: [
      { title: 'Two branches of one tree', text: 'Everything on the top edge is alive today: bacteria, an oak, a banana, a fly, you. Nobody here is the ancestor of another. But all of them hang on the same tree. Your branch is green, the banana’s is orange.', view: 'home', set: { mode: 'tree', a: 'human', b: 'banana', back: 0 }, hold: 15, memos: [{ at: 'tipA', title: 'You', text: 'Your line has never been broken: each ancestor had parents too.' }, { at: 'tipB', title: 'The banana', text: 'Its line is just as old as yours.' }] },
      { title: 'Walk back in time', text: 'Your branch meets the chimpanzee’s first, then the chicken’s, the frog’s and the fish’s. Half a billion years ago your ancestors lived in the sea. The ancestors of the banana were small and green and grew in water or beside it.', set: { back: 0.5 }, ease: 7, hold: 16, memos: [{ at: 'riderA', title: 'Your ancestors then', text: 'This one is also the ancestor of all fish, frogs and birds in the picture.' }] },
      { title: 'Here the branches meet', text: 'Roughly 1.6 billion years ago the two lines become one. This ancestor was a single cell with a nucleus, too small to see. It was neither a bit human nor a bit banana. Some of its offspring became plants, others fungi and animals.', view: 'split', set: { back: 1.6 }, ease: 7, hold: 16, memos: [{ at: 'join', title: 'Your shared ancestor', text: 'The date is uncertain by some hundred million years.' }] },
      { title: 'You both kept its tools', text: 'Your cells and the banana’s contain a protein that helps them to get energy from food. Laid side by side, both chains have the same building block in 69 of 103 places. That is far too many for chance.', view: 'letters', set: { mode: 'letters', gene: 'energy', read: 104 }, act: 'play', hold: 18, memos: [{ at: 'same', title: 'The same in both', text: 'There are twenty kinds of building blocks. Chance would give only a few matches.' }] },
      { title: 'A spool that hardly changed', text: 'This protein is a spool on which cells wind up their DNA. In 1.6 billion years it has hardly changed: 100 of 102 building blocks are the same. Almost every change did harm, so it was not passed on.', set: { gene: 'spool', read: 104 }, ease: 1, hold: 16, memos: [{ at: 'diff', title: 'One of two differences', text: 'A chimpanzee’s spool is exactly like yours.' }] },
      { title: 'So are you half banana?', text: 'People often say that you share half your DNA with a banana. That is a myth. When researchers compared all the genes, only about one in five of yours had a clear partner in the banana, mostly for the basic work of a cell. And the tree goes on: bacteria are your relatives too.', view: 'home', set: { mode: 'tree', b: 'ecoli', back: 4.1 }, ease: 8, hold: 18, memos: [{ at: 'join', title: 'The root of the tree', text: 'All known life goes back to this ancestor, about four billion years ago.' }] },
    ],
    sources: [
      { title: 'Estimating the timing of early eukaryotic diversification with multigene molecular clocks', by: 'L. W. Parfrey et al.', year: 2011, url: 'https://doi.org/10.1073/pnas.1110633108' },
      { title: 'The last universal common ancestor between ancient Earth chemistry and the onset of genetics', by: 'M. C. Weiss et al.', year: 2018, url: 'https://doi.org/10.1371/journal.pgen.1007518' },
      { title: 'Cenancestor, the Last Universal Common Ancestor', by: 'L. Delaye, A. Becerra', year: 2012, url: 'https://doi.org/10.1007/s12052-012-0444-8' },
      { title: 'The Banana Conjecture', by: 'N. Glover, Dessimoz Lab, University of Lausanne', year: 2020, url: 'https://lab.dessimoz.org/blog/2020/12/08/human-banana-orthologs' },
    ],
  },
];
