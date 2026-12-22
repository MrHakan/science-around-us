export default [
  {
    slug: 'how-does-one-cell-become-a-baby',
    q: 'How does one cell become a whole baby?',
    path: ['embryo', 'cell-division', 'dna-protein'],
    answer: 'The fertilised egg divides again and again, and every new cell gets the same genes. But the cells send each other signals. From these a cell can tell where it lies and which genes it should use. So some become skin, others nerve or muscle. After eight weeks all organs have been started, and then the baby mainly grows.',
    steps: [
      { title: 'It starts with one cell', text: 'An egg is one of the largest cells of the human body, yet smaller than the full stop at the end of this sentence. One sperm gets in. Now the cell holds genes from both parents.', view: 'home', set: { mode: 'start', day: 0 }, memos: [{ at: 'cell', title: 'The complete plan', text: 'The violet core holds all the DNA that a whole body needs.' }] },
      { title: 'Dividing without growing', text: 'After about a day it splits into two cells, then four, then eight. The ball does not get bigger, so the cells get smaller and smaller. All of them are still alike.', set: { day: 3 }, ease: 7, hold: 14, memos: [{ at: 'cell', title: 'One of eight', text: 'If the ball breaks into two halves now, identical twins can grow.' }] },
      { title: 'The first decision', text: 'By day five there is a hollow ball. Cells on the outside notice that they have a free side, and turn into the later placenta. Only the small group inside becomes the baby. Where a cell lies decides what it will be.', view: 'ball', set: { day: 5.5 }, ease: 7, hold: 16, memos: [{ at: 'inner', title: 'The later baby', text: 'Same genes as outside, but other genes switched on.' }] },
      { title: 'Signals tell where you are', text: 'Later, some cells release a signal that gets weaker with distance. In the growing hand a lot of it means “little finger”, hardly any means “thumb”. With such signals the whole body is laid out, from head to toe.', view: 'hand', set: { mode: 'hand', power: 1, second: false }, ease: 0, hold: 16, memos: [{ at: 'source', title: 'It comes from here', text: 'If a second source sits at the thumb side, extra fingers grow like a mirror image.' }] },
      { title: 'Five weeks: a heart that beats', text: 'The embryo is not even one centimetre long and curled up like a comma. The heart already beats. Arms and legs are still small buds, and the dark spot is an eye.', view: 'close', set: { mode: 'body', week: 5 }, ease: 0, hold: 15, memos: [{ at: 'heart', title: 'Beating early', text: 'Doctors usually count from the last period, which adds about two weeks to these numbers.' }] },
      { title: 'After eight weeks, mainly growth', text: 'Now all organs have been started, although the whole is no bigger than a strawberry. Until birth it grows from three to about fifty centimetres. Lungs and brain need the most time and go on developing long after.', view: 'body', set: { week: 38 }, ease: 11, hold: 15, memos: [{ at: 'cord', title: 'The umbilical cord', text: 'It brings food and oxygen from the mother’s blood, without the two bloods mixing.' }] },
    ],
    sources: [
      { title: 'Mechanisms of human embryo development: from cell fate to tissue shape and back', by: 'M. N. Shahbazi', year: 2020, url: 'https://doi.org/10.1242/dev.190629' },
      { title: 'Making digit patterns in the vertebrate limb', by: 'C. Tickle', year: 2006, url: 'https://doi.org/10.1038/nrm1830' },
      { title: 'Anatomy and Physiology 2e, section 28.2: Embryonic Development', by: 'OpenStax', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/28-2-embryonic-development' },
    ],
  },
  {
    slug: 'how-does-a-zebra-get-its-stripes',
    q: 'How does a zebra get its stripes?',
    path: ['embryo', 'chaos', 'evolution'],
    answer: 'Nobody draws the stripes in advance. Long before birth, neighbouring skin cells probably influence each other with two signals: one switches dark colour on, the other spreads faster and stops it. From tiny random differences, a regular pattern grows by itself. The size of the embryo at that moment decides how many stripes fit.',
    steps: [
      { title: 'No two are alike', text: 'Under its coat a zebra’s skin is dark all over. The stripes are made by the hair: some hair roots get pigment, others do not. Every zebra has its own pattern, like a fingerprint.', view: 'zebra', set: { mode: 'zebra', kind: 'stripes', brake: 8, size: 2 }, memos: [{ at: 'flankAt', title: 'Not in the genes alone', text: 'The same genes would give similar stripes, but chance decides the details.' }] },
      { title: 'Decided before there is hair', text: 'The pattern is laid down in the first weeks, when the embryo is at most a few centimetres long. On the left is a tiny piece of its skin. Each ball is one cell, and the cells do not know the plan. There is none.', view: 'patch', hold: 15, memos: [{ at: 'hills', title: 'Orange: later dark', text: 'In cats, researchers have seen such a hidden pattern in the skin before any hair grew.' }] },
      { title: 'A starter and a brake', text: 'Imagine that each cell makes two substances. The starter turns on dark colour and makes more of itself. It also makes a brake, which spreads faster and holds the neighbours back. So every dark place surrounds itself with light.', hold: 16, memos: [{ at: 'valley', title: 'Blue: the brake wins', text: 'Here the starter gets no chance, although it began just the same.' }] },
      { title: 'If the brake is too slow', text: 'Here the brake spreads hardly faster than the starter. It smothers a dark place where it begins, instead of holding back the neighbours. All differences fade. The coat stays plain.', view: 'zebra', set: { brake: 2 }, hold: 15, memos: [{ at: 'flankAt', title: 'No pattern', text: 'Alan Turing, a pioneer of computing, worked this out in 1952.' }] },
      { title: 'A small start, broad stripes', text: 'The distance between two stripes is always about the same at the start. On a small embryo only a few fit, and they grow broad together with the animal. On a bigger one there is room for many.', set: { brake: 8, size: 1 }, hold: 15, memos: [{ at: 'flankAt', title: 'Few and broad', text: 'Plains zebras have such stripes. Grevy’s zebras have many narrow ones, so theirs probably form later.' }] },
      { title: 'What is still open', text: 'Such pairs of signals are proven in mice, for example for the ridges in the roof of the mouth. In zebras nobody has found them yet. The use of the stripes is clearer: biting flies land on striped coats much less often.', set: { size: 2.6 }, hold: 15, memos: [{ at: 'hills', title: 'Same rule, other pattern', text: 'Choose “Spots” afterwards. A small change in the rule turns stripes into spots.' }] },
    ],
    sources: [
      { title: 'Reaction-Diffusion Model as a Framework for Understanding Biological Pattern Formation', by: 'S. Kondo, T. Miura', year: 2010, url: 'https://doi.org/10.1126/science.1179047' },
      { title: 'How the zebra got its stripes: Curvature-dependent diffusion orients Turing patterns on three-dimensional surfaces', by: 'M. F. Staddon', year: 2024, url: 'https://doi.org/10.1103/physreve.110.034402' },
      { title: 'Developmental genetics of color pattern establishment in cats', by: 'C. B. Kaelin, K. A. McGowan, G. S. Barsh', year: 2021, url: 'https://doi.org/10.1038/s41467-021-25348-2' },
      { title: 'Benefits of zebra stripes: Behaviour of tabanid flies around zebras and horses', by: 'T. Caro et al.', year: 2019, url: 'https://doi.org/10.1371/journal.pone.0210831' },
    ],
  },
];
