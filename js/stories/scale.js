export default [
  {
    slug: 'how-small-is-an-atom',
    q: 'How small is an atom, really?',
    path: ['scale', 'atoms', 'atomic-structure'],
    answer: 'About a ten-millionth of a millimetre across. Half a million atoms side by side would just span a human hair. An atom is also thousands of times smaller than a wave of light, which is why no ordinary microscope can show one.',
    steps: [
      { title: 'Start with an apple', text: 'Everything in this scene has its true size and place. Watch the ruler below: each time it changes by a factor of ten, we are ten times closer.', view: 'home', set: { mode: 'zoom', zoom: -0.75 }, memos: [{ at: 'apple', title: 'An apple', text: 'About 8 centimetres wide.' }] },
      { title: 'A thousand times smaller: a hair', text: 'A human hair is about 0.08 millimetres wide. The small red disc beside it is a blood cell, about a tenth as wide as the hair.', set: { zoom: -3.72 }, ease: 3, hold: 12, memos: [{ at: 'hair', title: 'One human hair', text: 'About the thinnest thing you can see without help.' }, { at: 'cell', text: 'A red blood cell. You would need a microscope.' }] },
      { title: 'Smaller than light itself', text: 'Light travels in waves, and one wave of green light is this long. Anything much smaller than a wave cannot give a sharp picture, because light flows around it. The virus is already too small.', set: { zoom: -6.2 }, ease: 2.5, hold: 13, memos: [{ at: 'light', title: 'One wave of green light', text: 'Half a thousandth of a millimetre. Ordinary microscopes stop about here.' }] },
      { title: 'At last, an atom', text: 'Three more steps of ten and we reach one carbon atom. The dots show where its electrons tend to be. The atom has no hard skin: its edge is a fading cloud.', set: { zoom: -9.5 }, ease: 2.5, hold: 12, memos: [{ at: 'atom', title: 'One carbon atom', text: 'Half a million of these in a row would just span the hair.' }] },
      { title: 'Inside, almost nothing', text: 'Keep falling inwards. Four more steps of ten go by with nothing to see. Then the nucleus appears: nearly all of the atom’s mass, in a speck about 30,000 times narrower than the atom.', set: { zoom: -14 }, ease: 5, hold: 13, memos: [{ at: 'nucleus', title: 'The nucleus', text: 'If the atom were as wide as a football pitch is long, this would be a few millimetres across.' }] },
      { title: 'One way to picture it', text: 'Now fly all the way out. Imagine the apple blown up until it is as big as the Earth. The atoms inside it would then be about as big as cherries.', set: { zoom: 7.5 }, ease: 4, hold: 14, memos: [{ at: 'earth', title: 'An apple this big…', text: '…would have atoms two or three centimetres wide.' }] },
    ],
    sources: [
      { title: 'The Feynman Lectures on Physics, Vol. I, ch. 1: Atoms in Motion', by: 'R. P. Feynman', url: 'https://www.feynmanlectures.caltech.edu/I_01.html' },
      { title: 'Chemistry 2e, section 2.3: Atomic Structure and Symbolism', by: 'OpenStax', url: 'https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism' },
      { title: 'University Physics Volume 3, section 4.5: Circular Apertures and Resolution', by: 'OpenStax', url: 'https://openstax.org/books/university-physics-volume-3/pages/4-5-circular-apertures-and-resolution' },
      { title: 'Powers of the Universe: Empowering Primary School Students with the Powers of Ten Notation', by: 'A. Lonshakova et al.', year: 2025, url: 'https://doi.org/10.1007/s10763-025-10609-z' },
    ],
  },
  {
    slug: 'why-are-there-no-giant-ants',
    q: 'Why are there no giant ants?',
    path: ['scale', 'materials', 'forces-motion'],
    answer: 'Make an ant ten times longer and its legs get a hundred times stronger, but its body gets a thousand times heavier. Weight always outgrows strength. Long before an ant reached the size of a car, its thin legs would give way.',
    steps: [
      { title: 'A strong little animal', text: 'This ant is five millimetres long and weighs about as much as a few grains of sand. In our model its legs could hold 50 times that, so it stands with ease.', view: 'ant', set: { mode: 'giant', grow: 0, legs: 1 }, memos: [{ at: 'leg', title: 'Thin legs are enough', text: 'Its weight is so small that the red arrow is hardly there.' }] },
      { title: 'What happens when things grow', text: 'Leave the ant for a moment and look at a cube. Twice as long, twice as wide, twice as high: that takes eight small cubes. But they stand on only four tiles.', view: 'cube', set: { mode: 'cube', side: 2 }, hold: 12, memos: [{ at: 'blocks', title: 'Eight times the weight', text: 'It grows in three directions at once.' }, { at: 'feet', text: 'Only four times the area to stand on.' }] },
      { title: 'Five times as big', text: 'Now 125 cubes press on 25 tiles. Each tile carries five cubes instead of one. The bigger the thing, the more every bit of its base has to bear.', set: { side: 5 }, ease: 0, memos: [{ at: 'feet', title: 'Five times the load', text: 'On every tile. A cube a thousand times longer: a thousand times the load.' }] },
      { title: 'An ant as long as a pigeon', text: 'Back to the ant, now 50 times longer. Its legs are thicker, but its weight has grown faster and has caught up. It can just stand, and could carry nothing.', view: 'ant', set: { mode: 'giant', grow: 1.69 }, ease: 3.5, hold: 13, memos: [{ at: 'weight', title: 'Weight catches up', text: '125,000 times heavier, but only 2,500 times stronger.' }] },
      { title: 'An ant as big as a car', text: 'At five metres it would weigh as much as an elephant, on legs that can bear a twentieth of that. They fold. The person shows the size.', set: { grow: 3 }, ease: 3, hold: 13, memos: [{ at: 'leg', title: 'The legs give way', text: 'Same shape, same material, too much weight.' }, { at: 'beside', text: 'A person beside the giant ant.' }] },
      { title: 'It would need elephant legs', text: 'Give it legs nearly five times thicker and it can stand, but it is no longer shaped like an ant. Breathing is a second problem: insects have no lungs, only thin air tubes that work well over short distances.', view: 'legs', set: { legs: 4.8 }, ease: 3, hold: 15, memos: [{ at: 'holes', title: 'Holes for breathing', text: 'Air enters through small holes and must drift inwards. That takes far longer in a big body.' }] },
    ],
    sources: [
      { title: 'Increase in tracheal investment with beetle size supports hypothesis of oxygen limitation on insect gigantism', by: 'A. Kaiser et al.', year: 2007, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1941816/' },
      { title: 'The largest arthropod in Earth history: insights from newly discovered Arthropleura remains', by: 'N. S. Davies et al.', year: 2021, url: 'https://doi.org/10.1144/jgs2021-115' },
      { title: 'Dialogues Concerning Two New Sciences', by: 'Galileo Galilei', url: 'https://archive.org/details/dialoguesconcern00galiuoft' },
    ],
  },
];
