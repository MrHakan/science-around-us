// The catalogue: every concept on the site, the everyday questions that lead into them,
// and the basics path. Topic modules in js/topics/<id>.js hold the long text and the
// interactive lab; this file holds only what the home page and navigation need.
// Within each field, topics run from the most basic to the most advanced.

export const FIELDS = {
  physics: {
    name: 'Physics',
    blurb: 'What things are made of, how they move, and the energy behind every change.',
  },
  chemistry: {
    name: 'Chemistry',
    blurb: 'How atoms join, split up and swap partners — turning sand into glass and food into you.',
  },
  biology: {
    name: 'Biology',
    blurb: 'How living things work: cells, food, genes, bodies and four billion years of evolution.',
  },
  earth: {
    name: 'Earth & space',
    blurb: 'Days, seasons, weather, climate, earthquakes — and the stars and universe beyond.',
  },
};

// `short` is the one-line hook on the home page; `keywords` feed search; `related` draws the concept map.
export const TOPICS = [
  // Physics
  { id: 'scale', field: 'physics', title: 'Size and scale', short: 'From atoms to galaxies in steps of ten — the first tool for making sense of anything.', keywords: 'powers of ten scientific notation units metre measurement microscope big small', related: ['atoms', 'cells', 'universe'] },
  { id: 'evidence', field: 'physics', title: 'How we know: measuring and testing', short: 'Every measurement has an error bar, and a fair test changes one thing at a time.', keywords: 'evidence measurement uncertainty error fair test experiment average variable control placebo science method', related: ['scale', 'forces-motion', 'immunity'] },
  { id: 'atoms', field: 'physics', title: 'Everything is made of atoms', short: 'Tiny particles in endless motion, pulling together when close and pushing apart when squeezed.', keywords: 'particles states of matter solid liquid gas temperature melting boiling feynman', related: ['atomic-structure', 'energy', 'heat', 'water'] },
  { id: 'forces-motion', field: 'physics', title: 'Forces change motion', short: 'Nothing speeds up, slows down or turns unless a force pushes or pulls it.', keywords: 'newton inertia acceleration friction mass momentum f=ma push pull', related: ['gravity', 'energy', 'pressure-buoyancy'] },
  { id: 'levers', field: 'physics', title: 'Levers and turning forces', short: 'A long handle multiplies your push: turning effect is force times distance.', keywords: 'lever torque moment pivot fulcrum seesaw gears pulley simple machine spanner wheel', related: ['forces-motion', 'energy', 'ship-stability'] },
  { id: 'gravity', field: 'physics', title: 'Gravity and orbits', short: 'The same pull that drops an apple keeps the Moon falling around the Earth.', keywords: 'orbit weight satellite newton cannon planets escape velocity', related: ['forces-motion', 'energy', 'moon-tides', 'relativity'] },
  { id: 'energy', field: 'physics', title: 'Energy is conserved', short: 'Energy is never made or destroyed — it only changes form and spreads out.', keywords: 'kinetic potential conservation work power joule friction calorie', related: ['heat', 'entropy', 'forces-motion', 'cell-energy'] },
  { id: 'heat', field: 'physics', title: 'How heat moves', short: 'Heat travels three ways: by touch, by moving air or water, and as invisible light.', keywords: 'conduction convection radiation insulation thermos temperature thermal infrared', related: ['atoms', 'energy', 'entropy', 'water-cycle', 'greenhouse'] },
  { id: 'pressure-buoyancy', field: 'physics', title: 'Pressure and buoyancy', short: 'Why a steel ship floats and a pebble sinks: Archimedes’ principle.', keywords: 'archimedes density floating ship plimsoll fluid hydrostatic sink', related: ['forces-motion', 'atoms', 'water'] },
  { id: 'ship-stability', field: 'physics', title: 'Why ships stay upright', short: 'Weight pulls down through one point, buoyancy pushes up through another — their tug-of-war rights the ship.', keywords: 'ship stability metacentre metacentric height gm centre of gravity buoyancy heel roll capsize free surface cargo ballast', related: ['pressure-buoyancy', 'levers', 'sea-waves'] },
  { id: 'circuits', field: 'physics', title: 'Electric circuits', short: 'A battery pushes electric charge round a loop; resistance decides how much flows.', keywords: 'current voltage resistance ohm battery bulb series parallel fuse power watt', related: ['electric-charge', 'induction', 'redox', 'energy'] },
  { id: 'home-electricity', field: 'physics', title: 'Electricity at home', short: 'Watts, kilowatt-hours and your bill — and the fuses and earth wires that keep you safe.', keywords: 'electricity bill kilowatt hour kwh watt power appliance fuse circuit breaker rcd earth wire shock mains plug socket', related: ['circuits', 'energy', 'induction'] },
  { id: 'magnetism', field: 'physics', title: 'Magnets and magnetic fields', short: 'Magnets push and pull through empty space — and the Earth itself is a giant magnet.', keywords: 'magnet compass north south pole magnetic field electromagnet earth', related: ['induction', 'electric-charge', 'plate-tectonics'] },
  { id: 'sound', field: 'physics', title: 'Sound and hearing', short: 'Sound is air pushed back and forth: how fast sets the pitch, how hard sets the loudness.', keywords: 'sound pitch frequency loudness decibel ear echo speed of sound sonar hearing', related: ['waves', 'neurons', 'pressure-buoyancy'] },
  { id: 'waves', field: 'physics', title: 'Waves carry energy, not matter', short: 'Sound, ripples and light all move as waves that can add up or cancel out.', keywords: 'frequency wavelength amplitude interference superposition hertz ripple', related: ['sound', 'light-color', 'quantum'] },
  { id: 'light-color', field: 'physics', title: 'Light and color', short: 'Light is a wave; its color is its wavelength — and air scatters blue the most.', keywords: 'electromagnetic spectrum wavelength sky blue sunset rayleigh scattering radio x-ray', related: ['waves', 'optics', 'quantum', 'cell-energy'] },
  { id: 'optics', field: 'physics', title: 'Mirrors, lenses and seeing', short: 'Light bounces off mirrors and bends in glass and water — that is how eyes, glasses and rainbows work.', keywords: 'reflection refraction lens mirror eye glasses rainbow prism focus magnifying', related: ['light-color', 'waves', 'neurons'] },
  { id: 'signals', field: 'physics', title: 'Radio, phones and Wi-Fi', short: 'Invisible light of different wavelengths carries music, calls and data through the air.', keywords: 'radio waves electromagnetic spectrum microwave wifi phone mobile antenna signal frequency am fm 5g bluetooth x-ray', related: ['light-color', 'waves', 'electric-charge', 'navigation'] },
  { id: 'electric-charge', field: 'physics', title: 'Charges and fields', short: 'Electric charge holds every atom together and pushes current through every wire.', keywords: 'electricity coulomb field static attraction repulsion lightning', related: ['circuits', 'induction', 'atomic-structure', 'bonding'] },
  { id: 'induction', field: 'physics', title: 'Moving magnets make electricity', short: 'Move a magnet near a coil of wire and a current flows — the idea behind the power grid.', keywords: 'electromagnetism faraday generator motor magnet coil transformer', related: ['magnetism', 'circuits', 'energy'] },
  { id: 'entropy', field: 'physics', title: 'Heat flows and disorder grows', short: 'Why coffee cools, ice melts and time runs one way: the second law of thermodynamics.', keywords: 'thermodynamics second law irreversible arrow of time probability disorder', related: ['heat', 'energy', 'atoms', 'reaction-rates'] },
  { id: 'quantum', field: 'physics', title: 'Quantum jumps and atomic light', short: 'Electrons sit on fixed energy levels, so each element glows with its own colors.', keywords: 'energy levels photon spectrum bohr neon sign led emission spectral lines', related: ['light-color', 'atomic-structure', 'stars'] },
  { id: 'nuclear', field: 'physics', title: 'The atomic nucleus', short: 'Radioactive decay, half-lives and E = mc² — the fire inside the Sun.', keywords: 'radioactivity half-life fusion fission isotope carbon dating e=mc2', related: ['atomic-structure', 'stars', 'relativity', 'plate-tectonics'] },
  { id: 'relativity', field: 'physics', title: 'Space, time and the speed of light', short: 'Light’s speed is the same for everyone, so moving clocks tick slower.', keywords: 'einstein time dilation speed of light gps special relativity', related: ['light-color', 'gravity', 'nuclear', 'universe'] },

  // Chemistry
  { id: 'atomic-structure', field: 'chemistry', title: 'Inside the atom', short: 'Protons decide the element, electrons decide the chemistry, neutrons decide the isotope.', keywords: 'proton neutron electron nucleus isotope ion element shell', related: ['atoms', 'periodic-table', 'nuclear', 'quantum'] },
  { id: 'periodic-table', field: 'chemistry', title: 'The periodic table', short: 'All 118 elements in one map whose rows and columns predict how they behave.', keywords: 'elements mendeleev groups periods metals nonmetals', related: ['atomic-structure', 'bonding', 'quantum', 'redox'] },
  { id: 'mixtures', field: 'chemistry', title: 'Mixtures and solutions', short: 'Why sugar vanishes in tea, why oil and water stay apart, and how to separate a mixture.', keywords: 'dissolving solution solvent solute concentration filtration distillation saturated mixture', related: ['water', 'atoms', 'membranes', 'acids-bases'] },
  { id: 'bonding', field: 'chemistry', title: 'Chemical bonds', short: 'Atoms share or hand over electrons to become molecules, salts and metals.', keywords: 'ionic covalent metallic electronegativity molecule salt electron sharing', related: ['periodic-table', 'electric-charge', 'water', 'carbon'] },
  { id: 'water', field: 'chemistry', title: 'Molecules, polarity and water', short: 'A bent, lopsided molecule explains why ice floats and life needs water.', keywords: 'polarity hydrogen bond intermolecular forces ice density surface tension', related: ['bonding', 'mixtures', 'pressure-buoyancy', 'water-cycle'] },
  { id: 'materials', field: 'chemistry', title: 'Why materials behave as they do', short: 'Metals bend, glass shatters, rubber stretches — each because of how its particles are held together.', keywords: 'materials properties metal ceramic glass plastic strength brittle ductile conductor insulator rust corrosion alloy steel composite', related: ['bonding', 'redox', 'polymers'] },
  { id: 'reactions', field: 'chemistry', title: 'Reactions rearrange atoms', short: 'In a reaction no atom is created or lost — they just change partners.', keywords: 'chemical equation balancing conservation of mass lavoisier', related: ['reaction-energy', 'reaction-rates', 'mole', 'redox'] },
  { id: 'reaction-energy', field: 'chemistry', title: 'Fire and reaction energy', short: 'Some reactions give out heat and some soak it up; fire needs fuel, oxygen and heat.', keywords: 'exothermic endothermic combustion fire triangle hand warmer cold pack bond energy burning', related: ['reactions', 'energy', 'redox', 'reaction-rates'] },
  { id: 'mole', field: 'chemistry', title: 'Counting atoms: the mole', short: 'Chemists count atoms by weighing them — about 6 × 10²³ at a time.', keywords: 'mole avogadro molar mass stoichiometry recipe amount', related: ['atoms', 'reactions', 'periodic-table', 'scale'] },
  { id: 'reaction-rates', field: 'chemistry', title: 'Reaction rates and catalysts', short: 'Molecules must collide hard enough to react — which is why fridges slow decay.', keywords: 'collision theory activation energy temperature concentration catalyst kinetics', related: ['reactions', 'enzymes', 'equilibrium', 'entropy'] },
  { id: 'equilibrium', field: 'chemistry', title: 'Dynamic equilibrium', short: 'Many reactions run both ways at once until the two rates balance.', keywords: 'reversible le chatelier balance haber ammonia forward backward rate', related: ['reaction-rates', 'acids-bases', 'homeostasis'] },
  { id: 'acids-bases', field: 'chemistry', title: 'Acids, bases and pH', short: 'pH counts hydrogen ions on a scale where each step is ten times stronger.', keywords: 'ph acid base alkali neutralisation hydrogen ion ocean acidification', related: ['equilibrium', 'enzymes', 'water', 'greenhouse'] },
  { id: 'redox', field: 'chemistry', title: 'Oxidation and reduction', short: 'Electrons moving between atoms power fire, rust, batteries and your own breathing.', keywords: 'oxidation reduction rust corrosion battery electrochemistry anode zinc', related: ['reactions', 'circuits', 'cell-energy', 'reaction-energy'] },
  { id: 'carbon', field: 'chemistry', title: 'Carbon: chains, rings and life', short: 'Carbon’s four bonds build fuels and every molecule of life.', keywords: 'organic chemistry hydrocarbon alkane fuel functional group', related: ['bonding', 'polymers', 'dna-protein', 'cell-energy'] },
  { id: 'polymers', field: 'chemistry', title: 'Polymers and plastics', short: 'Long chains of repeating units make plastic, rubber, wool, starch and DNA.', keywords: 'polymer plastic monomer recycling biodegradable nylon polyethylene rubber', related: ['carbon', 'bonding', 'dna-protein', 'digestion'] },

  // Biology
  { id: 'cells', field: 'biology', title: 'The cell', short: 'Every living thing is made of cells — tiny chemical factories wrapped in a skin.', keywords: 'cell organelles nucleus mitochondria chloroplast membrane microscope', related: ['membranes', 'dna-protein', 'cell-division', 'microbes'] },
  { id: 'microbes', field: 'biology', title: 'Microbes: bacteria, viruses and fungi', short: 'Most life is too small to see — and most of it is harmless or helpful.', keywords: 'bacteria virus fungi yeast microbiome antibiotics fermentation germs', related: ['cells', 'immunity', 'evolution', 'tree-of-life'] },
  { id: 'cell-energy', field: 'biology', title: 'Photosynthesis and respiration', short: 'Plants store sunlight in sugar; every cell burns that sugar for energy.', keywords: 'photosynthesis respiration atp glucose chlorophyll oxygen carbon dioxide mitochondria', related: ['energy', 'redox', 'digestion', 'ecosystems'] },
  { id: 'digestion', field: 'biology', title: 'Food and digestion', short: 'Your gut breaks food into small molecules that your blood carries to every cell.', keywords: 'digestion stomach intestine nutrients carbohydrate protein fat vitamins calories', related: ['enzymes', 'cell-energy', 'circulation', 'polymers'] },
  { id: 'nutrition', field: 'biology', title: 'Food, energy and a balanced diet', short: 'Food is fuel and building material: energy in, energy out, and the nutrients a body needs.', keywords: 'nutrition diet calories kilocalories energy balance protein carbohydrate fat fibre vitamins minerals weight bmr exercise', related: ['digestion', 'cell-energy', 'reaction-energy', 'homeostasis'] },
  { id: 'circulation', field: 'biology', title: 'Heart, blood and breathing', short: 'Lungs load oxygen into blood, the heart pumps it round, and every cell uses it.', keywords: 'heart blood lungs breathing oxygen circulation pulse haemoglobin', related: ['cell-energy', 'membranes', 'homeostasis', 'digestion'] },
  { id: 'dna-protein', field: 'biology', title: 'DNA, RNA and protein', short: 'A four-letter code in DNA is copied and translated into the proteins that build you.', keywords: 'dna rna protein genetic code codon transcription translation mutation gene', related: ['inheritance', 'cell-division', 'evolution', 'carbon'] },
  { id: 'cell-division', field: 'biology', title: 'Cell division and growth', short: 'One cell becomes two by copying its DNA — that is how you grew and how you heal.', keywords: 'mitosis meiosis cancer chromosome growth healing division', related: ['cells', 'dna-protein', 'inheritance'] },
  { id: 'inheritance', field: 'biology', title: 'Genes and inheritance', short: 'You get one copy of each gene from each parent — and chance decides which.', keywords: 'mendel punnett dominant recessive allele genotype phenotype probability', related: ['dna-protein', 'cell-division', 'evolution'] },
  { id: 'evolution', field: 'biology', title: 'Evolution by natural selection', short: 'Variation plus inheritance plus selection, repeated for generations, shapes all life.', keywords: 'darwin natural selection adaptation mutation peppered moth antibiotic resistance', related: ['inheritance', 'tree-of-life', 'ecosystems', 'microbes'] },
  { id: 'tree-of-life', field: 'biology', title: 'The tree of life', short: 'All living things are relatives; sorting them into groups maps the family tree.', keywords: 'classification species biodiversity kingdom taxonomy common ancestor domain', related: ['evolution', 'cells', 'microbes', 'ecosystems'] },
  { id: 'enzymes', field: 'biology', title: 'Enzymes', short: 'Proteins that speed up life’s reactions millions of times — within a narrow comfort zone.', keywords: 'enzyme catalyst active site substrate denature temperature ph', related: ['reaction-rates', 'digestion', 'acids-bases', 'homeostasis'] },
  { id: 'membranes', field: 'biology', title: 'Diffusion, osmosis and membranes', short: 'Molecules spread from crowded to empty; water follows salt across a membrane.', keywords: 'diffusion osmosis semipermeable membrane concentration gradient salt water thirst', related: ['cells', 'mixtures', 'circulation', 'neurons'] },
  { id: 'homeostasis', field: 'biology', title: 'Homeostasis and feedback', short: 'Your body keeps sugar, temperature and water steady with feedback loops.', keywords: 'homeostasis feedback insulin glucagon blood sugar diabetes temperature regulation', related: ['enzymes', 'neurons', 'circulation'] },
  { id: 'neurons', field: 'biology', title: 'Neurons and signals', short: 'Nerve cells fire all-or-nothing electrical spikes that carry every thought.', keywords: 'neuron action potential nerve impulse threshold myelin synapse brain', related: ['electric-charge', 'membranes', 'homeostasis', 'sound'] },
  { id: 'immunity', field: 'biology', title: 'Immunity and epidemics', short: 'How germs spread, how your body fights back, and how vaccines stop outbreaks.', keywords: 'immune system vaccine herd immunity epidemic r0 sir antibodies', related: ['microbes', 'cells', 'evolution'] },
  { id: 'ecosystems', field: 'biology', title: 'Ecosystems and energy flow', short: 'Energy flows one way up the food chain while matter cycles round and round.', keywords: 'food chain food web predator prey population energy pyramid carbon cycle', related: ['cell-energy', 'evolution', 'tree-of-life', 'greenhouse'] },

  // Earth & space
  { id: 'seasons', field: 'earth', title: 'Day, night and seasons', short: 'Earth spins once a day and leans to one side — the lean, not the distance to the Sun, makes the seasons.', keywords: 'rotation axis tilt seasons solstice equinox daylight summer winter', related: ['gravity', 'light-color', 'moon-tides', 'heat'] },
  { id: 'moon-tides', field: 'earth', title: 'The Moon: phases and tides', short: 'Moon phases are sunlight seen from different angles; the Moon’s pull raises the tides.', keywords: 'moon phase tide spring neap eclipse crescent full new', related: ['gravity', 'seasons', 'forces-motion'] },
  { id: 'navigation', field: 'earth', title: 'Finding your way: latitude, longitude and GPS', short: 'A grid of lines on the globe, a compass, the Sun and satellites tell you where you are.', keywords: 'navigation latitude longitude compass gps satellite map sextant chronometer position ship dead reckoning', related: ['seasons', 'magnetism', 'signals', 'relativity'] },
  { id: 'water-cycle', field: 'earth', title: 'Weather and the water cycle', short: 'The Sun lifts water into the air; rising air cools it into clouds and rain.', keywords: 'weather water cycle evaporation condensation clouds rain wind air pressure humidity', related: ['heat', 'water', 'atoms', 'greenhouse'] },
  { id: 'sea-waves', field: 'earth', title: 'Wind, waves and the Beaufort scale', short: 'Wind blowing over open water builds waves; the longer and stronger it blows, the bigger they grow.', keywords: 'ocean waves wind fetch swell beaufort scale storm sea state wave height tsunami surf', related: ['waves', 'water-cycle', 'ship-stability', 'ocean'] },
  { id: 'ocean', field: 'earth', title: 'Ocean currents and salty seas', short: 'Wind and differences in heat and salt keep the oceans moving like a slow conveyor belt.', keywords: 'ocean current gulf stream salinity salt density thermohaline conveyor upwelling gyre bosphorus sea', related: ['sea-waves', 'water', 'greenhouse', 'heat'] },
  { id: 'greenhouse', field: 'earth', title: 'The greenhouse effect and climate', short: 'Some gases trap the heat Earth gives off; adding carbon dioxide warms the planet.', keywords: 'climate change carbon dioxide global warming infrared greenhouse gas fossil fuels', related: ['heat', 'light-color', 'ecosystems', 'water-cycle'] },
  { id: 'plate-tectonics', field: 'earth', title: 'Moving plates: earthquakes and volcanoes', short: 'Earth’s outer shell is cracked into plates that drift a few centimetres a year.', keywords: 'plate tectonics earthquake volcano continental drift mountains seafloor spreading', related: ['heat', 'nuclear', 'magnetism', 'water-cycle'] },
  { id: 'rocks', field: 'earth', title: 'Rocks and the rock cycle', short: 'Rocks melt, cool, crumble, settle and get squeezed — the same material recycled for billions of years.', keywords: 'rocks minerals rock cycle igneous sedimentary metamorphic erosion weathering fossils soil sand granite limestone', related: ['plate-tectonics', 'water-cycle', 'atoms'] },
  { id: 'stars', field: 'earth', title: 'The Sun and the stars', short: 'Stars are huge balls of gas that shine by fusing hydrogen into helium.', keywords: 'star sun fusion light-year supernova colour temperature red giant white dwarf', related: ['nuclear', 'gravity', 'quantum', 'universe'] },
  { id: 'universe', field: 'earth', title: 'The expanding universe', short: 'The universe began about 13.8 billion years ago and is still expanding.', keywords: 'big bang expansion galaxy redshift hubble cosmic microwave background cosmology', related: ['stars', 'light-color', 'relativity', 'scale'] },
];

export const QUESTIONS = [
  { q: 'Why doesn’t a ship tip over in a storm?', path: ['ship-stability', 'levers', 'pressure-buoyancy'] },
  { q: 'Why is the sea salty but rivers are not?', path: ['ocean', 'rocks', 'water-cycle'] },
  { q: 'How does a ship know where it is?', path: ['navigation', 'signals', 'relativity'] },
  { q: 'What uses the most electricity in a home?', path: ['home-electricity', 'circuits', 'energy'] },
  { q: 'Why does glass shatter but steel bends?', path: ['materials', 'bonding', 'atoms'] },
  { q: 'How big can waves at sea get?', path: ['sea-waves', 'waves', 'energy'] },
  { q: 'How do you know if a medicine really works?', path: ['evidence', 'immunity', 'scale'] },
  { q: 'Why does a steel ship float but a steel nail sinks?', path: ['pressure-buoyancy', 'forces-motion', 'atoms'] },
  { q: 'Why is it warm in summer and cold in winter?', path: ['seasons', 'light-color', 'heat'] },
  { q: 'Why is the sky blue and the sunset red?', path: ['light-color', 'waves', 'atoms'] },
  { q: 'Why does a metal spoon feel colder than a wooden one?', path: ['heat', 'atoms', 'energy'] },
  { q: 'Where does rain come from?', path: ['water-cycle', 'heat', 'water'] },
  { q: 'What happens to a slice of bread after you eat it?', path: ['digestion', 'enzymes', 'cell-energy', 'energy'] },
  { q: 'Why does the Moon change shape — and why are there tides?', path: ['moon-tides', 'gravity', 'seasons'] },
  { q: 'Why is the Earth getting warmer?', path: ['greenhouse', 'heat', 'light-color', 'reaction-energy'] },
  { q: 'Why does hot coffee always cool down, never heat up?', path: ['entropy', 'heat', 'energy'] },
  { q: 'Why does sugar disappear in tea?', path: ['mixtures', 'water', 'atoms'] },
  { q: 'Why do ships carry zinc blocks on their hulls?', path: ['redox', 'periodic-table', 'circuits'] },
  { q: 'Why does ice float on water?', path: ['water', 'bonding', 'pressure-buoyancy'] },
  { q: 'How does a power station make electricity?', path: ['induction', 'magnetism', 'energy'] },
  { q: 'Why does a straw look bent in a glass of water?', path: ['optics', 'light-color', 'waves'] },
  { q: 'Why does a neon sign glow red but a sodium lamp glows orange?', path: ['quantum', 'atomic-structure', 'light-color'] },
  { q: 'Why does food last longer in the fridge?', path: ['reaction-rates', 'microbes', 'enzymes'] },
  { q: 'Why do you look like your parents — but not exactly?', path: ['inheritance', 'dna-protein', 'cell-division'] },
  { q: 'Why do antibiotics stop working?', path: ['evolution', 'microbes', 'dna-protein'] },
  { q: 'Why do earthquakes happen where they do?', path: ['plate-tectonics', 'heat', 'forces-motion'] },
  { q: 'Where does the Sun get its energy, and how does it reach your food?', path: ['stars', 'nuclear', 'cell-energy', 'ecosystems'] },
  { q: 'Why does your heart beat faster when you run?', path: ['circulation', 'cell-energy', 'homeostasis'] },
  { q: 'Why does drinking seawater make you thirstier?', path: ['membranes', 'mixtures', 'homeostasis'] },
  { q: 'Why does the Moon not fall down?', path: ['gravity', 'forces-motion'] },
  { q: 'How can a vaccine protect people who never got it?', path: ['immunity', 'microbes'] },
  { q: 'Why can you hear round a corner but not see round it?', path: ['sound', 'waves', 'light-color'] },
  { q: 'Why does GPS need Einstein?', path: ['relativity', 'gravity', 'light-color'] },
];

// The basics: the foundation ideas, in an order where each needs only the ones before it.
// They are marked "Basics" everywhere and make up the "Start here" path on the home page.
export const START_PATH = [
  'scale', 'evidence', 'atoms', 'forces-motion', 'energy', 'heat', 'light-color', 'circuits',
  'atomic-structure', 'reactions', 'mixtures',
  'cells', 'microbes', 'cell-energy', 'dna-protein', 'evolution',
  'seasons', 'water-cycle',
];

// Science at sea: a second path for readers who work on or love the sea.
export const SEA_PATH = [
  'pressure-buoyancy', 'levers', 'ship-stability', 'moon-tides', 'sea-waves', 'ocean',
  'water-cycle', 'magnetism', 'navigation',
];

export const isBasic = (id) => START_PATH.includes(id);
export const topicById = (id) => TOPICS.find((t) => t.id === id);
export const topicsIn = (field) => TOPICS.filter((t) => t.field === field);
export const indexInField = (topic) => topicsIn(topic.field).indexOf(topic) + 1;
