// The catalogue: every concept on the site, the everyday questions that lead into them,
// and the suggested reading order. Topic modules in js/topics/<id>.js hold the long text
// and the interactive lab; this file holds only what the home page and navigation need.

export const FIELDS = {
  physics: {
    name: 'Physics',
    blurb: 'What the world is made of, how it moves, and the energy and forces behind every change.',
  },
  chemistry: {
    name: 'Chemistry',
    blurb: 'How atoms join, part and swap partners — and why that turns sand into glass and food into you.',
  },
  biology: {
    name: 'Biology',
    blurb: 'How chemistry becomes alive: cells, genes, energy, signals and four billion years of evolution.',
  },
};

// `short` is the one-line hook on the home page; `keywords` feed search; `related` draws the concept map.
export const TOPICS = [
  // Physics
  { id: 'atoms', field: 'physics', title: 'Everything is made of atoms', short: 'Tiny particles in endless motion, pulling together when close and pushing apart when squeezed.', keywords: 'particles states of matter solid liquid gas temperature melting boiling feynman', related: ['atomic-structure', 'energy', 'entropy', 'water'] },
  { id: 'forces-motion', field: 'physics', title: 'Forces change motion', short: 'Nothing speeds up, slows down or turns unless a net force acts on it.', keywords: 'newton inertia acceleration friction mass momentum f=ma', related: ['gravity', 'energy', 'pressure-buoyancy'] },
  { id: 'gravity', field: 'physics', title: 'Gravity and orbits', short: 'The same pull that drops an apple keeps the Moon falling around the Earth.', keywords: 'orbit weight satellite newton cannon planets tides escape velocity', related: ['forces-motion', 'energy', 'relativity'] },
  { id: 'energy', field: 'physics', title: 'Energy is conserved', short: 'Energy is never made or destroyed — it only changes form and spreads out.', keywords: 'kinetic potential conservation work power joule friction heat', related: ['entropy', 'forces-motion', 'cell-energy', 'reactions'] },
  { id: 'entropy', field: 'physics', title: 'Heat flows and disorder grows', short: 'Why coffee cools, ice melts and time runs one way: the second law of thermodynamics.', keywords: 'thermodynamics second law heat temperature irreversible arrow of time probability', related: ['energy', 'atoms', 'reaction-rates', 'equilibrium'] },
  { id: 'pressure-buoyancy', field: 'physics', title: 'Pressure and buoyancy', short: 'Why a steel ship floats and a pebble sinks: Archimedes’ principle.', keywords: 'archimedes density floating ship plimsoll fluid hydrostatic', related: ['forces-motion', 'atoms', 'water'] },
  { id: 'waves', field: 'physics', title: 'Waves carry energy, not matter', short: 'Sound, ripples and light all move as waves that can add up or cancel out.', keywords: 'sound frequency wavelength amplitude interference superposition hertz', related: ['light-color', 'quantum', 'neurons'] },
  { id: 'light-color', field: 'physics', title: 'Light and color', short: 'Light is an electromagnetic wave; color is wavelength — and air scatters blue the most.', keywords: 'electromagnetic spectrum wavelength sky blue sunset rayleigh scattering radio x-ray', related: ['waves', 'quantum', 'electric-charge', 'cell-energy'] },
  { id: 'electric-charge', field: 'physics', title: 'Charges and fields', short: 'Electric charge holds every atom together and pushes current through every wire.', keywords: 'electricity coulomb field voltage current static attraction repulsion', related: ['induction', 'atomic-structure', 'bonding', 'neurons'] },
  { id: 'induction', field: 'physics', title: 'Moving magnets make electricity', short: 'Change a magnetic field through a coil and a current flows — the idea behind the power grid.', keywords: 'electromagnetism faraday generator motor magnet coil transformer', related: ['electric-charge', 'energy', 'light-color'] },
  { id: 'quantum', field: 'physics', title: 'Quantum jumps and atomic light', short: 'Electrons sit on fixed energy levels, so each element glows with its own colors.', keywords: 'energy levels photon spectrum bohr neon sign led emission spectral lines', related: ['light-color', 'atomic-structure', 'periodic-table'] },
  { id: 'nuclear', field: 'physics', title: 'The atomic nucleus', short: 'Radioactive decay, half-lives and E = mc² — the fire inside the Sun.', keywords: 'radioactivity half-life fusion fission isotope carbon dating sun e=mc2', related: ['atomic-structure', 'energy', 'relativity'] },
  { id: 'relativity', field: 'physics', title: 'Space, time and the speed of light', short: 'Light’s speed is the same for everyone, so moving clocks tick slower.', keywords: 'einstein time dilation speed of light gps special relativity', related: ['light-color', 'gravity', 'nuclear'] },

  // Chemistry
  { id: 'atomic-structure', field: 'chemistry', title: 'Inside the atom', short: 'Protons decide the element, electrons decide the chemistry, neutrons decide the isotope.', keywords: 'proton neutron electron nucleus isotope ion element shell', related: ['atoms', 'periodic-table', 'nuclear', 'quantum'] },
  { id: 'periodic-table', field: 'chemistry', title: 'The periodic table', short: 'All 118 elements in one map whose rows and columns predict how they behave.', keywords: 'elements mendeleev groups periods metals nonmetals electronegativity radius', related: ['atomic-structure', 'bonding', 'quantum', 'redox'] },
  { id: 'bonding', field: 'chemistry', title: 'Chemical bonds', short: 'Atoms share or hand over electrons to become molecules, salts and metals.', keywords: 'ionic covalent metallic electronegativity molecule salt electron sharing', related: ['periodic-table', 'electric-charge', 'water', 'carbon'] },
  { id: 'water', field: 'chemistry', title: 'Molecules, polarity and water', short: 'A bent, lopsided molecule explains why ice floats and life needs water.', keywords: 'polarity hydrogen bond intermolecular forces ice density surface tension solvent dissolving', related: ['bonding', 'membranes', 'pressure-buoyancy', 'atoms'] },
  { id: 'reactions', field: 'chemistry', title: 'Reactions rearrange atoms', short: 'In a reaction no atom is created or lost — they just change partners.', keywords: 'chemical equation balancing conservation of mass lavoisier combustion', related: ['reaction-rates', 'energy', 'redox', 'cell-energy'] },
  { id: 'reaction-rates', field: 'chemistry', title: 'Reaction rates and catalysts', short: 'Molecules must collide hard enough to react — which is why fridges slow decay.', keywords: 'collision theory activation energy temperature concentration catalyst kinetics', related: ['reactions', 'enzymes', 'equilibrium', 'entropy'] },
  { id: 'equilibrium', field: 'chemistry', title: 'Dynamic equilibrium', short: 'Many reactions run both ways at once until the two rates balance.', keywords: 'reversible le chatelier balance haber ammonia forward backward rate', related: ['reaction-rates', 'acids-bases', 'homeostasis', 'entropy'] },
  { id: 'acids-bases', field: 'chemistry', title: 'Acids, bases and pH', short: 'pH counts hydrogen ions on a scale where each step is ten times stronger.', keywords: 'ph acid base alkali neutralisation hydrogen ion ocean acidification logarithm', related: ['equilibrium', 'enzymes', 'water', 'redox'] },
  { id: 'redox', field: 'chemistry', title: 'Oxidation and reduction', short: 'Electron transfer powers fire, rust, batteries and your own breathing.', keywords: 'oxidation reduction rust corrosion battery electrochemistry anode zinc combustion', related: ['reactions', 'electric-charge', 'cell-energy', 'periodic-table'] },
  { id: 'carbon', field: 'chemistry', title: 'Carbon: chains, rings and life', short: 'Carbon’s four bonds build fuels, plastics and every molecule of life.', keywords: 'organic chemistry hydrocarbon polymer alkane fuel plastic functional group', related: ['bonding', 'dna-protein', 'cell-energy', 'redox'] },

  // Biology
  { id: 'cells', field: 'biology', title: 'The cell', short: 'Every living thing is made of cells — tiny chemical factories wrapped in a membrane.', keywords: 'cell organelles nucleus mitochondria chloroplast bacteria membrane microscope', related: ['membranes', 'dna-protein', 'cell-energy', 'immunity'] },
  { id: 'membranes', field: 'biology', title: 'Diffusion, osmosis and membranes', short: 'Molecules spread from crowded to empty; water follows salt across a membrane.', keywords: 'diffusion osmosis semipermeable membrane concentration gradient salt water thirst', related: ['cells', 'water', 'entropy', 'neurons'] },
  { id: 'dna-protein', field: 'biology', title: 'DNA, RNA and protein', short: 'A four-letter code in DNA is copied and translated into the proteins that build you.', keywords: 'dna rna protein genetic code codon transcription translation mutation gene', related: ['inheritance', 'cells', 'evolution', 'carbon'] },
  { id: 'inheritance', field: 'biology', title: 'Genes and inheritance', short: 'You get one copy of each gene from each parent — and chance decides which.', keywords: 'mendel punnett dominant recessive allele genotype phenotype probability', related: ['dna-protein', 'evolution'] },
  { id: 'evolution', field: 'biology', title: 'Evolution by natural selection', short: 'Variation plus inheritance plus selection, repeated for generations, shapes all life.', keywords: 'darwin natural selection adaptation mutation peppered moth antibiotic resistance', related: ['inheritance', 'dna-protein', 'ecosystems', 'immunity'] },
  { id: 'enzymes', field: 'biology', title: 'Enzymes', short: 'Protein catalysts that speed up life’s reactions millions of times — within a narrow comfort zone.', keywords: 'enzyme catalyst active site substrate denature temperature ph digestion', related: ['reaction-rates', 'dna-protein', 'acids-bases', 'homeostasis'] },
  { id: 'cell-energy', field: 'biology', title: 'Photosynthesis and respiration', short: 'Plants store sunlight in sugar; every cell burns that sugar back for ATP.', keywords: 'photosynthesis respiration atp glucose chlorophyll oxygen carbon dioxide mitochondria', related: ['energy', 'redox', 'light-color', 'ecosystems'] },
  { id: 'homeostasis', field: 'biology', title: 'Homeostasis and feedback', short: 'Your body keeps sugar, temperature and water steady with negative feedback loops.', keywords: 'homeostasis feedback insulin glucagon blood sugar diabetes temperature regulation', related: ['enzymes', 'neurons', 'equilibrium'] },
  { id: 'neurons', field: 'biology', title: 'Neurons and signals', short: 'Nerve cells fire all-or-nothing electrical spikes that carry every thought.', keywords: 'neuron action potential nerve impulse threshold myelin synapse brain', related: ['electric-charge', 'membranes', 'homeostasis'] },
  { id: 'immunity', field: 'biology', title: 'Microbes, immunity and epidemics', short: 'How germs spread, how your body fights back, and how vaccines stop outbreaks.', keywords: 'bacteria virus immune system vaccine herd immunity epidemic r0 sir antibodies', related: ['cells', 'evolution', 'dna-protein'] },
  { id: 'ecosystems', field: 'biology', title: 'Ecosystems and energy flow', short: 'Energy flows one way up the food chain while matter cycles round and round.', keywords: 'food chain food web predator prey population energy pyramid carbon cycle', related: ['cell-energy', 'evolution', 'energy'] },
];

export const QUESTIONS = [
  { q: 'Why does a steel ship float but a steel nail sinks?', path: ['pressure-buoyancy', 'forces-motion', 'atoms'] },
  { q: 'Why is the sky blue and the sunset red?', path: ['light-color', 'waves', 'atoms'] },
  { q: 'Why does hot coffee always cool down, never heat up?', path: ['entropy', 'energy', 'atoms'] },
  { q: 'What happens to a slice of bread after you eat it?', path: ['enzymes', 'cell-energy', 'redox', 'energy'] },
  { q: 'Why do ships carry zinc blocks on their hulls?', path: ['redox', 'periodic-table', 'electric-charge'] },
  { q: 'Why does ice float on water?', path: ['water', 'bonding', 'pressure-buoyancy'] },
  { q: 'How does a power station make electricity?', path: ['induction', 'energy', 'entropy'] },
  { q: 'Why does a neon sign glow red but a sodium lamp glows orange?', path: ['quantum', 'atomic-structure', 'light-color'] },
  { q: 'Why does food last longer in the fridge?', path: ['reaction-rates', 'enzymes', 'immunity'] },
  { q: 'Why do you look like your parents — but not exactly?', path: ['inheritance', 'dna-protein', 'evolution'] },
  { q: 'Why do antibiotics stop working?', path: ['evolution', 'immunity', 'dna-protein'] },
  { q: 'Where does the Sun get its energy, and how does it reach your food?', path: ['nuclear', 'light-color', 'cell-energy', 'ecosystems'] },
  { q: 'Why does drinking seawater make you thirstier?', path: ['membranes', 'water', 'homeostasis'] },
  { q: 'Why does the Moon not fall down?', path: ['gravity', 'forces-motion'] },
  { q: 'How can a vaccine protect people who never got it?', path: ['immunity', 'cells'] },
  { q: 'Why does GPS need Einstein?', path: ['relativity', 'gravity', 'light-color'] },
];

// A suggested first walk through the site: each idea needs only the ones before it.
export const START_PATH = ['atoms', 'energy', 'entropy', 'atomic-structure', 'bonding', 'reactions', 'cells', 'dna-protein', 'evolution'];

export const topicById = (id) => TOPICS.find((t) => t.id === id);
export const topicsIn = (field) => TOPICS.filter((t) => t.field === field);
export const indexInField = (topic) => topicsIn(topic.field).indexOf(topic) + 1;
