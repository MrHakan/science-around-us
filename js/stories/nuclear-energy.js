export default [
  {
    slug: 'how-does-a-nuclear-power-plant-work',
    q: 'How does a nuclear power plant work?',
    path: ['nuclear-energy', 'nuclear', 'induction'],
    answer: 'Neutrons split uranium nuclei. Each split releases heat and new neutrons that split more. Rods that swallow neutrons keep this chain steady. The heat makes steam, the steam turns a turbine, and a generator turns the motion into electricity.',
    steps: [
      { title: 'A kettle of a different kind', text: 'Most of a nuclear power plant is ordinary: steam turns a turbine, the turbine turns a generator. Only the source of heat is special. It sits in a steel vessel under a thick dome of concrete.', view: 'plant', set: { mode: 'plant', rods: 58 }, act: 'again', memos: [{ at: 'vessel', title: 'Here is the heat', text: 'Fuel rods longer than a room is high.' }] },
      { title: 'One nucleus breaks', text: 'Heavy uranium-235 takes in a slow neutron, wobbles and breaks in two. The pieces are held more firmly than the whole was. The difference flies off as motion, and that is heat.', view: 'split', set: { mode: 'split', which: 'fission' }, act: 'fire', hold: 13, memos: [{ at: 'pieces', title: 'Two smaller nuclei', text: 'And three loose neutrons that can go on to split others.' }] },
      { title: 'Water makes neutrons useful', text: 'New neutrons are too fast, red. They mostly fly past. Bumping into water, they slow down, blue, and now they are caught easily. A flash is a nucleus that has just been split.', view: 'home', set: { mode: 'chain', rich: 4, rods: 60, wet: true }, act: 'again', hold: 13, memos: [{ at: 'slow', title: 'Slowed down', text: 'It splits uranium hundreds of times more easily.' }, { at: 'fuel', title: 'Fuel', text: 'Pills of uranium oxide in metal tubes.' }] },
      { title: 'Rods hold the balance', text: 'Pull the rods out a little. Now each neutron is followed by more than one, and the number grows and grows. Push them in, and it shrinks. In between lies the point where it stays the same.', set: { rods: 32 }, ease: 3, hold: 12, memos: [{ at: 'rod', title: 'Swallows neutrons', text: 'Follow the curve below: k above 1 means growth.' }] },
      { title: 'Without water it stops', text: 'If the water is gone, neutrons stay fast and the chain dies by itself, even with the rods out. The fuel also holds far too little uranium-235 to explode like a bomb.', set: { wet: false, rods: 32 }, act: 'again', hold: 12, memos: [{ at: 'fast', title: 'Still fast', text: 'It leaves the tank before it splits anything.' }] },
      { title: 'From steam to current', text: 'Hot water from the reactor heats other water, which becomes steam. It drives the turbine at 25 or 30 turns a second. A third of the heat becomes electricity. The rest leaves through the cooling tower as harmless steam.', view: 'hall', set: { mode: 'plant', rods: 58 }, memos: [{ at: 'turbine', title: 'Rows of blades', text: 'Each row takes some push out of the steam.' }, { at: 'gen', title: 'Generator', text: 'A magnet turning in copper coils.' }] },
      { title: 'Off is not cold', text: 'All rods drop, and the splitting stops within seconds. But the pieces go on decaying and giving off heat: about 6 percent at first, 1 percent after some hours. If this cooling fails, the fuel melts, as in Fukushima in 2011.', view: 'core', act: 'scram', hold: 14, memos: [{ at: 'waste', title: 'Used fuel', text: 'It must be cooled for years and kept away from people for many thousands.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 10.5: Fission', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/10-5-fission' },
      { title: 'Chemistry 2e, section 21.4: Transmutation and Nuclear Energy', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/21-4-transmutation-and-nuclear-energy' },
      { title: 'NUCLEAR 101: How Does a Nuclear Reactor Work?', by: 'US Department of Energy', url: 'https://www.energy.gov/ne/articles/nuclear-101-how-does-nuclear-reactor-work' },
    ],
  },
  {
    slug: 'why-is-fusion-so-hard',
    q: 'The Sun does it, so why is fusion so hard on Earth?',
    path: ['nuclear-energy', 'stars', 'atoms'],
    answer: 'Nuclei are all positive and push each other away. Only at enormous heat do a few come close enough to join. The Sun has its huge weight to hold the hot gas, and it has time. On Earth we need ten times its temperature and magnets as walls, and the heat still leaks out too fast.',
    steps: [
      { title: 'Two nuclei that do not want to', text: 'Two heavy forms of hydrogen fly towards each other. Both are positive, so they push each other away, harder and harder. They turn round and fly off. Below you see the hill they would have to climb.', view: 'split', set: { mode: 'split', which: 'fusion', heat: 20 }, act: 'fire', hold: 12, memos: [{ at: 'hill', title: 'Hill of repulsion', text: 'The ball turns back where its energy runs out.' }] },
      { title: 'Hotter means faster', text: 'At 150 million degrees they come much closer. Still nobody reaches the top. But the rules of the very small allow a few pairs to slip through the hill. Then they snap together.', set: { heat: 150 }, act: 'fire', hold: 14, memos: [{ at: 'nucleus', title: 'Try after try', text: 'Of a thousand pairs, one or two succeed. The others only bounce.' }] },
      { title: 'What it gives', text: 'Joined, the particles are held far more firmly, and the difference is set free. One gram of this fuel gives as much heat as about ten tonnes of coal. In the chart, the light nuclei on the left jump upwards.', set: { heat: 300 }, hold: 12, memos: [{ at: 'nucleus', text: 'Helium and a fast neutron carry the energy away.' }] },
      { title: 'A bottle made of magnets', text: 'No wall can stand such heat. But the gas is electrically charged, so magnets can guide it round in a ring without touching anything. This ring has the size of ITER, now being built in France.', view: 'tokamak', set: { mode: 'tokamak', heat: 150, hold: 1, magnets: true }, memos: [{ at: 'magnet', title: 'Magnet coils', text: 'Their field keeps the gas floating.' }, { at: 'worker', title: 'A person', text: 'For comparison.' }] },
      { title: 'Heat that leaks', text: 'The plasma swirls and loses its heat within about a second. Look at the chart: more power leaks out, blue, than the heating by fusion can replace. The machine eats about as much as it gives.', view: 'glow', hold: 12, memos: [{ at: 'plasma', title: 'Ten times hotter than the Sun’s centre', text: 'Yet it holds less than a gram of gas.' }] },
      { title: 'Switch the magnets off', text: 'The plasma touches the wall and is cold in an instant. That makes fusion safe, it cannot run away. It also shows how delicate it is: everything has to be right at the same time.', set: { magnets: false }, hold: 11, memos: [{ at: 'plasma', title: 'Gone', text: 'No heat, no fusion.' }] },
      { title: 'Hold it four times longer', text: 'If the heat stayed in for four seconds, fusion would give several times what is put in. Large machines hold it better, because heat needs longer to get out. The Sun is the largest: it keeps its heat for tens of millions of years.', view: 'tokamak', set: { magnets: true, hold: 4 }, hold: 14, memos: [{ at: 'plasma', title: 'Nearly there', text: 'In 2022 a laser experiment got more out than the light put in, for an instant.' }] },
    ],
    sources: [
      { title: 'University Physics Volume 3, section 10.6: Nuclear Fusion', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/10-6-nuclear-fusion' },
      { title: 'Progress toward fusion energy breakeven and ignition as measured against the Lawson criterion', by: 'S. E. Wurzel, S. C. Hsu', year: 2022, url: 'https://arxiv.org/abs/2105.10954' },
      { title: 'Fuel cycle of the ITER tokamak', by: 'ITER Organization', url: 'https://www.iter.org/machine/supporting-systems/fuel-cycle' },
      { title: 'Residence time of energy in Earth’s atmosphere and in the Sun', by: 'C. Osácar et al.', year: 2019, url: 'https://arxiv.org/abs/1906.01932' },
      { title: 'Achievement of Target Gain Larger than Unity in an Inertial Fusion Experiment', by: 'H. Abu-Shawareb et al.', year: 2024, url: 'https://doi.org/10.1103/PhysRevLett.132.065102' },
    ],
  },
];
