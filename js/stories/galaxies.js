export default [
  {
    slug: 'how-do-we-know-dark-matter-is-there',
    q: 'How do we know dark matter is there?',
    path: ['galaxies', 'gravity', 'evidence'],
    answer: 'By how fast stars move. Stars far out in a galaxy circle so quickly that the matter we can see could not hold them. Something unseen must add the missing pull. Nobody yet knows what it is made of.',
    steps: [
      { title: 'A galaxy turns', text: 'Each dot stands for many stars. Every one of them circles the centre, held by the pull of everything inside its orbit.', view: 'home', set: { mode: 'one', dark: true, halo: false, colour: 'star' }, act: 'restart', memos: [{ at: 'centre', title: 'Most of the light is here', text: 'So you would expect most of the mass here too.' }] },
      { title: 'Measure the speed', text: 'Seen from the side, one half comes towards us and the other moves away. That shifts the colour of the light slightly to blue or to red, and the shift tells the speed.', view: 'edge', set: { colour: 'shift' }, memos: [{ at: 'rim', title: 'Doppler shift', text: 'Colours are strongly exaggerated here. Telescopes measure tiny shifts.' }] },
      { title: 'The rim is far too fast', text: 'Planets far from the Sun crawl, and stars far from the centre should crawl too. The dashed line below the scene shows that. The real stars keep their speed all the way out.', view: 'outer', set: { colour: 'star' }, hold: 13, memos: [{ at: 'rim', title: 'About 225 km a second', text: 'Nearly the same speed as stars much closer in.' }] },
      { title: 'Take the extra pull away', text: 'Here is what would happen with only the matter we can see. The outer stars are too fast to be held, and the disc spreads out and falls apart.', view: 'home', set: { dark: false }, speed: 1.8, hold: 13, memos: [{ at: 'rim', title: 'Not held any more', text: 'Real galaxies have kept their shape for billions of years.' }] },
      { title: 'So something unseen must be there', text: 'A huge, round cloud of dark matter around the galaxy gives the right speeds. It gives off no light. We know it by its pull alone, and other evidence points to the same amount.', set: { dark: true, halo: true }, act: 'restart', hold: 13, memos: [{ at: 'centre', title: 'The dark halo', text: 'About five times as much of it in the universe as ordinary matter.' }] },
    ],
    sources: [
      { title: 'Rotation Curves of Spiral Galaxies', by: 'Y. Sofue, V. Rubin', year: 2001, url: 'https://arxiv.org/abs/astro-ph/0010594' },
      { title: 'Review of Observational Evidence for Dark Matter in the Universe', by: 'K. Freese', year: 2009, url: 'https://arxiv.org/abs/0812.4005' },
      { title: 'Astronomy 2e, section 25.3: The Mass of the Galaxy', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/25-3-the-mass-of-the-galaxy' },
    ],
  },
  {
    slug: 'what-happens-when-galaxies-collide',
    q: 'What happens when galaxies collide?',
    path: ['galaxies', 'gravity', 'stars'],
    answer: 'The stars almost never hit each other, because they are so far apart. But the pull of each galaxy bends the other out of shape, throws out long tails of stars, and in the end the two settle into one bigger galaxy.',
    steps: [
      { title: 'Two galaxies fall together', text: 'Each has billions of stars and a halo of dark matter. Their pull on each other draws them in over hundreds of millions of years.', view: 'pair', set: { mode: 'two' }, act: 'restart', speed: 0.45, memos: [{ at: 'other', title: 'A neighbour', text: 'Our nearest large one is Andromeda, 2.5 million light years away.' }] },
      { title: 'They pass through each other', text: 'It looks like a crash, but it is mostly empty space meeting empty space. If the Sun were a grain of sand, the next star would be kilometres away.', speed: 0.7, hold: 9, memos: [{ at: 'centre', title: 'No star hits another', text: 'Gas clouds do collide, and squeeze out bursts of new stars.' }] },
      { title: 'Pulled out of shape', text: 'The near side of each disc feels a stronger pull than the far side. That stretches the discs and flings stars out in long tails, like tides in the sea.', view: 'after', speed: 0.4, hold: 10, memos: [{ at: 'tail', title: 'Tidal tails', text: 'Telescopes show such streamers around many real pairs.' }] },
      { title: 'And back again', text: 'Moving through each other’s halo slows the two down. They turn, fall back and merge. The flat discs end up as one rounder swarm.', speed: 1.3, hold: 14, memos: [{ at: 'centre', title: 'One galaxy', text: 'Many large round galaxies probably formed like this.' }] },
      { title: 'Will it happen to us?', text: 'For years it seemed certain that the Milky Way and Andromeda would merge. Newer measurements make it about even odds over the next ten billion years.', view: 'pair', memos: [{ at: 'centre', text: 'Even then, the night sky would change slowly, over millions of years.' }] },
    ],
    sources: [
      { title: 'The collision between the Milky Way and Andromeda', by: 'T. J. Cox, A. Loeb', year: 2008, url: 'https://arxiv.org/abs/0705.1170' },
      { title: 'No certainty of a Milky Way–Andromeda collision', by: 'T. Sawala et al.', year: 2025, url: 'https://doi.org/10.1038/s41550-025-02563-1' },
      { title: 'Astronomy 2e, section 28.2: Galaxy Mergers and Active Galactic Nuclei', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/28-2-galaxy-mergers-and-active-galactic-nuclei' },
    ],
  },
];
