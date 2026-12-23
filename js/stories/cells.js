export default [
  {
    slug: 'why-are-cells-so-small',
    q: 'Why are cells so small?',
    path: ['cells', 'scale', 'membranes'],
    answer: 'Everything a cell uses has to come in through its skin and drift to the middle. When a cell grows, its inside grows much faster than its skin, and the way to the middle gets longer. Beyond a certain size the middle starves, so bodies grow by making more cells, not bigger ones.',
    steps: [
      { title: 'A big cell, for a cell', text: 'This ball-shaped cell is cut in half so you can see inside. It is 0.1 millimetres wide, like a human egg. Red oxygen molecules soak in through the skin, and the cell uses them up.', view: 'small', set: { mode: 'grow', cut: 'one', width: 100 }, memos: [{ at: 'middle', title: 'Well supplied', text: 'Oxygen gets to the middle faster than it is used up.' }] },
      { title: 'Now let it grow', text: 'At 0.6 millimetres the cell is wider than several hairs side by side. Oxygen is used up on the way in, and the dark core gets none at all.', view: 'grow', set: { width: 600 }, ease: 5, hold: 13, memos: [{ at: 'middle', title: 'A starving core', text: 'Nearly a quarter of the cell gets no oxygen.' }] },
      { title: 'The inside outgrows the skin', text: 'Here the same stuff is divided into eight balls, each half as wide. The big ball had four times the skin of one small ball, but eight times the inside to feed. Bigger always means less skin for each bit of inside.', set: { cut: 'eight' }, hold: 14, memos: [{ at: 'skin', title: 'The only way in', text: 'All food and all waste must cross this surface.' }] },
      { title: 'Divide again: sixty-four cells', text: 'Together, 64 small cells have four times as much skin as the one big ball. The middle of each is never far away, and all of it is well fed. That is how bodies are built.', set: { cut: 'many' }, hold: 12, memos: [{ at: 'middle', title: 'No dark core', text: 'Each cell is a quarter as wide as the big one.' }] },
      { title: 'How big cells cheat', text: 'Some cells do get long. Muscle and nerve cells stretch into threads, so no part of them is far from the skin. A hen’s egg is large, but nearly all of it is stored food.', set: { cut: 'thin' }, hold: 12, memos: [{ at: 'thread', title: 'Long but thin', text: 'The same amount of cell as the big ball, drawn out into one thread.' }] },
    ],
    sources: [
      { title: 'What determines cell size?', by: 'W. F. Marshall et al.', year: 2012, url: 'https://doi.org/10.1186/1741-7007-10-101' },
      { title: 'Biology 2e, section 4.2: Prokaryotic Cells (cell size)', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells' },
      { title: 'Cell-Size Control', by: 'A. A. Amodeo, J. M. Skotheim', year: 2015, url: 'https://doi.org/10.1101/cshperspect.a019083' },
    ],
  },
  {
    slug: 'where-did-mitochondria-come-from',
    q: 'Were the power plants in your cells once bacteria?',
    path: ['cells', 'microbes', 'tree-of-life'],
    answer: 'Yes. Mitochondria, the parts that turn food into usable energy, descend from bacteria that began to live inside another cell more than a billion years ago. They still have two skins, divide by splitting, and carry a small ring of their own DNA.',
    steps: [
      { title: 'Your cells have power plants', text: 'This is an animal cell cut open. The orange parts are mitochondria. They use oxygen to turn sugar and fat into energy the cell can spend. A busy cell has hundreds or more.', view: 'mito', set: { mode: 'cell', kind: 'animal', names: true }, act: 'power', memos: [{ at: 'mitoDna', title: 'Odd: it has its own DNA', text: 'Apart from the nucleus, this is the only place with DNA in an animal cell.' }] },
      { title: 'They look like bacteria', text: 'Beside the cell floats a free-living bacterium. It is about the same size as a mitochondrion. Both hold their DNA in a ring, build some of their own proteins and multiply by splitting in two.', view: 'bug', set: { mode: 'guest', time: 1 }, ease: 0, hold: 13, memos: [{ at: 'bug', title: 'A cousin', text: 'The genes of mitochondria match those of one group of bacteria.' }] },
      { title: 'Long before animals', text: 'Go back about one and a half to two billion years. All life is single cells. A larger cell and a small bacterium that can use oxygen live side by side.', view: 'guest', set: { time: 0 }, ease: 0, memos: [{ at: 'host', title: 'The host', text: 'Probably a relative of microbes called archaea.' }] },
      { title: 'One ends up inside the other', text: 'Somehow the bacterium gets in and is not digested. Nobody saw it, and scientists still argue about how it happened. The guest keeps its own two skins.', view: 'pocket', set: { time: 0.42 }, ease: 5, hold: 13, memos: [{ at: 'pocket', title: 'Two skins', text: 'Bacteria of this kind have two, and so do mitochondria today. Some books still say the outer one came from the host.' }] },
      { title: 'The guest stays', text: 'The guest hands over energy, and the host provides food and shelter. When the host divides, both halves get some guests. New mitochondria still arise only when old ones split.', view: 'inside', set: { time: 0.72 }, ease: 5, hold: 12, memos: [{ at: 'guests', text: 'A cell cannot build a mitochondrion from nothing.' }] },
      { title: 'Genes move out', text: 'Over time most of the guest’s genes were lost or moved to the DNA of the host. In people, mitochondria keep only 37 genes. Neither partner can live alone any more.', set: { time: 1 }, ease: 5, hold: 13, memos: [{ at: 'ring', title: 'A tiny ring remains', text: 'Bacteria have thousands of genes.' }, { at: 'plans', title: 'The nucleus', text: 'It now holds nearly all the plans for building mitochondria.' }] },
    ],
    sources: [
      { title: 'Endosymbiotic theories for eukaryote origin', by: 'W. F. Martin et al.', year: 2015, url: 'https://doi.org/10.1098/rstb.2014.0330' },
      { title: 'Endosymbiosis before eukaryotes: mitochondrial establishment in protoeukaryotes', by: 'I. Zachar, G. Boza', year: 2020, url: 'https://doi.org/10.1007/s00018-020-03462-6' },
      { title: 'Zombie ideas about early endosymbiosis: Which entry mechanisms gave us the “endo” in different endosymbionts?', by: 'D. Speijer', year: 2021, url: 'https://doi.org/10.1002/bies.202100069' },
      { title: 'Biology 2e, section 23.1: Eukaryotic Origins', by: 'OpenStax', url: 'https://openstax.org/books/biology-2e/pages/23-1-eukaryotic-origins' },
    ],
  },
];
