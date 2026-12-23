export default [
  {
    slug: 'how-does-crispr-cut-a-gene',
    q: 'How does CRISPR find and cut one gene?',
    path: ['gene-editing', 'dna-protein', 'microbes'],
    answer: 'CRISPR uses a protein called Cas9 that carries a short guide strand of 20 letters. It slides from place to place on the DNA and opens the ladder wherever it might fit. Only where the letters pair with the guide does it cut both strands. Scientists can order a guide for almost any gene.',
    steps: [
      { title: 'Bacteria invented it', text: 'Bacteria get ill too: viruses inject their DNA into them. A bacterium that survives can cut out a piece of the virus and store it in its own DNA, like a photo in a file of wanted criminals.', view: 'defence', set: { mode: 'defence', tale: 1.97 }, ease: 6, hold: 15, memos: [{ at: 'archive', title: 'Old enemies', text: 'This list is called CRISPR. Each colour is a piece of another virus.' }] },
      { title: 'Armed with a copy', text: 'Proteins called Cas9 pick up copies of these pieces and patrol the cell. When the same virus comes back, its DNA matches the copy, and Cas9 cuts it to bits.', set: { tale: 3.8 }, ease: 6, hold: 14, memos: [{ at: 'scout', title: 'Recognised', text: 'The virus can no longer multiply.' }] },
      { title: 'We choose the guide', text: 'In 2012 researchers showed that you can give Cas9 any guide you like. The orange strand is one, with 20 letters. Now the protein will look for that text in the DNA of a plant, a mouse or a human.', view: 'home', set: { mode: 'cut', stage: 0, fit: 20, fix: 'glue' }, ease: 0, hold: 15, memos: [{ at: 'guide', title: 'A search text', text: 'Twenty letters can form a trillion different texts, so as a rule only one place fits.' }] },
      { title: 'Checking place after place', text: 'Cas9 does not read all three billion letters. It only stops where two G stand in a row, opens the ladder a little and compares. Here the letters do not fit, so it lets go again.', set: { stage: 1 }, ease: 5, hold: 15, memos: [{ at: 'pam', title: 'The sign: G G', text: 'There are hundreds of millions of these signs in our DNA.' }] },
      { title: 'It fits', text: 'At the right place letter after letter pairs with the guide: green with red or orange, yellow with blue. Only when nearly all of them hold does the protein change its shape and bring its two blades into position.', set: { stage: 3 }, ease: 7, hold: 15, memos: [{ at: 'paired', title: 'All twenty pair up', text: 'A near miss with one or two wrong letters is sometimes cut too. Researchers check carefully for that.' }] },
      { title: 'Cut, then mended', text: 'Both strands are cut. The cell notices the break and glues it quickly, but it often loses or adds a few letters. Then the gene can no longer be read. With a template, the cell can also copy in new text.', view: 'home', set: { stage: 5 }, ease: 8, hold: 15, memos: [{ at: 'mended', title: 'A small scar', text: 'CRISPR only makes the cut. The change comes from the cell’s own repair.' }] },
    ],
    sources: [
      { title: 'A Programmable Dual-RNA–Guided DNA Endonuclease in Adaptive Bacterial Immunity', by: 'M. Jinek et al.', year: 2012, url: 'https://doi.org/10.1126/science.1225829' },
      { title: 'CRISPR/Cas9 in Genome Editing and Beyond', by: 'H. Wang, M. La Russa, L. S. Qi', year: 2016, url: 'https://doi.org/10.1146/annurev-biochem-060815-014607' },
      { title: 'CRISPR Provides Acquired Resistance Against Viruses in Prokaryotes', by: 'R. Barrangou et al.', year: 2007, url: 'https://doi.org/10.1126/science.1138140' },
    ],
  },
  {
    slug: 'can-we-repair-a-broken-gene',
    q: 'Can we repair a broken gene?',
    path: ['gene-editing', 'circulation', 'inheritance'],
    answer: 'For a few diseases, yes. The first approved CRISPR treatment helps people with sickle cell disease. It does not correct the wrong letter itself, but switches a healthy spare gene back on in their own blood stem cells. It works well so far, but it is hard on the body and very expensive.',
    steps: [
      { title: 'One wrong letter', text: 'Sickle cell disease comes from a single letter. In the gene for haemoglobin, the protein that carries oxygen in your blood, there is a T where an A should be. People who get this version from both parents fall ill.', view: 'letter', set: { mode: 'blood', fetal: 3 }, memos: [{ at: 'wrong', title: 'T instead of A', text: 'One letter in three billion.' }] },
      { title: 'Cells that bend and block', text: 'With this change the haemoglobin sticks together in stiff rods once it has given away its oxygen. They bend the round cell into a sickle. Such cells get stuck in narrow vessels. That hurts badly and damages the body.', view: 'blood', hold: 15, memos: [{ at: 'jam', title: 'A traffic jam', text: 'Behind it, the body gets too little oxygen.' }] },
      { title: 'A forgotten spare part', text: 'Before birth you used another haemoglobin, made by a different gene. In the first months of life a switch turns that gene off. If it runs again, its haemoglobin, yellow here, keeps the rods from forming.', set: { fetal: 40 }, ease: 5, hold: 15, memos: [{ at: 'free', title: 'Round and soft again', text: 'About a third of this fetal haemoglobin is enough to protect most cells.' }] },
      { title: 'Editing outside the body', text: 'Doctors collect stem cells, the cells that make all blood. In a laboratory Cas9 cuts the switch that keeps the spare gene off. Green cells here are edited. The wrong letter stays where it is.', view: 'dish', set: { mode: 'cure', step: 1.8 }, ease: 7, hold: 15, memos: [{ at: 'edited', title: 'A cut switch', text: 'Only blood cells are changed, so children do not inherit it.' }] },
      { title: 'Making room', text: 'Before the cells return, strong chemotherapy has to empty the bone marrow. This is the hard part, with weeks in hospital and risks such as infection or infertility. Then the edited cells go back into the blood and find their own way to the marrow.', view: 'cure', set: { step: 2.52 }, ease: 5, hold: 16, memos: [{ at: 'empty', title: 'Almost empty', text: 'Until new blood cells grow, the body has little defence.' }] },
      { title: 'What it has achieved', text: 'The new cells make blood with plenty of fetal haemoglobin. In the first large study, 29 of 30 people had no severe pain attack for at least a year. How long it lasts and what it does over decades is still being watched.', set: { step: 4 }, ease: 7, hold: 16, memos: [{ at: 'flow', title: 'The blood flows', text: 'In 2025 a baby was even treated with an editor built only for him, to correct one wrong letter.' }] },
    ],
    sources: [
      { title: 'Exagamglogene Autotemcel for Severe Sickle Cell Disease', by: 'H. Frangoul et al.', year: 2024, url: 'https://doi.org/10.1056/NEJMoa2309676' },
      { title: 'Hematopoietic Stem Cell Gene-Addition/Editing Therapy in Sickle Cell Disease', by: 'P. Germino-Watnick et al.', year: 2022, url: 'https://doi.org/10.3390/cells11111843' },
      { title: 'Patient-Specific In Vivo Gene Editing to Treat a Rare Genetic Disease', by: 'K. Musunuru et al.', year: 2025, url: 'https://doi.org/10.1056/NEJMoa2504747' },
    ],
  },
];
