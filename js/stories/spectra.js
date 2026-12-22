export default [
  {
    slug: 'how-do-we-know-what-the-sun-is-made-of',
    q: 'How do we know what the Sun is made of?',
    path: ['spectra', 'stars', 'atomic-structure'],
    answer: 'From dark lines in its light. Spread sunlight out finely, and thousands of narrow gaps appear in the rainbow. Each kind of atom in the outer layer of the Sun swallows its own set of colours. By comparing the gaps with glowing gases in a laboratory, we can name the elements and count them.',
    steps: [
      { title: 'A rainbow with gaps', text: 'A prism spreads sunlight out by colour. If this is done very finely, the rainbow is so long that it has to be cut into strips, as on this board. And it is not complete: at many places a colour is missing.', view: 'home', set: { mode: 'sun', pick: 'none', cool: true }, hold: 13, memos: [{ at: 'band', title: 'Dark lines', text: 'Joseph Fraunhofer counted more than 500 of them in 1814.' }] },
      { title: 'Who takes these colours?', text: 'The bright surface of the Sun gives off all colours. But around it lies a thin layer of cooler gas. Here it is taken away, and look at the graph: the gaps are gone. So the gas swallows the missing light.', view: 'gas', set: { cool: false }, ease: 0, hold: 13, memos: [{ at: 'shell', title: 'Without this layer', text: 'The rainbow has no gaps.' }] },
      { title: 'Atoms are picky', text: 'An electron in an atom can only be on certain levels. To climb from one to the next, it needs exactly the right portion of energy. Light with a little more or less passes by. In hydrogen, the jump from level 2 to 3 takes red light of 656 nanometres.', view: 'atom', set: { mode: 'atom', way: 'climb', low: 2, high: 3 }, ease: 0, hold: 16, memos: [{ at: 'electron', title: 'Electron', text: 'It climbs when the right light comes by.' }, { at: 'line', title: 'A gap', text: 'This colour is now missing.' }] },
      { title: 'A fingerprint for each element', text: 'Now a lamp with sodium vapour stands in front. It gives off two yellow lines close together. In sunlight there are two dark lines at exactly the same place. So there is sodium in the Sun.', view: 'strip', set: { mode: 'sun', pick: 'na', cool: true }, ease: 0, hold: 14, memos: [{ at: 'match', title: 'They match', text: 'Bright line of the lamp, dark line of the Sun.' }] },
      { title: 'Iron, line by line', text: 'Iron has many electrons and therefore hundreds of lines. Every one of them has its dark twin. More than 60 elements have been found in the Sun this way, without anybody going there.', set: { pick: 'fe' }, ease: 0, hold: 13, memos: [{ at: 'match', title: 'Too many for chance', text: 'And iron is only one of many.' }] },
      { title: 'Mostly hydrogen, and a surprise', text: 'How dark and broad the lines are tells how much there is. In 1925 Cecilia Payne worked out that the Sun is nearly all hydrogen and helium. Hardly anybody believed it at first. Helium was even seen in the Sun before it was found on Earth.', view: 'home', set: { pick: 'he' }, ease: 0, hold: 16, memos: [{ at: 'match', title: 'Helium', text: 'It leaves no dark lines here. It was found in the glowing rim of the Sun.' }] },
    ],
    sources: [
      { title: 'The solar chemical composition', by: 'M. Asplund et al.', year: 2004, url: 'https://arxiv.org/abs/astro-ph/0410214' },
      { title: 'The Chemical Composition of the Sun', by: 'M. Bergemann, K. Lodders, H. Palme', year: 2025, url: 'https://arxiv.org/abs/2503.05402' },
      { title: 'Compendium solar spectrum formation', by: 'R. J. Rutten', year: 2021, url: 'https://arxiv.org/abs/2103.02369' },
      { title: 'Astronomy 2e, section 5.3: Spectroscopy in Astronomy', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/5-3-spectroscopy-in-astronomy' },
      { title: 'Astronomy 2e, section 15.1: The Structure and Composition of the Sun', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/15-1-the-structure-and-composition-of-the-sun' },
    ],
  },
  {
    slug: 'how-do-fireworks-get-their-colours',
    q: 'How do fireworks get their colours?',
    path: ['spectra', 'atomic-structure', 'reaction-energy'],
    answer: 'From metals. Small lumps packed with a metal salt burn as they fly through the sky. The heat lifts electrons to higher levels, and when they fall back they give off light of a certain colour. Strontium burns red, barium green, sodium yellow and copper blue. Gold and silver sparks are glowing bits of hot metal.',
    steps: [
      { title: 'A ball of red light', text: 'A shell shoots up and bursts a hundred metres above the ground. Hundreds of small lights fly out in all directions. Air slows them, and they sink as they burn. All of them glow in the same red.', view: 'sky', set: { mode: 'sky', salt: 'sr' }, act: 'launch', hold: 12, speed: 0.36, memos: [{ at: 'burst', title: 'Each dot is a burning lump', text: 'Its trail shows where it was a moment ago.' }] },
      { title: 'Inside the shell', text: 'Before the launch, all this fits into a ball of paper. The lumps, called stars, lie around a bursting charge. The fuse is timed so that the charge goes off at the highest point. The way the stars are laid out decides the picture in the sky.', view: 'shell', hold: 14, memos: [{ at: 'star', title: 'A star', text: 'Fuel, a salt that gives oxygen, and the colour.' }, { at: 'charge', title: 'Bursting charge', text: 'It lights the stars and throws them out.' }] },
      { title: 'What the heat does', text: 'In the flame everything collides with everything. Such a knock can lift an electron in an atom to a higher level. It does not stay there. Within a tiny fraction of a second it falls back and gives the energy off as light.', view: 'atom', set: { mode: 'atom', way: 'fall', high: 3, low: 2 }, ease: 0, hold: 15, memos: [{ at: 'electron', title: 'Up and down again', text: 'Shown for hydrogen, the simplest atom.' }, { at: 'line', title: 'Always the same colour', text: 'The size of the jump sets it.' }] },
      { title: 'Every metal has its own colour', text: 'Hold a little strontium salt in a flame, and it turns crimson. The strip shows why: only a few red and orange colours are there. Barium salt gives green, sodium a strong yellow. Chemists use this as a test.', view: 'flame', set: { mode: 'flame', salt: 'ba' }, ease: 0, hold: 14, memos: [{ at: 'fire', title: 'Barium', text: 'A pale green flame.' }, { at: 'print', title: 'Its colours', text: 'All between 500 and 560 nanometres.' }] },
      { title: 'Blue is the hardest', text: 'Copper gives blue, but only while it is bound to chlorine. If the flame is too hot, this pair breaks apart and the blue is lost. If it is too cool, it hardly glows. That is why a deep blue firework is rare.', set: { salt: 'cu' }, ease: 0, hold: 14, memos: [{ at: 'print', title: 'Copper with chlorine', text: 'A group of bands in the blue.' }] },
      { title: 'Gold is different', text: 'Golden sparks do not come from jumping electrons in single atoms. They are solid bits of iron or charcoal, so hot that they glow like the wire in an old light bulb. All colours are in this light, but red and yellow are the strongest.', view: 'sky', set: { mode: 'sky', salt: 'iron' }, act: 'launch', ease: 0, hold: 13, speed: 0.34, memos: [{ at: 'burst', title: 'Glowing iron', text: 'It fades as it cools.' }] },
    ],
    sources: [
      { title: 'New trends in sustainable light- and smoke-generating pyrotechnics', by: 'T. Küblböck', year: 2020, url: 'https://doi.org/10.5282/edoc.26496' },
      { title: 'The Flame Emission of Indium from a Pyrotechnical View', by: 'J. Glück et al.', year: 2019, url: 'https://doi.org/10.1002/zaac.201900185' },
      { title: 'Chemistry 2e, section 6.2: The Bohr Model', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/6-2-the-bohr-model' },
    ],
  },
];
