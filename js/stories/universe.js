export default [
  {
    slug: 'where-did-the-big-bang-happen',
    q: 'Where did the Big Bang happen?',
    path: ['universe', 'relativity', 'light-color'],
    answer: 'Everywhere. It was not an explosion at one place that flew out into empty space. All of space was hot and dense at the same time, and then it grew. The spot where you are now was part of it, and so was every other spot. There is no centre.',
    steps: [
      { title: 'Everything moves away from us', text: 'Each spot is a galaxy with billions of stars. Nearly all of them move away from us, and the farther away they are, the faster they go. It looks as if we were in the middle of an explosion. Are we?', view: 'home', set: { mode: 'space', age: 13.8, home: 'us', arrows: true, wave: false }, hold: 13, memos: [{ at: 'you', title: 'Our galaxy', text: 'The Milky Way, with the Sun and the Earth in it.' }, { at: 'one', title: 'Galaxy A', text: 'We will go there next.' }] },
      { title: 'Now stand somewhere else', text: 'We jump to Galaxy A. Look at the arrows: again everything moves away from you, and again the farthest are the fastest. Anyone in any galaxy would think that they are in the middle. So nobody is.', set: { home: 'one' }, hold: 14, memos: [{ at: 'us', title: 'The Milky Way', text: 'Seen from here, it is we who are moving away.' }] },
      { title: 'Space itself grows', text: 'The galaxies do not fly through space like splinters. The space between them grows, like dough between raisins. Twice as much dough grows by twice as much, so far raisins separate faster.', set: { home: 'us', age: 20 }, ease: 8, hold: 14, memos: [{ at: 'farther', title: 'Farther means faster', text: 'More growing space lies between this galaxy and us.' }] },
      { title: 'Run the film backwards', text: 'Now we go back in time. Space shrinks, and the galaxies move closer together. They do not run towards one point. They get closer everywhere at once.', set: { age: 1.5 }, ease: 9, hold: 14, memos: [{ at: 'edge', title: 'Also here', text: 'Out here it gets just as crowded as in the middle of the picture.' }] },
      { title: 'It was hot everywhere', text: 'At the beginning, 13.8 billion years ago, there were no galaxies. All of space was filled with glowing gas. That is the Big Bang: not a place, but a time. It happened where you are sitting now.', view: 'middle', set: { age: 0.02 }, ease: 5, hold: 14, memos: [{ at: 'you', title: 'Here', text: 'The gas at this spot later became our galaxy.' }, { at: 'edge', title: 'And here', text: 'It was just as hot. As far as we know, space has no edge.' }] },
      { title: 'We can still see the glow', text: 'If it was everywhere, its light must come from everywhere. And it does. Radio telescopes pick up a weak glow from every direction of the sky, almost perfectly even. It has been on its way for 13.8 billion years.', view: 'sky', set: { mode: 'sky', time: 0, radio: true }, hold: 14, memos: [{ at: 'glow', title: 'Light from the beginning', text: 'Stretched into microwaves. The spots are real, but shown thousands of times too strong.' }] },
    ],
    sources: [
      { title: 'Expanding Confusion: common misconceptions of cosmological horizons and the superluminal expansion of the Universe', by: 'T. M. Davis, C. H. Lineweaver', year: 2004, url: 'https://arxiv.org/abs/astro-ph/0310808' },
      { title: 'Planck 2018 results. VI. Cosmological parameters', by: 'Planck Collaboration', year: 2020, url: 'https://arxiv.org/abs/1807.06209' },
      { title: 'Astronomy 2e, section 26.5: The Expanding Universe', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/26-5-the-expanding-universe' },
      { title: 'Astronomy 2e, section 29.4: The Cosmic Microwave Background', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/29-4-the-cosmic-microwave-background' },
    ],
  },
  {
    slug: 'why-is-the-night-sky-dark',
    q: 'Why is the night sky dark?',
    path: ['universe', 'stars', 'light-color'],
    answer: 'Because the universe has not existed forever. Light needs time to reach us, and it has had only 13.8 billion years. So we see only a limited number of stars, with dark gaps between them. In an endless universe that had always been there, the whole sky would shine like the Sun.',
    steps: [
      { title: 'A strange question', text: 'The Sun has set, so it is dark. But every star is a sun, and there are more of them than you could ever count. Why do they not light up the night together?', view: 'sky', set: { mode: 'sky', time: 0, radio: false }, hold: 12, memos: [{ at: 'gap', title: 'Why is it black here?', text: 'Behind this gap there are more stars, and behind those still more.' }] },
      { title: 'What we should expect', text: 'Imagine a universe without end that has always been there. It is like standing in a huge forest: wherever you look, you see a trunk. Here, every line of sight would end on a star.', set: { time: 1 }, ease: 8, hold: 14, memos: [{ at: 'full', title: 'No gaps left', text: 'Far stars look smaller, but there are more of them. The whole sky would be as bright as the Sun.' }] },
      { title: 'Light has not had enough time', text: 'Our sky is dark, so something in this picture is wrong. It is the “always”. The universe is 13.8 billion years old. Light from farther away is still on its way to us.', set: { time: 0 }, ease: 5, hold: 14, memos: [{ at: 'walker', title: 'You see only this far', text: 'On the map below you are the blue dot. Only light from inside the circle has arrived.' }] },
      { title: 'Far too little time', text: 'To close all the gaps, starlight would have to travel for millions of millions of times longer than the universe has existed. No star shines that long. They would all have burned out before.', set: { time: 0.3 }, ease: 6, hold: 13, memos: [{ at: 'walker', title: 'Still not full', text: 'Even here, after some million million times the real age, there are gaps.' }] },
      { title: 'The light gets stretched', text: 'There is a second reason. While light is on its way, space grows, and the light waves grow with it. They turn red, then into heat radiation that your eyes cannot see.', view: 'home', set: { mode: 'space', home: 'us', age: 25, arrows: false, wave: true }, ease: 8, hold: 14, memos: [{ at: 'wave', title: 'A longer, redder wave', text: 'Very distant galaxies can only be seen with infrared telescopes.' }] },
      { title: 'And it is not quite dark', text: 'One light does come from every point of the sky, just as the forest idea says. It is the glow of the hot young universe. It has been stretched so much that only radio telescopes can see it.', view: 'sky', set: { mode: 'sky', time: 0, radio: true }, hold: 14, memos: [{ at: 'glow', title: 'If you had microwave eyes', text: 'This glow is there every night, behind all the stars.' }] },
    ],
    sources: [
      { title: 'The Dark Night-Sky Riddle, “Olbers’s Paradox”', by: 'E. Harrison', year: 1990, url: 'https://doi.org/10.1017/s0074180900240369' },
      { title: 'Inferences from the dark sky: Olbers’ paradox revisited', by: 'M. Arpino, F. Scardigli', year: 2002, url: 'https://doi.org/10.1088/0143-0807/24/1/306' },
      { title: 'Astronomy 2e, section 29.4: The Cosmic Microwave Background', by: 'OpenStax', url: 'https://openstax.org/books/astronomy-2e/pages/29-4-the-cosmic-microwave-background' },
    ],
  },
];
