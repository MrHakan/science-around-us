export default [
  {
    slug: 'what-is-everything-made-of',
    q: 'What is everything made of, in the end?',
    path: ['particles', 'atomic-structure', 'scale'],
    answer: 'As far as we know, everything you can touch is made of three particles: up quarks, down quarks and electrons. Messenger particles hold them together. All in all there are seventeen kinds, and nobody has yet found anything smaller inside them.',
    steps: [
      { title: 'Seventeen kinds, no more', text: 'This cabinet holds every particle that has ever been found and that has no smaller parts. All stars, stones and people are built from these. The shapes are ours: nobody can see such a particle.', view: 'home', set: { mode: 'shelf', light: 'all', weigh: false, pick: 1 }, memos: [{ at: 'messenger', title: 'Messengers', text: 'They carry the pushes and pulls between the others.' }] },
      { title: 'You need only three of them', text: 'Light up what you are made of: up quarks, down quarks and electrons. Gluons glue the quarks together, and light holds the electrons. The other kinds fall apart in an instant or pass through you unnoticed.', view: 'home', set: { light: 'you', pick: 3 }, memos: [{ at: 'cell', title: 'The electron', text: 'It makes up the outside of every atom.' }] },
      { title: 'Look inside a proton', text: 'Protons sit in the core of every atom. Each one holds two up quarks and one down quark. They race around, tied together by gluons. Grey pairs pop up between them and vanish again.', view: 'proton', set: { mode: 'proton', core: 'p', pull: 0 }, memos: [{ at: 'quark', title: 'Up quark', text: 'Charge plus two thirds. Two of them and one down make exactly one.' }, { at: 'gluon', text: 'Gluons, drawn as springs.' }] },
      { title: 'Try to pull one out', text: 'Other forces get weaker with distance. This one does not: it pulls with the weight of about 15 tonnes, however far apart the quarks are. So every bit of way costs more energy.', view: 'near', set: { pull: 55 }, ease: 4, hold: 12, memos: [{ at: 'string', title: 'A stretched string', text: 'All your work is stored in here.' }] },
      { title: 'You never get a single quark', text: 'Pull harder, and the string breaks. But its energy is enough to make a new quark and an antiquark at the broken ends. You are left with a whole proton, and a pair flies away. A lone quark has never been seen.', view: 'proton', set: { pull: 100 }, ease: 3, speed: 0.75, hold: 9, memos: [{ at: 'newborn', title: 'Fresh from energy', text: 'Its partner is already back in the proton.' }] },
      { title: 'So where does your weight come from?', text: 'The quarks’ own mass is only about one percent of a proton. The rest is the energy of motion and of the gluons, and energy has mass. So most of your weight is energy, caught in tiny bags.', set: { pull: 0 }, memos: [{ at: 'gluon', title: '99 percent', text: 'That is Einstein’s <i>E</i> = <i>mc</i>², in your own body.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 11.5: The Standard Model', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/11-5-the-standard-model' },
      { title: 'The quark and gluon structure of the proton', by: 'E. Perez, E. Rizvi', year: 2013, url: 'https://arxiv.org/abs/1208.1178' },
      { title: 'Proton Mass Decomposition from the QCD Energy Momentum Tensor', by: 'Y.-B. Yang et al.', year: 2018, url: 'https://arxiv.org/abs/1808.08677' },
    ],
  },
  {
    slug: 'why-smash-protons-together',
    q: 'Why do physicists smash protons together?',
    path: ['particles', 'relativity', 'magnetism'],
    answer: 'Not to see what is inside, but to make something new. In a collision at almost the speed of light, energy turns into mass: particles appear that were not there before. Most fall apart at once. Physicists measure what is left and work out what it came from.',
    steps: [
      { title: 'A ring under the fields', text: 'Near Geneva, protons run round a ring of 27 kilometres in a tunnel a hundred metres deep. Some run left, some right. Strong magnets keep them on their round track, eleven thousand times every second.', view: 'beam', set: { mode: 'ring', beam: 6.8, event: 'jets' }, memos: [{ at: 'bunch', title: 'Two beams', text: 'They cross at four places. Each red box is a detector.' }] },
      { title: 'Energy becomes particles', text: 'Two protons meet head on. Out come hundreds of particles, far heavier together than the two protons at rest. They were not hiding inside. They were made from the energy of the motion.', view: 'detector', act: 'smash', speed: 0.7, hold: 10, memos: [{ at: 'point', title: 'Here they meet', text: 'In a space smaller than an atom’s core.' }] },
      { title: 'A camera like an onion', text: 'The detector is as high as a house, cut open here. Inside, thin layers record the paths. Around them, thick blocks stop the particles and measure their energy. The outermost layers catch what still gets through.', act: 'smash', hold: 9, memos: [{ at: 'block', title: 'Stopped here', text: 'The longer the block, the more energy it caught.' }, { at: 'tracker', title: 'Magnet inside', text: 'Slow particles curl, fast ones run straight.' }] },
      { title: 'Two muons tell a story', text: 'Muons cross everything. These two flew out back to back. From their paths and energies you can compute the mass of the thing they came from: about 91 GeV. That is a Z, one of the messengers.', set: { event: 'z' }, act: 'smash', hold: 9, memos: [{ at: 'track', title: 'A muon', text: 'Its path bends one way inside and the other way outside.' }] },
      { title: 'Collect, collect, collect', text: 'One picture proves nothing. So physicists keep the rare events with four such particles and draw a bar chart of the masses. At 125 GeV a bump grows. In 2012 this bump was the Higgs boson.', view: 'ring', act: 'collect', hold: 13, memos: [{ at: 'track', title: 'A possible Higgs', text: 'About one collision in a billion makes one.' }] },
    ],
    sources: [
      { title: 'A Particle Consistent with the Higgs Boson Observed with the ATLAS Detector at the Large Hadron Collider', by: 'ATLAS Collaboration', year: 2012, url: 'https://doi.org/10.1126/science.1232005' },
      { title: 'Observation of a new boson at a mass of 125 GeV with the CMS experiment at the LHC', by: 'CMS Collaboration', year: 2012, url: 'https://arxiv.org/abs/1207.7235' },
      { title: 'The Large Hadron Collider', by: 'CERN', url: 'https://home.cern/science/accelerators/large-hadron-collider' },
    ],
  },
  {
    slug: 'what-is-flying-through-you-right-now',
    q: 'What is flying through you right now?',
    path: ['particles', 'nuclear', 'relativity'],
    answer: 'Muons from the sky: about one passes through your hand every second. And neutrinos from the Sun, more than sixty billion through every square centimetre each second. You feel none of it. Life has always lived with this rain.',
    steps: [
      { title: 'A hit high above you', text: 'Protons from space race into the air at nearly the speed of light. About 15 kilometres up they hit an atom, and a shower of new particles bursts out. Aeroplanes fly below this height.', view: 'rain', set: { mode: 'rain', energy: 6, slowClock: true }, act: 'again', memos: [{ at: 'birth', title: 'Birth of a shower', text: 'This happens above your head all the time.' }] },
      { title: 'Muons reach the ground', text: 'Most of these particles are stopped by the air. Muons, red, are not. They are like heavy electrons, and they pass through roofs, through you, and deep into the ground.', view: 'ground', hold: 11, memos: [{ at: 'hand', title: 'One per second', text: 'Hold out your hand and count.' }] },
      { title: 'They should not get here', text: 'A muon lives only two millionths of a second. Even at the speed of light that is enough for only about 660 metres. Switch relativity off, and all of them fall apart high in the air.', view: 'rain', set: { slowClock: false }, act: 'again', hold: 12, memos: [{ at: 'shower', title: 'Gone too soon', text: 'Nothing red reaches the ground.' }] },
      { title: 'Their clocks run slow', text: 'Switch it on again. For something so fast, time runs slower, here nearly sixty times. The muon lives long enough. So every muon in your hand is proof that Einstein was right.', set: { slowClock: true }, act: 'again', hold: 12, memos: [{ at: 'shower', title: 'Six of ten arrive', text: 'The curve below shows it for every energy.' }] },
      { title: 'You can make them visible', text: 'In a box with very cold alcohol vapour, small drops form wherever a particle has passed. Long straight lines are muons. Thin curls are electrons. Short thick strokes come from radon, a radioactive gas in the air.', view: 'chamber', hold: 14, memos: [{ at: 'mist', title: 'Trails of mist', text: 'School groups build such boxes from an aquarium and dry ice.' }] },
      { title: 'And the ghosts', text: 'Neutrinos leave no trail here. They come from the heart of the Sun, by day from above and at night from below, straight through the Earth. Only about once a week does one of them bump into an electron in your body.', view: 'ground', memos: [{ at: 'hand', title: 'Sixty billion', text: 'Through each square centimetre of you, every second.' }] },
    ],
    sources: [
      { title: 'Astronomy 2e, section 20.4: Cosmic Rays', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/20-4-cosmic-rays' },
      { title: 'Flux Variation of Cosmic Muons', by: 'N. Ramesh et al.', year: 2011, url: 'https://arxiv.org/abs/1203.0101' },
      { title: 'Grand Unified Neutrino Spectrum at Earth: Sources and Spectral Components', by: 'E. Vitagliano et al.', year: 2020, url: 'https://arxiv.org/abs/1910.11878' },
      { title: 'Simultaneous Precision Spectroscopy of pp, 7Be, and pep Solar Neutrinos with Borexino Phase-II', by: 'M. Agostini et al.', year: 2017, url: 'https://arxiv.org/abs/1707.09279' },
    ],
  },
];
